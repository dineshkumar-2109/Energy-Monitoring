import { Suspense, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Factory, BellRing, SlidersHorizontal, Users, Info, LogOut, Menu, X, Zap, ChevronDown,
} from "lucide-react";
import { useAuth, ROLES } from "../../Context/auth";
import { RoleBadge } from "../ui/Badge";
import { cn } from "../ui/cn";
import { initials } from "../../Helpers/format";
import { Skeleton } from "../ui/Feedback";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: [ROLES.Admin, ROLES.Manager, ROLES.Employee] },
  { to: "/lines", label: "Lines", managerLabel: "My lines", icon: Factory, roles: [ROLES.Admin, ROLES.Manager] },
  { to: "/alerts", label: "Alerts", icon: BellRing, roles: [ROLES.Admin, ROLES.Manager, ROLES.Employee] },
  { to: "/alert-rules", label: "Alert rules", icon: SlidersHorizontal, roles: [ROLES.Admin] },
  { to: "/users", label: "Users", icon: Users, roles: [ROLES.Admin] },
];

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <span className="flex size-8 items-center justify-center rounded-lg bg-brand-600 shadow-sm">
        <Zap className="size-4 text-white" fill="currentColor" aria-hidden />
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-white">PowerPulse</span>
    </div>
  );
}

function SidebarContent({ onNavigate }) {
  const { user } = useAuth();
  const items = NAV.filter((n) => n.roles.includes(user.role));

  return (
    <div className="flex h-full flex-col gap-6 bg-slate-900 px-3 py-5">
      <Brand />
      <nav className="flex flex-1 flex-col gap-1" aria-label="Main">
        <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Monitoring</p>
        {items.map(({ to, label, managerLabel, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            {({ isActive }) => (
              <>
                <Icon className={cn("size-[18px]", isActive ? "text-brand-400" : "text-slate-500 group-hover:text-slate-300")} aria-hidden />
                {user.role === ROLES.Manager && managerLabel ? managerLabel : label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <NavLink
        to="/about"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white"
      >
        <Info className="size-[18px] text-slate-500" aria-hidden />
        About
      </NavLink>
    </div>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2.5 rounded-lg py-1 pr-2 pl-1 hover:bg-slate-100"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
          {initials(user.userName)}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-sm leading-tight font-medium text-slate-900">{user.userName}</span>
          <span className="block text-xs leading-tight text-slate-500">{user.role}</span>
        </span>
        <ChevronDown className="size-4 text-slate-400" aria-hidden />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-2 w-64 rounded-xl bg-white p-1.5 shadow-pop ring-1 ring-slate-200 animate-fade-in">
          <div className="border-b border-slate-100 px-3 py-2.5">
            <p className="truncate text-sm font-medium text-slate-900">{user.userName}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
            <div className="mt-2"><RoleBadge role={user.role} /></div>
          </div>
          <button
            role="menuitem"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut className="size-4" aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50 animate-fade-in" onClick={() => setMobileOpen(false)} aria-hidden />
          <aside className="relative h-full w-64 bg-slate-900 shadow-pop animate-slide-in">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-5 right-3 rounded-md p-1 text-slate-400 hover:text-white"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            onClick={() => setMobileOpen(true)}
            className="-ml-1 rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
          <div className="flex-1" />
          <UserMenu />
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Suspense fallback={<div className="space-y-4"><Skeleton className="h-8 w-64" /><Skeleton className="h-40 w-full" /></div>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
