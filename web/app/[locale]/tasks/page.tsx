"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import TaskCard from "@/components/ui/TaskCard";
import { useTasks } from "@/lib/api/hooks";

const categories = [
  "All Categories",
  "Design & Creative",
  "Software Dev",
  "Writing & Translation",
  "Video & Multimedia",
  "Marketing",
  "Business & Consulting",
  "Data & AI",
  "E-commerce",
  "Admin Support",
  "Audio",
];

export default function TasksPage() {
  const t = useTranslations("tasks");
  const tc = useTranslations("common");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");

  const { data, isLoading, error } = useTasks({ page, page_size: 20, category_id: category || undefined, sort: sort || undefined, q: search || undefined });

  const tasks = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);

  return (
    <>
      <Navbar />

      <main className="flex-1 bg-surface-muted">
        {/* Header */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-text-primary">
                  {t("title")}
                </h1>
                <p className="text-sm text-text-secondary mt-1">
                  {t("subtitle", { count: total })}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="text-sm bg-white border border-slate-200 rounded-lg px-3 py-2 text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
                >
                  <option value="">{t("sort.newest")}</option>
                  <option value="budget_desc">{t("sort.highestBudget")}</option>
                  <option value="bids">{t("sort.mostBids")}</option>
                  <option value="deadline">{t("sort.endingSoon")}</option>
                </select>
                <button className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-text-secondary hover:bg-slate-50 transition-colors duration-200 cursor-pointer">
                  <FunnelIcon className="w-4 h-4" />
                  <span>{t("filters")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex gap-8">
            {/* Sidebar filters */}
            <aside className="hidden lg:block w-64 flex-shrink-0 space-y-6">
              {/* Search */}
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white"
                />
              </div>

              {/* Categories */}
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Categories
                </h3>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      className="block w-full text-left text-sm text-text-secondary hover:text-primary hover:bg-primary-subtle px-3 py-1.5 rounded transition-colors duration-150 cursor-pointer"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget range */}
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Budget Range
                </h3>
                <div className="space-y-2">
                  {["Under ¥1,000", "¥1,000–¥5,000", "¥5,000–¥10,000", "¥10,000+"].map(
                    (range) => (
                      <label
                        key={range}
                        className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer hover:text-text-primary"
                      >
                        <input
                          type="radio"
                          name="budget"
                          className="text-primary focus:ring-primary/30"
                        />
                        {range}
                      </label>
                    )
                  )}
                </div>
              </div>

              {/* Task type */}
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Task Type
                </h3>
                <div className="space-y-2">
                  {["Bid", "Fixed Price", "Hourly / Milestone"].map((type) => (
                    <label
                      key={type}
                      className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer hover:text-text-primary"
                    >
                      <input
                        type="checkbox"
                        className="rounded text-primary focus:ring-primary/30"
                      />
                      {type}
                    </label>
                  ))}
                </div>
              </div>
            </aside>

            {/* Task grid */}
            <div className="flex-1">
              {isLoading && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-5">
                  {[1,2,3,4].map((n) => (
                    <div key={n} className="bg-white rounded-card p-6 shadow-card animate-pulse">
                      <div className="h-4 bg-slate-200 rounded w-24 mb-3" />
                      <div className="h-5 bg-slate-200 rounded w-full mb-2" />
                      <div className="h-5 bg-slate-200 rounded w-3/4 mb-4" />
                      <div className="h-4 bg-slate-200 rounded w-1/3" />
                    </div>
                  ))}
                </div>
              )}

              {error && (
                <div className="text-center py-12">
                  <p className="text-danger font-medium">Failed to load tasks</p>
                  <button onClick={() => window.location.reload()} className="mt-2 text-sm text-primary hover:underline">Retry</button>
                </div>
              )}

              {!isLoading && !error && tasks.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-text-secondary">{tc("noResults")}</p>
                </div>
              )}

              {!isLoading && !error && tasks.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-5">
                  {tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      id={String(task.id)}
                      title={task.title}
                      category={task.category_name || task.category_id}
                      budget={task.budget}
                      currency={task.currency === "USD" ? "$" : "¥"}
                      bidCount={task.bid_count}
                      deadline={task.bidding_deadline ? new Date(task.bidding_deadline).toLocaleDateString() : `${task.delivery_deadline_days}d`}
                      status={task.status === "PUBLISHED" || task.status === "BIDDING" ? "open" : task.status === "IN_PROGRESS" ? "in-progress" : "completed"}
                      employerName={task.employer_name}
                      tags={task.tags ?? []}
                    />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="px-3 py-2 text-sm font-medium text-text-secondary border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors duration-200 cursor-pointer disabled:opacity-40"
                  >
                    {tc("previous")}
                  </button>
                  <span className="text-sm text-text-muted px-2">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="px-3 py-2 text-sm font-medium text-text-secondary border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors duration-200 cursor-pointer disabled:opacity-40"
                  >
                    {tc("next")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
