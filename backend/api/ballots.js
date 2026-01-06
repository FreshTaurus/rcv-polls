const express = require("express");
const router = express.Router();
const { Poll, Ballot } = require("../database");
const { authenticateJWT, optionalAuth } = require("../auth");

// Submit a ballot (public, but can optionally be authenticated)
router.post("/", optionalAuth, async (req, res) => {
  try {
    const { pollId, rankings } = req.body;

    if (!pollId || !rankings || !Array.isArray(rankings)) {
      return res.status(400).send({
        error: "Poll ID and rankings (array) are required",
      });
    }

    const poll = await Poll.findByPk(pollId);

    if (!poll) {
      return res.status(404).send({ error: "Poll not found" });
    }

    if (!poll.isPublished) {
      return res.status(403).send({ error: "Poll is not published" });
    }

    if (poll.isClosed) {
      return res.status(403).send({ error: "Poll is closed" });
    }

    // Validate rankings
    if (rankings.length === 0) {
      return res.status(400).send({
        error: "Rankings cannot be empty",
      });
    }

    // Validate that rankings contain valid option indices
    const validIndices = rankings.every(
      (rank) =>
        typeof rank === "number" &&
        Number.isInteger(rank) &&
        rank >= 0 &&
        rank < poll.options.length
    );

    if (!validIndices) {
      return res.status(400).send({
        error: "Invalid ranking indices",
      });
    }

    // Check for duplicates
    const uniqueRankings = [...new Set(rankings)];
    if (uniqueRankings.length !== rankings.length) {
      return res.status(400).send({
        error: "Rankings cannot contain duplicates",
      });
    }

    // Get voter ID if authenticated (optional)
    const voterId = req.user?.id || null;

    const ballot = await Ballot.create({
      pollId,
      rankings,
      voterId,
    });

    res.status(201).send({
      message: "Ballot submitted successfully",
      ballot: {
        id: ballot.id,
        pollId: ballot.pollId,
        createdAt: ballot.createdAt,
      },
    });
  } catch (error) {
    console.error("Error submitting ballot:", error);
    res.status(500).send({ error: "Failed to submit ballot" });
  }
});

// Get results for a poll (authenticated, owner only, or if poll is closed)
router.get("/poll/:pollId/results", optionalAuth, async (req, res) => {
  try {
    const { pollId } = req.params;

    const poll = await Poll.findByPk(pollId);

    if (!poll) {
      return res.status(404).send({ error: "Poll not found" });
    }

    // Check if user is the creator or if poll is closed
    const isOwner = req.user && poll.creatorId === req.user.id;
    const isClosed = poll.isClosed;

    if (!isOwner && !isClosed) {
      return res.status(403).send({
        error: "Results are only available to poll creator or after poll is closed",
      });
    }

    const ballots = await Ballot.findAll({
      where: { pollId },
    });

    if (ballots.length === 0) {
      return res.send({
        poll: {
          id: poll.id,
          title: poll.title,
          options: poll.options,
        },
        totalBallots: 0,
        results: null,
        message: "No ballots submitted yet",
      });
    }

    // Calculate results using instant runoff voting
    const results = calculateInstantRunoff(poll.options, ballots);

    res.send({
      poll: {
        id: poll.id,
        title: poll.title,
        options: poll.options,
        isClosed: poll.isClosed,
      },
      totalBallots: ballots.length,
      results,
    });
  } catch (error) {
    console.error("Error fetching results:", error);
    res.status(500).send({ error: "Failed to fetch results" });
  }
});

// Instant Runoff Voting Algorithm
function calculateInstantRunoff(options, ballots) {
  const rounds = [];
  let activeOptions = options.map((_, index) => index);
  let currentBallots = ballots.map((b) => [...b.rankings]);

  let roundNumber = 1;

  while (activeOptions.length > 1) {
    // Count first-choice votes for each active option
    const voteCounts = new Map();
    activeOptions.forEach((optionIndex) => {
      voteCounts.set(optionIndex, 0);
    });

    currentBallots.forEach((ballot) => {
      // Find the first choice that is still active
      for (const choice of ballot) {
        if (activeOptions.includes(choice)) {
          voteCounts.set(choice, voteCounts.get(choice) + 1);
          break;
        }
      }
    });

    const totalVotes = Array.from(voteCounts.values()).reduce(
      (sum, count) => sum + count,
      0
    );

    // Calculate percentages
    const percentages = new Map();
    activeOptions.forEach((optionIndex) => {
      const count = voteCounts.get(optionIndex);
      percentages.set(optionIndex, (count / totalVotes) * 100);
    });

    // Check if any option has majority (>50%)
    let winner = null;
    for (const [optionIndex, percentage] of percentages.entries()) {
      if (percentage > 50) {
        winner = optionIndex;
        break;
      }
    }

    const round = {
      roundNumber,
      voteCounts: Object.fromEntries(
        activeOptions.map((idx) => [idx, voteCounts.get(idx)])
      ),
      percentages: Object.fromEntries(
        activeOptions.map((idx) => [idx, percentages.get(idx)])
      ),
      activeOptions: [...activeOptions],
    };

    if (winner !== null) {
      round.winner = winner;
      rounds.push(round);
      break;
    }

    // Find the option(s) with the fewest votes
    const minVotes = Math.min(...Array.from(voteCounts.values()));
    const eliminated = activeOptions.filter(
      (optionIndex) => voteCounts.get(optionIndex) === minVotes
    );

    // If all remaining options are tied, break the tie (use first one)
    if (eliminated.length === activeOptions.length) {
      round.winner = activeOptions[0];
      rounds.push(round);
      break;
    }

    round.eliminated = eliminated;
    rounds.push(round);

    // Remove eliminated options
    activeOptions = activeOptions.filter(
      (optionIndex) => !eliminated.includes(optionIndex)
    );

    // Remove eliminated options from ballots
    currentBallots = currentBallots.map((ballot) =>
      ballot.filter((choice) => activeOptions.includes(choice))
    );

    roundNumber++;
  }

  // If only one option remains, it's the winner
  if (activeOptions.length === 1 && rounds.length > 0) {
    const lastRound = rounds[rounds.length - 1];
    if (!lastRound.winner) {
      lastRound.winner = activeOptions[0];
    }
  }

  return {
    rounds,
    winner: rounds[rounds.length - 1]?.winner ?? null,
    winnerOption: rounds[rounds.length - 1]?.winner !== null
      ? options[rounds[rounds.length - 1].winner]
      : null,
  };
}

module.exports = router;

