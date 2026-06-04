"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";

export default function PricingPage() {
  const t = useTranslations("pricing");

  const planKeys = ["employer", "basic", "vip", "svip"] as const;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold text-text-primary">{t("hero.title")}</h1>
            <p className="mt-4 text-lg text-text-secondary max-w-2xl mx-auto">{t("hero.subtitle")}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {planKeys.map((key) => (
              <div
                key={key}
                className={`bg-white rounded-card p-6 shadow-card flex flex-col ${
                  key === "vip" ? "ring-2 ring-primary shadow-lg scale-[1.02]" : ""
                }`}
              >
                {key === "vip" && (
                  <span className="text-xs font-bold text-primary bg-primary-subtle px-3 py-1 rounded-full self-start mb-3">
                    {t("popular")}
                  </span>
                )}
                <h3 className="text-lg font-bold text-text-primary">{t(`plans.${key}.name`)}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-text-primary">{t(`plans.${key}.price`)}</span>
                  <span className="text-sm text-text-secondary">/ {t(`plans.${key}.period`)}</span>
                </div>
                <p className="mt-3 text-sm text-text-secondary">{t(`plans.${key}.desc`)}</p>
                <ul className="mt-6 space-y-3 flex-1">
                  {Array.from({ length: Number(t(`plans.${key}.features.count`)) }).map((_, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-text-secondary">
                      <CheckCircleIcon className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                      {t(`plans.${key}.features.${i}`)}
                    </li>
                  ))}
                </ul>
                <Link
                  href={key === "employer" ? "/register?type=employer" : key === "basic" ? "/register?type=freelancer" : "/dashboard/membership"}
                  className={`mt-8 block text-center py-3 font-semibold rounded-button transition-colors duration-200 ${
                    key === "vip"
                      ? "bg-cta text-white hover:bg-cta-hover shadow-sm"
                      : "border-2 border-primary text-primary hover:bg-primary-subtle"
                  }`}
                >
                  {t(`plans.${key}.cta`)}
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-20 text-center">
            <h2 className="text-2xl font-bold text-text-primary">{t("faq.title")}</h2>
            <div className="mt-8 max-w-2xl mx-auto text-left space-y-4">
              {[0, 1, 2, 3].map((i) => (
                <details key={i} className="group bg-white rounded-card shadow-card overflow-hidden cursor-pointer">
                  <summary className="px-6 py-4 font-medium text-text-primary flex items-center justify-between hover:text-primary transition-colors">
                    {t(`faq.q${i}`)}
                    <svg className="w-5 h-5 text-text-muted group-open:rotate-180 transition-transform flex-shrink-0 ml-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="px-6 pb-4 text-sm text-text-secondary leading-relaxed">{t(`faq.a${i}`)}</div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
