"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeftIcon, CheckCircleIcon, StarIcon } from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";

const tiers = [
  { key: "normal", level: "Normal", commission: "5%", maxBid: "¥5,000", color: "bg-slate-100" },
  { key: "vip1", level: "VIP 1", commission: "4%", maxBid: "¥20,000", color: "bg-primary-subtle" },
  { key: "vip2", level: "VIP 2", commission: "3%", maxBid: "¥50,000", color: "bg-primary-subtle" },
  { key: "svip1", level: "SVIP 1", commission: "2%", maxBid: "¥200,000", color: "bg-warning-light" },
  { key: "svip2", level: "SVIP 2", commission: "1.5%", maxBid: "Unlimited", color: "bg-warning-light" },
];

export default function MembershipPage() {
  const t = useTranslations();

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface-muted">
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-primary transition-colors">
              <ArrowLeftIcon className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold text-text-primary">Membership & Levels</h1>
            <p className="mt-3 text-text-secondary">Higher tiers unlock lower commissions, higher bid limits, and more benefits.</p>
          </div>

          {/* Current Status */}
          <div className="bg-white rounded-card p-6 shadow-card mb-10">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Your Current Status</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 text-center">
              {[
                { label: "Level", value: "7", icon: StarIcon },
                { label: "Credit Score", value: "92", icon: StarIcon },
                { label: "Membership", value: "SVIP 1", icon: StarIcon },
                { label: "Commission Rate", value: "2%", icon: StarIcon },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="bg-surface-muted rounded-lg py-4">
                    <Icon className="w-5 h-5 text-primary mx-auto mb-2" />
                    <p className="text-2xl font-bold text-text-primary">{s.value}</p>
                    <p className="text-xs text-text-secondary mt-1">{s.label}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tier comparison */}
          <h2 className="text-xl font-bold text-text-primary mb-6">Membership Tiers</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
            {tiers.map((tier) => (
              <div key={tier.key} className={`${tier.color} rounded-card p-5 text-center shadow-card`}>
                <span className="text-xs font-bold text-primary bg-white/80 px-2 py-0.5 rounded-full">{tier.level}</span>
                <p className="text-3xl font-extrabold text-text-primary mt-3">{tier.commission}</p>
                <p className="text-xs text-text-secondary">commission</p>
                <div className="mt-4 pt-4 border-t border-slate-200 space-y-2 text-sm text-text-secondary">
                  <p>Max bid: <span className="font-semibold text-text-primary">{tier.maxBid}</span></p>
                </div>
              </div>
            ))}
          </div>

          {/* Benefits */}
          <h2 className="text-xl font-bold text-text-primary mb-6">Level Benefits</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { level: "Level 1-3", title: "Rising", benefits: ["Access to domestic tasks", "Standard support", "Basic analytics", "Bid up to ¥5,000"] },
              { level: "Level 4-6", title: "Professional", benefits: ["International task access", "Priority support", "Advanced analytics", "Bid up to ¥50,000", "Featured in search"] },
              { level: "Level 7-9", title: "Expert", benefits: ["Unlimited bidding", "Top search placement", "Dedicated manager", "Early feature access", "Custom portfolio", "API access"] },
            ].map((l) => (
              <div key={l.level} className="bg-white rounded-card p-6 shadow-card">
                <span className="text-xs font-bold text-primary">{l.level}</span>
                <h3 className="text-lg font-bold text-text-primary mt-1">{l.title}</h3>
                <ul className="mt-4 space-y-2">
                  {l.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-sm text-text-secondary">
                      <CheckCircleIcon className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link href="/pricing" className="inline-flex items-center gap-2 px-6 py-3 bg-cta text-white font-semibold rounded-button hover:bg-cta-hover transition-colors shadow-sm">
              View Pricing Plans →
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
