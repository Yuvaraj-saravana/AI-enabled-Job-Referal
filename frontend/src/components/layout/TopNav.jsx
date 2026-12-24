import { useState } from "react";
import { ChevronDown, LogOut, Menu, RotateCcw } from "lucide-react";

export function TopNav({
  user,
  pageTitle,
  breadcrumbs,
  onOpenMobileMenu,
  onResetDemo,
  resetting,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-[#E2E8F0] sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation"
          className="lg:hidden p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          {breadcrumbs?.length > 0 && (
            <nav className="hidden sm:flex items-center gap-1.5 text-[11px] text-[#64748B]">
              {breadcrumbs.map((crumb, idx) => (
                <span key={crumb} className="inline-flex items-center gap-1.5">
                  {idx > 0 && <span>/</span>}
                  <span
                    className={
                      idx === breadcrumbs.length - 1
                        ? "font-medium text-[#0F172A]"
                        : ""
                    }
                  >
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>
          )}
          <h1 className="text-base sm:text-lg font-semibold text-[#0F172A] truncate">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onResetDemo}
          disabled={resetting}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 h-9 text-xs font-medium text-[#0F172A] bg-white border border-[#E2E8F0] rounded-lg hover:bg-slate-50 disabled:opacity-60 transition"
        >
          <RotateCcw className={`w-3.5 h-3.5 text-[#64748B] ${resetting ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">Reset Demo</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3 py-1.5 h-9 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium text-[#0F172A] transition"
          >
            <span className="w-5 h-5 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold flex items-center justify-center">
              {(user.name || "U")[0].toUpperCase()}
            </span>
            <span className="hidden md:inline max-w-[140px] truncate">
              {user.role === "company" ? user.company_name || user.name : user.name}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-xl border border-[#E2E8F0] shadow-lg py-2 z-20 animate-fade-in">
                <div className="px-3.5 py-2 border-b border-[#E2E8F0]">
                  <p className="text-xs font-semibold text-[#0F172A] truncate">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">{user.email}</p>
                  <span className="inline-block mt-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-[#2563EB]">
                    {user.role}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-rose-50 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
