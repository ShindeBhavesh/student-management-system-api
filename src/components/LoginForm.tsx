import { useState } from "react";
import { login } from "../api/auth";
import { API_BASE_URL } from "../api/client";

interface LoginFormProps {
  onLoginSuccess: (params: {
    token: string;
    username: string;
    expiresAt: string;
  }) => void;
}

export default function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("Admin@123");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError("Username and password are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await login(trimmedUsername, password);
      onLoginSuccess({
        token: result.token,
        username: trimmedUsername,
        expiresAt: result.expiresAt,
      });
    } catch (err) {
      const message = (err as Error).message || "Unable to login.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="flex flex-col justify-center rounded-2xl border border-slate-800/80 bg-slate-950/80 p-6 shadow-xl shadow-black/40">
      <div className="mb-6 space-y-1">
        <h2 className="text-base font-semibold tracking-tight text-slate-50 sm:text-lg">
          Admin Login
        </h2>
        <p className="text-xs text-slate-400 sm:text-sm">
          Authenticate against the ASP.NET Core Web API to manage students.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="space-y-1">
          <label
            htmlFor="username"
            className="text-xs font-medium text-slate-200 sm:text-sm"
          >
            Username
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 shadow-sm outline-none ring-0 transition placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/60"
            placeholder="admin"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="password"
            className="text-xs font-medium text-slate-200 sm:text-sm"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 shadow-sm outline-none ring-0 transition placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/60"
            placeholder="••••••••"
          />
        </div>

        {error && (
          <p className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-100">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-violet-500 to-indigo-500 px-3 py-2 text-sm font-medium text-white shadow-lg shadow-violet-500/30 transition hover:from-violet-400 hover:to-indigo-400 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-5 space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-[11px] text-slate-400">
        <p className="font-medium text-slate-300">Development credentials</p>
        <p>
          <span className="font-semibold text-slate-200">Username:</span> admin
        </p>
        <p>
          <span className="font-semibold text-slate-200">Password:</span> Admin@123
        </p>
        <p className="mt-2 text-[10px] text-slate-500">
          For production, change these values in your ASP.NET Core API configuration
          and do not commit real credentials.
        </p>
      </div>

      <p className="mt-4 text-[11px] text-slate-500">
        API base URL (frontend):
        <span className="ml-1 rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
          {API_BASE_URL}
        </span>
      </p>
    </section>
  );
}
