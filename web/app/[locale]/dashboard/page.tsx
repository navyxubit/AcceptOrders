"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMyBids, useTasks } from "@/lib/api/hooks";
import {
  BriefcaseIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ChartBarIcon,
  PlusCircleIcon,
  ArrowRightIcon,
  BellIcon,
  Cog6ToothIcon,
  ShieldCheckIcon,
  StarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import Badge from "@/components/ui/Badge";
import Rating from "@/components/ui/Rating";

type ViewMode = "employer" | "freelancer";

const notifications = [
  {
    icon: CurrencyDollarIcon,
    text: "¥380 Escrow released for milestone 1 of 'E-commerce Logo'",
    time: "2h ago",
    color: "text-success",
  },
  {
    icon: ChatBubbleLeftRightIcon,
    text: "New message from EcoCart Inc. regarding your bid",
    time: "5h ago",
    color: "text-primary",
  },
  {
    icon: CheckCircleIcon,
    text: "Your 'SaaS Landing Page' bid was accepted!",
    time: "1d ago",
    color: "text-success",
  },
  {
    icon: ExclamationTriangleIcon,
    text: "Bid deposit ¥160 returned — 'Mobile App UI' task cancelled",
    time: "2d ago",
    color: "text-warning-dark",
  },
];

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  const { data: myBids = [] } = useMyBids();
  const { data: myTasks } = useTasks({ page: 1, page_size: 5 });
  const [view, setView] = useState<ViewMode>("freelancer");

  const employerTasks = (myTasks?.items ?? []).slice(0, 3).map((t) => ({
    id: String(t.id),
    title: t.title,
    status: (t.status === "PUBLISHED" || t.status === "BIDDING" ? "open" : t.status === "IN_PROGRESS" ? "in-progress" : "completed") as "open" | "in-progress" | "completed",
    freelancer: t.employer_name || null,
    bids: t.bid_count,
    budget: t.budget,
    deadline: t.bidding_deadline ? new Date(t.bidding_deadline).toLocaleDateString() : `${t.delivery_deadline_days}d`,
  }));

  const freelancerBids = (myBids || []).slice(0, 3).map((b) => ({
    id: String(b.id),
    taskTitle: b.task_title || `Task #${b.task_id}`,
    employer: b.freelancer_name || "Employer",
    bidAmount: b.amount,
    taskBudget: 0,
    status: (b.status === "PENDING" ? "pending" : b.status === "ACCEPTED" ? "accepted" : "rejected") as "pending" | "accepted" | "rejected",
    deadline: `${b.duration_days}d`,
  }));

  const statsData = view === "employer"
    ? [
        { label: t("stats.activeTasks"), value: String(myTasks?.total ?? 0), icon: BriefcaseIcon, color: "bg-primary-subtle text-primary" },
        { label: t("stats.totalSpent"), value: "—", icon: CurrencyDollarIcon, color: "bg-success-light text-success" },
        { label: t("stats.hiresMade"), value: "—", icon: UserGroupIcon, color: "bg-cta-light text-cta" },
        { label: t("stats.avgRating"), value: "—", icon: StarIcon, color: "bg-warning-light text-warning-dark" },
      ]
    : [
        { label: t("stats.activeBids"), value: String((myBids || []).length), icon: BriefcaseIcon, color: "bg-primary-subtle text-primary" },
        { label: t("stats.earnings"), value: "—", icon: CurrencyDollarIcon, color: "bg-success-light text-success" },
        { label: t("stats.completed"), value: "—", icon: CheckCircleIcon, color: "bg-cta-light text-cta" },
        { label: t("stats.rating"), value: "—", icon: StarIcon, color: "bg-warning-light text-warning-dark" },
      ];

  return (
    <>
      <Navbar />

      <main className="flex-1 bg-surface-muted">
        {/* Top bar */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-text-primary">
                  {t("title")}
                </h1>
                <p className="text-sm text-text-secondary mt-1">
                  {t("welcomeBack", { name: "Alex Chen" })}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button className="relative p-2 text-text-secondary hover:text-primary hover:bg-primary-subtle rounded-lg transition-colors cursor-pointer">
                  <BellIcon className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full ring-2 ring-white" />
                </button>
                <Link
                  href="/settings"
                  className="p-2 text-text-secondary hover:text-primary hover:bg-primary-subtle rounded-lg transition-colors"
                >
                  <Cog6ToothIcon className="w-5 h-5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Role switcher */}
          <div className="flex items-center gap-2 mb-8">
            <button
              onClick={() => setView("freelancer")}
              className={`px-5 py-2.5 text-sm font-semibold rounded-button transition-all duration-200 cursor-pointer ${
                view === "freelancer"
                  ? "bg-primary text-white shadow-sm"
                  : "bg-white text-text-secondary hover:bg-slate-50 border border-slate-200"
              }`}
            >
              {t("freelancerView")}
            </button>
            <button
              onClick={() => setView("employer")}
              className={`px-5 py-2.5 text-sm font-semibold rounded-button transition-all duration-200 cursor-pointer ${
                view === "employer"
                  ? "bg-primary text-white shadow-sm"
                  : "bg-white text-text-secondary hover:bg-slate-50 border border-slate-200"
              }`}
            >
              {t("employerView")}
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statsData.map(
              (stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="bg-white rounded-card p-5 shadow-card"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-bold text-text-primary tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">
                      {stat.label}
                    </p>
                  </div>
                );
              }
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Task list or Bid list */}
            <div className="lg:col-span-2 space-y-6">
              {/* CTA button */}
              {view === "employer" ? (
                <Link
                  href="/tasks/new"
                  className="flex items-center justify-center gap-2 w-full py-3.5 bg-cta text-white font-semibold rounded-button hover:bg-cta-hover transition-colors duration-200 shadow-sm"
                >
                  <PlusCircleIcon className="w-5 h-5" />
                  {t("postTask")}
                </Link>
              ) : (
                <Link
                  href="/tasks"
                  className="flex items-center justify-center gap-2 w-full py-3.5 bg-cta text-white font-semibold rounded-button hover:bg-cta-hover transition-colors duration-200 shadow-sm"
                >
                  <BriefcaseIcon className="w-5 h-5" />
                  {t("browseTasks")}
                </Link>
              )}

              {/* Section header */}
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-text-primary">
                  {view === "employer" ? "My Tasks" : "My Bids"}
                </h2>
                <Link
                  href={
                    view === "employer"
                      ? "/dashboard/employer/tasks"
                      : "/dashboard/freelancer/bids"
                  }
                  className="text-sm font-medium text-primary hover:text-primary-dark flex items-center gap-1 transition-colors"
                >
                  View all
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>

              {/* Cards */}
              {view === "employer" ? (
                <div className="space-y-4">
                  {employerTasks.map((task) => {
                    const statusConfig = {
                      open: {
                        label: "Open",
                        className: "bg-success-light text-success-dark",
                      },
                      "in-progress": {
                        label: "In Progress",
                        className: "bg-primary-subtle text-primary-dark",
                      },
                      completed: {
                        label: "Completed",
                        className: "bg-slate-100 text-text-secondary",
                      },
                    };
                    return (
                      <Link
                        key={task.id}
                        href={`/tasks/${task.id}`}
                        className="block bg-white rounded-card p-5 shadow-card hover:shadow-card-hover transition-all duration-200 cursor-pointer"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge
                                label={statusConfig[task.status].label}
                                className={statusConfig[task.status].className}
                              />
                            </div>
                            <h3 className="text-base font-semibold text-text-primary">
                              {task.title}
                            </h3>
                          </div>
                          <span className="text-lg font-bold text-cta tabular-nums">
                            ¥{task.budget.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-3 text-xs text-text-secondary">
                          {task.freelancer ? (
                            <span>with {task.freelancer}</span>
                          ) : (
                            <span>{task.bids} bids</span>
                          )}
                          <span className="w-1 h-1 bg-slate-300 rounded-full" />
                          <span>{task.deadline}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-4">
                  {freelancerBids.map((bid) => {
                    const statusConfig = {
                      pending: {
                        label: "Pending",
                        className: "bg-warning-light text-warning-dark",
                      },
                      accepted: {
                        label: "Accepted",
                        className: "bg-success-light text-success-dark",
                      },
                      rejected: {
                        label: "Not Selected",
                        className: "bg-slate-100 text-text-secondary",
                      },
                    };
                    return (
                      <Link
                        key={bid.id}
                        href={`/tasks/${bid.id.replace("B", "T")}`}
                        className="block bg-white rounded-card p-5 shadow-card hover:shadow-card-hover transition-all duration-200 cursor-pointer"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <Badge
                              label={statusConfig[bid.status].label}
                              className={statusConfig[bid.status].className}
                            />
                            <h3 className="text-base font-semibold text-text-primary mt-1">
                              {bid.taskTitle}
                            </h3>
                            <p className="text-xs text-text-secondary mt-1">
                              {bid.employer} · Budget: ¥{bid.taskBudget.toLocaleString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-cta tabular-nums">
                              ¥{bid.bidAmount.toLocaleString()}
                            </p>
                            <p className="text-xs text-text-muted mt-0.5">
                              {bid.deadline}
                            </p>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right sidebar */}
            <aside className="space-y-6">
              {/* Quick actions */}
              <div className="bg-white rounded-card p-5 shadow-card">
                <h3 className="text-sm font-semibold text-text-primary mb-4">
                  {t("quickActions")}
                </h3>
                <div className="space-y-2">
                  {view === "employer" ? (
                    <>
                      <Link
                        href="/tasks/new"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <PlusCircleIcon className="w-5 h-5 text-cta" />
                        <span className="text-sm font-medium text-text-primary">
                          {t("postTask")}
                        </span>
                      </Link>
                      <Link
                        href="/dashboard/employer/bids"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <UserGroupIcon className="w-5 h-5 text-primary" />
                        <span className="text-sm font-medium text-text-primary">
                          {t("reviewBids")}
                        </span>
                      </Link>
                      <Link
                        href="/dashboard/earnings"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <CurrencyDollarIcon className="w-5 h-5 text-success" />
                        <span className="text-sm font-medium text-text-primary">
                          {t("paymentHistory")}
                        </span>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/tasks"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <BriefcaseIcon className="w-5 h-5 text-cta" />
                        <span className="text-sm font-medium text-text-primary">
                          Find Tasks
                        </span>
                      </Link>
                      <Link
                        href="/dashboard/deposits"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <ShieldCheckIcon className="w-5 h-5 text-primary" />
                        <span className="text-sm font-medium text-text-primary">
                          {t("manageGuarantees")}
                        </span>
                      </Link>
                      <Link
                        href="/dashboard/earnings"
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <CurrencyDollarIcon className="w-5 h-5 text-success" />
                        <span className="text-sm font-medium text-text-primary">
                          {t("withdrawEarnings")}
                        </span>
                      </Link>
                    </>
                  )}
                  <Link
                    href="/dashboard/membership"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <ChartBarIcon className="w-5 h-5 text-primary" />
                    <span className="text-sm font-medium text-text-primary">
                      Membership & Level
                    </span>
                  </Link>
                </div>
              </div>

              {/* Notification feed */}
              <div className="bg-white rounded-card p-5 shadow-card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-text-primary">
                    {t("notifications")}
                  </h3>
                  <Link
                    href="/settings/notifications"
                    className="text-xs font-medium text-primary hover:text-primary-dark transition-colors"
                  >
                    View all
                  </Link>
                </div>
                <div className="space-y-3">
                  {notifications.slice(0, 4).map((n, i) => {
                    const Icon = n.icon;
                    return (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                          <Icon className={`w-4 h-4 ${n.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-text-secondary leading-snug">
                            {n.text}
                          </p>
                          <p className="text-xs text-text-muted mt-0.5">
                            {n.time}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Profile card */}
              <div className="bg-white rounded-card p-5 shadow-card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary-subtle rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary">
                      AC
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">
                      Alex Chen
                    </p>
                    <div className="flex items-center gap-1">
                      <Rating value={4.9} size="sm" showValue={false} />
                      <span className="text-xs text-text-muted">4.9</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-surface-muted rounded-lg py-2">
                    <p className="text-sm font-bold text-text-primary">LV.7</p>
                    <p className="text-2xs text-text-muted">Level</p>
                  </div>
                  <div className="bg-surface-muted rounded-lg py-2">
                    <p className="text-sm font-bold text-text-primary">92</p>
                    <p className="text-2xs text-text-muted">Credit</p>
                  </div>
                  <div className="bg-surface-muted rounded-lg py-2">
                    <p className="text-sm font-bold text-text-primary">SVIP1</p>
                    <p className="text-2xs text-text-muted">Member</p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
