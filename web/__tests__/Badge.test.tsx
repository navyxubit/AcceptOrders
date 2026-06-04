import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Badge from "@/components/ui/Badge";

describe("Badge", () => {
  it("renders the label text", () => {
    render(<Badge label="Open" />);
    expect(screen.getByText("Open")).toBeInTheDocument();
  });

  it("applies custom className", () => {
    render(<Badge label="Test" className="bg-red-500" />);
    const badge = screen.getByText("Test");
    expect(badge).toHaveClass("bg-red-500");
    expect(badge).toHaveClass("rounded-full");
  });

  it("renders solid variant by default", () => {
    render(<Badge label="Solid" />);
    const badge = screen.getByText("Solid");
    expect(badge).not.toHaveClass("border");
  });

  it("renders outline variant with border", () => {
    render(<Badge label="Outline" variant="outline" />);
    const badge = screen.getByText("Outline");
    expect(badge).toHaveClass("border");
  });
});
