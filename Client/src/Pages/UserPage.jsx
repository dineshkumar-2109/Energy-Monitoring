import { useMemo, useState } from "react";
import { Plus, Search, Trash2, Users as UsersIcon } from "lucide-react";
import api, { getErrorMessage } from "../Helpers/api";
import { useApi } from "../Helpers/useApi";
import { useAuth, ROLES } from "../Context/auth";
import { formatDate, initials } from "../Helpers/format";
import { PageHeader } from "../Components/PageHeader";
import { Card } from "../Components/ui/Card";
import { Button } from "../Components/ui/Button";
import { Field, Input, Select, SegmentedControl } from "../Components/ui/Form";
import { Modal, ConfirmDialog } from "../Components/ui/Modal";
import { EmptyState, ErrorState, Skeleton } from "../Components/ui/Feedback";
import { RoleBadge } from "../Components/ui/Badge";
import { useToast } from "../Components/ui/toast-context";

const EMPTY = { userName: "", email: "", password: "", role: ROLES.Employee, lineIds: [] };
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function validate(f) {
  const e = {};
  if (f.userName.trim().length < 2) e.userName = "Enter the person's name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
  if (!PASSWORD_RULE.test(f.password)) e.password = "At least 8 characters with upper and lower case, a number and a symbol.";
  if (f.role === ROLES.Manager && f.lineIds.length === 0) e.lineIds = "Assign at least one line to a manager.";
  return e;
}

function CreateUserModal({ open, onClose, lines, onCreated }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const toggleLine = (id) =>
    setForm((f) => ({ ...f, lineIds: f.lineIds.includes(id) ? f.lineIds.filter((x) => x !== id) : [...f.lineIds, id] }));

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    try {
      const res = await api.post("/users", {
        ...form,
        userName: form.userName.trim(),
        email: form.email.trim(),
        lineIds: form.role === ROLES.Manager ? form.lineIds : [],
      });
      onCreated(res.data);
      toast.success(`${res.data.userName} can now sign in.`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add user"
      description="Share the email and temporary password with the person securely."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="user-form" loading={saving}>Create user</Button>
        </>
      }
    >
      <form id="user-form" onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Full name" required error={errors.userName}>
          {(p) => <Input {...p} autoComplete="off" value={form.userName} onChange={set("userName")} />}
        </Field>
        <Field label="Email" required error={errors.email}>
          {(p) => <Input {...p} type="email" autoComplete="off" value={form.email} onChange={set("email")} />}
        </Field>
        <Field label="Temporary password" required error={errors.password}
          hint="At least 8 characters with upper and lower case, a number and a symbol.">
          {(p) => <Input {...p} type="password" autoComplete="new-password" value={form.password} onChange={set("password")} />}
        </Field>
        <Field label="Role" required>
          {(p) => (
            <Select {...p} value={form.role} onChange={set("role")}>
              <option value={ROLES.Employee}>Employee – view dashboard and alerts</option>
              <option value={ROLES.Manager}>Manager – manage assigned lines</option>
              <option value={ROLES.Admin}>Admin – full access</option>
            </Select>
          )}
        </Field>

        {form.role === ROLES.Manager && (
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-slate-700">Assigned lines <span className="text-red-500">*</span></legend>
            <div className="grid max-h-44 grid-cols-1 gap-1 overflow-y-auto rounded-lg p-1 ring-1 ring-slate-200 sm:grid-cols-2">
              {lines.map((l) => (
                <label key={l.lineId} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                  <input type="checkbox" className="size-4 rounded border-slate-300 accent-brand-600"
                    checked={form.lineIds.includes(l.lineId)} onChange={() => toggleLine(l.lineId)} />
                  {l.lineName}
                </label>
              ))}
              {lines.length === 0 && <p className="px-2 py-1.5 text-sm text-slate-500">No lines available.</p>}
            </div>
            {errors.lineIds && <p className="mt-1.5 text-xs text-red-600">{errors.lineIds}</p>}
          </fieldset>
        )}
      </form>
    </Modal>
  );
}

export default function UserPage() {
  const { user: me } = useAuth();
  const toast = useToast();
  const users = useApi("/users");
  const lines = useApi("/lines");
  const [role, setRole] = useState("All");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const lineName = useMemo(() => Object.fromEntries((lines.data ?? []).map((l) => [l.lineId, l.lineName])), [lines.data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (users.data ?? []).filter((u) =>
      (role === "All" || u.role === role) &&
      (!q || u.userName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)));
  }, [users.data, role, query]);

  const count = (r) => (users.data ?? []).filter((u) => r === "All" || u.role === r).length;

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await api.delete(`/users/${deleting.id}`);
      users.setData((list) => list.filter((u) => u.id !== deleting.id));
      toast.success(`${deleting.userName} was removed.`);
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
        title="Users"
        description="People who can sign in to PowerPulse and what they can access."
        actions={<Button icon={Plus} onClick={() => setCreating(true)}>Add user</Button>}
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <SegmentedControl
            label="Role"
            value={role}
            onChange={setRole}
            options={["All", ROLES.Admin, ROLES.Manager, ROLES.Employee].map((r) => ({ value: r, label: r === "All" ? "All" : `${r}s`, count: count(r) }))}
          />
          <div className="relative lg:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input className="pl-9" placeholder="Search name or email…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search users" />
          </div>
        </div>

        {lines.error && (
          // Without the line list, Managers can't be assigned to lines.
          <ErrorState message={`Couldn't load production lines: ${lines.error}`} onRetry={lines.reload} />
        )}
        {users.loading ? (
          <div className="space-y-2 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : users.error ? (
          <ErrorState message={users.error} onRetry={users.reload} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={UsersIcon} title="No users found" message="Try a different filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs font-medium text-slate-500">
                  <th scope="col" className="px-5 py-3 font-medium">User</th>
                  <th scope="col" className="px-5 py-3 font-medium">Role</th>
                  <th scope="col" className="px-5 py-3 font-medium">Lines</th>
                  <th scope="col" className="px-5 py-3 font-medium">Added</th>
                  <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                          {initials(u.userName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">
                            {u.userName} {u.id === me.id && <span className="text-xs font-normal text-slate-400">(you)</span>}
                          </p>
                          <p className="truncate text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3"><RoleBadge role={u.role} /></td>
                    <td className="px-5 py-3 text-slate-600">
                      {u.role === ROLES.Manager
                        ? (u.lineIds.map((id) => lineName[id] ?? `#${id}`).join(", ") || "—")
                        : <span className="text-slate-400">{u.role === ROLES.Admin ? "All lines" : "—"}</span>}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-slate-600">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      {u.id !== me.id && (
                        <Button size="icon-sm" variant="danger-ghost" icon={Trash2} aria-label={`Remove ${u.userName}`} onClick={() => setDeleting(u)} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {creating && (
        <CreateUserModal
          open
          onClose={() => setCreating(false)}
          lines={lines.data ?? []}
          onCreated={(u) => users.setData((list) => [...list, u].sort((a, b) => a.userName.localeCompare(b.userName)))}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteBusy}
        title="Remove user?"
        confirmLabel="Remove"
        message={deleting && `${deleting.userName} (${deleting.email}) will lose access immediately. This can't be undone.`}
      />
    </>
  );
}
