import { Card } from "./ui/Card";
import { Skeleton } from "./ui/Feedback";
import { cn } from "./ui/cn";

const iconTones = {
  brand: "bg-brand-50 text-brand-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
  violet: "bg-violet-50 text-violet-600",
  slate: "bg-slate-100 text-slate-600",
};

// KPI tile: label, big number with unit, optional hint line.
export function StatCard({ icon: Icon, label, value, unit, hint, tone = "brand", loading }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {Icon && (
          <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", iconTones[tone])}>
            <Icon className="size-[18px]" aria-hidden />
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="mt-2 h-8 w-28" />
      ) : (
        <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 tabular">
          {value}
          {unit && <span className="ml-1 text-sm font-medium text-slate-500">{unit}</span>}
        </p>
      )}
      {hint && <p className="mt-1 truncate text-xs text-slate-500">{hint}</p>}
    </Card>
  );
}
