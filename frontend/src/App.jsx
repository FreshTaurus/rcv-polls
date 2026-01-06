import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import "./AppStyles.css";
import NavBar from "./components/NavBar";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Home from "./components/Home";
import NotFound from "./components/NotFound";
import CreatePoll from "./components/CreatePoll";
import PollList from "./components/PollList";
import PollDetail from "./components/PollDetail";
import VotePoll from "./components/VotePoll";
import Results from "./components/Results";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import { API_URL, SOCKETS_URL, NODE_ENV } from "./shared";

// Initialize socket connection (optional, won't break app if it fails)
let socket = null;
try {
  // eslint-disable-next-line import/no-unresolved
  const { io } = require("socket.io-client");
  if (io && SOCKETS_URL) {
    socket = io(SOCKETS_URL, {
      withCredentials: NODE_ENV === "production",
      autoConnect: true,
    });
    
    socket.on("connect", () => {
      console.log("🔗 Connected to socket");
    });
    
    socket.on("connect_error", () => {
      // Silently fail - sockets are optional
    });
  }
} catch (error) {
  // Socket is optional, don't break the app
  console.warn("Socket not available (non-critical)");
}

const App = () => {
  const [user, setUser] = useState(null);

  const checkAuth = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/me`, {
        withCredentials: true,
      });
      setUser(response.data.user);
    } catch {
      console.log("Not authenticated");
      setUser(null);
    }
  };

  // Check authentication status on app load
  useEffect(() => {
    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      // Logout from our backend
      await axios.post(
        `${API_URL}/auth/logout`,
        {},
        {
          withCredentials: true,
        }
      );
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <ErrorBoundary>
      <div>
        <NavBar user={user} onLogout={handleLogout} />
        <div className="app">
          <Routes>
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/signup" element={<Signup setUser={setUser} />} />
          <Route exact path="/" element={<Home />} />
          <Route
            path="/polls"
            element={
              <ProtectedRoute>
                <PollList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/polls/create"
            element={
              <ProtectedRoute>
                <CreatePoll />
              </ProtectedRoute>
            }
          />
          <Route
            path="/polls/:id"
            element={
              <ProtectedRoute>
                <PollDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/polls/:id/results"
            element={
              <ProtectedRoute>
                <Results />
              </ProtectedRoute>
            }
          />
          <Route path="/vote/:shareLink" element={<VotePoll />} />
          <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>
    </ErrorBoundary>
  );
};

const Root = () => {
  return (
    <Router>
      <App />
    </Router>
  );
};

// Ensure root element exists before mounting
const rootElement = document.getElementById("root");
if (!rootElement) {
  console.error("❌ Root element not found! Make sure index.html has <div id='root'></div>");
} else {
  console.log("✅ Root element found, mounting React app...");
  const root = createRoot(rootElement);
  root.render(<Root />);
  console.log("✅ React app mounted successfully");
}
