const express = require("express");
const router = express.Router();
const { Poll, Ballot } = require("../database");
const { authenticateJWT } = require("../auth");

// Create a new poll (authenticated)
router.post("/", authenticateJWT, async (req, res) => {
  try {
    const { title, description, options } = req.body;

    if (!title || !options || !Array.isArray(options)) {
      return res.status(400).send({
        error: "Title and options (array) are required",
      });
    }

    if (options.length < 2) {
      return res.status(400).send({
        error: "Poll must have at least 2 options",
      });
    }

    if (options.length > 20) {
      return res.status(400).send({
        error: "Poll cannot have more than 20 options",
      });
    }

    // Validate that all options are non-empty strings
    const validOptions = options.filter(
      (opt) => typeof opt === "string" && opt.trim().length > 0
    );

    if (validOptions.length !== options.length) {
      return res.status(400).send({
        error: "All options must be non-empty strings",
      });
    }

    // Remove duplicates
    const uniqueOptions = [...new Set(validOptions.map((opt) => opt.trim()))];

    if (uniqueOptions.length < 2) {
      return res.status(400).send({
        error: "Poll must have at least 2 unique options",
      });
    }

    const poll = await Poll.create({
      title: title.trim(),
      description: description?.trim() || null,
      options: uniqueOptions,
      creatorId: req.user.id,
    });

    res.status(201).send({
      message: "Poll created successfully",
      poll: {
        id: poll.id,
        title: poll.title,
        description: poll.description,
        options: poll.options,
        isPublished: poll.isPublished,
        isClosed: poll.isClosed,
        shareLink: poll.shareLink,
        createdAt: poll.createdAt,
      },
    });
  } catch (error) {
    console.error("Error creating poll:", error);
    res.status(500).send({ error: "Failed to create poll" });
  }
});

// Get all polls for the authenticated user
router.get("/", authenticateJWT, async (req, res) => {
  try {
    const polls = await Poll.findAll({
      where: { creatorId: req.user.id },
      order: [["createdAt", "DESC"]],
    });

    res.send({
      polls: polls.map((poll) => ({
        id: poll.id,
        title: poll.title,
        description: poll.description,
        options: poll.options,
        isPublished: poll.isPublished,
        isClosed: poll.isClosed,
        shareLink: poll.shareLink,
        createdAt: poll.createdAt,
        updatedAt: poll.updatedAt,
      })),
    });
  } catch (error) {
    console.error("Error fetching polls:", error);
    res.status(500).send({ error: "Failed to fetch polls" });
  }
});

// Get a single poll by ID (authenticated, owner only)
router.get("/:id", authenticateJWT, async (req, res) => {
  try {
    const poll = await Poll.findOne({
      where: {
        id: req.params.id,
        creatorId: req.user.id,
      },
    });

    if (!poll) {
      return res.status(404).send({ error: "Poll not found" });
    }

    res.send({
      poll: {
        id: poll.id,
        title: poll.title,
        description: poll.description,
        options: poll.options,
        isPublished: poll.isPublished,
        isClosed: poll.isClosed,
        shareLink: poll.shareLink,
        createdAt: poll.createdAt,
        updatedAt: poll.updatedAt,
      },
    });
  } catch (error) {
    console.error("Error fetching poll:", error);
    res.status(500).send({ error: "Failed to fetch poll" });
  }
});

// Get poll by share link (public, no auth required)
router.get("/share/:shareLink", async (req, res) => {
  try {
    const poll = await Poll.findOne({
      where: { shareLink: req.params.shareLink },
    });

    if (!poll) {
      return res.status(404).send({ error: "Poll not found" });
    }

    if (!poll.isPublished) {
      return res.status(403).send({ error: "Poll is not published" });
    }

    res.send({
      poll: {
        id: poll.id,
        title: poll.title,
        description: poll.description,
        options: poll.options,
        isClosed: poll.isClosed,
        shareLink: poll.shareLink,
      },
    });
  } catch (error) {
    console.error("Error fetching poll by share link:", error);
    res.status(500).send({ error: "Failed to fetch poll" });
  }
});

// Publish a poll (authenticated, owner only)
router.put("/:id/publish", authenticateJWT, async (req, res) => {
  try {
    const poll = await Poll.findOne({
      where: {
        id: req.params.id,
        creatorId: req.user.id,
      },
    });

    if (!poll) {
      return res.status(404).send({ error: "Poll not found" });
    }

    if (poll.isClosed) {
      return res.status(400).send({ error: "Cannot publish a closed poll" });
    }

    poll.isPublished = true;
    await poll.save();

    res.send({
      message: "Poll published successfully",
      poll: {
        id: poll.id,
        title: poll.title,
        isPublished: poll.isPublished,
        shareLink: poll.shareLink,
      },
    });
  } catch (error) {
    console.error("Error publishing poll:", error);
    res.status(500).send({ error: "Failed to publish poll" });
  }
});

// Close a poll (authenticated, owner only)
router.put("/:id/close", authenticateJWT, async (req, res) => {
  try {
    const poll = await Poll.findOne({
      where: {
        id: req.params.id,
        creatorId: req.user.id,
      },
    });

    if (!poll) {
      return res.status(404).send({ error: "Poll not found" });
    }

    if (!poll.isPublished) {
      return res.status(400).send({ error: "Cannot close an unpublished poll" });
    }

    poll.isClosed = true;
    await poll.save();

    res.send({
      message: "Poll closed successfully",
      poll: {
        id: poll.id,
        title: poll.title,
        isClosed: poll.isClosed,
      },
    });
  } catch (error) {
    console.error("Error closing poll:", error);
    res.status(500).send({ error: "Failed to close poll" });
  }
});

module.exports = router;

