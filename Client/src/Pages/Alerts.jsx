import React, { useEffect, useState } from "react";
import api from "../Helpers/api";

function Alerts() {
    const [tab, setTab] = useState("All");
    const [alerts, setAlerts] = useState(null);
    const [page, setPage] = useState(1);
    const [selectedAlert, setSelectedAlert] = useState(null);
    //Get Alerts
    useEffect(() => {
        const fetchAlerts = async () => {
            const res = await api.get('/Alerts');
            setAlerts(res.data);
        }
        fetchAlerts();
    }, [])
    if (!alerts) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
                    <p className="text-sm text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    const pageSize = 6;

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



    
    const handleView = (a) => setSelectedAlert(a);

    const filtered = alerts.filter((a) => (tab === "All" ? true : a.status === tab));

    const countAll = alerts.length;
    const countActive = alerts.filter((a) => a.status === "Active").length;
    const countResolved = alerts.filter((a) => a.status === "Resolved").length;

    const chipTone = {
        Active: "bg-amber-100 text-amber-800 border border-amber-200",
        Resolved: "bg-emerald-100 text-emerald-800 border border-emerald-200",
    };
    const catTone = {
        "Peak Exceeded": "bg-red-100 text-red-800 border border-red-200",
        "Daily Limit": "bg-blue-100 text-blue-800 border border-blue-200",
        default: "bg-neutral-100 text-neutral-800 border border-neutral-200",
    };

    // Pagination logic
    const totalPages = Math.ceil(filtered.length / pageSize);
    const startIndex = (page - 1) * pageSize;
    const paginatedAlerts = filtered.slice(startIndex, startIndex + pageSize);

    return (
        <section className="h-[100%]flex flex-col mr-2 mt-6 w-full">
            {/* Tabs */}
            <div className="flex flex-wrap w-full m-2">
                {[
                    { label: "All", count: countAll },
                    { label: "Active", count: countActive },
                    { label: "Resolved", count: countResolved },
                ].map((t) => (
                    <button
                        key={t.label}
                        className={`rounded-full m-2 px-4 py-1 text-sm border transition-colors ${tab === t.label
                            ? "bg-blue-800 text-white border-blue-600"
                            : "text-black border-neutral-300 hover:bg-blue-100 hover:text-blue-700"
                            }`}
                        onClick={() => {
                            setTab(t.label);
                            setPage(1); // reset to first page when switching tabs
                        }}
                    >
                        {t.label} ({t.count})
                    </button>
                ))}
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 m-3 w-full px-2">
                {paginatedAlerts.map((a) => {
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


                                    <button
                                        onClick={() => handleView(a)}
                                        className="rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700 whitespace-nowrap"
                                    >
                                        View Details
                                    </button>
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

                                <button
                                    onClick={() => handleView(a)}
                                    className="w-full rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
                                >
                                    View Details
                                </button>
                            </div>
                        </div>
                    );
                })}

                {paginatedAlerts.length === 0 && (
                    <div className="col-span-full rounded-lg border border-dashed p-8 text-center text-sm text-neutral-600">
                        No alerts in this category.
                    </div>
                )}
            </div>

            {/* Footer Pagination */}
            <div className="fixed bottom-0 left-[45%] flex items-center p-1 space-x-2">
                <span className="text-xs text-neutral-600">
                    Page {page} of {totalPages || 1}
                </span>
                <div className="flex justify-center gap-2">
                    <button
                        onClick={() => setPage((p) => Math.max(p - 1, 1))}
                        disabled={page === 1}
                        className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs disabled:opacity-50 hover:bg-neutral-50"
                    >
                        Prev
                    </button>
                    <button
                        onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                        disabled={page === totalPages}
                        className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs disabled:opacity-50 hover:bg-neutral-50"
                    >
                        Next
                    </button>
                </div>
            </div>
            {selectedAlert && (
                <div className="fixed inset-0 backdrop-blur-sm bg-opacity-40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-lg p-6 w-[90%] max-w-md">
                        <h2 className="text-lg font-bold mb-4">Alert Details</h2>
                        <div className="space-y-2 text-sm">
                            <p><strong>ID:</strong> {selectedAlert.lineid}</p>
                            <p><strong>Line:</strong> {selectedAlert.line.lineName} (Line {selectedAlert.lineId})</p>
                            <p><strong>Category:</strong> {selectedAlert.type}</p>
                            <p><strong>Status:</strong> {selectedAlert.status}</p>
                            <p><strong>Trigger:</strong> {selectedAlert.triggeredValue.toFixed(2)} kWh</p>
                            <p><strong>Time (UTC):</strong> {fmt(selectedAlert.alertTime)}</p>
                        </div>
                        <div className="flex justify-end mt-4">
                            <button onClick={() => setSelectedAlert(null)}
                                className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>)}
        </section>

    );
}

export default Alerts;
