import { useEffect, useState } from "react";
import { Building2, LogOut, RotateCcw, Sparkles, UserCheck } from "lucide-react";
import { api } from "./api";
import AuthView from "./components/AuthView";
import CompanyWorkspace from "./components/CompanyWorkspace";
import ReferrerWorkspace from "./components/ReferrerWorkspace";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [workspaceKey, setWorkspaceKey] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("tb_token");
    if (!token) {
      setCheckingSession(false);
      return;
    }
    api
      .me()
      .then((u) => setUser(u))
      .catch(() => localStorage.removeItem("tb_token"))
      .finally(() => setCheckingSession(false));
  }, []);

  function handleAuthSuccess(data) {
    localStorage.setItem("tb_token", data.token);
    setUser(data.user);
  }

  function handleLogout() {
    localStorage.removeItem("tb_token");
    setUser(null);
  }

  async function handleResetDemo() {
    setResetting(true);
    try {
      await api.resetDemo();
      // Re-authenticate current demo user if applicable, or refresh workspace
      setWorkspaceKey((k) => k + 1);
    } catch {
      handleLogout();
    } finally {
      setResetting(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">
        Loading TalentBridge AI...
      </div>
    );
  }

  if (!user) {
    return <AuthView onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-600 text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 tracking-tight">
                TalentBridge AI
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                {user.role === "company" ? "Company Portal" : "Referrer Network"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-sm text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
              {user.role === "company" ? (
                <Building2 className="w-4 h-4 text-indigo-600" />
              ) : (
                <UserCheck className="w-4 h-4 text-emerald-600" />
              )}
              <span className="font-medium">
                {user.role === "company" ? user.company_name || user.name : user.name}
              </span>
            </div>

            <button
              onClick={handleResetDemo}
              disabled={resetting}
              title="Reset in-memory demo data"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {user.role === "company" ? (
          <CompanyWorkspace key={workspaceKey} />
        ) : (
          <ReferrerWorkspace key={workspaceKey} />
        )}
      </main>
    </div>
  );
}
