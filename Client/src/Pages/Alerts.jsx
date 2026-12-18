import { useMemo, useState } from "react";
import { BellRing, RefreshCw, Search } from "lucide-react";
import { useApi } from "../Helpers/useApi";
import { PageHeader } from "../Components/PageHeader";
import { Card } from "../Components/ui/Card";
import { Button } from "../Components/ui/Button";
import { Input, Select, SegmentedControl } from "../Components/ui/Form";
import { EmptyState, ErrorState, Skeleton } from "../Components/ui/Feedback";
import { AlertsTable } from "../Components/AlertsTable";

const TYPE_OPTIONS = [
  { value: "", label: "All types" },
  { value: "PeakExceeded", label: "Hourly peak" },
  { value: "DailyLimitExceeded", label: "Daily limit" },
];

export default function Alerts() {
  const { data, loading, error, reload, setData } = useApi("/alerts");
  const [status, setStatus] = useState("Active");
  const [type, setType] = useState("");
  const [query, setQuery] = useState("");

  const all = useMemo(() => data ?? [], [data]);
  const counts = useMemo(() => ({
    All: all.length,
    Active: all.filter((a) => a.status === "Active").length,
    Acknowledged: all.filter((a) => a.status === "Acknowledged").length,
    Resolved: all.filter((a) => a.status === "Resolved").length,
  }), [all]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((a) =>
      (status === "All" || a.status === status) &&
      (!type || a.type === type) &&
      (!q || a.lineName.toLowerCase().includes(q)));
  }, [all, status, type, query]);

  const updateAlert = (updated) => setData((list) => list.map((a) => (a.alertId === updated.alertId ? updated : a)));

  return (
    <>
      <PageHeader
        title="Alerts"
        description="Raised automatically when a line goes over its hourly peak or daily limit."
        actions={<Button variant="secondary" icon={RefreshCw} onClick={reload} loading={loading && Boolean(data)}>Refresh</Button>}
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <SegmentedControl
            label="Status"
            value={status}
            onChange={setStatus}
            options={["Active", "Acknowledged", "Resolved", "All"].map((s) => ({ value: s, label: s, count: counts[s] }))}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <Input className="pl-9" placeholder="Filter by line…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Filter by line" />
            </div>
            <Select className="sm:w-40" value={type} onChange={(e) => setType(e.target.value)} aria-label="Alert type">
              {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </div>
        </div>

        {loading && !data ? (
          <div className="space-y-2 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={BellRing}
            title={all.length === 0 ? "No alerts yet" : "Nothing matches these filters"}
            message={all.length === 0 ? "Alerts appear here when a line exceeds one of its rules." : "Try another status or clear the search."}
          />
        ) : (
          <AlertsTable alerts={filtered} onChange={updateAlert} />
        )}
      </Card>
    </>
  );
}
