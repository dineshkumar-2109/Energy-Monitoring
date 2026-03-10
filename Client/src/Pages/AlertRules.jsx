import { useState, useEffect, useContext } from "react";
import api from "../Helpers/api";
import { UserContext } from "../Context/UserContext";

export default function AlertRules() {
    const [rules, setRules] = useState([]);
    const {user}=useContext(UserContext);
    //Get AlertRules
    useEffect(() => {
        const getRules = async () => {
            const result = await api.get("/AlertRules");
            setRules(result.data);
        };
        if(user?.role==="Admin") getRules();
    }, []);
    
    
    const [newRule, setNewRule] = useState({
        lineId: "",
        peakThreshold: "",
        dailyKwhThreshold: "",
        status: "Inactive"
    });
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({
        lineId: "",
        peakThreshold: "",
        dailyKwhThreshold: "",
        status: "Inactive"
    });

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const rulesPerPage = 5;
    const totalPages = Math.ceil(rules.length / rulesPerPage);
    const currentRules = rules.slice((currentPage - 1) * rulesPerPage, currentPage * rulesPerPage);

    // Add rule
    const handleAddRule = async () => {
        if (!newRule.lineId) return alert("Line ID required");
        if(newRule.lineId>10||newRule.lineId<0) return alert("We have only 10 lines")

        const payload = {
            ruleId:0,
            lineId: Number(newRule.lineId),
            peakThreshold: Number(newRule.peakThreshold),
            dailyKwhThreshold: Number(newRule.dailyKwhThreshold),
            status: newRule.status || "Inactive", // default if not set
        };

        try {
            // Call backend API to create rule
            const res = await api.post("/AlertRules", payload);
            console.log("Add rule response:", res.data);

            // Backend returns the created rule with ruleId and lineName included
            setRules([...rules, res.data]);

            // Reset form
            setNewRule({
                lineId: "",
                peakThreshold: "",
                dailyKwhThreshold: "",
                status: "Inactive",
                enabled: false,
            });
        } catch (err) {
            console.error("Error adding rule:", err);
            
        }
    };


    // Edit rule
    const startEdit = (rule) => {
        setEditingId(rule.ruleId);
        setForm({ ...rule });
    };
    //Update AlertRule
    const handleUpdate = async (id) => {
        console.log("Updating rule ID:", id, "with data:", form);
        try {

            const res = await api.put(`/AlertRules/${id}`, {
                ruleId: id,
                lineId: Number(form.lineId),
                peakThreshold: Number(form.peakThreshold),
                dailyKwhThreshold: Number(form.dailyKwhThreshold),
                status: form.status,
            });
            console.log("Update response:", res.data);
            setRules(rules.map((r) => (r.ruleId === id ? res.data : r)));
            setEditingId(null);
        } catch (err) {
            console.error("Error adding rule:", err.response?.data || err.message);
            
        }

    };

    // Delete rule
    const handleDelete = (id) => {
        const res = api.delete(`/AlertRules/${id}`);
        console.log("Delete response:", res.data);
        setRules(rules.filter((r) => r.ruleId !== id));

    }

    return (
        <div className="w-full min-h-screen bg-gray-50 p-4 sm:p-6 md:p-8">
            {/* Add Rule Form */}
            <div className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6 sm:p-8 mb-8 hover:shadow-xl transition-shadow">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <input
                        className="border border-gray-300 rounded-lg px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        placeholder="Line ID"
                        type="number"
                        min={1}
                        max={10}
                        value={newRule.lineId}
                        onChange={(e) => setNewRule({ ...newRule, lineId: e.target.value })}
                    />

                    <input
                        className="border border-gray-300 rounded-lg px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        placeholder="Peak Threshold (kWh)"
                        type="number"
                        value={newRule.peakThreshold}
                        onChange={(e) => setNewRule({ ...newRule, peakThreshold: e.target.value })}
                    />
                    <input
                        className="border border-gray-300 rounded-lg px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        placeholder="Daily Threshold (kWh)"
                        type="number"
                        value={newRule.dailyKwhThreshold}
                        onChange={(e) => setNewRule({ ...newRule, dailyKwhThreshold: e.target.value })}
                    />
                    <select
                        className="border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
                        value={newRule.status}
                        onChange={(e) => setNewRule({ ...newRule, status: e.target.value })}
                    >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>
                    <button
                        className="bg-linear-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg py-3 font-semibold text-sm transition-all duration-200 hover:shadow-lg active:scale-95 shadow-md"
                        onClick={handleAddRule}
                    >
                        Add Rule
                    </button>
                </div>
            </div>

            {/* Table view */}
            <div className="hidden md:block bg-white rounded-2xl shadow-lg border border-blue-100/50 overflow-hidden hover:shadow-xl transition-shadow">
                <table className="w-full text-sm">
                    <thead className="bg-linear-to-r from-blue-600/10 to-blue-400/10 border-b border-blue-100">
                        <tr>
                            <th className="p-4 text-left text-blue-900 font-semibold">Line ID</th>
                            <th className="p-4 text-left text-blue-900 font-semibold">Line Name</th>
                            <th className="p-4 text-left text-blue-900 font-semibold">Peak Threshold (kWh)</th>
                            <th className="p-4 text-left text-blue-900 font-semibold">Daily Threshold (kWh)</th>
                            <th className="p-4 text-left text-blue-900 font-semibold">Status</th>
                            <th className="p-4 text-left text-blue-900 font-semibold">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentRules.map((r) => {
                            const isEditing = editingId === r.ruleId;
                            return (
                                <tr key={r.ruleId} className={`border-b border-gray-100 hover:bg-blue-50/50 transition ${r.ruleId % 2 === 0 ? 'bg-gray-50/30' : ''}`}>
                                    <td className="p-4">{isEditing ? <input className="border rounded px-3 py-2 w-full text-xs" type="number" value={form.lineId} onChange={(e) => setForm({ ...form, lineId: e.target.value })} /> : r.lineId}</td>
                                    <td className="p-4">{isEditing ? <input disabled className="rounded px-3 py-2 w-full text-xs" value={r.lineName} /> : r.lineName}</td>
                                    <td className="p-4">{isEditing ? <input className="border rounded px-3 py-2 w-full text-xs" type="number" value={form.peakThreshold} onChange={(e) => setForm({ ...form, peakThreshold: e.target.value })} /> : r.peakThreshold}</td>
                                    <td className="p-4">{isEditing ? <input className="border rounded px-3 py-2 w-full text-xs" type="number" value={form.dailyKwhThreshold} onChange={(e) => setForm({ ...form, dailyKwhThreshold: e.target.value })} /> : r.dailyKwhThreshold}</td>
                                    <td className="p-4">
                                        {isEditing ? (
                                            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                                <option value="Active">Active</option>
                                                <option value="Inactive">Inactive</option>
                                            </select>
                                        ) : r.status === "Active" ? (
                                            <span className="px-3 py-1.5 text-xs rounded-full bg-emerald-100 text-emerald-700 font-semibold border border-emerald-200">Active</span>
                                        ) : (
                                            <span className="px-3 py-1.5 text-xs rounded-full bg-orange-100 text-orange-700 font-semibold border border-orange-200">Inactive</span>
                                        )}
                                    </td>
                                    <td className="p-4 flex gap-2">
                                        {isEditing ? (
                                            <button className="bg-emerald-600 text-white px-3 py-2 rounded-lg text-xs" onClick={() => handleUpdate(r.ruleId)}>
                                                Save
                                            </button>
                                        ) : (
                                            <button
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-all hover:shadow-md"
                                                onClick={() => startEdit(r)}
                                            >
                                                Edit
                                            </button>
                                        )}
                                        <button
                                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-all hover:shadow-md"
                                            onClick={() => handleDelete(r.ruleId)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Card view - shown only on sm */}
            <div className="md:hidden space-y-4">
                {currentRules.map((r) => {
                    const isEditing = editingId === r.ruleId;
                    return (
                        <div key={r.ruleId} className="bg-white rounded-xl shadow-md border-l-4 border-blue-600 p-5 hover:shadow-lg transition-shadow">
                            <div className="mb-4">
                                <h3 className="text-base font-bold text-blue-900 mb-2">
                                    {isEditing ? (
                                        <input
                                            disabled
                                            className=" rounded px-3 py-2 w-full text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            value={form.lineName}

                                        />
                                    ) : (
                                        r.lineName
                                    )}
                                </h3>
                                <div className="flex gap-2">
                                    {r.status === "Active" ? (
                                        <span className="px-3 py-1 text-xs rounded-full bg-emerald-100 text-emerald-700 font-semibold border border-emerald-200">Active</span>
                                    ) : (
                                        <span className="px-3 py-1 text-xs rounded-full bg-orange-100 text-orange-700 font-semibold border border-orange-200">Inactive</span>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-5 pb-5 border-b border-gray-200">
                                <div>
                                    <label className="text-xs text-gray-600 font-medium block mb-1">Line ID</label>
                                    <p className="text-sm font-semibold text-gray-900">
                                        {isEditing ? (
                                            <input
                                                className="border border-gray-300 rounded px-3 py-2 w-full text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                type="number"
                                                value={form.lineId}
                                                onChange={(e) => setForm({ ...form, lineId: e.target.value })}
                                            />
                                        ) : (
                                            r.lineId
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-600 font-medium block mb-1">Peak Threshold (kWh)</label>
                                    <p className="text-sm font-semibold text-blue-700">
                                        {isEditing ? (
                                            <input
                                                className="border border-gray-300 rounded px-3 py-2 w-full text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                type="number"
                                                value={form.peakThreshold}
                                                onChange={(e) => setForm({ ...form, peakThreshold: e.target.value })}
                                            />
                                        ) : (
                                            r.peakThreshold
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-600 font-medium block mb-1">Daily Threshold (kWh)</label>
                                    <p className="text-sm font-semibold text-blue-700">
                                        {isEditing ? (
                                            <input
                                                className="border border-gray-300 rounded px-3 py-2 w-full text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                type="number"
                                                value={form.dailyKwhThreshold}
                                                onChange={(e) => setForm({ ...form, dailyKwhThreshold: e.target.value })}
                                            />
                                        ) : (
                                            r.dailyKwhThreshold
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-600 font-medium block mb-1">Status</label>
                                    <div>
                                        {isEditing ? (
                                            <select
                                                className="border border-gray-300 rounded px-3 py-2 w-full text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                                                value={form.status}
                                                onChange={(e) => setForm({ ...form, status: e.target.value })}
                                            >
                                                <option value="Active">Active</option>
                                                <option value="Inactive">Inactive</option>
                                            </select>
                                        ) : r.status === "Active" ? (
                                            <span className="inline-block px-3 py-1 text-xs rounded-full bg-emerald-100 text-emerald-700 font-semibold border border-emerald-200">Active</span>
                                        ) : (
                                            <span className="inline-block px-3 py-1 text-xs rounded-full bg-orange-100 text-orange-700 font-semibold border border-orange-200">Inactive</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                {isEditing ? (
                                    <button
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2.5 rounded-lg text-sm font-semibold transition-all hover:shadow-md"
                                        onClick={() => handleUpdate(r.ruleId)}
                                    >
                                        Save
                                    </button>
                                ) : (
                                    <button
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2.5 rounded-lg text-sm font-semibold transition-all hover:shadow-md"
                                        onClick={() => startEdit(r)}
                                    >
                                        Edit
                                    </button>
                                )}
                                <button
                                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2.5 rounded-lg text-sm font-semibold transition-all hover:shadow-md"
                                    onClick={() => handleDelete(r.ruleId)}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center gap-2 mt-8 flex-wrap">
                <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                    className="px-3 sm:px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-md hover:shadow-lg"
                >
                    Prev
                </button>

                {totalPages <= 15 ? (
                    Array.from({ length: totalPages }, (_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrentPage(i + 1)}
                            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${currentPage === i + 1
                                ? "bg-blue-600 text-white shadow-md hover:shadow-lg"
                                : "bg-white text-blue-600 border border-blue-300 hover:bg-blue-50"
                                }`}
                        >
                            {i + 1}
                        </button>
                    ))
                ) : (
                    Array.from({ length: 3 }, (_, i) => {
                        let pageNum;
                        if (currentPage <= 2) {
                            pageNum = i + 1;
                        } else if (currentPage >= totalPages - 1) {
                            pageNum = totalPages - 2 + i;
                        } else {
                            pageNum = currentPage - 1 + i;
                        }
                        return (
                            <button
                                key={pageNum}
                                onClick={() => setCurrentPage(pageNum)}
                                className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${currentPage === pageNum
                                    ? "bg-blue-600 text-white shadow-md hover:shadow-lg"
                                    : "bg-white text-blue-600 border border-blue-300 hover:bg-blue-50"
                                    }`}
                            >
                                {pageNum}
                            </button>
                        );
                    })
                )}

                <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="px-3 sm:px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-md hover:shadow-lg"
                >
                    Next
                </button>
            </div>
        </div>
    );
}
