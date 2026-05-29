import Link from "next/link";
import {
  ArrowLeftIcon,
  ClockIcon,
  UserGroupIcon,
  CalendarIcon,
  TagIcon,
  ShieldCheckIcon,
  DocumentTextIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import Badge from "@/components/ui/Badge";
import Rating from "@/components/ui/Rating";
import EscrowProgress from "@/components/ui/EscrowProgress";

// Mock Escrow stages for 4321 pattern
const escrowStages = [
  {
    ratio: 0.4,
    label: "Stage 1",
    status: "released" as const,
    amount: 380,
  },
  {
    ratio: 0.3,
    label: "Stage 2",
    status: "held" as const,
    amount: 285,
  },
  {
    ratio: 0.2,
    label: "Stage 3",
    status: "pending" as const,
    amount: 190,
  },
  {
    ratio: 0.1,
    label: "Final",
    status: "pending" as const,
    amount: 95,
  },
];

const bids = [
  {
    id: "B001",
    freelancerName: "Alex Chen",
    freelancerLevel: 7,
    creditScore: 92,
    bidAmount: 950,
    durationDays: 10,
    proposal:
      "5+ years in logo design. Created brands for 50+ startups. Will deliver 3 concepts with unlimited revisions. Portfolio: dribbble.com/alexchen",
    completedTasks: 128,
    rating: 4.9,
    reviewCount: 112,
  },
  {
    id: "B002",
    freelancerName: "Sarah Kim",
    freelancerLevel: 5,
    creditScore: 85,
    bidAmount: 1100,
    durationDays: 14,
    proposal:
      "Senior brand designer with experience in e-commerce. I understand your target audience and will create a modern, conversion-focused logo.",
    completedTasks: 67,
    rating: 4.7,
    reviewCount: 58,
  },
  {
    id: "B003",
    freelancerName: "Mike Johnson",
    freelancerLevel: 3,
    creditScore: 78,
    bidAmount: 800,
    durationDays: 7,
    proposal:
      "Fast turnaround. Clean and professional logo design. I specialize in minimalist brand identities.",
    completedTasks: 31,
    rating: 4.5,
    reviewCount: 26,
  },
];

export default function TaskDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <>
      <Navbar />

      <main className="flex-1 bg-surface-muted">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link
              href="/tasks"
              className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-primary transition-colors duration-200"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Back to tasks
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Task header */}
              <div className="bg-white rounded-card p-6 shadow-card">
                <div className="flex items-start justify-between mb-4">
                  <Badge
                    label="UI Design"
                    className="bg-primary-subtle text-primary"
                  />
                  <Badge
                    label="Open"
                    className="bg-success-light text-success-dark"
                  />
                </div>

                <h1 className="text-2xl font-bold text-text-primary leading-tight">
                  Modern E-commerce Logo Design with Brand Guidelines
                </h1>

                <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-text-secondary">
                  <span className="flex items-center gap-1.5">
                    <CalendarIcon className="w-4 h-4" />
                    Posted 2 hours ago
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ClockIcon className="w-4 h-4" />
                    Bidding ends in 13 days
                  </span>
                  <span className="flex items-center gap-1.5">
                    <UserGroupIcon className="w-4 h-4" />
                    3 bids received
                  </span>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <span className="text-3xl font-bold text-cta tabular-nums">
                    ¥1,000
                  </span>
                  <span className="text-sm text-text-secondary">
                    Fixed price · 4321 release
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-4 flex-wrap">
                  {["Logo Design", "E-commerce", "Minimalist", "Branding"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 text-xs text-text-secondary bg-slate-100 px-2.5 py-1 rounded-full"
                      >
                        <TagIcon className="w-3 h-3" />
                        {tag}
                      </span>
                    )
                  )}
                </div>
              </div>

              {/* Task description */}
              <div className="bg-white rounded-card p-6 shadow-card">
                <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <DocumentTextIcon className="w-5 h-5 text-text-secondary" />
                  Task Description
                </h2>
                <div className="prose prose-sm max-w-none text-text-secondary leading-relaxed space-y-3">
                  <p>
                    We are launching a new e-commerce brand called
                    &quot;EcoCart&quot; and need a modern, clean logo design.
                    The brand focuses on sustainable shopping.
                  </p>
                  <h3 className="text-sm font-semibold text-text-primary">
                    Requirements:
                  </h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Logo + horizontal wordmark variant</li>
                    <li>Brand color palette (3-5 colors)</li>
                    <li>Typography recommendations</li>
                    <li>Source files in AI + PNG + SVG</li>
                    <li>Brand guidelines PDF (2-3 pages)</li>
                  </ul>
                  <h3 className="text-sm font-semibold text-text-primary">
                    Style Preference:
                  </h3>
                  <p>
                    Minimalist, modern, approachable. Avoid corporate/rigid
                    feel. Think &quot;friendly sustainability.&quot;
                  </p>
                </div>
              </div>

              {/* Escrow progress */}
              <div>
                <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <ShieldCheckIcon className="w-5 h-5 text-success" />
                  Escrow Status
                </h2>
                <EscrowProgress
                  stages={escrowStages}
                  totalAmount={1000}
                  commission={50}
                />
              </div>

              {/* Bids list */}
              <div>
                <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <ChatBubbleLeftRightIcon className="w-5 h-5 text-text-secondary" />
                  Bids ({bids.length})
                </h2>
                <div className="space-y-4">
                  {bids.map((bid) => (
                    <div
                      key={bid.id}
                      className="bg-white rounded-card p-6 shadow-card hover:shadow-card-hover transition-shadow duration-200"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-subtle rounded-full flex items-center justify-center">
                            <span className="text-sm font-semibold text-primary">
                              {bid.freelancerName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-text-primary">
                              {bid.freelancerName}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Rating
                                value={bid.rating}
                                size="sm"
                                showValue={false}
                              />
                              <span className="text-xs text-text-secondary">
                                ({bid.reviewCount} reviews)
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-cta tabular-nums">
                            ¥{bid.bidAmount.toLocaleString()}
                          </p>
                          <p className="text-xs text-text-secondary">
                            in {bid.durationDays} days
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-3 text-xs text-text-secondary">
                        <span>Level {bid.freelancerLevel}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full" />
                        <span>Credit {bid.creditScore}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full" />
                        <span>{bid.completedTasks} tasks done</span>
                      </div>

                      <p className="mt-3 text-sm text-text-secondary leading-relaxed line-clamp-3">
                        {bid.proposal}
                      </p>

                      <div className="mt-4 pt-4 border-t border-slate-100">
                        <button className="w-full py-2.5 bg-cta text-white font-semibold rounded-button hover:bg-cta-hover transition-colors duration-200 cursor-pointer shadow-sm">
                          Select This Bid
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-6">
              {/* Employer card */}
              <div className="bg-white rounded-card p-6 shadow-card">
                <h3 className="text-sm font-semibold text-text-primary mb-4">
                  About the Employer
                </h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center">
                    <span className="text-lg font-semibold text-text-secondary">
                      E
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-text-primary">
                      EcoCart Inc.
                    </p>
                    <p className="text-xs text-text-secondary">
                      Member since 2024
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center text-sm">
                  <div className="bg-surface-muted rounded-lg py-2">
                    <p className="font-semibold text-text-primary">12</p>
                    <p className="text-xs text-text-secondary">Tasks posted</p>
                  </div>
                  <div className="bg-surface-muted rounded-lg py-2">
                    <p className="font-semibold text-success">92%</p>
                    <p className="text-xs text-text-secondary">
                      Hire rate
                    </p>
                  </div>
                </div>
              </div>

              {/* Task info */}
              <div className="bg-white rounded-card p-6 shadow-card space-y-4">
                <h3 className="text-sm font-semibold text-text-primary">
                  Task Details
                </h3>
                {[
                  { label: "Task Type", value: "Bid" },
                  { label: "Order Type", value: "International" },
                  { label: "Category", value: "Design & Creative" },
                  {
                    label: "Required Level",
                    value: "Level 2+",
                  },
                  { label: "Release Pattern", value: "4321 (4 stages)" },
                  { label: "Delivery Deadline", value: "14 days" },
                  { label: "NDA Required", value: "No" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm text-text-secondary">
                      {row.label}
                    </span>
                    <span className="text-sm font-medium text-text-primary">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action */}
              <Link
                href={`/tasks/${params.id}/bid`}
                className="block w-full py-3.5 bg-cta text-white font-semibold text-center rounded-button hover:bg-cta-hover transition-colors duration-200 shadow-sm"
              >
                Place a Bid — ¥{1000 * 0.05} deposit
              </Link>
              <p className="text-xs text-text-muted text-center">
                5% bid deposit (¥50) will be frozen until bid is accepted or
                lost
              </p>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
