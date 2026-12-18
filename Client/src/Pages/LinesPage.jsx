import { useMemo, useState } from "react";
import { Factory, Search } from "lucide-react";
import { useApi } from "../Helpers/useApi";
import { useAuth, ROLES } from "../Context/auth";
import { PageHeader } from "../Components/PageHeader";
import { LineCard } from "../Components/LineCard";
import { Card } from "../Components/ui/Card";
import { Input } from "../Components/ui/Form";
import { EmptyState, ErrorState, Skeleton } from "../Components/ui/Feedback";

export default function LinesPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi("/lines");
  const [query, setQuery] = useState("");
  const isManager = user.role === ROLES.Manager;

  const lines = useMemo(
    () => (data ?? []).filter((l) => l.lineName.toLowerCase().includes(query.trim().toLowerCase())),
    [data, query]
  );

  return (
    <>
      <PageHeader
        title={isManager ? "My lines" : "Production lines"}
        description="Today's consumption and peak hour per line. Select a line for meter-level detail."
        actions={
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input className="pl-9" placeholder="Search lines…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search lines" />
          </div>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
        </div>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={reload} /></Card>
      ) : lines.length === 0 ? (
        <Card>
          <EmptyState
            icon={Factory}
            title={query ? "No matching lines" : "No lines yet"}
            message={query ? "Try a different search." : isManager ? "No lines are assigned to you. Ask an administrator." : "No production lines are configured."}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {lines.map((line) => <LineCard key={line.lineId} line={line} />)}
        </div>
      )}
    </>
  );
}
