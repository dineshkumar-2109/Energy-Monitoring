import React, { useState, useEffect, useContext } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import { Calendar, TrendingUp, Zap, ArrowLeft, Filter } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../Helpers/api';

// ✅ Stat Card Component
import StatCard from '../Components/StatCard';
import { UserContext } from '../Context/UserContext';


function LineDetailsPage() {
  const { user } = useContext(UserContext);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [lineInfo, setLineInfo] = useState(null);
  const [originalLineInfo, setOriginalLineInfo] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [error, setError] = useState(null);

  if (error) {
    alert(error);
  }

  const { lineId } = useParams();
  const navigate = useNavigate();

  const onBack = () => {
    if (user?.role === "Admin") {
      navigate('/lines');
    }
    else {
      navigate('/');
    }

  }

  // ✅ Fetch default line info when page loads
  useEffect(() => {
    const fetchLineInfo = async () => {
      try {
        const res = await api.get(`/LineConsumption/consumption/${lineId}`);


        setLineInfo(res.data);
        setOriginalLineInfo(res.data); // keep original for reset

      } catch (err) {
        setError(err.response?.data?.message);
        console.error("Error fetching line info:", err);
      }
    };
    if (lineId) fetchLineInfo();
  }, [lineId]);
  useEffect(() => {
    const getAlert = async () => {
      try {
        const lineAlert = await api.get(`/Alerts/lineAlert/${lineId}`);
        console.log(lineAlert.data);
        setAlerts(lineAlert.data);
      }
      catch (err) {
        setError(err.response?.data?.message);
        console.log(err.response?.data?.message);
      }

    }
    if (lineId && user?.role === "Manager") getAlert();
  }, [lineId])
  const chipTone = {
    Active: "bg-amber-100 text-amber-800 border border-amber-200",
    Resolved: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  };
  const catTone = {
    "Peak Exceeded": "bg-red-100 text-red-800 border border-red-200",
    "Daily Limit": "bg-blue-100 text-blue-800 border border-blue-200",
    default: "bg-neutral-100 text-neutral-800 border border-neutral-200",
  };
  const fmt = (iso) =>
    new Date(iso).toLocaleString("en-GB", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "UTC",
    });

  //Add functionality to resolve the alert
  const handleResolve = async (id) => {
    try {
      const res = await api.put(`/Alerts/resolve/${id}`)
      const updateAlerts = alerts.map(a => a.alertId == id ? { ...a, status: "Resolved" } : a);
      setAlerts(updateAlerts);
      console.log(res.data)
    }
    catch (err) {
      console.log("An error occurred resolving", err)
    }

  }

  // ✅ Apply filter → call range API
  const handleDateFilter = async () => {
    if (!dateRange.start || !dateRange.end) return;

    try {
      const res = await api.get(
        `/LineConsumption/consumption-range/${lineId}?startDate=${dateRange.start}&endDate=${dateRange.end}`
      );

      setLineInfo(res.data); // overwrite with filtered data
      setShowDateFilter(false);
    } catch (err) {
      console.error("Error fetching filtered line info:", err);
    }
  };

  // ✅ Reset → restore original data
  const handleReset = () => {
    setDateRange({ start: '', end: '' });
    setLineInfo(originalLineInfo);
    setShowDateFilter(false);
  };

  if (!lineInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100" >
      {/* Header */}
      <div className="bg-white shadow-sm border-b mt-3 border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3 ">
            <button onClick={onBack} className="p-1.5 rounded-md hover:bg-gray-100 transition-colors">
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-gray-900">{lineInfo.lineName}</h1>
              <p className="text-xs sm:text-sm text-gray-500">Real-time meter monitoring</p>
            </div>
          </div>
          <button
            onClick={() => setShowDateFilter(!showDateFilter)}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-sm text-sm"
          >
            <Filter className="w-4 h-4" />
            <span>Filter Dates</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
        {/* Date Filter */}
        {showDateFilter && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-blue-600" />
              <h3 className="text-base font-semibold text-gray-900">Select Date Range</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleDateFilter}
                className="flex-1 px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Apply Filter
              </button>
              <button
                onClick={handleReset}
                className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors text-sm font-medium"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="flex flex-wrap gap-3 sm:gap-4">
          <StatCard icon={<Zap />} label="Total Power" value={`${lineInfo.totalConsumption.toFixed(2)} kW`} color="emerald" />
          <StatCard icon={<TrendingUp />} label="Average Power" value={`${lineInfo.averageConsumption.toFixed(2)} kW`} color="blue" />
          <StatCard icon={<Zap />} label="Active Meters" value={lineInfo.numberOfMeters} color="purple" />
          <StatCard icon={<TrendingUp />} label="Peak Power Consumption" value={`${lineInfo.peakConsumption.toFixed(2)} kW`} color="orange" />
        </div>

        {/* Meters Grid */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-600" /> Meter Readings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {lineInfo.meters.map((meter) => (
              <div
                key={meter.meterId}
                className="p-2.5 sm:p-3 bg-gradient-to-br from-blue-50 to-slate-50 rounded-md border border-blue-100 hover:shadow-sm hover:border-blue-300 transition-all group"
              >
                <div className="flex justify-between items-start mb-1.5">
                  <h3 className="text-sm sm:text-[15px] font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                    {meter.meterName}
                  </h3>
                  <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500" />
                </div>
                <div className="mt-2">
                  <p className="text-[11px] sm:text-xs text-gray-600 mb-0.5 leading-tight">
                    Power Consumption
                  </p>
                  <p className="text-sm sm:text-sm font-bold text-blue-600 leading-tight">
                    {meter.consumption.toFixed(2)} kW
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/*alerts*/}
        {user?.role === "Manager" && (
          alerts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {alerts.map((a) => {
                const statusClass = chipTone[a.status] || chipTone.Active;
                const catClass = catTone[a.type] || catTone.default;

                return (
                  <div
                    key={a.alertId}
                    className="rounded-xl border border-neutral-200 bg-white shadow hover:shadow-md p-4 w-full"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <h3 className="text-base font-semibold text-gray-800">{a.line.lineName}</h3>
                        <div className="flex gap-2 flex-wrap">
                          <span className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${statusClass}`}>
                            {a.status}
                          </span>
                          <span className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${catClass}`}>
                            {a.type}
                          </span>
                        </div>
                      </div>
                      {/* actions: hidden on small, shown on sm+ */}
                      <div className="hidden sm:flex items-center gap-2">
                        {a.status === "Active" && (
                          <button
                            onClick={() => handleResolve(a.alertId)}
                            className="rounded-md bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700 whitespace-nowrap"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                    </div>
                    <hr className="my-3 border-neutral-200" />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                      <div className="flex flex-col">
                        <span className="text-xs text-neutral-600 font-semibold">Trigger Value</span>
                        <span className="text-lg font-semibold text-gray-900">{a.triggeredValue.toFixed(2)} kWh</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-neutral-600 font-semibold">Alert Time</span>
                        <span className="text-sm font-medium text-gray-800">{fmt(a.alertTime).replace(",", "")}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-neutral-600 font-semibold">Line ID</span>
                        <span className="text-sm font-medium text-gray-800">Line {a.lineId}</span>
                      </div>
                    </div>
                    {/* On small screens show the actions at the bottom of the card */}
                    <div className="sm:hidden flex gap-2 flex-col">
                      {a.status === "Active" && (
                        <button
                          onClick={() => handleResolve(a.alertId)}
                          className="w-full rounded-md bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="col-span-full rounded-lg border border-dashed p-8 text-center text-sm text-neutral-600">
              No alerts in this category.
            </div>
          )
        )}

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-3">
          {/* Bar Chart */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2.5 sm:p-3">
            <h2 className="text-sm sm:text-base font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              Power Distribution
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={lineInfo.meters}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="meterName"
                  tick={{ fontSize: 9 }}
                  angle={-25}
                  textAnchor="end"
                  height={50}
                />
                <YAxis tick={{ fontSize: 9 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.08)'
                  }}
                  labelStyle={{ fontSize: 11, fontWeight: 600 }}
                  itemStyle={{ fontSize: 11 }}
                />
                <Bar dataKey="consumption" fill="#3b82f6" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Line Chart */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2.5 sm:p-3">
            <h2 className="text-sm sm:text-base font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              Power Consumption Trend
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={lineInfo.meters}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="meterName"
                  tick={{ fontSize: 9 }}
                  angle={-25}
                  textAnchor="end"
                  height={50}
                />
                <YAxis tick={{ fontSize: 9 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.08)'
                  }}
                  labelStyle={{ fontSize: 11, fontWeight: 600 }}
                  itemStyle={{ fontSize: 11 }}
                />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Line
                  type="monotone"
                  dataKey="consumption"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={{ fill: '#3b82f6', r: 2 }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div >
    </div >
  );
}

export default LineDetailsPage;


