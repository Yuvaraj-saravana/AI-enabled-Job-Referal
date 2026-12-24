export function StatCard({ label, value, helper, icon: Icon, tone = "blue" }) {
  const toneStyles = {
    blue: "bg-blue-50 text-[#2563EB]",
    green: "bg-emerald-50 text-[#16A34A]",
    amber: "bg-amber-50 text-[#D97706]",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#64748B] uppercase tracking-wider">
            {label}
          </p>
          <p className="text-2xl font-bold text-[#0F172A] mt-1.5 tracking-tight">
            {value}
          </p>
          {helper && <p className="text-xs text-[#64748B] mt-1">{helper}</p>}
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-lg ${toneStyles[tone] || toneStyles.blue}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
