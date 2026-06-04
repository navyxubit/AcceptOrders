import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import EscrowProgress from "@/components/ui/EscrowProgress";

const stages = [
  { ratio: 0.4, label: "Stage 1", status: "released" as const, amount: 400 },
  { ratio: 0.3, label: "Stage 2", status: "held" as const, amount: 300 },
  { ratio: 0.2, label: "Stage 3", status: "pending" as const, amount: 200 },
  { ratio: 0.1, label: "Final", status: "pending" as const, amount: 100 },
];

describe("EscrowProgress", () => {
  it("renders total amount", () => {
    render(<EscrowProgress stages={stages} totalAmount={1000} />);
    expect(screen.getByText("¥1,000")).toBeInTheDocument();
  });

  it("renders stage labels", () => {
    render(<EscrowProgress stages={stages} totalAmount={1000} />);
    expect(screen.getByText("Stage 1")).toBeInTheDocument();
    expect(screen.getByText("Stage 2")).toBeInTheDocument();
    expect(screen.getByText("Final")).toBeInTheDocument();
  });

  it("renders progress count", () => {
    render(<EscrowProgress stages={stages} totalAmount={1000} />);
    expect(screen.getByText("1 of 4 stages released")).toBeInTheDocument();
  });

  it("renders commission when provided", () => {
    render(<EscrowProgress stages={stages} totalAmount={1000} commission={50} />);
    expect(screen.getByText(/Commission:/)).toBeInTheDocument();
    expect(screen.getByText(/50/)).toBeInTheDocument();
  });

  it("renders stage percentages", () => {
    render(<EscrowProgress stages={stages} totalAmount={1000} />);
    expect(screen.getByText("40%")).toBeInTheDocument();
    expect(screen.getByText("30%")).toBeInTheDocument();
  });

  it("renders USD currency when specified", () => {
    render(<EscrowProgress stages={stages} totalAmount={1000} currency="$" />);
    expect(screen.getByText("$1,000")).toBeInTheDocument();
  });
});
