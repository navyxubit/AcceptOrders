"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useTask, useBids, useAcceptBid, useEscrow } from "@/lib/api/hooks";
import {
  ArrowLeftIcon,
  ClockIcon,
  UserGroupIcon,
  CalendarIcon,
  TagIcon,
  ShieldCheckIcon,
  DocumentTextIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon as CheckSolid,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import Badge from "@/components/ui/Badge";
import Rating from "@/components/ui/Rating";
import EscrowProgress from "@/components/ui/EscrowProgress";

export default function TaskDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const t = useTranslations("tasks");
  const { data: task, isLoading, error } = useTask(params.id);
  const { data: bids = [], isLoading: bidsLoading } = useBids(params.id);
  const { data: escrowData } = useEscrow(params.id);
  const acceptBidMutation = useAcceptBid();
  const [acceptedBidId, setAcceptedBidId] = useState<string | null>(null);

  if (isLoading) {
    return <><Navbar /><main className="flex-1 bg-surface-muted flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></main><Footer /></>;
  }
  if (error || !task) {
    return <><Navbar /><main className="flex-1 bg-surface-muted flex items-center justify-center"><p className="text-danger">Task not found</p></main><Footer /></>;
  }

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
                  <Badge label={task.category_name || task.category_id} className="bg-primary-subtle text-primary" />
                  <Badge label={task.status === "PUBLISHED" || task.status === "BIDDING" ? "Open" : task.status === "IN_PROGRESS" ? "In Progress" : "Completed"}
                    className={task.status === "PUBLISHED" || task.status === "BIDDING" ? "bg-success-light text-success-dark" : "bg-primary-subtle text-primary-dark"} />
                </div>

                <h1 className="text-2xl font-bold text-text-primary leading-tight">{task.title}</h1>

                <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-text-secondary">
                  <span className="flex items-center gap-1.5">
                    <CalendarIcon className="w-4 h-4" />
                    {new Date(task.created_at).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ClockIcon className="w-4 h-4" />
                    {task.bidding_deadline ? new Date(task.bidding_deadline).toLocaleDateString() : `${task.delivery_deadline_days}d deadline`}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <UserGroupIcon className="w-4 h-4" />
                    {task.bid_count} bids
                  </span>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <span className="text-3xl font-bold text-cta tabular-nums">
                    {task.currency === "USD" ? "$" : "¥"}{Number(task.budget).toLocaleString()}
                  </span>
                  <span className="text-sm text-text-secondary">
                    {task.mode} · {task.release_pattern} release
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-4 flex-wrap">
                  {(task.tags ?? []).map(
                    (tag: string) => (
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
                  <div className="whitespace-pre-wrap text-sm text-text-secondary leading-relaxed">{task.description}</div>
                </div>
              </div>

              {/* Escrow progress */}
              {escrowData && (
                <div>
                  <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                    <ShieldCheckIcon className="w-5 h-5 text-success" />
                    {t("escrowStatus")}
                  </h2>
                  <EscrowProgress
                    stages={escrowData.stages?.map((s) => ({
                      ratio: s.ratio,
                      label: s.label,
                      status: s.status,
                      amount: s.amount,
                    })) ?? []}
                    totalAmount={escrowData.escrow?.total_amount ?? 0}
                    commission={escrowData.escrow?.commission ?? 0}
                  />
                </div>
              )}

              {/* Bids list */}
              <div>
                <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <ChatBubbleLeftRightIcon className="w-5 h-5 text-text-secondary" />
                  {t("bidsSection", { count: bids.length })}
                </h2>
                {bidsLoading && (
                  <div className="space-y-4">
                    {[1,2,3].map((n) => (
                      <div key={n} className="bg-white rounded-card p-6 shadow-card animate-pulse">
                        <div className="h-4 bg-slate-200 rounded w-32 mb-2" />
                        <div className="h-3 bg-slate-200 rounded w-3/4" />
                      </div>
                    ))}
                  </div>
                )}
                {!bidsLoading && bids.length === 0 && (
                  <p className="text-sm text-text-muted py-6 text-center">No bids yet. Be the first!</p>
                )}
                {!bidsLoading && bids.length > 0 && (
                  <div className="space-y-4">
                    {bids.map((bid) => {
                      const isAccepted = acceptedBidId === String(bid.id) || bid.status === "ACCEPTED";
                      return (
                        <div key={bid.id} className={`bg-white rounded-card p-6 shadow-card hover:shadow-card-hover transition-all duration-200 ${isAccepted ? "ring-2 ring-success" : ""}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-primary-subtle rounded-full flex items-center justify-center">
                                <span className="text-sm font-semibold text-primary">
                                  {(bid.freelancer_name || "??").split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                                </span>
                              </div>
                              <div>
                                <p className="font-semibold text-text-primary">{bid.freelancer_name}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <Rating value={bid.freelancer_rating || 0} size="sm" showValue={false} />
                                  <span className="text-xs text-text-secondary">({bid.freelancer_review_count || 0})</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xl font-bold text-cta tabular-nums">¥{Number(bid.amount).toLocaleString()}</p>
                              <p className="text-xs text-text-secondary">in {bid.duration_days} days</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 mt-3 text-xs text-text-secondary">
                            <span>Level {bid.freelancer_level ?? "?"}</span>
                            <span className="w-1 h-1 bg-slate-300 rounded-full" />
                            <span>Credit {bid.freelancer_credit_score ?? "?"}</span>
                          </div>
                          <p className="mt-3 text-sm text-text-secondary leading-relaxed line-clamp-3">{bid.proposal}</p>
                          <div className="mt-4 pt-4 border-t border-slate-100">
                            {isAccepted ? (
                              <div className="flex items-center justify-center gap-2 py-2.5 bg-success-light text-success-dark font-semibold rounded-button text-sm">
                                <CheckSolid className="w-4 h-4" />
                                Accepted — Escrow Created
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setAcceptedBidId(String(bid.id));
                                  acceptBidMutation.mutate(String(bid.id));
                                }}
                                disabled={acceptBidMutation.isPending}
                                className="w-full py-2.5 bg-cta text-white font-semibold rounded-button hover:bg-cta-hover transition-colors duration-200 cursor-pointer shadow-sm disabled:opacity-50"
                              >
                                {acceptBidMutation.isPending ? "Accepting..." : t("selectBid")}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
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
