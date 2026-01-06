import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../shared";
import "./ResultsStyles.css";

const Results = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState(null);
  const [poll, setPoll] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchResults();
  }, [id]);

  const fetchResults = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${API_URL}/api/ballots/poll/${id}/results`,
        {
          withCredentials: true,
        }
      );
      setPoll(response.data.poll);
      if (response.data.results) {
        setResults({
          ...response.data.results,
          totalBallots: response.data.totalBallots,
        });
      } else {
        setResults(null);
      }
      setError(null);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else if (err.response?.status === 403) {
        setError(
          "Results are only available to poll creator or after poll is closed"
        );
      } else if (err.response?.status === 404) {
        setError("Poll not found");
      } else {
        setError("Failed to load results");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="results-container">
        <div className="loading">Loading results...</div>
      </div>
    );
  }

  if (error || !poll) {
    return (
      <div className="results-container">
        <div className="error-message">{error || "Poll not found"}</div>
        <button onClick={() => navigate("/")} className="back-btn">
          Go Home
        </button>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="results-container">
        <div className="results-content">
          <h2>{poll.title}</h2>
          <p className="no-results">No ballots submitted yet.</p>
          <button onClick={() => navigate("/")} className="back-btn">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="results-container">
      <div className="results-content">
        <h2>{poll.title}</h2>
        <div className="results-summary">
          <p className="total-ballots">
            Total Ballots: <strong>{results.totalBallots || 0}</strong>
          </p>
          {results.winner !== null && (
            <div className="winner-section">
              <h3>Winner</h3>
              <div className="winner-option">
                {poll.options[results.winner]}
              </div>
            </div>
          )}
        </div>

        <div className="rounds-section">
          <h3>Voting Rounds</h3>
          {results.rounds.map((round, index) => (
            <div key={index} className="round">
              <h4>Round {round.roundNumber}</h4>
              <div className="round-results">
                {round.activeOptions.map((optionIndex) => {
                  const voteCount = round.voteCounts[optionIndex];
                  const percentage = round.percentages[optionIndex];
                  const isWinner = round.winner === optionIndex;
                  const isEliminated = round.eliminated?.includes(optionIndex);

                  return (
                    <div
                      key={optionIndex}
                      className={`result-item ${isWinner ? "winner" : ""} ${
                        isEliminated ? "eliminated" : ""
                      }`}
                    >
                      <div className="option-name">
                        {poll.options[optionIndex]}
                        {isWinner && <span className="winner-badge">Winner</span>}
                        {isEliminated && (
                          <span className="eliminated-badge">Eliminated</span>
                        )}
                      </div>
                      <div className="vote-stats">
                        <span className="vote-count">{voteCount} votes</span>
                        <span className="percentage">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="vote-bar-container">
                        <div
                          className="vote-bar"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="results-actions">
          <button onClick={() => navigate("/")} className="back-btn">
            Back to My Polls
          </button>
        </div>
      </div>
    </div>
  );
};

export default Results;

