import { useState } from "react";
import { Link } from "react-router-dom";
import { Zap, Activity, Gauge, BellRing, Trophy, Sigma, ArrowRight } from "lucide-react";
import { useApi } from "../Helpers/useApi";
import { useAuth } from "../Context/auth";
import { formatKwh, formatNumber, formatPercent, formatRelative } from "../Helpers/format";
import { PageHeader } from "../Components/PageHeader";
import { StatCard } from "../Components/StatCard";
import { Card, CardBody, CardHeader } from "../Components/ui/Card";
import { SegmentedControl } from "../Components/ui/Form";
import { EmptyState, ErrorState, Skeleton } from "../Components/ui/Feedback";
import { AlertTypeBadge } from "../Components/ui/Badge";
import { ChartOrTable, RankedBarChart, TrendChart } from "../Components/Charts";

const PERIODS = [
  { value: "Day", label: "Today" },
  { value: "Week", label: "This week" },
  { value: "Month", label: "This month" },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function Dashboard() {
  const { user } = useAuth();
  const [period, setPeriod] = useState("Day");
  const summary = useApi("/dashboard/summary");
  const overview = useApi("/dashboard/consumption", { period });
  const alerts = useApi("/alerts", { status: "Active" });

  const periodLabel = PERIODS.find((p) => p.value === period).label.toLowerCase();
  const s = summary.data;
  const o = overview.data;

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${user.userName.split(" ")[0]}`}
        description="Here's how your plant is using energy."
        actions={<SegmentedControl label="Period" options={PERIODS} value={period} onChange={setPeriod} />}
      />

      {/* Today's KPIs */}
      <section aria-label="Today" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Zap} label="Energy used today" value={s ? formatNumber(s.todayKwh) : "—"} unit="kWh"
          loading={summary.loading} hint={s && `${s.lineCount} production lines`} />
        <StatCard icon={Activity} tone="violet" label="Demand variation" value={s ? formatPercent(s.demandVariationPercent) : "—"}
          loading={summary.loading} hint="Gap between busiest and quietest hour" />
        <StatCard icon={Gauge} tone="emerald" label="Meters" value={s ? s.activeMeters : "—"}
          loading={summary.loading} hint="Installed across all lines" />
        <StatCard icon={BellRing} tone={s?.activeAlerts ? "red" : "slate"} label="Open alerts" value={s ? s.activeAlerts : "—"}
          loading={summary.loading} hint={s?.activeAlerts ? "Need attention" : "All clear"} />
      </section>

      {summary.error && <Card className="mt-4"><ErrorState message={summary.error} onRetry={summary.reload} /></Card>}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Trend */}
        <Card className="xl:col-span-2">
          <CardHeader
            title={`Consumption ${periodLabel}`}
            description={period === "Day" ? "kWh per hour, all lines" : "kWh per day, all lines"}
          />
          <CardBody>
            {overview.loading ? <Skeleton className="h-[280px] w-full" />
              : overview.error ? <ErrorState message={overview.error} onRetry={overview.reload} />
              : o.trend.length === 0 ? <EmptyState title="No readings yet" message={`No meter readings were recorded ${periodLabel}.`} />
              : <TrendChart data={o.trend} hourly={period === "Day"} />}
          </CardBody>
        </Card>

        {/* Period totals */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 xl:grid-cols-1">
          <StatCard icon={Sigma} label={`Total ${periodLabel}`} value={o ? formatNumber(o.totalKwh) : "—"} unit="kWh" loading={overview.loading} />
          <StatCard icon={Activity} tone="slate" label="Average per line" value={o ? formatNumber(o.averageKwhPerLine) : "—"} unit="kWh" loading={overview.loading} />
          <StatCard icon={Trophy} tone="amber" label="Highest consuming line" value={o?.peakLine ? o.peakLine.lineName : "—"}
            hint={o?.peakLine && formatKwh(o.peakLine.kwh)} loading={overview.loading} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Per line */}
        <Card className="xl:col-span-2">
          <CardHeader title="Consumption by line" description={`Total kWh ${periodLabel}`} />
          <CardBody>
            {overview.loading ? <Skeleton className="h-48 w-full" />
              : overview.error ? null
              : o.lines.length === 0 ? <EmptyState title="No lines configured" />
              : (
                <ChartOrTable
                  chart={<RankedBarChart data={o.lines} nameKey="lineName" valueKey="kwh" />}
                  rows={o.lines}
                  rowKey="lineId"
                  columns={[
                    { key: "lineName", label: "Line" },
                    { key: "kwh", label: "kWh", align: "right", render: (r) => formatNumber(r.kwh) },
                    { key: "share", label: "Share", align: "right",
                      render: (r) => (o.totalKwh ? formatPercent((r.kwh / o.totalKwh) * 100) : "—") },
                  ]}
                />
              )}
          </CardBody>
        </Card>

        {/* Open alerts */}
        <Card>
          <CardHeader
            title="Open alerts"
            actions={<Link to="/alerts" className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">View all <ArrowRight className="size-3.5" /></Link>}
          />
          {alerts.loading ? (
            <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : alerts.error ? (
            <ErrorState message={alerts.error} onRetry={alerts.reload} />
          ) : alerts.data.length === 0 ? (
            <EmptyState icon={BellRing} title="No open alerts" message="Every line is within its limits." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {alerts.data.slice(0, 6).map((a) => (
                <li key={a.alertId} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{a.lineName}</p>
                    <p className="text-xs text-slate-500">{formatKwh(a.triggeredValueKwh)} · {formatRelative(a.triggeredAt)}</p>
                  </div>
                  <AlertTypeBadge type={a.type} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
