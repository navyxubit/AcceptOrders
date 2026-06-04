"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  MagnifyingGlassIcon,
  BoltIcon,
  ShieldCheckIcon,
  DocumentCheckIcon,
  ArrowRightIcon,
  GlobeAltIcon,
  CurrencyDollarIcon,
  ClockIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import { ShieldCheckIcon as ShieldSolid } from "@heroicons/react/24/solid";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";

const stepIcons = [MagnifyingGlassIcon, BoltIcon, ShieldSolid, DocumentCheckIcon];

export default function HowItWorksPage() {
  const t = useTranslations("howItWorks");

  const forFreelancersItems = [
    { icon: MagnifyingGlassIcon, titleKey: "browse", descKey: "browseDesc" },
    { icon: ShieldCheckIcon, titleKey: "escrow", descKey: "escrowDesc" },
    { icon: CurrencyDollarIcon, titleKey: "payout", descKey: "payoutDesc" },
    { icon: GlobeAltIcon, titleKey: "reputation", descKey: "reputationDesc" },
  ];

  const stats = [
    { icon: ClockIcon, titleKey: "avgHoldTime", descKey: "avgHoldTimeDesc", value: "≤ 10 days" },
    { icon: CurrencyDollarIcon, titleKey: "disputeRate", descKey: "disputeRateDesc", value: "≤ 3%" },
    { icon: ChatBubbleLeftRightIcon, titleKey: "resolutionTime", descKey: "resolutionTimeDesc", value: "≤ 5 days" },
  ];

  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-br from-slate-50 via-white to-primary-subtle py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-hero sm:text-5xl text-text-primary text-balance">
              {t("hero.title")}<br />
              <span className="text-primary">{t("hero.subtitle")}</span>
            </h1>
            <p className="mt-4 text-hero-sub text-text-secondary max-w-2xl mx-auto text-balance">
              {t("hero.description")}
            </p>
          </div>
        </section>

        {/* For Employers */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <span className="text-xs font-bold text-primary uppercase tracking-widest bg-primary-subtle px-3 py-1 rounded-full">
              {t("forEmployers")}
            </span>
            <h2 className="text-3xl font-bold text-text-primary mt-4">{t("sectionTitle")}</h2>
          </div>

          <div className="space-y-20">
            {[1, 2, 3, 4].map((n) => {
              const Icon = stepIcons[n - 1];
              const stepKey = `step${n}` as const;
              const isEven = n % 2 === 0;
              return (
                <div key={n} className={`flex flex-col lg:flex-row items-center gap-10 lg:gap-16 ${isEven ? "" : "lg:flex-row-reverse"}`}>
                  <div className="lg:w-1/2 flex items-center justify-center">
                    <div className="relative">
                      <div className="w-48 h-48 sm:w-56 sm:h-56 bg-primary-subtle rounded-3xl flex items-center justify-center">
                        <Icon className="w-20 h-20 sm:w-24 sm:h-24 text-primary" />
                      </div>
                      <div className="absolute -top-3 -left-3 w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center text-lg font-bold shadow-lg">
                        {String(n).padStart(2, "0")}
                      </div>
                    </div>
                  </div>
                  <div className="lg:w-1/2">
                    <span className="text-xs font-bold text-primary uppercase tracking-widest">
                      Step {String(n).padStart(2, "0")} — {t(`${stepKey}.for`)}
                    </span>
                    <h3 className="text-2xl font-bold text-text-primary mt-2">{t(`${stepKey}.title`)}</h3>
                    <p className="mt-3 text-text-secondary leading-relaxed">{t(`${stepKey}.desc`)}</p>
                    <ul className="mt-5 space-y-3">
                      {[0, 1, 2, 3].map((i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-text-secondary">
                          <div className="w-5 h-5 rounded-full bg-success-light flex items-center justify-center flex-shrink-0 mt-0.5">
                            <svg className="w-3 h-3 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          {t(`${stepKey}.details.${i}`)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* For Freelancers */}
        <section className="bg-slate-900 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-14">
              <span className="text-xs font-bold text-primary-light uppercase tracking-widest bg-primary/20 px-3 py-1 rounded-full">
                {t("forFreelancers")}
              </span>
              <h2 className="text-3xl font-bold text-white mt-4">{t("freelancerTitle")}</h2>
              <p className="mt-3 text-slate-400 max-w-xl mx-auto">{t("freelancerSubtitle")}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {forFreelancersItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.titleKey} className="bg-white/5 border border-white/10 rounded-card p-6 hover:bg-white/10 transition-colors">
                    <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-primary-light" />
                    </div>
                    <h3 className="text-base font-semibold text-white">{t(item.titleKey)}</h3>
                    <p className="mt-2 text-sm text-slate-400 leading-relaxed">{t(item.descKey)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Escrow Flow */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-text-primary">{t("escrowFlow")}</h2>
            <p className="mt-3 text-text-secondary max-w-xl mx-auto">{t("escrowFlowSubtitle")}</p>
          </div>
          <div className="bg-white rounded-card shadow-card p-8 sm:p-12">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
              <div className="text-center flex-shrink-0">
                <div className="w-16 h-16 mx-auto bg-primary-subtle rounded-2xl flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary">E</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-text-primary">{t("employer")}</p>
                <p className="text-xs text-text-muted">{t("fundsEscrow")}</p>
              </div>
              <div className="flex flex-col items-center gap-1 flex-shrink-0">
                <div className="w-16 lg:w-24 h-0.5 bg-primary rounded-full" />
                <span className="text-2xs font-bold text-primary uppercase">{t("deposit")}</span>
              </div>
              <div className="text-center flex-shrink-0">
                <div className="w-20 h-20 mx-auto bg-success rounded-2xl flex items-center justify-center shadow-lg shadow-success/20">
                  <ShieldSolid className="w-10 h-10 text-white" />
                </div>
                <p className="mt-2 text-sm font-bold text-success-dark">{t("escrow")}</p>
                <p className="text-xs text-text-muted">{t("fundsHeld")}</p>
              </div>
              <div className="flex flex-col items-center gap-1 flex-shrink-0">
                <div className="w-16 lg:w-24 h-0.5 bg-success rounded-full" />
                <span className="text-2xs font-bold text-success uppercase">{t("milestone")}</span>
              </div>
              <div className="text-center flex-shrink-0">
                <div className="w-16 h-16 mx-auto bg-cta-light rounded-2xl flex items-center justify-center">
                  <span className="text-2xl font-bold text-cta">F</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-text-primary">{t("freelancer")}</p>
                <p className="text-xs text-text-muted">{t("getsPaid")}</p>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {stats.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.titleKey} className="text-center p-4">
                    <Icon className="w-6 h-6 text-text-muted mx-auto mb-2" />
                    <p className="text-2xl font-bold text-text-primary">{s.value}</p>
                    <p className="text-xs font-medium text-text-secondary mt-1">{t(s.titleKey)}</p>
                    <p className="text-xs text-text-muted mt-0.5">{t(s.descKey)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl font-bold text-text-primary text-center mb-12">{t("faq")}</h2>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <details key={n} className="group bg-white rounded-card shadow-card overflow-hidden cursor-pointer">
                <summary className="px-6 py-5 font-medium text-text-primary flex items-center justify-between hover:text-primary transition-colors">
                  {t(`faq${n}.q`)}
                  <svg className="w-5 h-5 text-text-muted group-open:rotate-180 transition-transform flex-shrink-0 ml-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-6 pb-5 text-sm text-text-secondary leading-relaxed border-t border-slate-100 pt-4">
                  {t(`faq${n}.a`)}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="bg-gradient-to-r from-primary to-primary-dark rounded-3xl p-10 sm:p-16 text-center">
            <h2 className="text-3xl font-bold text-white">{t("cta.title")}</h2>
            <p className="mt-3 text-lg text-primary-light/80 max-w-xl mx-auto">{t("cta.subtitle")}</p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register?type=freelancer" className="px-8 py-3.5 bg-white text-primary-dark font-semibold rounded-button hover:bg-slate-100 transition-colors duration-200 shadow-lg">
                {t("cta.freelancer")}
              </Link>
              <Link href="/register?type=employer" className="px-8 py-3.5 border-2 border-white/40 text-white font-semibold rounded-button hover:bg-white/10 transition-colors duration-200">
                {t("cta.employer")}
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
