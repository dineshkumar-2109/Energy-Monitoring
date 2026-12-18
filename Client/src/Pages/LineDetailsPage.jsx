import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Zap, Gauge, TrendingUp, Sigma, BellRing } from "lucide-react";
import { useApi } from "../Helpers/useApi";
import { formatDateTime, formatNumber, formatPercent } from "../Helpers/format";
import { PageHeader } from "../Components/PageHeader";
import { StatCard } from "../Components/StatCard";
import { Card, CardBody, CardHeader } from "../Components/ui/Card";
import { Field, Input, SegmentedControl } from "../Components/ui/Form";
import { EmptyState, ErrorState, Skeleton } from "../Components/ui/Feedback";
import { ChartOrTable, RankedBarChart, TrendChart } from "../Components/Charts";
import { AlertsTable } from "../Components/AlertsTable";

const PRESETS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "custom", label: "Custom" },
];

const utcMidnight = (offsetDays = 0) => {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + offsetDays));
};

// Builds the from/to query for a preset. Ranges are in UTC, like the API.
function rangeFor(preset, custom) {
  switch (preset) {
    case "yesterday": return { from: utcMidnight(-1).toISOString(), to: utcMidnight(0).toISOString() };
    case "7d": return { from: utcMidnight(-6).toISOString(), to: new Date().toISOString() };
    case "30d": return { from: utcMidnight(-29).toISOString(), to: new Date().toISOString() };
    case "custom":
      if (!custom.from || !custom.to) return null;
      return { from: `${custom.from}T00:00:00Z`, to: new Date(Date.parse(`${custom.to}T00:00:00Z`) + 86400000).toISOString() };
    default: return {};
  }
}

export default function LineDetailsPage() {
  const { lineId } = useParams();
  const [preset, setPreset] = useState("today");
  const [custom, setCustom] = useState({ from: "", to: "" });

  const range = useMemo(() => rangeFor(preset, custom), [preset, custom]);
  const customInvalid = preset === "custom" && custom.from && custom.to && custom.from > custom.to;
  const consumption = useApi(range && !customInvalid ? `/lines/${lineId}/consumption` : null, range ?? undefined);
  const alerts = useApi(`/lines/${lineId}/alerts`);

  const c = consumption.data;
  const hourly = c ? new Date(c.to) - new Date(c.from) <= 2 * 86400000 : true;
  const openAlerts = alerts.data?.filter((a) => a.status !== "Resolved").length ?? 0;

  const updateAlert = (updated) =>
    alerts.setData((list) => list.map((a) => (a.alertId === updated.alertId ? updated : a)));

  return (
    <>
      <PageHeader
        title={c?.lineName ?? (consumption.loading ? "Loading…" : "Line")}
        description={c && `${formatDateTime(c.from)} – ${formatDateTime(c.to)}`}
        actions={<SegmentedControl label="Date range" options={PRESETS} value={preset} onChange={setPreset} />}
      >
        <Link to="/lines" className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
          <ArrowLeft className="size-4" aria-hidden /> All lines
        </Link>
      </PageHeader>

      {preset === "custom" && (
        <Card className="mb-6 p-4">
          <div className="flex flex-wrap items-end gap-4">
            <Field label="From (UTC)">{(p) => <Input {...p} type="date" value={custom.from} onChange={(e) => setCustom((s) => ({ ...s, from: e.target.value }))} />}</Field>
            <Field label="To (UTC)" error={customInvalid ? "Must be on or after the start date" : undefined}>
              {(p) => <Input {...p} type="date" value={custom.to} onChange={(e) => setCustom((s) => ({ ...s, to: e.target.value }))} />}
            </Field>
            {!range && <p className="pb-2 text-sm text-slate-500">Pick both dates to load data.</p>}
          </div>
        </Card>
      )}

      {consumption.error ? (
        <Card><ErrorState message={consumption.error} onRetry={consumption.reload} /></Card>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Sigma} label="Total consumption" value={c ? formatNumber(c.totalKwh) : "—"} unit="kWh" loading={consumption.loading} />
            <StatCard icon={TrendingUp} tone="amber" label="Peak hour" value={c ? formatNumber(c.peakHourlyKwh) : "—"} unit="kWh" loading={consumption.loading}
              hint="Highest kWh in a single hour" />
            <StatCard icon={Zap} tone="violet" label="Average per meter" value={c ? formatNumber(c.averageKwhPerMeter) : "—"} unit="kWh" loading={consumption.loading} />
            <StatCard icon={Gauge} tone="emerald" label="Meters" value={c ? c.meterCount : "—"} loading={consumption.loading}
              hint={openAlerts ? `${openAlerts} open alert${openAlerts > 1 ? "s" : ""}` : "No open alerts"} />
          </section>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
            <Card className="xl:col-span-3">
              <CardHeader title="Consumption over time" description={hourly ? "kWh per hour (your local time)" : "kWh per day"} />
              <CardBody>
                {consumption.loading || !c ? <Skeleton className="h-[280px] w-full" />
                  : c.trend.length === 0 ? <EmptyState title="No readings" message="No meter readings in this period." />
                  : <TrendChart data={c.trend} hourly={hourly} />}
              </CardBody>
            </Card>

            <Card className="xl:col-span-2">
              <CardHeader title="Meters" description="kWh per meter in this period" />
              <CardBody>
                {consumption.loading || !c ? <Skeleton className="h-48 w-full" />
                  : c.meters.length === 0 ? <EmptyState icon={Gauge} title="No meters on this line" />
                  : (
                    <ChartOrTable
                      chart={<RankedBarChart data={[...c.meters].sort((a, b) => b.totalKwh - a.totalKwh)} nameKey="meterName" valueKey="totalKwh" />}
                      rows={c.meters}
                      rowKey="meterId"
                      columns={[
                        { key: "meterName", label: "Meter" },
                        { key: "totalKwh", label: "kWh", align: "right", render: (m) => formatNumber(m.totalKwh) },
                        { key: "share", label: "Share", align: "right", render: (m) => (c.totalKwh ? formatPercent((m.totalKwh / c.totalKwh) * 100) : "—") },
                      ]}
                    />
                  )}
              </CardBody>
            </Card>
          </div>
        </>
      )}

      <Card className="mt-6">
        <CardHeader title="Alerts for this line" description={alerts.data && `${alerts.data.length} total · ${openAlerts} open`} />
        {alerts.loading ? <div className="p-5"><Skeleton className="h-24 w-full" /></div>
          : alerts.error ? <ErrorState message={alerts.error} onRetry={alerts.reload} />
          : alerts.data.length === 0 ? <EmptyState icon={BellRing} title="No alerts" message="This line hasn't triggered any alerts." />
          : <AlertsTable alerts={alerts.data} onChange={updateAlert} showLine={false} />}
      </Card>

      <p className="mt-4 text-xs text-slate-400">Day boundaries for the date ranges are in UTC.</p>
    </>
  );
}
