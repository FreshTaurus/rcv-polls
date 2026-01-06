import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import CreatePoll from "./CreatePoll";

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

describe("CreatePoll", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the create poll form", () => {
    renderWithRouter(<CreatePoll />);

    expect(screen.getByText("Create New Poll")).toBeInTheDocument();
    expect(screen.getByLabelText("Poll Title *")).toBeInTheDocument();
    expect(screen.getByLabelText("Description (optional)")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Option 1")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Option 2")).toBeInTheDocument();
  });

  it("allows adding more options", () => {
    renderWithRouter(<CreatePoll />);

    const addOptionBtn = screen.getByText("+ Add Option");
    fireEvent.click(addOptionBtn);

    expect(screen.getByPlaceholderText("Option 3")).toBeInTheDocument();
  });

  it("allows removing options when there are more than 2", () => {
    renderWithRouter(<CreatePoll />);

    const addOptionBtn = screen.getByText("+ Add Option");
    fireEvent.click(addOptionBtn);

    const removeButtons = screen.getAllByText("Remove");
    expect(removeButtons.length).toBeGreaterThan(0);

    fireEvent.click(removeButtons[0]);
    expect(screen.queryByPlaceholderText("Option 3")).not.toBeInTheDocument();
  });

  it("validates required fields", async () => {
    renderWithRouter(<CreatePoll />);

    const submitBtn = screen.getByText("Create Poll");
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Title is required")).toBeInTheDocument();
    });
  });

  it("submits the form with valid data", async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        poll: {
          id: 1,
          title: "Test Poll",
          shareLink: "abc123",
        },
      },
    });

    renderWithRouter(<CreatePoll />);

    fireEvent.change(screen.getByLabelText("Poll Title *"), {
      target: { value: "Test Poll" },
    });
    fireEvent.change(screen.getByPlaceholderText("Option 1"), {
      target: { value: "Option A" },
    });
    fireEvent.change(screen.getByPlaceholderText("Option 2"), {
      target: { value: "Option B" },
    });

    const submitBtn = screen.getByText("Create Poll");
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining("/api/polls"),
        {
          title: "Test Poll",
          description: null,
          options: ["Option A", "Option B"],
        },
        { withCredentials: true }
      );
    });
  });
});

