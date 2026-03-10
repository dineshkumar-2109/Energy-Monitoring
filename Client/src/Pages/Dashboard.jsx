import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  LabelList,
} from "recharts";
import api from "../Helpers/api";

function Dashboard() {
  const [period, setPeriod] = useState("Daily");
  const periods = ["Daily", "Weekly", "Monthly"];
  const [lineData, setLineData] = useState(null);
  //Get Lines Consumption Data
  useEffect(() => {
    const fetchData = async () => {
      let url;
      if (period === "Daily") url = "/Lines/consumption/daily";
      else if (period === "Weekly") url = "/Lines/consumption/thisweek";
      else url = "/Lines/consumption/thismonth";

      const res = await api.get(url);
      
      setLineData(res.data); // store everything in one state
    };

    fetchData();
  }, [period]);

  if (!lineData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  // Pie data for monthly
  const pieData = lineData.lines.map(l => ({
    name: l.lineName,
    value: l.consumption,
  }));

  const PIE_COLORS = [
    "#2563eb", "#60a5fa", "#93c5fd", "#fb923c", "#fca5a5",
    "#34d399", "#a78bfa", "#f59e0b", "#10b981", "#ef4444"
  ];

  const chartKey = "consumption";
  const chartTitle =
    period === "Weekly"
      ? "Weekly consumption (lines)"
      : period === "Daily"
        ? "Daily consumption (lines)"
        : "Monthly consumption (lines)";

  return (
    <section className="flex flex-col w-screen h-screen bg-neutral-50">
      {/* Top navigation */}
      <header className="flex flex-wrap items-center mt-2 justify-between px-6 py-4 bg-white shadow-sm">
        <h1 className="text-xl md:text-2xl font-bold text-slate-800">Energy Dashboard</h1>
        <nav className="flex gap-2 md:gap-4 mt-2 md:mt-0">
          {periods.map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 md:px-4 py-2 rounded-lg font-medium transition-all duration-300
                ${p === period ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-blue-100"}
              `}
            >
              {p}
            </button>
          ))}
        </nav>
      </header>

      {/* Main content */}
      <main className="flex-1 p-4 md:p-4 grid grid-cols-12 gap-6">
        {/* KPI cards */}
        <aside className="col-span-12 lg:col-span-3 flex flex-col md:flex-row lg:flex-col gap-4">
          <div className="flex-1 p-4 flex items-center justify-center bg-white rounded-xl shadow hover:shadow-md transition">
            <div>
              <h2 className="text-sm font-semibold text-slate-500">Total {period} Consumption</h2>
              <p className="mt-2 text-xl md:text-2xl font-bold text-blue-900">
                {lineData.totalConsumption.toLocaleString()} kWh
              </p>
            </div>
          </div>
          <div className="flex-1 p-4 flex items-center justify-center bg-white rounded-xl shadow hover:shadow-md transition">
            <div>
              <h2 className="text-sm font-semibold text-slate-500">Average {period} Consumption</h2>
              <p className="mt-2 text-xl md:text-2xl font-bold text-blue-700">
                {lineData.averageConsumption.toLocaleString()} kWh
              </p>
            </div>
          </div>
          <div className="flex-1 p-4 flex items-center justify-center bg-white rounded-xl shadow hover:shadow-md transition">
            <div>
              <h2 className="text-sm font-semibold text-slate-500">Highest {period} Consumption</h2>
              <p className="mt-2 text-xl md:text-2xl font-bold text-blue-500">
                {lineData.peakConsumption.toLocaleString()} kWh
              </p>
              <p className="mt-1 text-xs text-black">({lineData.peakLineName})</p>
            </div>
          </div>
        </aside>

        {/* Chart area */}
        <section className="col-span-12 lg:col-span-9 p-6 bg-white rounded-xl shadow-lg">
          <h2 className="mb-4 text-lg font-semibold text-slate-700">{chartTitle}</h2>
          <div className="w-full h-[360px]">
            {period === "Monthly" ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius="70%"
                    label={(entry) =>
                      `${entry.name}: ${Math.round((entry.value / pieData.reduce((s, i) => s + i.value, 0)) * 100)}%`
                    }
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${v.toLocaleString()} kWh`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={lineData.lines} margin={{ top: 20, right: 16, left: 12, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="lineName" angle={-20} textAnchor="end" height={60} />
                  <YAxis tickFormatter={(v) => v.toLocaleString()} />
                  <Tooltip formatter={(v) => `${v.toLocaleString()} kWh`} />
                  <Legend />
                  <Bar dataKey={chartKey} name={chartTitle} fill="#2563eb" barSize={30}>
                    <LabelList dataKey={chartKey} position="top" formatter={(v) => v.toLocaleString()} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </main>
    </section>
  );
}
export default Dashboard;

