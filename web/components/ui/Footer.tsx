"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

export default function Footer() {
  const t = useTranslations("footer");
  const tn = useTranslations("nav");

  const footerLinks: Record<string, { label: string; href: string }[]> = {
    [t("platform")]: [
      { label: tn("findTasks"), href: "/tasks" },
      { label: tn("findFreelancers"), href: "/freelancers" },
      { label: tn("howItWorks"), href: "/how-it-works" },
      { label: "Pricing", href: "/pricing" },
    ],
    [t("resources")]: [
      { label: t("helpCenter"), href: "/help" },
      { label: t("blog"), href: "/blog" },
      { label: t("apiDocs"), href: "/api-docs" },
      { label: t("community"), href: "/community" },
    ],
    [t("legal")]: [
      { label: t("terms"), href: "/terms" },
      { label: t("privacy"), href: "/privacy" },
      { label: t("cookies"), href: "/cookies" },
      { label: t("gdpr"), href: "/gdpr" },
    ],
  };

  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <span className="text-lg font-semibold text-white">
                Accept<span className="text-primary">Orders</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t("description")}
            </p>
          </div>

          {/* Link groups */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title} className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
                {title}
              </h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-400 hover:text-white transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            {t("copyright", { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </footer>
  );
}
