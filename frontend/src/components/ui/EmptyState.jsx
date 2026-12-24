export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-10 text-center">
      {Icon && (
        <div className="mx-auto w-11 h-11 rounded-xl bg-slate-100 text-[#64748B] flex items-center justify-center mb-3">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
      {description && (
        <p className="text-xs text-[#64748B] mt-1 max-w-sm mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SkeletonList({ rows = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-xl border border-[#E2E8F0] p-5 animate-pulse space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 bg-slate-200 rounded w-1/3" />
            <div className="h-5 bg-slate-100 rounded-full w-20" />
          </div>
          <div className="h-3 bg-slate-100 rounded w-1/2" />
          <div className="h-14 bg-slate-50 rounded-lg w-full" />
        </div>
      ))}
    </div>
  );
}
