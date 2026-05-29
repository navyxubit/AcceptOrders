import Link from "next/link";
import { ClockIcon, UserGroupIcon } from "@heroicons/react/24/outline";
import Badge from "./Badge";

interface TaskCardProps {
  id: string;
  title: string;
  category: string;
  budget: number;
  currency?: string;
  bidCount: number;
  deadline: string;
  status: "open" | "in-progress" | "completed";
  employerName: string;
  tags: string[];
}

export default function TaskCard({
  id,
  title,
  category,
  budget,
  currency = "¥",
  bidCount,
  deadline,
  status,
  employerName,
  tags,
}: TaskCardProps) {
  const statusBadge = {
    open: { label: "Open", className: "bg-success-light text-success-dark" },
    "in-progress": {
      label: "In Progress",
      className: "bg-primary-subtle text-primary-dark",
    },
    completed: {
      label: "Completed",
      className: "bg-slate-100 text-text-secondary",
    },
  };

  return (
    <Link
      href={`/tasks/${id}`}
      className="block bg-white rounded-card p-6 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-primary bg-primary-subtle px-2.5 py-1 rounded-full">
          {category}
        </span>
        <Badge
          label={statusBadge[status].label}
          className={statusBadge[status].className}
        />
      </div>

      <h3 className="text-base font-semibold text-text-primary mb-2 line-clamp-2 leading-snug">
        {title}
      </h3>

      <div className="flex items-center gap-2 flex-wrap mb-3">
        {tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="text-xs text-text-secondary bg-slate-100 px-2 py-0.5 rounded"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-end justify-between mt-4 pt-4 border-t border-slate-100">
        <div>
          <p className="text-2xl font-bold text-cta tabular-nums">
            {currency}
            {budget.toLocaleString()}
          </p>
          <p className="text-xs text-text-secondary mt-0.5">
            {employerName}
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-text-secondary">
          <span className="flex items-center gap-1">
            <UserGroupIcon className="w-4 h-4" />
            {bidCount} bids
          </span>
          <span className="flex items-center gap-1">
            <ClockIcon className="w-4 h-4" />
            {deadline}
          </span>
        </div>
      </div>
    </Link>
  );
}
