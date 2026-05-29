import Link from "next/link";
import {
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  CurrencyDollarIcon,
  ArrowRightIcon,
  BoltIcon,
  DocumentCheckIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import {
  ShieldCheckIcon as ShieldSolid,
} from "@heroicons/react/24/solid";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import TaskCard from "@/components/ui/TaskCard";

const categories = [
  { id: "C01", name: "Design & Creative", desc: "Logo, UI, Branding" },
  { id: "C02", name: "Software Dev", desc: "Web, Mobile, API" },
  { id: "C03", name: "Writing & Translation", desc: "Copy, Localization" },
  { id: "C04", name: "Video & Multimedia", desc: "Edit, Animation" },
  { id: "C05", name: "Marketing", desc: "SEO, Social, Ads" },
  { id: "C06", name: "Business & Consulting", desc: "Strategy, Research" },
  { id: "C07", name: "Data & AI", desc: "ML, Analytics, Labeling" },
  { id: "C08", name: "E-commerce", desc: "Listing, Photo, Ops" },
  { id: "C09", name: "Admin Support", desc: "Virtual Assistant, Entry" },
  { id: "C10", name: "Audio", desc: "Mix, Podcast, Voice" },
];

const featuredTasks = [
  {
    id: "T001",
    title: "Modern SaaS Landing Page Design with Dark Mode",
    category: "UI Design",
    budget: 3500,
    bidCount: 12,
    deadline: "3d left",
    status: "open" as const,
    employerName: "TechStart Inc.",
    tags: ["Figma", "SaaS", "Dark Mode"],
  },
  {
    id: "T002",
    title: "Build REST API for Cross-border Payment Integration",
    category: "Backend Dev",
    budget: 8000,
    bidCount: 7,
    deadline: "5d left",
    status: "open" as const,
    employerName: "PayBridge Ltd.",
    tags: ["Go", "PostgreSQL", "Stripe"],
  },
  {
    id: "T003",
    title: "English to Japanese Product Description Translation (50 SKUs)",
    category: "Translation",
    budget: 2000,
    bidCount: 18,
    deadline: "2d left",
    status: "open" as const,
    employerName: "GlobalShop",
    tags: ["EN→JA", "E-commerce", "50 items"],
  },
];

const trustFeatures = [
  {
    icon: ShieldCheckIcon,
    title: "Escrow Protection",
    desc: "Funds held securely until you approve the work. Milestone-based release for large projects.",
  },
  {
    icon: GlobeAltIcon,
    title: "Global Compliance",
    desc: "GDPR + PIPL compliant. Multi-currency support with locked exchange rates.",
  },
  {
    icon: CurrencyDollarIcon,
    title: "Three Guarantees",
    desc: "Completion, Originality, and After-sale guarantees backed by security deposits.",
  },
];

const howItWorks = [
  {
    step: "01",
    icon: MagnifyingGlassIcon,
    title: "Post a Task",
    desc: "Describe your project, set budget and deadline. Choose from 10 categories.",
  },
  {
    step: "02",
    icon: BoltIcon,
    title: "Receive Bids",
    desc: "Talented freelancers worldwide submit proposals. Compare and choose the best.",
  },
  {
    step: "03",
    icon: ShieldSolid,
    title: "Fund Escrow",
    desc: "Deposit payment into secure Escrow. Work begins only after both parties confirm.",
  },
  {
    step: "04",
    icon: DocumentCheckIcon,
    title: "Approve & Release",
    desc: "Review deliverables. Funds release automatically upon approval. Rate your experience.",
  },
];

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main className="flex-1">
        {/* ── Hero ── */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-primary-subtle">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
            <div className="text-center max-w-3xl mx-auto animate-slide-up">
              <h1 className="text-hero sm:text-5xl lg:text-6xl text-text-primary text-balance">
                Find Global Talent
                <br />
                <span className="text-primary">for Any Task</span>
              </h1>
              <p className="mt-6 text-hero-sub text-text-secondary text-balance max-w-2xl mx-auto">
                Connect with skilled freelancers worldwide. Secure Escrow
                payments, 10 categories, 3 flexible task modes.
              </p>

              {/* Search bar */}
              <div className="mt-10 max-w-2xl mx-auto">
                <div className="flex items-center bg-white rounded-2xl shadow-card-hover border border-slate-200 p-2 focus-within:ring-2 focus-within:ring-primary/30 transition-all">
                  <MagnifyingGlassIcon className="w-5 h-5 text-text-muted ml-3 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder='Try "logo design" or "mobile app development"...'
                    className="flex-1 px-4 py-3 text-base outline-none bg-transparent text-text-primary placeholder:text-text-muted"
                  />
                  <Link
                    href="/tasks"
                    className="px-6 py-3 bg-cta text-white font-semibold rounded-xl hover:bg-cta-hover transition-colors duration-200 flex-shrink-0 shadow-sm"
                  >
                    Search
                  </Link>
                </div>
                <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
                  <span className="text-xs text-text-muted">Popular:</span>
                  {["Logo Design", "Web Dev", "Translation", "Data Entry", "SEO"].map(
                    (term) => (
                      <Link
                        key={term}
                        href={`/tasks?q=${encodeURIComponent(term)}`}
                        className="text-xs text-text-secondary bg-white/80 px-3 py-1 rounded-full border border-slate-200 hover:border-primary hover:text-primary transition-colors duration-200 cursor-pointer"
                      >
                        {term}
                      </Link>
                    )
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-xl mx-auto">
                {[
                  { value: "50K+", label: "Freelancers" },
                  { value: "10K+", label: "Employers" },
                  { value: "¥5M+", label: "Monthly GMV" },
                  { value: "92%", label: "Satisfaction" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <p className="text-2xl font-bold text-text-primary tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Categories ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-text-primary">
              Explore 10 Categories
            </h2>
            <p className="mt-3 text-text-secondary">
              From design to AI — find the right talent for every project
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/tasks?category=${cat.id}`}
                className="group flex flex-col items-center gap-3 p-6 bg-white rounded-card shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 cursor-pointer text-center"
              >
                <div className="w-12 h-12 bg-primary-subtle rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-200">
                  <span className="text-lg font-bold group-hover:text-white">
                    {cat.id.slice(1)}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary group-hover:text-primary transition-colors duration-200">
                    {cat.name}
                  </p>
                  <p className="text-xs text-text-muted mt-0.5">{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Featured Tasks ── */}
        <section className="bg-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-3xl font-bold text-text-primary">
                  Featured Tasks
                </h2>
                <p className="mt-2 text-text-secondary">
                  High-value projects waiting for the right talent
                </p>
              </div>
              <Link
                href="/tasks"
                className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-dark transition-colors duration-200"
              >
                View all tasks
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredTasks.map((task) => (
                <TaskCard key={task.id} {...task} />
              ))}
            </div>
          </div>
        </section>

        {/* ── How It Works ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-text-primary">
              How Escrow Protects You
            </h2>
            <p className="mt-3 text-text-secondary">
              Secure transactions in 4 simple steps
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative p-6 text-center group"
                >
                  <div className="w-14 h-14 mx-auto bg-primary-subtle rounded-2xl flex items-center justify-center group-hover:bg-primary transition-colors duration-200">
                    <Icon className="w-7 h-7 text-primary group-hover:text-white transition-colors duration-200" />
                  </div>
                  <p className="mt-4 text-xs font-bold text-primary uppercase tracking-wider">
                    Step {item.step}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-text-primary">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-text-secondary leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Trust / Safety ── */}
        <section className="bg-slate-900 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-14">
              <h2 className="text-3xl font-bold text-white">
                Built on Trust & Security
              </h2>
              <p className="mt-3 text-slate-400">
                Your funds and data are protected at every step
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {trustFeatures.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="glass-card !bg-white/5 !border-white/10 p-8 text-center"
                  >
                    <div className="w-14 h-14 mx-auto bg-primary/20 rounded-2xl flex items-center justify-center">
                      <Icon className="w-7 h-7 text-primary-light" />
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                      {feature.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="bg-gradient-to-r from-primary to-primary-dark rounded-3xl p-10 sm:p-16 text-center">
            <h2 className="text-3xl font-bold text-white">
              Ready to Get Started?
            </h2>
            <p className="mt-3 text-lg text-primary-light/80 max-w-xl mx-auto">
              Join 50,000+ freelancers and 10,000+ employers on the world&apos;s
              most trusted cross-border marketplace.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register?type=freelancer"
                className="px-8 py-3.5 bg-white text-primary-dark font-semibold rounded-button hover:bg-slate-100 transition-colors duration-200 shadow-lg"
              >
                Start Freelancing
              </Link>
              <Link
                href="/register?type=employer"
                className="px-8 py-3.5 border-2 border-white/40 text-white font-semibold rounded-button hover:bg-white/10 transition-colors duration-200"
              >
                Post a Task
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
