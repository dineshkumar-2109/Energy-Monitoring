import { AlertTriangle, CheckCircle2, Eye, PauseCircle, PlayCircle, Zap, CalendarClock } from "lucide-react";
import { cn } from "./cn";
import { humanize } from "../../Helpers/format";

const tones = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  brand: "bg-brand-50 text-brand-700 ring-brand-200",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  warning: "bg-amber-50 text-amber-800 ring-amber-200",
  danger: "bg-red-50 text-red-700 ring-red-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
};

export function Badge({ tone = "neutral", icon: Icon, className, children }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap", tones[tone], className)}>
      {Icon && <Icon className="size-3.5" aria-hidden />}
      {children}
    </span>
  );
}

// Status always shows an icon + label, never colour alone.
const alertStatus = {
  Active: { tone: "danger", icon: AlertTriangle },
  Acknowledged: { tone: "warning", icon: Eye },
  Resolved: { tone: "success", icon: CheckCircle2 },
};

export function AlertStatusBadge({ status }) {
  const s = alertStatus[status] ?? alertStatus.Active;
  return <Badge tone={s.tone} icon={s.icon}>{status}</Badge>;
}

const alertType = {
  PeakExceeded: { icon: Zap, label: "Hourly peak" },
  DailyLimitExceeded: { icon: CalendarClock, label: "Daily limit" },
};

export function AlertTypeBadge({ type }) {
  const t = alertType[type] ?? { icon: AlertTriangle, label: humanize(type) };
  return <Badge tone="neutral" icon={t.icon}>{t.label}</Badge>;
}

export function RuleStatusBadge({ status }) {
  return status === "Active"
    ? <Badge tone="success" icon={PlayCircle}>Active</Badge>
    : <Badge tone="neutral" icon={PauseCircle}>Inactive</Badge>;
}

const roleTone = { Admin: "violet", Manager: "brand", Employee: "neutral" };
export function RoleBadge({ role }) {
  return <Badge tone={roleTone[role] ?? "neutral"}>{role}</Badge>;
}
