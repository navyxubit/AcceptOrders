import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TaskCard from "@/components/ui/TaskCard";

const defaultProps = {
  id: "T001",
  title: "Test Task Title",
  category: "UI Design",
  budget: 5000,
  bidCount: 8,
  deadline: "5 days left",
  status: "open" as const,
  employerName: "Test Employer",
  tags: ["React", "TypeScript", "Tailwind"],
};

describe("TaskCard", () => {
  it("renders task title", () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText("Test Task Title")).toBeInTheDocument();
  });

  it("renders category badge", () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText("UI Design")).toBeInTheDocument();
  });

  it("renders budget with ¥ symbol", () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText("¥5,000")).toBeInTheDocument();
  });

  it("renders bid count", () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText("8 bids")).toBeInTheDocument();
  });

  it("renders employer name", () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText("Test Employer")).toBeInTheDocument();
  });

  it("renders up to 3 tags", () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("Tailwind")).toBeInTheDocument();
  });

  it("renders open status badge", () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText("Open")).toBeInTheDocument();
  });

  it("links to task detail page", () => {
    render(<TaskCard {...defaultProps} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/tasks/T001");
  });

  it("renders in-progress status correctly", () => {
    render(<TaskCard {...defaultProps} status="in-progress" />);
    expect(screen.getByText("In Progress")).toBeInTheDocument();
  });

  it("renders completed status correctly", () => {
    render(<TaskCard {...defaultProps} status="completed" />);
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });
});
