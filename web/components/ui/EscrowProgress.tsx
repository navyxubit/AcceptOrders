import clsx from "clsx";
import {
  LockClosedIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/solid";

interface EscrowStage {
  ratio: number;
  label: string;
  status: "released" | "held" | "frozen" | "pending";
  amount?: number;
  currency?: string;
}

interface EscrowProgressProps {
  stages: EscrowStage[];
  totalAmount: number;
  currency?: string;
  commission?: number;
}

const stageIcon = {
  released: CheckCircleIcon,
  held: LockClosedIcon,
  frozen: ExclamationTriangleIcon,
  pending: LockClosedIcon,
};

const stageColor = {
  released: "bg-success text-white",
  held: "bg-primary text-white",
  frozen: "bg-danger text-white",
  pending: "bg-slate-200 text-text-secondary",
};

const stageBarColor = {
  released: "bg-success",
  held: "bg-primary",
  frozen: "bg-danger",
  pending: "bg-slate-200",
};

export default function EscrowProgress({
  stages,
  totalAmount,
  currency = "¥",
  commission,
}: EscrowProgressProps) {
  const releasedStages = stages.filter((s) => s.status === "released").length;

  return (
    <div className="glass-card p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-semibold text-text-primary">
            Escrow Progress
          </h4>
          <p className="text-xs text-text-secondary mt-0.5">
            {releasedStages} of {stages.length} stages released
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-text-primary tabular-nums">
            {currency}
            {totalAmount.toLocaleString()}
          </p>
          {commission !== undefined && (
            <p className="text-xs text-text-secondary">
              Commission: {currency}
              {commission.toLocaleString()}
            </p>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex h-3 rounded-full overflow-hidden">
        {stages.map((stage, i) => (
          <div
            key={i}
            className={clsx(
              stageBarColor[stage.status],
              "transition-all duration-500"
            )}
            style={{ width: `${stage.ratio * 100}%` }}
          />
        ))}
      </div>

      {/* Stage labels */}
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${stages.length}, 1fr)` }}>
        {stages.map((stage, i) => {
          const Icon = stageIcon[stage.status];
          return (
            <div
              key={i}
              className="flex flex-col items-center gap-1.5 text-center"
            >
              <div
                className={clsx(
                  "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                  stageColor[stage.status]
                )}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-xs font-medium text-text-primary">
                {stage.label}
              </span>
              <span className="text-2xs font-semibold text-text-secondary tabular-nums">
                {Math.round(stage.ratio * 100)}%
              </span>
              {stage.amount && (
                <span className="text-2xs text-text-muted tabular-nums">
                  {currency}
                  {stage.amount.toLocaleString()}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
