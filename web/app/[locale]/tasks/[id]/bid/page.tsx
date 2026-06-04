"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTask, useCreateBid } from "@/lib/api/hooks";
import {
  ArrowLeftIcon,
  CurrencyDollarIcon,
  ClockIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import Badge from "@/components/ui/Badge";
import Rating from "@/components/ui/Rating";

export default function BidPage({ params }: { params: { id: string } }) {
  const t = useTranslations("bid");
  const router = useRouter();
  const { data: task, isLoading: taskLoading, error: taskError } = useTask(params.id);
  const createBidMutation = useCreateBid();

  if (taskLoading) return <><Navbar /><main className="flex-1 bg-surface-muted flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></main><Footer /></>;
  if (taskError) return <><Navbar /><main className="flex-1 bg-surface-muted flex items-center justify-center"><p className="text-danger">Task not found</p></main><Footer /></>;
  const [amount, setAmount] = useState("");
  const [duration, setDuration] = useState("");
  const [proposal, setProposal] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const depositRate = 0.05;
  const bidAmount = Number(amount) || 0;
  const deposit = Math.round(bidAmount * depositRate);

  const isFormValid =
    bidAmount > 0 && Number(duration) >= 1 && proposal.trim().length >= 20 && agreed;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || createBidMutation.isPending) return;
    setSubmitError("");
    createBidMutation.mutate(
      { task_id: params.id, amount: bidAmount, duration_days: Number(duration), proposal },
      {
        onSuccess: () => router.push(`/tasks/${params.id}`),
        onError: (err) => setSubmitError(err.message),
      }
    );
  };

  return (
    <>
      <Navbar />

      <main className="flex-1 bg-surface-muted">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link
              href={`/tasks/${params.id}`}
              className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-primary transition-colors duration-200"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Back to task
            </Link>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Task summary card */}
          <div className="bg-white rounded-card p-5 shadow-card border-l-4 border-primary mb-6">
            <div className="flex items-start justify-between">
              <div>
                <Badge
                  label={task?.category_name || task?.category_id || "UI Design"}
                  className="bg-primary-subtle text-primary text-xs"
                />
                <h2 className="mt-2 text-lg font-semibold text-text-primary">
                  {task?.title || "Task"}
                </h2>
                <p className="text-sm text-text-secondary mt-1">
                  Posted by {task?.employer_name || "Employer"} · Budget:{" "}
                  <span className="font-semibold text-cta">¥{task ? Number(task.budget).toLocaleString() : "1,000"}</span>
                  {" · "}{task?.release_pattern || "4321"} release · {task?.delivery_deadline_days || "14"} days deadline
                </p>
              </div>
            </div>
          </div>

          {/* Bid form */}
          <div className="bg-white rounded-card p-6 sm:p-8 shadow-card space-y-6">
            <h1 className="text-xl font-bold text-text-primary flex items-center gap-2">
              <DocumentTextIcon className="w-5 h-5 text-text-secondary" />
              {t("title")}
            </h1>

            {/* Error */}
            {submitError && (
              <div className="flex items-center gap-2 p-3 bg-danger-light border border-danger/20 rounded-lg text-sm text-danger-dark">
                <ExclamationTriangleIcon className="w-4 h-4 flex-shrink-0" />
                {submitError}
              </div>
            )}

            {/* Bid amount */}
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-1.5">
                {t("amountLabel")}
              </label>
              <p className="text-xs text-text-secondary mb-2">
                {t("amountHint", { budget: task ? Number(task.budget).toLocaleString() : "?" })}
              </p>
              <div className="relative">
                <CurrencyDollarIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="950"
                  min={0}
                  className="w-full pl-10 pr-4 py-3 text-base font-semibold border border-slate-200 rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                />
              </div>
              {bidAmount > 0 && (
                <p className="mt-2 text-xs text-text-secondary">
                  Bid deposit (5%):{" "}
                  <span className="font-semibold text-cta">¥{deposit.toLocaleString()}</span>
                  {" "}— refundable if not selected
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-text-primary mb-1.5">
                {t("durationLabel")}
              </label>
              <p className="text-xs text-text-secondary mb-2">
                {t("durationHint")}
              </p>
              <div className="relative">
                <ClockIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="10"
                  min={1}
                  className="w-full pl-10 pr-16 py-3 text-base font-semibold border border-slate-200 rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-text-muted">
                  days
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-text-primary mb-1.5">
                {t("proposalLabel")}
              </label>
              <p className="text-xs text-text-secondary mb-2">
                {t("proposalHint")}
              </p>
              <textarea
                value={proposal}
                onChange={(e) => setProposal(e.target.value)}
                placeholder={t("proposalPlaceholder")}
                rows={10}
                className="w-full px-4 py-3 text-sm border border-slate-200 rounded-card bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-y"
              />
              <div className="flex items-center justify-between mt-1.5">
                <span
                  className={`text-xs ${
                    proposal.length < 20 && proposal.length > 0
                      ? "text-warning-dark"
                      : "text-text-muted"
                  }`}
                >
                  {proposal.length} characters
                  {proposal.length < 20 && proposal.length > 0
                    ? " (minimum 20)"
                    : ""}
                </span>
                {proposal.length >= 20 && (
                  <span className="text-xs text-success font-medium">
                    ✓ Great proposal
                  </span>
                )}
              </div>
            </div>

            {/* Bid deposit info */}
            <div className="bg-warning-light border border-warning/30 rounded-card p-4 flex items-start gap-3">
              <ShieldCheckIcon className="w-5 h-5 text-warning-dark flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-warning-dark">
                  Bid Deposit Required
                </p>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  A 5% bid deposit of your quoted amount will be frozen upon
                  submission. If your bid is accepted, the deposit is applied to
                  your task guarantee. If not selected or the task is cancelled,
                  the deposit is fully refunded. If you&apos;re selected and
                  withdraw without cause, the deposit may be forfeited.
                </p>
                {bidAmount > 0 && (
                  <p className="mt-2 text-sm font-semibold text-warning-dark">
                    Your deposit: ¥{deposit.toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            {/* Agreement */}
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-primary focus:ring-primary/30 cursor-pointer"
              />
              <span className="text-sm text-text-secondary leading-relaxed">
                I confirm that I have read the{" "}
                <Link
                  href="/terms"
                  className="text-primary hover:text-primary-dark underline"
                >
                  task requirements
                </Link>{" "}
                and can deliver within the stated timeline. I understand the bid
                deposit terms and agree to the platform&apos;s{" "}
                <Link
                  href="/terms"
                  className="text-primary hover:text-primary-dark underline"
                >
                  Terms of Service
                </Link>
                .
              </span>
            </label>

            {/* Freeze deposit notice */}
            <div className="bg-primary-subtle border border-primary/20 rounded-card p-4 flex items-start gap-3">
              <InformationCircleIcon className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-primary">
                  How deposits protect both sides
                </p>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  Bid deposits prevent spam bids and ensure commitment. The
                  employer also funds Escrow in full before work begins —
                  ensuring you get paid. This creates a fair, trustworthy
                  marketplace for everyone.
                </p>
              </div>
            </div>

            {/* Your profile preview */}
            <div className="border border-slate-200 rounded-card p-5">
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                Bid will be shown with your profile
              </h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-subtle rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary">AC</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    Alex Chen
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Rating value={4.9} size="sm" showValue={false} />
                    <span className="text-xs text-text-secondary">
                      Level 7 · 128 tasks · Credit 92
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <button
                type="submit"
                disabled={!isFormValid || createBidMutation.isPending}
                className={`w-full py-3.5 font-semibold rounded-button transition-all duration-200 shadow-sm ${
                  isFormValid && !createBidMutation.isPending
                    ? "bg-cta text-white hover:bg-cta-hover cursor-pointer"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                {createBidMutation.isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Submitting...
                  </span>
                ) : isFormValid ? (
                  t("submit", { deposit: deposit.toLocaleString() })
                ) : (
                  t("fillRequired")
                )}
              </button>
            </form>

            <p className="text-xs text-text-muted text-center">
              {t("submitNote", { deposit: deposit.toLocaleString() })}
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
