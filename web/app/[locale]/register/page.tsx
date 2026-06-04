"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  BriefcaseIcon,
  UserIcon,
  EyeIcon,
  EyeSlashIcon,
  EnvelopeIcon,
  LockClosedIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { useAuthStore } from "@/stores/auth";
import { useRegister } from "@/lib/api/hooks";

type Role = "employer" | "freelancer";

const roleCards = [
  {
    id: "freelancer" as Role,
    title: "I'm a Freelancer",
    subtitle: "Find work & earn",
    icon: UserIcon,
    desc: "Browse tasks, submit bids, and get paid securely through Escrow.",
    benefits: [
      "Access 10+ categories of tasks",
      "Escrow payment protection",
      "Build reputation & level up",
    ],
  },
  {
    id: "employer" as Role,
    title: "I'm an Employer",
    subtitle: "Hire talent & get things done",
    icon: BriefcaseIcon,
    desc: "Post tasks, receive bids, and hire skilled freelancers worldwide.",
    benefits: [
      "50,000+ skilled freelancers",
      "Milestone-based Escrow release",
      "Free to post — no employer fees",
    ],
  },
];

const passwordRules = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { label: "One number", test: (p: string) => /[0-9]/.test(p) },
];

export default function RegisterPage() {
  const t = useTranslations("auth.register");
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const registerMutation = useRegister();

  const [role, setRole] = useState<Role | null>(null);
  const [apiError, setApiError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agreed, setAgreed] = useState(false);

  const isFormValid =
    role &&
    email.includes("@") &&
    email.includes(".") &&
    passwordRules.every((r) => r.test(password)) &&
    password === confirm &&
    agreed;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || !role || registerMutation.isPending) return;
    setApiError("");

    registerMutation.mutate(
      {
        account_type: role === "employer" ? "EMPLOYER" : "FREELANCER",
        email,
        password,
        display_name: email.split("@")[0],
      },
      {
        onSuccess: (data) => {
          setAuth(data.user, data.tokens.access_token, data.tokens.refresh_token);
          router.push("/dashboard");
        },
        onError: (err) => {
          setApiError(err.message);
        },
      }
    );
  };

  return (
    <>
      <Navbar />

      <main className="flex-1 bg-surface-muted min-h-[calc(100vh-4rem)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-text-primary">
              {t("title")}
            </h1>
            <p className="mt-2 text-text-secondary">
              {t("subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Role Selection Card */}
            <div className="lg:col-span-2 space-y-4">
              <p className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
                {t("step1")}
              </p>
              {roleCards.map((card) => {
                const Icon = card.icon;
                const isSelected = role === card.id;
                return (
                  <button
                    key={card.id}
                    onClick={() => setRole(card.id)}
                    className={`w-full text-left p-5 rounded-card border-2 transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "border-primary bg-primary-subtle shadow-md"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-card-hover"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                          isSelected
                            ? "bg-primary text-white"
                            : "bg-slate-100 text-text-secondary"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-text-primary">
                          {t(`${card.id}.title`)}
                        </p>
                        <p className="text-xs text-text-muted mt-0.5">
                          {t(`${card.id}.subtitle`)}
                        </p>
                        <p className="text-sm text-text-secondary mt-2 leading-relaxed">
                          {t(`${card.id}.desc`)}
                        </p>
                        {isSelected && (
                          <ul className="mt-3 space-y-1.5">
                            {card.benefits.map((b) => (
                              <li
                                key={b}
                                className="flex items-center gap-2 text-xs text-primary-dark"
                              >
                                <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
                                {b}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Registration Form */}
            <div className="lg:col-span-3">
              <p className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
                {t("step2")}
              </p>
              <div className="bg-white rounded-card p-6 sm:p-8 shadow-card space-y-5">
                {/* API error */}
                {apiError && (
                  <div className="flex items-center gap-2 p-3 bg-danger-light border border-danger/20 rounded-lg text-sm text-danger-dark">
                    <ExclamationTriangleIcon className="w-4 h-4 flex-shrink-0" />
                    {apiError}
                  </div>
                )}

                {/* Social login placeholders */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    disabled
                    className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 rounded-button text-sm font-medium text-text-secondary bg-slate-50 cursor-not-allowed opacity-60"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Google
                  </button>
                  <button
                    disabled
                    className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 rounded-button text-sm font-medium text-text-secondary bg-slate-50 cursor-not-allowed opacity-60"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#24292F">
                      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.605-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                    </svg>
                    GitHub
                  </button>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-text-muted">
                      {t("orSignUpWith")}
                    </span>
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    {t("emailLabel")}
                  </label>
                  <div className="relative">
                    <EnvelopeIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    {t("passwordLabel")}
                  </label>
                  <div className="relative">
                    <LockClosedIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t("passwordPlaceholder")}
                      className="w-full pl-10 pr-10 py-3 text-sm border border-slate-200 rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="w-4 h-4" />
                      ) : (
                        <EyeIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {/* Password strength rules */}
                  {password.length > 0 && (
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {passwordRules.map((rule) => {
                        const passes = rule.test(password);
                        return (
                          <div
                            key={rule.label}
                            className="flex items-center gap-1.5 text-xs"
                          >
                            {passes ? (
                              <CheckCircleIcon className="w-3.5 h-3.5 text-success" />
                            ) : (
                              <XCircleIcon className="w-3.5 h-3.5 text-slate-300" />
                            )}
                            <span
                              className={
                                passes ? "text-success-dark" : "text-text-muted"
                              }
                            >
                              {rule.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Confirm password */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    {t("confirmLabel")}
                  </label>
                  <div className="relative">
                    <LockClosedIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder={t("confirmPlaceholder")}
                      className={`w-full pl-10 pr-10 py-3 text-sm border rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all ${
                        confirm && confirm !== password
                          ? "border-danger focus:ring-danger/30"
                          : "border-slate-200 focus:border-primary"
                      }`}
                    />
                    {confirm && confirm === password && (
                      <CheckCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-success" />
                    )}
                  </div>
                  {confirm && confirm !== password && (
                    <p className="mt-1 text-xs text-danger">{t("passwordMismatch")}</p>
                  )}
                </div>

                {/* Terms */}
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-primary focus:ring-primary/30 cursor-pointer"
                  />
                  <span className="text-sm text-text-secondary leading-relaxed">
                    {t("agreeTerms").split("Terms of Service")[0]}{" "}
                    <Link
                      href="/terms"
                      className="text-primary hover:text-primary-dark underline"
                    >
                      Terms of Service
                    </Link>
                    ,{" "}
                    <Link
                      href="/privacy"
                      className="text-primary hover:text-primary-dark underline"
                    >
                      Privacy Policy
                    </Link>
                    , and{" "}
                    <Link
                      href="/cookies"
                      className="text-primary hover:text-primary-dark underline"
                    >
                      Cookie Policy
                    </Link>
                    .
                  </span>
                </label>

                {/* Submit */}
                <form onSubmit={handleSubmit}>
                  <button
                    type="submit"
                    disabled={!isFormValid || registerMutation.isPending}
                    className={`w-full py-3.5 font-semibold rounded-button transition-all duration-200 shadow-sm ${
                      isFormValid && !registerMutation.isPending
                        ? "bg-cta text-white hover:bg-cta-hover cursor-pointer"
                        : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    {registerMutation.isPending ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Creating account...
                      </span>
                    ) : (
                      role === "employer" ? t("submitEmployer") : t("submitFreelancer")
                    )}
                  </button>
                </form>

                {/* Already have account */}
                <p className="text-center text-sm text-text-secondary">
                  {t("haveAccount")}{" "}
                  <Link
                    href="/login"
                    className="font-medium text-primary hover:text-primary-dark transition-colors"
                  >
                    {t("logIn")}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
