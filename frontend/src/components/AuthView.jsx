import { useState } from "react";
import { Building2, CheckCircle2, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { api } from "../api";

export default function AuthView({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("referrer");
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data =
        mode === "login"
          ? await api.login(email, password)
          : await api.register({
              name,
              email,
              password,
              role,
              company_name: role === "company" ? companyName || name : null,
            });
      onAuthSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(demoEmail) {
    setError("");
    setLoading(true);
    try {
      const data = await api.login(demoEmail, "demo123");
      onAuthSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Left Enterprise Brand Panel */}
      <div className="hidden lg:flex lg:w-[46%] bg-white border-r border-[#E2E8F0] p-12 flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-[#0F172A] tracking-tight">
              TalentBridge AI
            </span>
          </div>

          <div className="mt-14 max-w-md">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-[#2563EB] text-xs font-semibold border border-blue-200">
              Enterprise Referral Intelligence
            </span>
            <h1 className="text-3xl font-bold text-[#0F172A] tracking-tight mt-4 leading-tight">
              Streamline candidate referrals with automated NLP insights.
            </h1>
            <p className="text-sm text-[#64748B] mt-3 leading-relaxed">
              Connect your hiring teams with trusted network referrals. Every submission is
              automatically summarized and matched against role requirements.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    1–2 Sentence Referral Summaries
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Extractive NLP highlights key achievements and endorsements for hiring managers.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Automated Resume Skill Extraction
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Identifies technical skills and computes real-time alignment with open roles.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Role-Separated Workspaces
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Dedicated portals for Company recruiting teams and Referrer networks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-[#64748B]">
          TalentBridge AI &bull; Job Referral &amp; Candidate Network Platform
        </p>
      </div>

      {/* Right Auth Card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8">
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-base font-bold text-[#0F172A]">TalentBridge AI</span>
          </div>

          <h2 className="text-xl font-bold text-[#0F172A]">
            {mode === "login" ? "Sign in to your workspace" : "Create your account"}
          </h2>
          <p className="text-xs text-[#64748B] mt-1">
            {mode === "login"
              ? "Access your company recruiting dashboard or referrer portal."
              : "Register as a Company or Referrer to get started."}
          </p>

          {/* One-Click Demo Access */}
          <div className="mt-5 p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-2">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin("hr@technova.io")}
                className="flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] text-xs font-semibold transition"
              >
                <Building2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                Demo Company
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin("alex@network.dev")}
                className="flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] text-xs font-semibold transition"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                Demo Referrer
              </button>
            </div>
          </div>

          <div className="flex rounded-lg bg-slate-100 p-1 my-5">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition ${
                mode === "login"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition ${
                mode === "register"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-[#DC2626] text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#0F172A] mb-1">
                    Account Role
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole("referrer")}
                      className={`h-9 px-3 rounded-lg border text-xs font-semibold transition ${
                        role === "referrer"
                          ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                          : "border-[#E2E8F0] text-[#64748B] hover:bg-slate-50"
                      }`}
                    >
                      Referrer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("company")}
                      className={`h-9 px-3 rounded-lg border text-xs font-semibold transition ${
                        role === "company"
                          ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                          : "border-[#E2E8F0] text-[#64748B] hover:bg-slate-50"
                      }`}
                    >
                      Company
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#0F172A] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Lee"
                    className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-slate-400"
                  />
                </div>

                {role === "company" && (
                  <div>
                    <label className="block text-xs font-medium text-[#0F172A] mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Acme Corp"
                      className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-slate-400"
                    />
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Work Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-slate-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-lg text-sm transition disabled:opacity-60"
            >
              {loading
                ? "Authenticating..."
                : mode === "login"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
