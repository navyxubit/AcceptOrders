import Link from "next/link";
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import TaskCard from "@/components/ui/TaskCard";

// Mock data
const tasks = [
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
  {
    id: "T004",
    title: "Mobile App UI Kit — Fitness Tracking Dashboard",
    category: "Mobile Design",
    budget: 5000,
    bidCount: 9,
    deadline: "7d left",
    status: "open" as const,
    employerName: "FitLife Co.",
    tags: ["iOS", "Android", "Figma"],
  },
  {
    id: "T005",
    title: "Content Writing for Tech Blog — 20 Articles",
    category: "Copywriting",
    budget: 4000,
    bidCount: 15,
    deadline: "10d left",
    status: "open" as const,
    employerName: "DevBlog Media",
    tags: ["Tech", "SEO", "Long-form"],
  },
  {
    id: "T006",
    title: "Data Annotation for ML Model — 10K Images",
    category: "Data Labeling",
    budget: 1500,
    currency: "$",
    bidCount: 22,
    deadline: "1d left",
    status: "open" as const,
    employerName: "AI Vision Labs",
    tags: ["Bounding Box", "CVAT", "Urgent"],
  },
];

const categories = [
  "All Categories",
  "Design & Creative",
  "Software Dev",
  "Writing & Translation",
  "Video & Multimedia",
  "Marketing",
  "Business & Consulting",
  "Data & AI",
  "E-commerce",
  "Admin Support",
  "Audio",
];

export default function TasksPage() {
  return (
    <>
      <Navbar />

      <main className="flex-1 bg-surface-muted">
        {/* Header */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-text-primary">
                  Find Tasks
                </h1>
                <p className="text-sm text-text-secondary mt-1">
                  {tasks.length} open tasks across 10 categories
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select className="text-sm bg-white border border-slate-200 rounded-lg px-3 py-2 text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer">
                  <option>Newest First</option>
                  <option>Highest Budget</option>
                  <option>Most Bids</option>
                  <option>Ending Soon</option>
                </select>
                <button className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-text-secondary hover:bg-slate-50 transition-colors duration-200 cursor-pointer">
                  <FunnelIcon className="w-4 h-4" />
                  <span>Filters</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex gap-8">
            {/* Sidebar filters */}
            <aside className="hidden lg:block w-64 flex-shrink-0 space-y-6">
              {/* Search */}
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white"
                />
              </div>

              {/* Categories */}
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Categories
                </h3>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      className="block w-full text-left text-sm text-text-secondary hover:text-primary hover:bg-primary-subtle px-3 py-1.5 rounded transition-colors duration-150 cursor-pointer"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget range */}
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Budget Range
                </h3>
                <div className="space-y-2">
                  {["Under ¥1,000", "¥1,000–¥5,000", "¥5,000–¥10,000", "¥10,000+"].map(
                    (range) => (
                      <label
                        key={range}
                        className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer hover:text-text-primary"
                      >
                        <input
                          type="radio"
                          name="budget"
                          className="text-primary focus:ring-primary/30"
                        />
                        {range}
                      </label>
                    )
                  )}
                </div>
              </div>

              {/* Task type */}
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Task Type
                </h3>
                <div className="space-y-2">
                  {["Bid", "Fixed Price", "Hourly / Milestone"].map((type) => (
                    <label
                      key={type}
                      className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer hover:text-text-primary"
                    >
                      <input
                        type="checkbox"
                        className="rounded text-primary focus:ring-primary/30"
                      />
                      {type}
                    </label>
                  ))}
                </div>
              </div>
            </aside>

            {/* Task grid */}
            <div className="flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-5">
                {tasks.map((task) => (
                  <TaskCard key={task.id} {...task} />
                ))}
              </div>

              {/* Pagination */}
              <div className="mt-10 flex items-center justify-center gap-2">
                <button className="px-3 py-2 text-sm font-medium text-text-secondary border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors duration-200 cursor-pointer disabled:opacity-40" disabled>
                  Previous
                </button>
                {[1, 2, 3, "...", 8].map((page, i) => (
                  <button
                    key={i}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 cursor-pointer ${
                      page === 1
                        ? "bg-primary text-white"
                        : "text-text-secondary hover:bg-slate-100"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button className="px-3 py-2 text-sm font-medium text-text-secondary border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors duration-200 cursor-pointer">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
