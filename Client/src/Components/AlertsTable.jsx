import { useState } from "react";
import { CheckCircle2, Eye } from "lucide-react";
import api, { getErrorMessage } from "../Helpers/api";
import { useAuth, ROLES } from "../Context/auth";
import { formatDateTime, formatKwh, formatRelative } from "../Helpers/format";
import { AlertStatusBadge, AlertTypeBadge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { useToast } from "./ui/toast-context";

// Alerts table shared by the Alerts page and Line details.
// Acknowledge / resolve buttons are shown to Admins and Managers (the API checks line ownership).
export function AlertsTable({ alerts, onChange, showLine = true }) {
  const { hasRole } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(null);
  const canAct = hasRole(ROLES.Admin, ROLES.Manager);

  const update = async (alert, action) => {
    setBusy(`${alert.alertId}-${action}`);
    try {
      const res = await api.patch(`/alerts/${alert.alertId}/${action}`);
      onChange?.(res.data);
      toast.success(action === "resolve" ? "Alert resolved." : "Alert acknowledged.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs font-medium text-slate-500">
            {showLine && <th scope="col" className="px-5 py-3 font-medium">Line</th>}
            <th scope="col" className="px-5 py-3 font-medium">Type</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">Measured</th>
            <th scope="col" className="px-5 py-3 font-medium">Triggered</th>
            <th scope="col" className="px-5 py-3 font-medium">Status</th>
            {canAct && <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {alerts.map((a) => (
            <tr key={a.alertId} className="hover:bg-slate-50/60">
              {showLine && <td className="px-5 py-3 font-medium whitespace-nowrap text-slate-900">{a.lineName}</td>}
              <td className="px-5 py-3"><AlertTypeBadge type={a.type} /></td>
              <td className="px-5 py-3 text-right whitespace-nowrap text-slate-700 tabular">{formatKwh(a.triggeredValueKwh)}</td>
              <td className="px-5 py-3 whitespace-nowrap">
                <span className="text-slate-700" title={formatDateTime(a.triggeredAt)}>{formatRelative(a.triggeredAt)}</span>
              </td>
              <td className="px-5 py-3"><AlertStatusBadge status={a.status} /></td>
              {canAct && (
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-1">
                    {a.status === "Active" && (
                      <Button size="sm" variant="ghost" icon={Eye} loading={busy === `${a.alertId}-acknowledge`}
                        onClick={() => update(a, "acknowledge")}>Acknowledge</Button>
                    )}
                    {a.status !== "Resolved" && (
                      <Button size="sm" variant="secondary" icon={CheckCircle2} loading={busy === `${a.alertId}-resolve`}
                        onClick={() => update(a, "resolve")}>Resolve</Button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
