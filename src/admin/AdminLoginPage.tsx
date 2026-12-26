import { useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, User } from "lucide-react";
import { BRAND_PLACEHOLDER } from "@/data/menuData";
import {
  fetchCurrentAdminApi,
  getStoredAdminToken,
  loginAdminApi,
  setStoredAdminToken,
} from "@/services/api";

interface AdminLoginPageProps {
  onLoginSuccess: () => void;
  onBackToWebsite: () => void;
}

export function AdminLoginPage({
  onLoginSuccess,
  onBackToWebsite,
}: AdminLoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Auto-redirect if valid token already exists
  useEffect(() => {
    const token = getStoredAdminToken();
    if (!token) return;
    fetchCurrentAdminApi()
      .then(() => onLoginSuccess())
      .catch(() => {});
  }, [onLoginSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await loginAdminApi(cleanUser, password);
      setStoredAdminToken(res.token);
      onLoginSuccess();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#180D0A] via-[#21130F] to-[#1a090a] px-4 py-10 text-[var(--color-warm-ivory)]">
      {/* Subtle Ambient Gold Glow */}
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-antique-gold)]/12 blur-3xl"
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={onBackToWebsite}
        className="fixed top-5 left-5 z-20 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]/90 px-4 py-2 text-xs font-semibold tracking-wider text-[var(--color-warm-ivory)] uppercase transition hover:border-[var(--color-antique-gold)] hover:text-[var(--color-soft-gold)]"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-[var(--color-antique-gold)]" />
        Back to Website
      </button>

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-7 shadow-[0_32px_72px_rgba(0,0,0,0.65)] sm:p-9">
        <div className="flex flex-col items-center text-center">
          <img
            src={BRAND_PLACEHOLDER.logo}
            alt="Singapore Mess"
            className="h-16 w-16 rounded-full object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.75)]"
          />
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-[var(--color-antique-gold)] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            Management Portal
          </div>
          <h1 className="mt-3 font-display text-2xl font-black tracking-wide text-[var(--color-warm-ivory)] sm:text-3xl">
            Singapore Mess Admin
          </h1>
          <p className="mt-1 text-xs text-[var(--color-muted-beige)]">
            Sign in to manage menu items, POS orders, expenses &amp; accounts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="mb-1.5 block text-[10.5px] font-bold tracking-[0.18em] text-[var(--color-antique-gold)] uppercase"
            >
              Username
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-antique-gold)]" />
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                placeholder="Enter admin username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] py-3 pr-4 pl-10 text-sm text-[var(--color-warm-ivory)] placeholder:text-[var(--color-muted-beige)]/50 focus:border-[var(--color-antique-gold)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-[10.5px] font-bold tracking-[0.18em] text-[var(--color-antique-gold)] uppercase"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-antique-gold)]" />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] py-3 pr-11 pl-10 text-sm text-[var(--color-warm-ivory)] placeholder:text-[var(--color-muted-beige)]/50 focus:border-[var(--color-antique-gold)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[var(--color-muted-beige)] hover:text-[var(--color-soft-gold)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-3.5 py-2.5 text-xs font-medium text-rose-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full cursor-pointer rounded-xl bg-[var(--color-antique-gold)] py-3 text-xs font-extrabold tracking-[0.2em] text-[var(--color-deep-espresso)] uppercase shadow-lg transition hover:bg-[var(--color-soft-gold)] disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In to Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
