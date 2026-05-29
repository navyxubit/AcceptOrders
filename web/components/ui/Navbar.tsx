"use client";

import Link from "next/link";
import {
  MagnifyingGlassIcon,
  BriefcaseIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";

const categories = [
  { id: "C01", name: "Design & Creative" },
  { id: "C02", name: "Software Dev" },
  { id: "C03", name: "Writing & Translation" },
  { id: "C04", name: "Video & Multimedia" },
  { id: "C05", name: "Marketing" },
  { id: "C06", name: "Business & Consulting" },
  { id: "C07", name: "Data & AI" },
  { id: "C08", name: "E-commerce" },
  { id: "C09", name: "Admin Support" },
  { id: "C10", name: "Audio" },
];

export default function Navbar() {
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
              Find Tasks
            </Link>
            <Link
              href="/freelancers"
              className="text-sm font-medium text-text-secondary hover:text-primary transition-colors duration-200"
            >
              Find Freelancers
            </Link>
            <Link
              href="/how-it-works"
              className="text-sm font-medium text-text-secondary hover:text-primary transition-colors duration-200"
            >
              How It Works
            </Link>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <Link
              href="/tasks"
              className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-medium text-text-secondary hover:text-primary transition-colors duration-200"
            >
              <MagnifyingGlassIcon className="w-4 h-4" />
              <span>Search</span>
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-primary border-2 border-primary rounded-button hover:bg-primary-subtle transition-colors duration-200"
            >
              Log In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-semibold text-white bg-cta rounded-button hover:bg-cta-hover transition-colors duration-200 shadow-sm"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
