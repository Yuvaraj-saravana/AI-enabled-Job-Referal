const VARIANT_CLASSES = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  primary: "bg-blue-50 text-blue-700 border-blue-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  dashedWarning: "bg-amber-50/60 text-amber-700 border-dashed border-amber-300",
};

export function Badge({ children, variant = "neutral", className = "", title }) {
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium border ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
