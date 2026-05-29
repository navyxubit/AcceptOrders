import { StarIcon as StarOutline } from "@heroicons/react/24/outline";
import { StarIcon as StarSolid } from "@heroicons/react/24/solid";
import clsx from "clsx";

interface RatingProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  count?: number;
}

export default function Rating({
  value,
  max = 5,
  size = "md",
  showValue = true,
  count,
}: RatingProps) {
  const sizes = {
    sm: "w-3.5 h-3.5",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {Array.from({ length: max }).map((_, i) =>
          i < Math.floor(value) ? (
            <StarSolid
              key={i}
              className={clsx(sizes[size], "text-amber-400")}
            />
          ) : i < value ? (
            <div key={i} className="relative">
              <StarOutline
                className={clsx(sizes[size], "text-amber-400")}
              />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${(value % 1) * 100}%` }}
              >
                <StarSolid className={clsx(sizes[size], "text-amber-400")} />
              </div>
            </div>
          ) : (
            <StarOutline
              key={i}
              className={clsx(sizes[size], "text-slate-300")}
            />
          )
        )}
      </div>
      {showValue && (
        <span className="text-sm font-semibold text-text-primary ml-1">
          {value.toFixed(1)}
        </span>
      )}
      {count !== undefined && (
        <span className="text-xs text-text-secondary ml-1">({count})</span>
      )}
    </div>
  );
}
