"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  UserCircleIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
  BellIcon,
  GlobeAltIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";

const tabs = ["profile", "security", "notifications"] as const;
type Tab = (typeof tabs)[number];

export default function SettingsPage() {
  const t = useTranslations();
  const [tab, setTab] = useState<Tab>("profile");

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface-muted">
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-primary transition-colors">
              <ArrowLeftIcon className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-bold text-text-primary mb-6">Settings</h1>
          <div className="flex gap-8">
            <nav className="w-48 flex-shrink-0 space-y-1">
              {[
                { id: "profile" as Tab, icon: UserCircleIcon, label: "Profile" },
                { id: "security" as Tab, icon: ShieldCheckIcon, label: "Security" },
                { id: "notifications" as Tab, icon: BellIcon, label: "Notifications" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => setTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      tab === item.id ? "bg-primary-subtle text-primary" : "text-text-secondary hover:bg-slate-100"
                    }`}>
                    <Icon className="w-4 h-4" />{item.label}
                  </button>
                );
              })}
            </nav>
            <div className="flex-1 bg-white rounded-card p-6 shadow-card">
              {tab === "profile" && (
                <div className="space-y-5">
                  <h2 className="text-lg font-semibold text-text-primary">Profile Information</h2>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">Display Name</label>
                    <input type="text" defaultValue="Alex Chen" className="w-full px-4 py-2.5 border border-slate-200 rounded-button text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">Bio</label>
                    <textarea rows={3} defaultValue="Senior Brand Designer with 5+ years experience." className="w-full px-4 py-2.5 border border-slate-200 rounded-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">Location</label>
                    <input type="text" defaultValue="Shanghai, China" className="w-full px-4 py-2.5 border border-slate-200 rounded-button text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <button className="px-6 py-2.5 bg-cta text-white font-semibold rounded-button hover:bg-cta-hover transition-colors shadow-sm cursor-pointer">Save Changes</button>
                </div>
              )}
              {tab === "security" && (
                <div className="space-y-5">
                  <h2 className="text-lg font-semibold text-text-primary">Security</h2>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">Current Password</label>
                    <input type="password" className="w-full px-4 py-2.5 border border-slate-200 rounded-button text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1">New Password</label>
                    <input type="password" className="w-full px-4 py-2.5 border border-slate-200 rounded-button text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div className="pt-4 border-t border-slate-100">
                    <p className="text-sm font-medium text-text-primary mb-2">Two-Factor Authentication</p>
                    <p className="text-xs text-text-secondary mb-3">Add an extra layer of security to your account.</p>
                    <button className="px-4 py-2 border-2 border-primary text-primary font-medium rounded-button hover:bg-primary-subtle transition-colors cursor-pointer text-sm">Enable 2FA</button>
                  </div>
                  <button className="px-6 py-2.5 bg-cta text-white font-semibold rounded-button hover:bg-cta-hover transition-colors shadow-sm cursor-pointer">Update Password</button>
                </div>
              )}
              {tab === "notifications" && (
                <div className="space-y-5">
                  <h2 className="text-lg font-semibold text-text-primary">Notification Preferences</h2>
                  {[
                    { label: "New bids on my tasks", desc: "When freelancers bid on tasks you posted" },
                    { label: "Bid accepted/rejected", desc: "When an employer accepts or rejects your bid" },
                    { label: "Escrow updates", desc: "When funds are released or refunded" },
                    { label: "New messages", desc: "When you receive a new message" },
                    { label: "Task reminders", desc: "Deadline and milestone reminders" },
                  ].map((n) => (
                    <label key={n.label} className="flex items-start gap-3 cursor-pointer">
                      <input type="checkbox" defaultChecked className="mt-0.5 rounded border-slate-300 text-primary focus:ring-primary/30" />
                      <div>
                        <p className="text-sm font-medium text-text-primary">{n.label}</p>
                        <p className="text-xs text-text-secondary">{n.desc}</p>
                      </div>
                    </label>
                  ))}
                  <button className="px-6 py-2.5 bg-cta text-white font-semibold rounded-button hover:bg-cta-hover transition-colors shadow-sm cursor-pointer">Save Preferences</button>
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
