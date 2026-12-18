import { useState } from "react";
import { Plus, Pencil, Trash2, SlidersHorizontal } from "lucide-react";
import api, { getErrorMessage } from "../Helpers/api";
import { useApi } from "../Helpers/useApi";
import { formatKwh } from "../Helpers/format";
import { PageHeader } from "../Components/PageHeader";
import { Card } from "../Components/ui/Card";
import { Button } from "../Components/ui/Button";
import { Field, Input, Select } from "../Components/ui/Form";
import { Modal, ConfirmDialog } from "../Components/ui/Modal";
import { EmptyState, ErrorState, Skeleton } from "../Components/ui/Feedback";
import { RuleStatusBadge } from "../Components/ui/Badge";
import { useToast } from "../Components/ui/toast-context";

const EMPTY = { lineId: "", peakHourlyThresholdKwh: "", dailyThresholdKwh: "", status: "Active" };

function validate(form) {
  const errors = {};
  const peak = Number(form.peakHourlyThresholdKwh);
  const daily = Number(form.dailyThresholdKwh);
  if (!form.lineId) errors.lineId = "Choose a line.";
  if (!(peak > 0)) errors.peakHourlyThresholdKwh = "Enter a value above 0.";
  if (!(daily > 0)) errors.dailyThresholdKwh = "Enter a value above 0.";
  if (peak > 0 && daily > 0 && peak > daily) errors.peakHourlyThresholdKwh = "Can't be higher than the daily limit.";
  return errors;
}

function RuleForm({ open, onClose, rule, lines, takenLineIds, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(rule ? {
    lineId: String(rule.lineId),
    peakHourlyThresholdKwh: String(rule.peakHourlyThresholdKwh),
    dailyThresholdKwh: String(rule.dailyThresholdKwh),
    status: rule.status,
  } : EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;

    setSaving(true);
    const body = {
      lineId: Number(form.lineId),
      peakHourlyThresholdKwh: Number(form.peakHourlyThresholdKwh),
      dailyThresholdKwh: Number(form.dailyThresholdKwh),
      status: form.status,
    };
    try {
      const res = rule ? await api.put(`/alert-rules/${rule.alertRuleId}`, body) : await api.post("/alert-rules", body);
      onSaved(res.data, Boolean(rule));
      toast.success(rule ? "Rule updated." : "Rule created.");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const availableLines = lines.filter((l) => !takenLineIds.includes(l.lineId) || l.lineId === rule?.lineId);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={rule ? "Edit alert rule" : "New alert rule"}
      description="Alerts are raised when the whole line goes over these limits."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="rule-form" loading={saving}>{rule ? "Save changes" : "Create rule"}</Button>
        </>
      }
    >
      <form id="rule-form" onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Line" required error={errors.lineId}
          hint={!rule && availableLines.length === 0 ? "Every line already has a rule." : undefined}>
          {(p) => (
            <Select {...p} value={form.lineId} onChange={set("lineId")} disabled={Boolean(rule)}>
              <option value="">Select a line…</option>
              {availableLines.map((l) => <option key={l.lineId} value={l.lineId}>{l.lineName}</option>)}
            </Select>
          )}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Hourly peak limit (kWh)" required error={errors.peakHourlyThresholdKwh} hint="Max kWh in any hour">
            {(p) => <Input {...p} type="number" min="0" step="0.01" inputMode="decimal" value={form.peakHourlyThresholdKwh} onChange={set("peakHourlyThresholdKwh")} />}
          </Field>
          <Field label="Daily limit (kWh)" required error={errors.dailyThresholdKwh} hint="Max kWh per day (UTC)">
            {(p) => <Input {...p} type="number" min="0" step="0.01" inputMode="decimal" value={form.dailyThresholdKwh} onChange={set("dailyThresholdKwh")} />}
          </Field>
        </div>
        <Field label="Status">
          {(p) => (
            <Select {...p} value={form.status} onChange={set("status")}>
              <option value="Active">Active – checked every 15 minutes</option>
              <option value="Inactive">Inactive – paused</option>
            </Select>
          )}
        </Field>
      </form>
    </Modal>
  );
}

export default function AlertRules() {
  const toast = useToast();
  const rules = useApi("/alert-rules");
  const lines = useApi("/lines");
  const [editing, setEditing] = useState(null); // null | "new" | rule
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const onSaved = (saved, isUpdate) =>
    rules.setData((list) => (isUpdate ? list.map((r) => (r.alertRuleId === saved.alertRuleId ? saved : r)) : [...list, saved]));

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await api.delete(`/alert-rules/${deleting.alertRuleId}`);
      rules.setData((list) => list.filter((r) => r.alertRuleId !== deleting.alertRuleId));
      toast.success("Rule deleted.");
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Alert rules"
        description="One rule per line. Active rules are checked every 15 minutes."
        actions={<Button icon={Plus} onClick={() => setEditing("new")} disabled={!lines.data}>New rule</Button>}
      />

      {lines.error && (
        // Rules can't be created or edited without the line list, so say why instead of just disabling buttons.
        <Card className="mb-4">
          <ErrorState message={`Couldn't load production lines: ${lines.error}`} onRetry={lines.reload} />
        </Card>
      )}
      <Card>
        {rules.loading ? (
          <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : rules.error ? (
          <ErrorState message={rules.error} onRetry={rules.reload} />
        ) : rules.data.length === 0 ? (
          <EmptyState icon={SlidersHorizontal} title="No alert rules" message="Create a rule to get alerts when a line uses too much energy."
            action={<Button icon={Plus} onClick={() => setEditing("new")} disabled={!lines.data}>New rule</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs font-medium text-slate-500">
                  <th scope="col" className="px-5 py-3 font-medium">Line</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Hourly peak limit</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Daily limit</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rules.data.map((r) => (
                  <tr key={r.alertRuleId} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-medium text-slate-900">{r.lineName}</td>
                    <td className="px-5 py-3 text-right text-slate-700 tabular">{formatKwh(r.peakHourlyThresholdKwh)}</td>
                    <td className="px-5 py-3 text-right text-slate-700 tabular">{formatKwh(r.dailyThresholdKwh)}</td>
                    <td className="px-5 py-3"><RuleStatusBadge status={r.status} /></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Button size="icon-sm" variant="ghost" icon={Pencil} aria-label={`Edit rule for ${r.lineName}`} onClick={() => setEditing(r)} disabled={!lines.data} />
                        <Button size="icon-sm" variant="danger-ghost" icon={Trash2} aria-label={`Delete rule for ${r.lineName}`} onClick={() => setDeleting(r)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editing && (
        <RuleForm
          open
          key={editing === "new" ? "new" : editing.alertRuleId}
          rule={editing === "new" ? null : editing}
          lines={lines.data ?? []}
          takenLineIds={(rules.data ?? []).map((r) => r.lineId)}
          onClose={() => setEditing(null)}
          onSaved={onSaved}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteBusy}
        title="Delete alert rule?"
        message={deleting && `${deleting.lineName} will no longer raise alerts. Existing alerts are kept.`}
      />
    </>
  );
}
