"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCreateTask } from "@/lib/api/hooks";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  DocumentTextIcon,
  TagIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  ClockIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  PaperClipIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";

const categories = [
  { id: "C01", name: "Design & Creative", subs: ["Logo Design", "UI/UX Design", "Branding", "Illustration", "Packaging"] },
  { id: "C02", name: "Software Development", subs: ["Web Development", "Mobile App", "API Development", "Game Dev", "Embedded"] },
  { id: "C03", name: "Writing & Translation", subs: ["Copywriting", "Translation", "Technical Writing", "Proofreading", "SEO Content"] },
  { id: "C04", name: "Video & Multimedia", subs: ["Video Editing", "Animation", "Voice Over", "VFX", "Live Streaming"] },
  { id: "C05", name: "Marketing", subs: ["Social Media", "SEO", "Email Marketing", "Ad Campaigns", "Content Marketing"] },
  { id: "C06", name: "Business & Consulting", subs: ["Market Research", "Business Plan", "Legal Advice", "Financial Consulting", "HR Consulting"] },
  { id: "C07", name: "Data & AI", subs: ["Data Analysis", "ML Model Training", "NLP", "Data Visualization", "AI Data Labeling"] },
  { id: "C08", name: "E-commerce", subs: ["Product Photography", "Listing Optimization", "Store Setup", "Customer Service", "Supply Chain"] },
  { id: "C09", name: "Admin Support", subs: ["Virtual Assistant", "Data Entry", "Document Formatting", "Online Research", "Transcription"] },
  { id: "C10", name: "Audio", subs: ["Audio Editing", "Mixing & Mastering", "Sound Design", "Podcast Production", "Voice Synthesis"] },
];

const taskModes = [
  { id: "bid", name: "Bid Mode", desc: "Freelancers compete with proposals. You choose the best one.", icon: DocumentTextIcon },
  { id: "fixed", name: "Fixed Price", desc: "Set a total price for the entire task. Best for well-defined scope.", icon: CurrencyDollarIcon },
  { id: "hourly", name: "Hourly / Project", desc: "Pay by the hour or negotiate a project rate. Ideal for ongoing work.", icon: ClockIcon },
];

const releasePatterns = [
  { id: "4321", name: "4321 Standard", desc: "40% → 30% → 20% → 10%", stages: 4, default: true },
  { id: "full", name: "Full Release", desc: "100% on completion", stages: 1 },
  { id: "5050", name: "50/50 Split", desc: "50% → 50%", stages: 2 },
  { id: "custom", name: "Custom Split", desc: "Define your own stages", stages: 0 },
];

const orderTypes = [
  { id: "domestic", name: "Domestic Order", desc: "Visible to Chinese users only", icon: ShieldCheckIcon },
  { id: "international", name: "International Order", desc: "Visible globally, multi-language", icon: GlobeAltIcon },
];

const skillSuggestions = [
  "Figma", "Photoshop", "Illustrator", "React", "Vue", "Node.js", "Python",
  "Go", "PostgreSQL", "Docker", "AWS", "iOS", "Android", "Flutter",
  "After Effects", "Premiere Pro", "Sketch", "InDesign",
];

export default function NewTaskPage() {
  const t = useTranslations("taskNew");
  const router = useRouter();
  const createTaskMutation = useCreateTask();
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  // Step 1: Basic Info
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategory, setSubcategory] = useState("");

  // Step 2: Requirements
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [ndaRequired, setNdaRequired] = useState(false);
  const [files, setFiles] = useState<string[]>([]);

  // Step 3: Budget & Timeline
  const [mode, setMode] = useState("bid");
  const [budget, setBudget] = useState("");
  const [currency, setCurrency] = useState<"CNY" | "USD">("CNY");
  const [releasePattern, setReleasePattern] = useState("4321");
  const [deadline, setDeadline] = useState("");
  const [orderType, setOrderType] = useState("domestic");

  const selectedCategory = categories.find((c) => c.id === categoryId);

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
    }
    setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const canNextStep1 = title.length >= 10 && description.length >= 30 && categoryId && subcategory;
  const canNextStep2 = skills.length > 0 && deliverables.length >= 10;
  const canNextStep3 = mode && budget && Number(budget) > 0 && deadline;

  return (
    <>
      <Navbar />

      <main className="flex-1 bg-surface-muted min-h-[calc(100vh-4rem)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/tasks"
              className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-primary transition-colors"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Back to tasks
            </Link>
            <h1 className="text-2xl font-bold text-text-primary mt-3">
              Post a New Task
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              Fill in the details below to attract the best freelancers
            </p>
          </div>

          {/* Step Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {["Basic Info", "Requirements", "Budget & Timeline", "Review"].map(
                (label, i) => {
                  const stepNum = i + 1;
                  const isActive = stepNum === step;
                  const isDone = stepNum < step;
                  return (
                    <div key={label} className="flex items-center flex-1">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                            isDone
                              ? "bg-success text-white"
                              : isActive
                              ? "bg-primary text-white ring-4 ring-primary/20"
                              : "bg-slate-200 text-text-muted"
                          }`}
                        >
                          {isDone ? (
                            <CheckIcon className="w-5 h-5" />
                          ) : (
                            stepNum
                          )}
                        </div>
                        <span
                          className={`text-xs mt-1.5 font-medium hidden sm:block ${
                            isActive
                              ? "text-primary"
                              : isDone
                              ? "text-success"
                              : "text-text-muted"
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                      {stepNum < totalSteps && (
                        <div
                          className={`flex-1 h-0.5 mx-2 mt-[-0.75rem] ${
                            stepNum < step ? "bg-success" : "bg-slate-200"
                          }`}
                        />
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-card p-6 sm:p-8 shadow-card">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-6 animate-fade-in">
                <h2 className="text-lg font-semibold text-text-primary">
                  Task Details
                </h2>

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    Task Title <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder='e.g. "Modern SaaS Landing Page Design with Dark Mode"'
                    maxLength={120}
                    className="w-full px-4 py-3 text-sm border border-slate-200 rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                  <p className="mt-1 text-xs text-text-muted flex justify-between">
                    <span>Be specific — good titles attract better bids</span>
                    <span className={title.length < 10 ? "text-danger" : "text-success"}>
                      {title.length}/120
                    </span>
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    Description <span className="text-danger">*</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your project in detail — what you need, style preferences, target audience, constraints, reference examples..."
                    rows={6}
                    className="w-full px-4 py-3 text-sm border border-slate-200 rounded-card bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-y"
                  />
                  <p className="mt-1 text-xs text-text-muted flex justify-between">
                    <span>Minimum 30 characters</span>
                    <span className={description.length < 30 ? "text-danger" : "text-success"}>
                      {description.length} chars
                    </span>
                  </p>
                </div>

                {/* Category & Subcategory */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">
                      Category <span className="text-danger">*</span>
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => {
                        setCategoryId(e.target.value);
                        setSubcategory("");
                      }}
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary cursor-pointer"
                    >
                      <option value="">Select a category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">
                      Subcategory <span className="text-danger">*</span>
                    </label>
                    <select
                      value={subcategory}
                      onChange={(e) => setSubcategory(e.target.value)}
                      disabled={!categoryId}
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed"
                    >
                      <option value="">Select a subcategory</option>
                      {selectedCategory?.subs.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Requirements */}
            {step === 2 && (
              <div className="space-y-6 animate-fade-in">
                <h2 className="text-lg font-semibold text-text-primary">
                  Skills & Deliverables
                </h2>

                {/* Skills */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    Required Skills <span className="text-danger">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSkill(skillInput);
                        }
                      }}
                      placeholder="Type a skill and press Enter..."
                      className="flex-1 px-4 py-3 text-sm border border-slate-200 rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => addSkill(skillInput)}
                      disabled={!skillInput.trim()}
                      className="px-4 py-3 text-sm font-medium text-primary border-2 border-primary rounded-button hover:bg-primary-subtle transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {skills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1.5 text-sm bg-primary-subtle text-primary-dark px-3 py-1.5 rounded-full"
                        >
                          {s}
                          <button
                            type="button"
                            onClick={() => removeSkill(s)}
                            className="hover:text-danger transition-colors cursor-pointer"
                          >
                            <XMarkIcon className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="mt-2 text-xs text-text-muted">
                    Suggestions:{" "}
                    {skillSuggestions
                      .filter((s) => !skills.includes(s))
                      .slice(0, 8)
                      .map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => addSkill(s)}
                          className="text-primary hover:text-primary-dark cursor-pointer ml-1"
                        >
                          {s}
                        </button>
                      ))}
                  </p>
                </div>

                {/* Deliverables */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    Expected Deliverables <span className="text-danger">*</span>
                  </label>
                  <textarea
                    value={deliverables}
                    onChange={(e) => setDeliverables(e.target.value)}
                    placeholder="List what the freelancer should deliver, e.g.:&#10;• Logo in AI + PNG + SVG formats&#10;• Brand color palette (3-5 colors)&#10;• Typography recommendations&#10;• Brand guidelines PDF (2-3 pages)"
                    rows={5}
                    className="w-full px-4 py-3 text-sm border border-slate-200 rounded-card bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-y"
                  />
                </div>

                {/* NDA */}
                <label className="flex items-start gap-3 p-4 bg-warning-light rounded-card cursor-pointer border border-warning/20">
                  <input
                    type="checkbox"
                    checked={ndaRequired}
                    onChange={(e) => setNdaRequired(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-primary focus:ring-primary/30 cursor-pointer"
                  />
                  <div>
                    <p className="text-sm font-semibold text-text-primary">
                      Require NDA (Non-Disclosure Agreement)
                    </p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Freelancers must sign an NDA before viewing task details
                    </p>
                  </div>
                </label>

                {/* File attachments (placeholder) */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    Attachments
                  </label>
                  <div className="border-2 border-dashed border-slate-300 rounded-card p-6 text-center hover:border-primary/40 transition-colors cursor-pointer">
                    <PaperClipIcon className="w-8 h-8 text-text-muted mx-auto mb-2" />
                    <p className="text-sm text-text-secondary">
                      Drag & drop files here, or click to browse
                    </p>
                    <p className="text-xs text-text-muted mt-1">
                      Max 500MB per file. Supported: PDF, ZIP, PNG, JPG, PSD, AI, SKETCH
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Budget & Timeline */}
            {step === 3 && (
              <div className="space-y-6 animate-fade-in">
                <h2 className="text-lg font-semibold text-text-primary">
                  Budget & Timeline
                </h2>

                {/* Task Mode */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-3">
                    Task Mode <span className="text-danger">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {taskModes.map((m) => {
                      const Icon = m.icon;
                      const isSelected = mode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMode(m.id)}
                          className={`text-left p-4 rounded-card border-2 transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? "border-primary bg-primary-subtle"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 mb-2 ${
                              isSelected ? "text-primary" : "text-text-muted"
                            }`}
                          />
                          <p className="text-sm font-semibold text-text-primary">
                            {m.name}
                          </p>
                          <p className="text-xs text-text-secondary mt-0.5">
                            {m.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Budget */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-text-primary mb-1.5">
                      Budget <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder={mode === "bid" ? "e.g. 5000" : mode === "hourly" ? "e.g. 150" : "e.g. 3000"}
                      min={1}
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                    <p className="mt-1 text-xs text-text-muted">
                      {mode === "bid"
                        ? "Recommended range: ¥500–¥50,000"
                        : mode === "hourly"
                        ? "Per hour rate"
                        : "Total fixed price for the entire task"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">
                      Currency
                    </label>
                    <div className="flex rounded-button border border-slate-200 overflow-hidden">
                      {(["CNY", "USD"] as const).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCurrency(c)}
                          className={`flex-1 py-3 text-sm font-medium transition-colors cursor-pointer ${
                            currency === c
                              ? "bg-primary text-white"
                              : "bg-white text-text-secondary hover:bg-slate-50"
                          }`}
                        >
                          {c === "CNY" ? "¥ CNY" : "$ USD"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Release Pattern */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-3">
                    Escrow Release Pattern
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {releasePatterns.map((r) => {
                      const isSelected = releasePattern === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setReleasePattern(r.id)}
                          className={`text-center p-4 rounded-card border-2 transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? "border-primary bg-primary-subtle"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <p className="text-sm font-semibold text-text-primary">
                            {r.name}
                          </p>
                          <p className="text-xs text-text-secondary mt-1">
                            {r.desc}
                          </p>
                          {r.stages > 0 && (
                            <p className="text-xs text-text-muted mt-1">
                              {r.stages} stage{r.stages > 1 ? "s" : ""}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Deadline */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">
                    Delivery Deadline <span className="text-danger">*</span>
                  </label>
                  <div className="relative">
                    <CalendarIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-button bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                {/* Order type */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-3">
                    Order Visibility
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {orderTypes.map((o) => {
                      const Icon = o.icon;
                      const isSelected = orderType === o.id;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => setOrderType(o.id)}
                          className={`flex items-center gap-3 p-4 rounded-card border-2 transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? "border-primary bg-primary-subtle"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 ${
                              isSelected ? "text-primary" : "text-text-muted"
                            }`}
                          />
                          <div>
                            <p className="text-sm font-semibold text-text-primary">
                              {o.name}
                            </p>
                            <p className="text-xs text-text-secondary">
                              {o.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Review */}
            {step === 4 && (
              <div className="space-y-6 animate-fade-in">
                <h2 className="text-lg font-semibold text-text-primary">
                  Review Your Task
                </h2>

                <div className="bg-surface-muted rounded-card p-5 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Title
                    </p>
                    <p className="text-sm text-text-primary mt-1 font-medium">
                      {title}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Category
                      </p>
                      <p className="text-sm text-text-primary mt-1">
                        {selectedCategory?.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Subcategory
                      </p>
                      <p className="text-sm text-text-primary mt-1">
                        {subcategory}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Mode
                      </p>
                      <p className="text-sm text-text-primary mt-1 capitalize">
                        {mode}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Order Type
                      </p>
                      <p className="text-sm text-text-primary mt-1 capitalize">
                        {orderType}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Description
                    </p>
                    <p className="text-sm text-text-secondary mt-1 leading-relaxed line-clamp-4">
                      {description}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Required Skills
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {skills.map((s) => (
                        <span
                          key={s}
                          className="text-xs bg-primary-subtle text-primary-dark px-2 py-0.5 rounded-full"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Deliverables
                    </p>
                    <p className="text-sm text-text-secondary mt-1 leading-relaxed whitespace-pre-line line-clamp-3">
                      {deliverables}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Budget
                      </p>
                      <p className="text-lg font-bold text-cta mt-1">
                        {currency === "CNY" ? "¥" : "$"}
                        {Number(budget).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Release Pattern
                      </p>
                      <p className="text-sm text-text-primary mt-1">
                        {releasePatterns.find((r) => r.id === releasePattern)?.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Deadline
                      </p>
                      <p className="text-sm text-text-primary mt-1">{deadline}</p>
                    </div>
                  </div>

                  {ndaRequired && (
                    <div className="flex items-center gap-2 text-xs text-warning-dark bg-warning-light px-3 py-2 rounded-lg">
                      <ShieldCheckIcon className="w-4 h-4" />
                      NDA required — freelancers must sign before viewing
                    </div>
                  )}
                </div>

                {/* Fee summary */}
                <div className="bg-white border border-slate-200 rounded-card p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Task budget</span>
                    <span className="font-medium text-text-primary">
                      {currency === "CNY" ? "¥" : "$"}
                      {Number(budget).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Employer fee</span>
                    <span className="font-medium text-success">Free</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-slate-100">
                    <span className="font-semibold text-text-primary">
                      You pay
                    </span>
                    <span className="font-bold text-cta">
                      {currency === "CNY" ? "¥" : "$"}
                      {Number(budget).toLocaleString()}
                    </span>
                  </div>
                </div>

                <label className="flex items-start gap-2 text-xs text-text-secondary">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="mt-0.5 rounded border-slate-300 text-primary focus:ring-primary/30"
                  />
                  I confirm that all information is accurate. I understand that
                  after publishing, I can only edit the task before receiving
                  any bids.
                </label>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                disabled={step === 1}
                className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-text-secondary border border-slate-200 rounded-button hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeftIcon className="w-4 h-4" />
                Previous
              </button>

              {step < totalSteps ? (
                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  disabled={
                    (step === 1 && !canNextStep1) ||
                    (step === 2 && !canNextStep2) ||
                    (step === 3 && !canNextStep3)
                  }
                  className="flex items-center gap-1.5 px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-button hover:bg-primary-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm"
                >
                  Next Step
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              ) : (
                <button
                  className="flex items-center gap-1.5 px-8 py-3 text-sm font-semibold text-white bg-cta rounded-button hover:bg-cta-hover transition-colors cursor-pointer shadow-sm disabled:opacity-50"
                  disabled={createTaskMutation.isPending}
                  onClick={() => {
                    createTaskMutation.mutate(
                      {
                        title,
                        description,
                        category_id: categoryId,
                        subcategory_id: subcategory,
                        order_type: (orderType as "DOMESTIC" | "INTERNATIONAL") || "DOMESTIC",
                        mode: (mode as "BID" | "FIXED_PRICE" | "HOURLY") || "BID",
                        budget: Number(budget) || 0,
                        currency: "CNY",
                        release_pattern: (releasePattern as "4321" | "5050" | "full" | "custom") || "4321",
                        delivery_deadline_days: Number(deadline) || 14,
                        required_level: 0,
                        tags: skills,
                        requires_nda: ndaRequired,
                      },
                      {
                        onSuccess: (task) => {
                          router.push(`/tasks/${task.id}`);
                        },
                      }
                    );
                  }}
                >
                  <CheckIcon className="w-4 h-4" />
                  {createTaskMutation.isPending ? "Publishing..." : t("publish")}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
