import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Zap, Activity, BellRing, ShieldCheck, AlertCircle } from "lucide-react";
import { useAuth } from "../Context/auth";
import { getErrorMessage } from "../Helpers/api";
import { Button } from "../Components/ui/Button";
import { Field, Input } from "../Components/ui/Form";
import { FullPageSpinner } from "../Components/ui/Feedback";

const FEATURES = [
  { icon: Activity, title: "Live consumption", text: "Hourly kWh for every production line and meter." },
  { icon: BellRing, title: "Smart alerts", text: "Get notified when a line breaks its peak or daily limit." },
  { icon: ShieldCheck, title: "Role-based access", text: "Admins, line managers and employees each see what they need." },
];

export default function LoginPage() {
  const { user, status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (status === "loading") return <FullPageSpinner />;
  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from?.pathname ?? "/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Sign in failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-slate-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "24px 24px" }}
          aria-hidden
        />
        <div className="absolute -top-32 -right-32 size-96 rounded-full bg-brand-600/30 blur-3xl" aria-hidden />
        <div className="absolute -bottom-40 -left-20 size-96 rounded-full bg-cyan-500/20 blur-3xl" aria-hidden />

        <div className="relative flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-brand-600">
            <Zap className="size-5 text-white" fill="currentColor" aria-hidden />
          </span>
          <span className="text-lg font-semibold text-white">PowerPulse</span>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight text-white">
            Know where every kilowatt goes.
          </h1>
          <p className="mt-4 text-base text-slate-300">
            Monitor energy use across your production lines, spot peaks early and act before costs climb.
          </p>
          <ul className="mt-10 space-y-5">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/10">
                  <Icon className="size-5 text-brand-300" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="text-sm text-slate-400">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">© {new Date().getFullYear()} PowerPulse</p>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-lg bg-brand-600">
              <Zap className="size-5 text-white" fill="currentColor" aria-hidden />
            </span>
            <span className="text-lg font-semibold text-slate-900">PowerPulse</span>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">Use the account your administrator created for you.</p>

          {error && (
            <div role="alert" className="mt-6 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700 ring-1 ring-red-200">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {error}
            </div>
          )}

          <form className="mt-6 space-y-5" onSubmit={handleSubmit} noValidate>
            <Field label="Email">
              {(p) => (
                <Input {...p} type="email" autoComplete="email" placeholder="you@company.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              )}
            </Field>

            <Field label="Password">
              {(p) => (
                <div className="relative">
                  <Input {...p} type={showPassword ? "text" : "password"} autoComplete="current-password"
                    className="pr-10" value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              )}
            </Field>

            <Button type="submit" size="lg" className="w-full" loading={submitting}>
              Sign in
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            New to PowerPulse? <Link to="/about" className="font-medium text-brand-600 hover:text-brand-700">Learn more</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
