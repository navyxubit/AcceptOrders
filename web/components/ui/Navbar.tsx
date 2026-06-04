"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import {
  MagnifyingGlassIcon,
  BriefcaseIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";
import { useAuthStore } from "@/stores/auth";
import { locales, type Locale, localeNames } from "@/lib/i18n/config";

export default function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const switchLocale = (next: Locale) => {
    const path = pathname.replace(`/${locale}`, "") || "/";
    router.push(`/${next}${path}`);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <BriefcaseIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-text-primary">
              Accept<span className="text-primary">Orders</span>
            </span>
          </Link>

          {/* Center nav links */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/tasks"
              className="text-sm font-medium text-text-secondary hover:text-primary transition-colors duration-200"
            >
              {t("findTasks")}
            </Link>
            <Link
              href="/freelancers"
              className="text-sm font-medium text-text-secondary hover:text-primary transition-colors duration-200"
            >
              {t("findFreelancers")}
            </Link>
            <Link
              href="/how-it-works"
              className="text-sm font-medium text-text-secondary hover:text-primary transition-colors duration-200"
            >
              {t("howItWorks")}
            </Link>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Locale switcher */}
            <select
              value={locale}
              onChange={(e) => switchLocale(e.target.value as Locale)}
              className="text-xs bg-transparent border border-slate-200 rounded px-2 py-1.5 text-text-secondary focus:outline-none focus:ring-1 focus:ring-primary/30 cursor-pointer hidden sm:block"
            >
              {locales.map((loc) => (
                <option key={loc} value={loc}>
                  {localeNames[loc]}
                </option>
              ))}
            </select>

            <Link
              href="/tasks"
              className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-medium text-text-secondary hover:text-primary transition-colors duration-200"
            >
              <MagnifyingGlassIcon className="w-4 h-4" />
              <span>{t("search")}</span>
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-text-secondary hover:text-primary transition-colors duration-200"
                >
                  <UserCircleIcon className="w-5 h-5" />
                  <span className="hidden sm:inline">{user?.display_name || t("dashboard")}</span>
                </Link>
                <button
                  onClick={logout}
                  className="px-3 py-2 text-sm font-medium text-text-secondary hover:text-danger transition-colors duration-200 cursor-pointer"
                >
                  <ArrowRightOnRectangleIcon className="w-5 h-5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-primary border-2 border-primary rounded-button hover:bg-primary-subtle transition-colors duration-200"
                >
                  {t("logIn")}
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-cta rounded-button hover:bg-cta-hover transition-colors duration-200 shadow-sm"
                >
                  {t("signUp")}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
