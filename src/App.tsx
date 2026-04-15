import { useEffect, useState } from "react";
import LoginForm from "./components/LoginForm";
import StudentsView from "./components/StudentsView";

interface AuthState {
  token: string | null;
  username: string | null;
  expiresAt: string | null;
}

const AUTH_STORAGE_KEY = "sms_auth";

function getInitialAuthState(): AuthState {
  if (typeof window === "undefined") {
    return { token: null, username: null, expiresAt: null };
  }

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return { token: null, username: null, expiresAt: null };
    }

    const parsed = JSON.parse(raw) as AuthState;
    if (!parsed.token || !parsed.expiresAt) {
      return { token: null, username: null, expiresAt: null };
    }

    const isExpired = new Date(parsed.expiresAt) <= new Date();
    if (isExpired) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return { token: null, username: null, expiresAt: null };
    }

    return parsed;
  } catch {
    return { token: null, username: null, expiresAt: null };
  }
}

export default function App() {
  const [auth, setAuth] = useState<AuthState>(() => getInitialAuthState());

  useEffect(() => {
    if (!auth.token) return;
    const expiresAt = auth.expiresAt ? new Date(auth.expiresAt) : null;
    if (!expiresAt) return;

    const msUntilExpiry = expiresAt.getTime() - Date.now();
    if (msUntilExpiry <= 0) {
      handleLogout();
      return;
    }

    const timeoutId = window.setTimeout(() => {
      handleLogout();
    }, msUntilExpiry);

    return () => window.clearTimeout(timeoutId);
  }, [auth.token, auth.expiresAt]);

  const handleLoginSuccess = (params: {
    token: string;
    username: string;
    expiresAt: string;
  }) => {
    const nextAuth: AuthState = {
      token: params.token,
      username: params.username,
      expiresAt: params.expiresAt,
    };

    setAuth(nextAuth);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
    }
  };

  const handleLogout = () => {
    setAuth({ token: null, username: null, expiresAt: null });
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  };

  const isAuthenticated = Boolean(auth.token);

  return (
    <div className="min-h-screen bg-slate-950 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 shadow-lg shadow-violet-500/30">
              <span className="text-xl font-semibold leading-none">SM</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
                Student Management System API
              </h1>
              <p className="text-xs text-slate-400 sm:text-sm">
                ASP.NET Core Web API backend with a React admin frontend
              </p>
            </div>
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-3 rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs sm:text-sm">
              <div className="hidden flex-col text-right sm:flex">
                <span className="font-medium">
                  {auth.username || "Authenticated"}
                </span>
                {auth.expiresAt && (
                  <span className="text-[11px] text-slate-400">
                    Token expires at {new Date(auth.expiresAt).toLocaleTimeString()}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-100 shadow-sm transition hover:bg-slate-700"
              >
                Logout
              </button>
            </div>
          )}
        </header>

        <main className="flex flex-1 flex-col gap-8 pb-4 sm:pb-8">
          {!isAuthenticated ? (
            <div className="grid flex-1 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
              <LoginForm onLoginSuccess={handleLoginSuccess} />

              <section className="flex flex-col justify-center rounded-2xl border border-slate-800/80 bg-gradient-to-br from-slate-900/80 via-slate-900/40 to-slate-950/90 p-6 shadow-xl shadow-black/40">
                <h2 className="mb-3 text-base font-semibold tracking-tight text-slate-50 sm:text-lg">
                  Backend Assignment Overview
                </h2>
                <p className="mb-4 text-sm text-slate-300">
                  This UI is a thin admin client for the <span className="font-semibold">StudentManagementSystemApi</span>
                  . Use it to authenticate, then manage students through the secured ASP.NET Core Web API.
                </p>
                <ul className="mb-4 list-disc space-y-1.5 pl-5 text-sm text-slate-300">
                  <li>JWT-based login via <code className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px]">POST /api/auth/login</code></li>
                  <li>Protected CRUD endpoints under <code className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px]">/api/students</code></li>
                  <li>Global exception handling &amp; structured API responses</li>
                  <li>SQL Server + Entity Framework Core with a clean layered architecture</li>
                </ul>
                <p className="text-xs text-slate-400">
                  Configure the API base URL with the <code className="rounded bg-slate-800 px-1.5 py-0.5">VITE_API_BASE_URL</code> environment variable
                  so this frontend can talk to your ASP.NET Core backend.
                </p>
              </section>
            </div>
          ) : (
            <StudentsView token={auth.token!} />
          )}
        </main>
      </div>
    </div>
  );
}

