import { useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { BarChart3, Table2 } from "lucide-react";
import { formatCompact, formatDay, formatHour, formatKwh, formatDateTime, formatDate } from "../Helpers/format";
import { SegmentedControl } from "./ui/Form";

// Validated categorical slot 1 (single-series charts only) + recessive axes/grid.
const SERIES = "#257de0";
const GRID = "#e2e8f0";
const AXIS = "#64748b";
const axisProps = { stroke: AXIS, fontSize: 12, tickLine: false, axisLine: false };

function ChartTooltip({ active, payload, label, labelFormatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-white px-3 py-2 text-xs shadow-pop ring-1 ring-slate-200">
      <p className="font-medium text-slate-500">{labelFormatter ? labelFormatter(label) : label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular">{formatKwh(payload[0].value)}</p>
    </div>
  );
}

// Area chart of kWh over time. `hourly` decides the x-axis labels.
export function TrendChart({ data, hourly, height = 280 }) {
  const tick = hourly ? formatHour : formatDay;
  const tooltipLabel = hourly ? formatDateTime : formatDate;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SERIES} stopOpacity={0.22} />
            <stop offset="100%" stopColor={SERIES} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="timestamp" tickFormatter={tick} minTickGap={24} {...axisProps} />
        <YAxis tickFormatter={formatCompact} width={48} {...axisProps} />
        <Tooltip
          content={<ChartTooltip labelFormatter={tooltipLabel} />}
          cursor={{ stroke: AXIS, strokeWidth: 1, strokeDasharray: "4 4" }}
        />
        <Area
          type="monotone"
          dataKey="kwh"
          stroke={SERIES}
          strokeWidth={2}
          fill="url(#trendFill)"
          activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// Horizontal bars: one bar per item, sorted by the caller.
export function RankedBarChart({ data, nameKey, valueKey }) {
  const height = Math.max(160, data.length * 40 + 24);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barCategoryGap={8}>
        <CartesianGrid stroke={GRID} horizontal={false} />
        <XAxis type="number" tickFormatter={formatCompact} {...axisProps} />
        <YAxis type="category" dataKey={nameKey} width={140} interval={0} {...axisProps} tick={{ fill: "#334155", fontSize: 12 }} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f1f5f9" }} />
        <Bar dataKey={valueKey} fill={SERIES} radius={[0, 4, 4, 0]} maxBarSize={24} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Chart with a table view toggle (accessible alternative to the graphic).
export function ChartOrTable({ chart, columns, rows, rowKey }) {
  const [view, setView] = useState("chart");
  return (
    <div>
      <div className="mb-3 flex justify-end">
        <SegmentedControl
          label="View"
          value={view}
          onChange={setView}
          options={[
            { value: "chart", label: <span className="inline-flex items-center gap-1"><BarChart3 className="size-3.5" />Chart</span> },
            { value: "table", label: <span className="inline-flex items-center gap-1"><Table2 className="size-3.5" />Table</span> },
          ]}
        />
      </div>
      {view === "chart" ? chart : (
        <div className="max-h-80 overflow-auto rounded-lg ring-1 ring-slate-200">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-xs text-slate-500">
              <tr>{columns.map((c) => <th key={c.key} className={`px-3 py-2 font-medium ${c.align === "right" ? "text-right" : "text-left"}`}>{c.label}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r[rowKey]}>
                  {columns.map((c) => (
                    <td key={c.key} className={`px-3 py-2 text-slate-700 ${c.align === "right" ? "text-right tabular" : ""}`}>
                      {c.render ? c.render(r) : r[c.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
