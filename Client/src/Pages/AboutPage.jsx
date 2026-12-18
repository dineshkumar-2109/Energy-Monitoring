import { Link } from "react-router-dom";
import { Zap, Activity, BellRing, Factory, ShieldCheck, LineChart, Gauge, ArrowLeft } from "lucide-react";
import { useAuth } from "../Context/auth";

const FEATURES = [
  { icon: Activity, title: "Real-time consumption", text: "Meter readings are aggregated per hour so you can see exactly when energy is used." },
  { icon: Factory, title: "Per-line insight", text: "Drill into any production line to compare its meters and spot the biggest consumers." },
  { icon: BellRing, title: "Automatic alerts", text: "Set an hourly peak and a daily limit per line. PowerPulse checks them every 15 minutes." },
  { icon: LineChart, title: "Trends over time", text: "Switch between today, this week and this month to understand usage patterns." },
  { icon: ShieldCheck, title: "Secure by design", text: "Role-based access, HttpOnly session cookies and server-side permission checks." },
  { icon: Gauge, title: "Built for the floor", text: "Clear, fast and responsive – works on a control-room screen or a phone." },
];

const ROLES = [
  { role: "Admin", text: "Manages users, alert rules and sees every line." },
  { role: "Manager", text: "Monitors the lines assigned to them and handles their alerts." },
  { role: "Employee", text: "Views the plant dashboard and the alert feed." },
];

export default function AboutPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-600">
              <Zap className="size-4 text-white" fill="currentColor" aria-hidden />
            </span>
            <span className="font-semibold text-slate-900">PowerPulse</span>
          </Link>
          <Link
            to={user ? "/dashboard" : "/login"}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700"
          >
            {user ? <><ArrowLeft className="size-4" aria-hidden /> Back to dashboard</> : "Sign in"}
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden bg-slate-900">
        <div className="absolute -top-24 right-0 size-96 rounded-full bg-brand-600/30 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-6 py-20 sm:py-24">
          <p className="text-sm font-semibold text-brand-300">Industrial energy monitoring</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Understand, control and reduce your plant's energy use.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">
            PowerPulse collects readings from every meter, turns them into clear numbers per production line and warns
            you the moment a line goes over its limits.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">What you get</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-slate-200 p-6">
              <span className="flex size-10 items-center justify-center rounded-lg bg-brand-50">
                <Icon className="size-5 text-brand-600" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Who sees what</h2>
          <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {ROLES.map(({ role, text }) => (
              <div key={role} className="rounded-xl bg-white p-6 shadow-card ring-1 ring-slate-200">
                <dt className="font-semibold text-slate-900">{role}</dt>
                <dd className="mt-1.5 text-sm text-slate-600">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} PowerPulse
      </footer>
    </div>
  );
}
