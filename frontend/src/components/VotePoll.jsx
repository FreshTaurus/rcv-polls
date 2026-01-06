import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../shared";
import "./VotePollStyles.css";

const VotePoll = () => {
  const { shareLink } = useParams();
  const navigate = useNavigate();
  const [poll, setPoll] = useState(null);
  const [rankings, setRankings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Debug logging
  useEffect(() => {
    console.log("=== VotePoll Component Mounted ===");
    console.log("shareLink from URL params:", shareLink);
    console.log("API_URL:", API_URL);
    console.log("Current URL:", window.location.href);
  }, [shareLink]);

  useEffect(() => {
    if (shareLink) {
      fetchPoll();
    } else {
      setError("Invalid poll link");
      setIsLoading(false);
    }
  }, [shareLink]);

  const fetchPoll = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await axios.get(
        `${API_URL}/api/polls/share/${shareLink}`
      );
      setPoll(response.data.poll);
    } catch (err) {
      console.error("Error fetching poll:", err);
      if (err.response?.status === 404) {
        setError("Poll not found");
      } else if (err.response?.status === 403) {
        setError("This poll is not published yet");
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError("Failed to load poll. Please check your connection.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRankChange = (optionIndex, newRank) => {
    if (poll.isClosed) return;

    const newRankings = [...rankings];

    // Remove the option from its current rank if it exists
    const currentIndex = newRankings.indexOf(optionIndex);
    if (currentIndex !== -1) {
      newRankings.splice(currentIndex, 1);
    }

    // Insert at new position
    if (newRank === null) {
      // Remove ranking
      setRankings(newRankings);
    } else {
      // Insert at the specified position
      newRankings.splice(newRank - 1, 0, optionIndex);
      setRankings(newRankings);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rankings.length === 0) {
      setError("Please rank at least one option");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await axios.post(
        `${API_URL}/api/ballots`,
        {
          pollId: poll.id,
          rankings: rankings,
        },
        {
          withCredentials: true,
        }
      );

      setSuccess(true);
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (err) {
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError("Failed to submit ballot");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="vote-poll-container" style={{ padding: "2rem", textAlign: "center" }}>
        <div className="loading">Loading poll...</div>
        <p style={{ marginTop: "1rem", color: "#666" }}>Share Link: {shareLink || "none"}</p>
      </div>
    );
  }

  if (error && !poll) {
    return (
      <div className="vote-poll-container">
        <div className="error-message">{error}</div>
        <button onClick={() => navigate("/")} className="back-btn">
          Go Home
        </button>
      </div>
    );
  }

  if (!poll && !isLoading) {
    return (
      <div className="vote-poll-container" style={{ padding: "2rem" }}>
        <div className="error-message">
          <h2>Unable to load poll</h2>
          <p>Share Link: {shareLink || "not provided"}</p>
          <p>Please check the link and try again.</p>
        </div>
        <button onClick={() => navigate("/")} className="back-btn">
          Go Home
        </button>
      </div>
    );
  }

  if (poll.isClosed) {
    return (
      <div className="vote-poll-container">
        <div className="poll-closed">
          <h2>{poll.title}</h2>
          <p>This poll is closed. Voting is no longer available.</p>
          <button onClick={() => navigate("/")} className="back-btn">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="vote-poll-container">
        <div className="success-message">
          <h2>Thank you for voting!</h2>
          <p>Your ballot has been submitted successfully.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="vote-poll-container" style={{ minHeight: "100vh", padding: "2rem" }}>
      <div className="vote-poll-form">
        <h2>{poll.title}</h2>
        {poll.description && <p className="poll-description">{poll.description}</p>}

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="ranking-section">
            <h3>Rank your choices</h3>
            <p className="instructions">
              Drag options or use the dropdowns to rank your choices. Your first
              choice should be ranked 1, second choice ranked 2, and so on.
            </p>

            <div className="options-list">
              {poll.options.map((option, index) => {
                const currentRank = rankings.indexOf(index) + 1;
                return (
                  <div key={index} className="option-item">
                    <div className="option-content">
                      <span className="option-text">{option}</span>
                      <select
                        value={currentRank || ""}
                        onChange={(e) =>
                          handleRankChange(
                            index,
                            e.target.value ? parseInt(e.target.value) : null
                          )
                        }
                        className="rank-select"
                      >
                        <option value="">Not ranked</option>
                        {poll.options.map((_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1}
                          </option>
                        ))}
                      </select>
                    </div>
                    {currentRank > 0 && (
                      <span className="rank-badge">Rank {currentRank}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              disabled={isSubmitting || rankings.length === 0}
              className="submit-btn"
            >
              {isSubmitting ? "Submitting..." : "Submit Vote"}
            </button>
            <button
              type="button"
              onClick={() => setRankings([])}
              className="clear-btn"
            >
              Clear Rankings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VotePoll;

