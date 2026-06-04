"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useFreelancers } from "@/lib/api/hooks";
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  MapPinIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import Rating from "@/components/ui/Rating";
import Badge from "@/components/ui/Badge";

const skillsList = [
  "All Skills",
  "UI Design",
  "Logo Design",
  "Brand Identity",
  "Figma",
  "React",
  "Node.js",
  "Python",
  "TypeScript",
  "Copywriting",
  "Translation",
  "Video Editing",
  "Motion Graphics",
  "Data Analysis",
  "NLP",
];

export default function FreelancersPage() {
  const t = useTranslations("freelancers");
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useFreelancers({ page: String(page), page_size: "20" });
  const freelancers = data?.items ?? [];
  const total = data?.total ?? 0;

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
                  Find Freelancers
                </h1>
                <p className="text-sm text-text-secondary mt-1">
                  {t("subtitle", { count: total })}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select className="text-sm bg-white border border-slate-200 rounded-lg px-3 py-2 text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer">
                  <option>Highest Rated</option>
                  <option>Most Completed</option>
                  <option>Highest Level</option>
                  <option>Lowest Rate</option>
                </select>
                <button className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-text-secondary hover:bg-slate-50 transition-colors duration-200 cursor-pointer">
                  <AdjustmentsHorizontalIcon className="w-4 h-4" />
                  <span>Filters</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex gap-8">
            {/* Sidebar */}
            <aside className="hidden lg:block w-64 flex-shrink-0 space-y-6">
              {/* Search */}
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search freelancers..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white"
                />
              </div>

              {/* Skills */}
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Skills
                </h3>
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {skillsList.map((skill) => (
                    <button
                      key={skill}
                      className="block w-full text-left text-sm text-text-secondary hover:text-primary hover:bg-primary-subtle px-3 py-1.5 rounded transition-colors duration-150 cursor-pointer"
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              {/* Level */}
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Freelancer Level
                </h3>
                <div className="space-y-2">
                  {["Level 7+ (Expert)", "Level 4-6 (Pro)", "Level 1-3 (Rising)", "Any level"].map(
                    (lv) => (
                      <label
                        key={lv}
                        className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer hover:text-text-primary"
                      >
                        <input
                          type="radio"
                          name="level"
                          className="text-primary focus:ring-primary/30"
                        />
                        {lv}
                      </label>
                    )
                  )}
                </div>
              </div>

              {/* Hourly rate */}
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Hourly Rate
                </h3>
                <div className="space-y-2">
                  {["Under $30/hr", "$30–$50/hr", "$50–$80/hr", "$80+/hr"].map(
                    (range) => (
                      <label
                        key={range}
                        className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer hover:text-text-primary"
                      >
                        <input
                          type="radio"
                          name="rate"
                          className="text-primary focus:ring-primary/30"
                        />
                        {range}
                      </label>
                    )
                  )}
                </div>
              </div>

              {/* Availability */}
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Availability
                </h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer hover:text-text-primary">
                    <input
                      type="checkbox"
                      className="rounded text-primary focus:ring-primary/30"
                    />
                    Available now
                  </label>
                </div>
              </div>
            </aside>

            {/* Grid */}
            <div className="flex-1">
              {isLoading && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-5">
                  {[1,2,3,4].map((n) => (
                    <div key={n} className="bg-white rounded-card p-6 shadow-card animate-pulse">
                      <div className="flex items-start gap-4"><div className="w-14 h-14 bg-slate-200 rounded-2xl" /><div className="flex-1"><div className="h-4 bg-slate-200 rounded w-32 mb-2" /><div className="h-3 bg-slate-200 rounded w-3/4" /></div></div>
                    </div>
                  ))}
                </div>
              )}
              {error && (
                <div className="text-center py-12"><p className="text-danger">Failed to load</p></div>
              )}
              {!isLoading && !error && freelancers.length === 0 && (
                <div className="text-center py-12"><p className="text-text-secondary">No freelancers found</p></div>
              )}
              {!isLoading && !error && freelancers.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-5">
                {freelancers.map((f: any) => (
                  <Link
                    key={f.id}
                    href={`/freelancers/${f.id}`}
                    className="block bg-white rounded-card p-6 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 bg-primary-subtle rounded-2xl flex items-center justify-center flex-shrink-0 relative">
                        <span className="text-lg font-bold text-primary">
                          {(f.display_name || "??").slice(0, 2).toUpperCase()}
                        </span>
                        {f.verified && <CheckBadgeIcon className="absolute -bottom-0.5 -right-0.5 w-5 h-5 text-primary bg-white rounded-full" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-text-primary">{f.display_name || "?"}</h3>
                          <span className="text-xs font-medium text-primary bg-primary-subtle px-2 py-0.5 rounded-full">Lv.{f.level}</span>
                        </div>
                        <p className="text-sm text-text-secondary mt-0.5">{f.bio ? f.bio.slice(0, 60) + "..." : ""}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <Rating value={f.rating || 0} size="sm" showValue={false} />
                          <span className="text-xs text-text-muted">({f.review_count || 0})</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {(f.skills ?? []).slice(0, 3).map((s: string) => (
                            <span key={s} className="text-xs text-text-secondary bg-slate-100 px-2 py-0.5 rounded">{s}</span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                          <div className="flex items-center gap-1 text-xs text-text-muted">
                            <MapPinIcon className="w-3.5 h-3.5" />{f.location || "—"}
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-text-secondary">{f.completed_tasks || 0} tasks</span>
                            <span className="text-sm font-bold text-cta">—</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              )}

              {/* Pagination */}
              <div className="mt-10 flex items-center justify-center gap-2">
                <button disabled className="px-3 py-2 text-sm font-medium text-text-secondary border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors duration-200 cursor-pointer disabled:opacity-40">
                  Previous
                </button>
                {[1, 2, 3, "...", 8].map((page, i) => (
                  <button
                    key={i}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 cursor-pointer ${
                      page === 1
                        ? "bg-primary text-white"
                        : "text-text-secondary hover:bg-slate-100"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button className="px-3 py-2 text-sm font-medium text-text-secondary border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors duration-200 cursor-pointer">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
