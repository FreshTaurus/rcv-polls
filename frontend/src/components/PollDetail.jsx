import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../shared";
import "./PollDetailStyles.css";

const PollDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [poll, setPoll] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPoll();
  }, [id]);

  const fetchPoll = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_URL}/api/polls/${id}`, {
        withCredentials: true,
      });
      setPoll(response.data.poll);
      setError(null);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else if (err.response?.status === 404) {
        setError("Poll not found");
      } else {
        setError("Failed to load poll");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublish = async () => {
    try {
      await axios.put(
        `${API_URL}/api/polls/${id}/publish`,
        {},
        { withCredentials: true }
      );
      fetchPoll();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to publish poll");
    }
  };

  const handleClose = async () => {
    try {
      await axios.put(
        `${API_URL}/api/polls/${id}/close`,
        {},
        { withCredentials: true }
      );
      fetchPoll();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to close poll");
    }
  };

  const copyShareLink = () => {
    const fullUrl = `${window.location.origin}/vote/${poll.shareLink}`;
    navigator.clipboard.writeText(fullUrl);
    alert("Share link copied to clipboard!");
  };

  if (isLoading) {
    return (
      <div className="poll-detail-container">
        <div className="loading">Loading poll...</div>
      </div>
    );
  }

  if (error || !poll) {
    return (
      <div className="poll-detail-container">
        <div className="error-message">{error || "Poll not found"}</div>
        <button onClick={() => navigate("/")} className="back-btn">
          Go Home
        </button>
      </div>
    );
  }

  return (
    <div className="poll-detail-container">
      <div className="poll-detail">
        <div className="poll-header">
          <h2>{poll.title}</h2>
          <div className="status-badges">
            <span className={`status-badge ${poll.isPublished ? "published" : "draft"}`}>
              {poll.isPublished ? "Published" : "Draft"}
            </span>
            {poll.isClosed && (
              <span className="status-badge closed">Closed</span>
            )}
          </div>
        </div>

        {poll.description && (
          <p className="poll-description">{poll.description}</p>
        )}

        <div className="poll-options-section">
          <h3>Options</h3>
          <ul className="options-list">
            {poll.options.map((option, index) => (
              <li key={index}>{option}</li>
            ))}
          </ul>
        </div>

        {poll.isPublished && (
          <div className="share-section">
            <h3>Share Link</h3>
            <div className="share-link-container">
              <input
                type="text"
                readOnly
                value={`${window.location.origin}/vote/${poll.shareLink}`}
                className="share-link-input"
              />
              <button onClick={copyShareLink} className="copy-btn">
                Copy
              </button>
            </div>
          </div>
        )}

        <div className="poll-actions">
          {!poll.isPublished && (
            <button onClick={handlePublish} className="action-btn publish-btn">
              Publish Poll
            </button>
          )}
          {poll.isPublished && !poll.isClosed && (
            <button onClick={handleClose} className="action-btn close-btn">
              Close Poll
            </button>
          )}
          {poll.isClosed && (
            <button
              onClick={() => navigate(`/polls/${id}/results`)}
              className="action-btn results-btn"
            >
              View Results
            </button>
          )}
          <button onClick={() => navigate("/")} className="action-btn back-btn">
            Back to My Polls
          </button>
        </div>
      </div>
    </div>
  );
};

export default PollDetail;

