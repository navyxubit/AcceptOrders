import clsx from "clsx";

interface BadgeProps {
  label: string;
  className?: string;
  variant?: "solid" | "outline";
}

export default function Badge({
  label,
  className,
  variant = "solid",
}: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full transition-colors",
        variant === "outline" && "border",
        className
      )}
    >
      {label}
    </span>
  );
}
