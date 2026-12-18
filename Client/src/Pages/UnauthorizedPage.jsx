import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../Context/auth";

export default function UnauthorizedPage() {
  const { user } = useAuth();
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-amber-50">
        <ShieldAlert className="size-7 text-amber-600" aria-hidden />
      </span>
      <p className="mt-6 text-sm font-semibold text-amber-600">403</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">You don't have access to this page</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        Your role ({user?.role}) can't open this section. If you need access, ask an administrator.
      </p>
      <Link to="/dashboard" className="mt-6 inline-flex h-9 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700">
        Go to dashboard
      </Link>
    </div>
  );
}
