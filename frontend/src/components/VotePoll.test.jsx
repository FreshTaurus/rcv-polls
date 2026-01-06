import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import VotePoll from "./VotePoll";

jest.mock("axios");
const mockedAxios = axios;
const mockedNavigate = jest.fn();
const mockedParams = { shareLink: "abc123" };

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockedNavigate,
  useParams: () => mockedParams,
}));

const renderWithRouter = (component) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe("VotePoll", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders loading state initially", () => {
    mockedAxios.get.mockImplementation(() => new Promise(() => {}));

    renderWithRouter(<VotePoll />);

    expect(screen.getByText("Loading poll...")).toBeInTheDocument();
  });

  it("renders poll information when loaded", async () => {
    const mockPoll = {
      id: 1,
      title: "Test Poll",
      description: "Test Description",
      options: ["Option A", "Option B", "Option C"],
      isClosed: false,
      shareLink: "abc123",
    };

    mockedAxios.get.mockResolvedValueOnce({
      data: { poll: mockPoll },
    });

    renderWithRouter(<VotePoll />);

    await waitFor(() => {
      expect(screen.getByText("Test Poll")).toBeInTheDocument();
      expect(screen.getByText("Test Description")).toBeInTheDocument();
      expect(screen.getByText("Option A")).toBeInTheDocument();
      expect(screen.getByText("Option B")).toBeInTheDocument();
      expect(screen.getByText("Option C")).toBeInTheDocument();
    });
  });

  it("shows closed message when poll is closed", async () => {
    const mockPoll = {
      id: 1,
      title: "Test Poll",
      options: ["Option A", "Option B"],
      isClosed: true,
      shareLink: "abc123",
    };

    mockedAxios.get.mockResolvedValueOnce({
      data: { poll: mockPoll },
    });

    renderWithRouter(<VotePoll />);

    await waitFor(() => {
      expect(
        screen.getByText("This poll is closed. Voting is no longer available.")
      ).toBeInTheDocument();
    });
  });

  it("allows ranking options", async () => {
    const mockPoll = {
      id: 1,
      title: "Test Poll",
      options: ["Option A", "Option B"],
      isClosed: false,
      shareLink: "abc123",
    };

    mockedAxios.get.mockResolvedValueOnce({
      data: { poll: mockPoll },
    });

    renderWithRouter(<VotePoll />);

    await waitFor(() => {
      const selects = screen.getAllByRole("combobox");
      expect(selects.length).toBe(2);
    });
  });

  it("submits ballot with rankings", async () => {
    const mockPoll = {
      id: 1,
      title: "Test Poll",
      options: ["Option A", "Option B"],
      isClosed: false,
      shareLink: "abc123",
    };

    mockedAxios.get.mockResolvedValueOnce({
      data: { poll: mockPoll },
    });

    mockedAxios.post.mockResolvedValueOnce({
      data: { message: "Ballot submitted successfully" },
    });

    renderWithRouter(<VotePoll />);

    await waitFor(() => {
      const selects = screen.getAllByRole("combobox");
      fireEvent.change(selects[0], { target: { value: "1" } });
      fireEvent.change(selects[1], { target: { value: "2" } });
    });

    const submitBtn = screen.getByText("Submit Vote");
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining("/api/ballots"),
        {
          pollId: 1,
          rankings: [0, 1],
        },
        { withCredentials: true }
      );
    });
  });
});

