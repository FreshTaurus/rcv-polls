import React from "react";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Home from "./Home";

const renderWithRouter = (component) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe("Home", () => {
  it("renders the welcome text and buttons", () => {
    renderWithRouter(<Home />);

    expect(screen.getByText("Ranked Choice Voting")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Create polls, collect ranked votes, and see instant runoff results"
      )
    ).toBeInTheDocument();
    expect(screen.getByText("My Polls")).toBeInTheDocument();
    expect(screen.getByText("Create New Poll")).toBeInTheDocument();
  });

  it("renders the how it works section", () => {
    renderWithRouter(<Home />);

    expect(screen.getByText("How it works")).toBeInTheDocument();
    expect(screen.getByText("Create a poll with multiple options")).toBeInTheDocument();
    expect(screen.getByText("Publish your poll to get a shareable link")).toBeInTheDocument();
  });
});
