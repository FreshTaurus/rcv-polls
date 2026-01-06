import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import PollList from "./PollList";

jest.mock("axios");
const mockedAxios = axios;
const mockedNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockedNavigate,
}));

const renderWithRouter = (component) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe("PollList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders loading state initially", () => {
    mockedAxios.get.mockImplementation(() => new Promise(() => {}));

    renderWithRouter(<PollList />);

    expect(screen.getByText("Loading polls...")).toBeInTheDocument();
  });

  it("renders empty state when no polls exist", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { polls: [] },
    });

    renderWithRouter(<PollList />);

    await waitFor(() => {
      expect(
        screen.getByText("You haven't created any polls yet.")
      ).toBeInTheDocument();
    });
  });

  it("renders list of polls", async () => {
    const mockPolls = [
      {
        id: 1,
        title: "Test Poll 1",
        description: "Description 1",
        options: ["Option A", "Option B"],
        isPublished: true,
        isClosed: false,
        shareLink: "abc123",
      },
      {
        id: 2,
        title: "Test Poll 2",
        description: null,
        options: ["Option X", "Option Y"],
        isPublished: false,
        isClosed: false,
        shareLink: "def456",
      },
    ];

    mockedAxios.get.mockResolvedValueOnce({
      data: { polls: mockPolls },
    });

    renderWithRouter(<PollList />);

    await waitFor(() => {
      expect(screen.getByText("Test Poll 1")).toBeInTheDocument();
      expect(screen.getByText("Test Poll 2")).toBeInTheDocument();
    });
  });

  it("shows create poll button", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { polls: [] },
    });

    renderWithRouter(<PollList />);

    await waitFor(() => {
      expect(screen.getByText("Create Your First Poll")).toBeInTheDocument();
    });
  });
});

