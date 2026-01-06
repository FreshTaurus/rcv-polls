import React from "react";
import { useNavigate } from "react-router-dom";
import "./HomeStyles.css";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home">
      <h1>Ranked Choice Voting</h1>
      <p className="subtitle">
        Create polls, collect ranked votes, and see instant runoff results
      </p>
      <div className="home-actions">
        <button
          onClick={() => navigate("/polls")}
          className="primary-btn"
        >
          My Polls
        </button>
        <button
          onClick={() => navigate("/polls/create")}
          className="secondary-btn"
        >
          Create New Poll
        </button>
      </div>
      <div className="home-info">
        <h2>How it works</h2>
        <ol>
          <li>Create a poll with multiple options</li>
          <li>Publish your poll to get a shareable link</li>
          <li>Voters rank their choices using the share link</li>
          <li>Close the poll to see instant runoff voting results</li>
        </ol>
      </div>
    </div>
  );
};

export default Home;
