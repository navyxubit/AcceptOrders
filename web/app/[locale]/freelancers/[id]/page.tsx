"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useFreelancer } from "@/lib/api/hooks";
import {
  ArrowLeftIcon,
  MapPinIcon,
  CheckBadgeIcon,
  ClockIcon,
  CheckCircleIcon,
  GlobeAltIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import { ShieldCheckIcon } from "@heroicons/react/24/solid";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import Rating from "@/components/ui/Rating";
import Badge from "@/components/ui/Badge";

const portfolio = [
  {
    title: "EcoCart Brand Identity",
    category: "Brand Design",
    rating: 5.0,
    image: "bg-gradient-to-br from-emerald-400 to-teal-600",
  },
  {
    title: "TechFlow SaaS Dashboard",
    category: "UI Design",
    rating: 4.9,
    image: "bg-gradient-to-br from-blue-400 to-indigo-600",
  },
  {
    title: "FitLife Mobile App",
    category: "Mobile Design",
    rating: 5.0,
    image: "bg-gradient-to-br from-orange-400 to-rose-500",
  },
  {
    title: "PayBridge API Docs",
    category: "Web Design",
    rating: 4.8,
    image: "bg-gradient-to-br from-violet-400 to-purple-600",
  },
];

const reviews = [
  {
    id: "R001",
    employerName: "TechStart Inc.",
    taskTitle: "Modern SaaS Landing Page Design",
    rating: 5.0,
    comment:
      "Alex delivered exceptional work. The landing page design was pixel-perfect and exceeded our expectations. Great communication throughout.",
    date: "2 weeks ago",
    amount: 3500,
  },
  {
    id: "R002",
    employerName: "GreenShop Ltd.",
    taskTitle: "E-commerce Logo & Brand Kit",
    rating: 5.0,
    comment:
      "Incredible attention to detail. The brand guidelines document was comprehensive and professional. Will hire again.",
    date: "1 month ago",
    amount: 2800,
  },
  {
    id: "R003",
    employerName: "DataViz Co.",
    taskTitle: "Dashboard Design System",
    rating: 4.8,
    comment:
      "Very clean design system. Good use of design tokens and consistent spacing. A few minor revisions needed but overall great work.",
    date: "1 month ago",
    amount: 5000,
  },
  {
    id: "R004",
    employerName: "CloudBase Inc.",
    taskTitle: "API Documentation Site",
    rating: 5.0,
    comment:
      "Alex understood our technical product perfectly and translated it into a beautiful documentation site. Fast delivery too.",
    date: "2 months ago",
    amount: 4200,
  },
];

const guarantees = [
  { name: "Guarantee Completion", level: 3, max: 5, amount: "¥5,000" },
  { name: "Guarantee Originality", level: 2, max: 5, amount: "¥3,000" },
  { name: "Guarantee After-Sale", level: 2, max: 5, amount: "¥2,000" },
];

export default function FreelancerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const t = useTranslations("freelancers");
  const { data: profile, isLoading, error } = useFreelancer(params.id);

  if (isLoading) return <><Navbar /><main className="flex-1 bg-surface-muted flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></main><Footer /></>;
  if (error || !profile) return <><Navbar /><main className="flex-1 bg-surface-muted flex items-center justify-center"><p className="text-danger">Freelancer not found</p></main><Footer /></>;

  return (
    <>
      <Navbar />

      <main className="flex-1 bg-surface-muted">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link
              href="/freelancers"
              className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-primary transition-colors duration-200"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Back to freelancers
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Profile header */}
              <div className="bg-white rounded-card p-6 sm:p-8 shadow-card">
                <div className="flex items-start gap-5">
                  <div className="w-20 h-20 bg-primary-subtle rounded-2xl flex items-center justify-center flex-shrink-0 relative">
                    <span className="text-2xl font-bold text-primary">{(profile.display_name || "?").slice(0, 2).toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h1 className="text-2xl font-bold text-text-primary">{profile.display_name}</h1>
                      <Badge label={`Level ${profile.level}`} className="bg-primary-subtle text-primary-dark" />
                      {profile.verified && <CheckBadgeIcon className="w-5 h-5 text-primary" />}
                    </div>
                    <p className="text-text-secondary mt-1">{profile.bio ? profile.bio.slice(0, 80) : ""}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-text-secondary flex-wrap">
                      <span className="flex items-center gap-1"><MapPinIcon className="w-4 h-4" />{profile.location || "—"}</span>
                      <span className="flex items-center gap-1"><GlobeAltIcon className="w-4 h-4" />{(profile.languages ?? []).join(" · ") || "—"}</span>
                      <span className="flex items-center gap-1"><ClockIcon className="w-4 h-4" />Member</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                      {[
                        { label: "Completed", value: String(profile.completed_tasks || 0) },
                        { label: "Rating", value: String(profile.rating || 0) },
                        { label: "Credit", value: String(profile.credit_score || 0) },
                        { label: "Reviews", value: String(profile.review_count || 0) },
                      ].map((s) => (
                        <div
                          key={s.label}
                          className="bg-surface-muted rounded-lg py-3 px-4 text-center"
                        >
                          <p className="text-xl font-bold text-text-primary tabular-nums">
                            {s.value}
                          </p>
                          <p className="text-xs text-text-secondary mt-0.5">
                            {s.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bio */}
                {profile.bio && (
                  <p className="mt-6 text-text-secondary leading-relaxed text-sm">{profile.bio}</p>
                )}

                {/* Skills */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {(profile.skills ?? []).map((skill: string) => (
                    <span
                      key={skill}
                      className="text-xs font-medium text-primary bg-primary-subtle px-3 py-1 rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Guarantees */}
              <div className="bg-white rounded-card p-6 shadow-card">
                <h2 className="text-lg font-semibold text-text-primary mb-5 flex items-center gap-2">
                  <ShieldCheckIcon className="w-5 h-5 text-success" />
                  Three Guarantees
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {guarantees.map((g) => (
                    <div
                      key={g.name}
                      className="border border-slate-200 rounded-card p-4 text-center"
                    >
                      <p className="text-sm font-semibold text-text-primary">
                        {g.name}
                      </p>
                      <div className="flex items-center justify-center gap-1 mt-2">
                        {Array.from({ length: g.max }).map((_, i) => (
                          <div
                            key={i}
                            className={`w-3 h-3 rounded-full ${
                              i < g.level ? "bg-success" : "bg-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs font-medium text-text-secondary mt-1.5">
                        Level {g.level}/{g.max}
                      </p>
                      <p className="text-xs text-text-muted mt-0.5">
                        Deposit: {g.amount}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Portfolio */}
              <div>
                <h2 className="text-lg font-semibold text-text-primary mb-4">
                  Portfolio
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {portfolio.map((item) => (
                    <div
                      key={item.title}
                      className="group relative bg-white rounded-card overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-200 cursor-pointer"
                    >
                      <div className={`h-40 ${item.image} flex items-center justify-center`}>
                        <span className="text-white/80 text-sm font-medium">
                          {item.category}
                        </span>
                      </div>
                      <div className="p-4">
                        <p className="text-sm font-semibold text-text-primary group-hover:text-primary transition-colors">
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Rating
                            value={item.rating}
                            size="sm"
                            showValue={false}
                          />
                          <span className="text-xs text-text-muted">
                            {item.rating}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews */}
              <div>
                <h2 className="text-lg font-semibold text-text-primary mb-4">
                  Reviews ({reviews.length})
                </h2>
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="bg-white rounded-card p-5 shadow-card"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-semibold text-text-primary">
                            {review.employerName}
                          </p>
                          <p className="text-xs text-text-secondary mt-0.5">
                            on &ldquo;{review.taskTitle}&rdquo;
                          </p>
                        </div>
                        <div className="text-right">
                          <Rating
                            value={review.rating}
                            size="sm"
                            showValue={false}
                          />
                          <p className="text-xs text-text-muted mt-0.5">
                            {review.date}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-sm text-text-secondary leading-relaxed">
                        {review.comment}
                      </p>
                      <div className="mt-3 flex items-center gap-3 text-xs text-text-muted">
                        <span className="flex items-center gap-1">
                          <CheckCircleIcon className="w-3.5 h-3.5 text-success" />
                          Task completed
                        </span>
                        <span>¥{review.amount.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-6">
              {/* Rate & hire card */}
              <div className="bg-white rounded-card p-6 shadow-card sticky top-20">
                <div className="text-center mb-5">
                  <p className="text-3xl font-bold text-text-primary">
                    $45
                    <span className="text-base font-normal text-text-secondary">
                      /hr
                    </span>
                  </p>
                  <p className="text-xs text-text-secondary mt-1">
                    128 tasks completed · 92% credit score
                  </p>
                </div>

                <Link
                  href={`/messages/new?freelancer=${params.id}`}
                  className="block w-full py-3 bg-cta text-white font-semibold rounded-button hover:bg-cta-hover transition-colors duration-200 shadow-sm text-center mb-3"
                >
                  <ChatBubbleLeftRightIcon className="w-4 h-4 inline-block mr-2" />
                  {t("contact", { name: profile.display_name })}
                </Link>

                <Link
                  href="/tasks"
                  className="block w-full py-3 border-2 border-primary text-primary font-semibold rounded-button hover:bg-primary-subtle transition-colors duration-200 text-center"
                >
                  {t("invite")}
                </Link>

                <div className="mt-5 space-y-3 pt-5 border-t border-slate-100">
                  {[
                    { label: "Response Time", value: "< 2 hours" },
                    { label: "Last Active", value: "Today" },
                    { label: "Close Rate", value: "88%" },
                    { label: "On-Time Delivery", value: "96%" },
                    { label: "Repeat Hire Rate", value: "42%" },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-text-secondary">{row.label}</span>
                      <span className="font-medium text-text-primary">
                        {row.value}
                      </span>
                    </div>
                  ))}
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
