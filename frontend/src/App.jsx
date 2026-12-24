import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import AuthView from "./components/AuthView";
import CompanyWorkspace from "./components/CompanyWorkspace";
import ReferrerWorkspace from "./components/ReferrerWorkspace";
import { Sidebar } from "./components/layout/Sidebar";
import { TopNav } from "./components/layout/TopNav";
import { ToastContainer } from "./components/ui/Toast";

const PAGE_META = {
  company: {
    overview: { title: "Company Dashboard", crumbs: ["TalentBridge AI", "Company", "Dashboard"] },
    jobs: { title: "Job Management", crumbs: ["TalentBridge AI", "Company", "Job Postings"] },
    referrals: { title: "Referral Management", crumbs: ["TalentBridge AI", "Company", "Referrals"] },
  },
  referrer: {
    overview: { title: "Referrer Dashboard", crumbs: ["TalentBridge AI", "Referrer", "Dashboard"] },
    jobs: { title: "Job Explorer", crumbs: ["TalentBridge AI", "Referrer", "Job Explorer"] },
    referrals: { title: "My Referrals", crumbs: ["TalentBridge AI", "Referrer", "My Referrals"] },
  },
};

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activePage, setActivePage] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [workspaceKey, setWorkspaceKey] = useState(0);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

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
    setActivePage("overview");
  }

  function handleLogout() {
    localStorage.removeItem("tb_token");
    setUser(null);
    setActivePage("overview");
  }

  async function handleResetDemo() {
    setResetting(true);
    try {
      await api.resetDemo();
      setWorkspaceKey((k) => k + 1);
      addToast("Demo data restored to initial state.");
    } catch {
      handleLogout();
    } finally {
      setResetting(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-[#64748B] text-sm">
        Loading TalentBridge AI...
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthView onAuthSuccess={handleAuthSuccess} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const meta =
    PAGE_META[user.role]?.[activePage] ||
    PAGE_META[user.role]?.overview || {
      title: "Dashboard",
      crumbs: ["TalentBridge AI"],
    };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <Sidebar
        user={user}
        activePage={activePage}
        onNavigate={setActivePage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopNav
          user={user}
          pageTitle={meta.title}
          breadcrumbs={meta.crumbs}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onResetDemo={handleResetDemo}
          resetting={resetting}
          onLogout={handleLogout}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
          {user.role === "company" ? (
            <CompanyWorkspace
              key={workspaceKey}
              user={user}
              activePage={activePage}
              onNavigate={setActivePage}
              addToast={addToast}
            />
          ) : (
            <ReferrerWorkspace
              key={workspaceKey}
              user={user}
              activePage={activePage}
              onNavigate={setActivePage}
              addToast={addToast}
            />
          )}
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
