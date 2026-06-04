import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Rating from "@/components/ui/Rating";

describe("Rating", () => {
  it("renders 5 stars", () => {
    render(<Rating value={3} showValue={false} />);
    // 3 filled + 2 empty
    const stars = document.querySelectorAll("svg");
    expect(stars.length).toBe(5);
  });

  it("shows numeric value by default", () => {
    render(<Rating value={4.5} />);
    expect(screen.getByText("4.5")).toBeInTheDocument();
  });

  it("hides numeric value when showValue is false", () => {
    render(<Rating value={4.0} showValue={false} />);
    expect(screen.queryByText("4.0")).not.toBeInTheDocument();
  });

  it("shows review count when provided", () => {
    render(<Rating value={4.9} count={112} />);
    expect(screen.getByText("(112)")).toBeInTheDocument();
  });

  it("renders sm size correctly", () => {
    render(<Rating value={4.0} size="sm" showValue={false} />);
    const stars = document.querySelectorAll("svg");
    stars.forEach((s) => {
      expect(s).toHaveClass("w-3.5");
    });
  });
});
