import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../shared";
import "./PollListStyles.css";

const PollList = () => {
  const [polls, setPolls] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPolls();
  }, []);

  const fetchPolls = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_URL}/api/polls`, {
        withCredentials: true,
      });
      setPolls(response.data.polls);
      setError(null);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        setError("Failed to load polls");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublish = async (pollId) => {
    try {
      await axios.put(
        `${API_URL}/api/polls/${pollId}/publish`,
        {},
        { withCredentials: true }
      );
      fetchPolls();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to publish poll");
    }
  };

  const handleClose = async (pollId) => {
    try {
      await axios.put(
        `${API_URL}/api/polls/${pollId}/close`,
        {},
        { withCredentials: true }
      );
      fetchPolls();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to close poll");
    }
  };

  const copyShareLink = (shareLink) => {
    const fullUrl = `${window.location.origin}/vote/${shareLink}`;
    navigator.clipboard.writeText(fullUrl);
    alert("Share link copied to clipboard!");
  };

  if (isLoading) {
    return (
      <div className="poll-list-container">
        <div className="loading">Loading polls...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="poll-list-container">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="poll-list-container">
      <div className="poll-list-header">
        <h2>My Polls</h2>
        <button
          onClick={() => navigate("/polls/create")}
          className="create-poll-btn"
        >
          + Create New Poll
        </button>
      </div>

      {polls.length === 0 ? (
        <div className="empty-state">
          <p>You haven't created any polls yet.</p>
          <button
            onClick={() => navigate("/polls/create")}
            className="create-poll-btn"
          >
            Create Your First Poll
          </button>
        </div>
      ) : (
        <div className="polls-grid">
          {polls.map((poll) => (
            <div key={poll.id} className="poll-card">
              <h3>{poll.title}</h3>
              {poll.description && <p className="poll-description">{poll.description}</p>}
              <div className="poll-info">
                <span className={`status-badge ${poll.isPublished ? "published" : "draft"}`}>
                  {poll.isPublished ? "Published" : "Draft"}
                </span>
                {poll.isClosed && (
                  <span className="status-badge closed">Closed</span>
                )}
              </div>
              <div className="poll-options-preview">
                <strong>Options:</strong> {poll.options.join(", ")}
              </div>
              <div className="poll-actions">
                <button
                  onClick={() => navigate(`/polls/${poll.id}`)}
                  className="action-btn view-btn"
                >
                  View
                </button>
                {poll.isPublished && !poll.isClosed && (
                  <>
                    <button
                      onClick={() => copyShareLink(poll.shareLink)}
                      className="action-btn share-btn"
                    >
                      Copy Link
                    </button>
                    <button
                      onClick={() => handleClose(poll.id)}
                      className="action-btn close-btn"
                    >
                      Close
                    </button>
                  </>
                )}
                {!poll.isPublished && (
                  <button
                    onClick={() => handlePublish(poll.id)}
                    className="action-btn publish-btn"
                  >
                    Publish
                  </button>
                )}
                {poll.isClosed && (
                  <button
                    onClick={() => navigate(`/polls/${poll.id}/results`)}
                    className="action-btn results-btn"
                  >
                    View Results
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PollList;

