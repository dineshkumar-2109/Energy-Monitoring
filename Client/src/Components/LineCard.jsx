import { Link } from "react-router-dom";
import { Factory, ChevronRight, Gauge, BellRing } from "lucide-react";
import { Card } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { formatNumber } from "../Helpers/format";

export function LineCard({ line }) {
  const hasAlerts = line.activeAlerts > 0;
  return (
    <Link to={`/lines/${line.lineId}`} className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-brand-500">
      <Card className="h-full p-5 transition-all group-hover:-translate-y-0.5 group-hover:border-brand-200 group-hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-brand-50 group-hover:text-brand-600">
              <Factory className="size-5" aria-hidden />
            </span>
            <div>
              <h3 className="font-semibold text-slate-900">{line.lineName}</h3>
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <Gauge className="size-3.5" aria-hidden /> {line.meterCount} {line.meterCount === 1 ? "meter" : "meters"}
              </p>
            </div>
          </div>
          {hasAlerts
            ? <Badge tone="danger" icon={BellRing}>{line.activeAlerts} open</Badge>
            : <Badge tone="success">Normal</Badge>}
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-slate-50 px-3 py-2.5">
            <dt className="text-xs text-slate-500">Today</dt>
            <dd className="mt-0.5 text-lg font-semibold text-slate-900 tabular">
              {formatNumber(line.todayKwh)} <span className="text-xs font-medium text-slate-500">kWh</span>
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 px-3 py-2.5">
            <dt className="text-xs text-slate-500">Peak hour</dt>
            <dd className="mt-0.5 text-lg font-semibold text-slate-900 tabular">
              {formatNumber(line.peakHourlyKwh)} <span className="text-xs font-medium text-slate-500">kWh</span>
            </dd>
          </div>
        </dl>

        <p className="mt-4 flex items-center gap-1 text-sm font-medium text-brand-600">
          View details <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </p>
      </Card>
    </Link>
  );
}
