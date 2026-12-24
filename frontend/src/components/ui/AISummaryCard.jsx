import { useState } from "react";
import { ChevronDown, ChevronUp, Sparkles } from "lucide-react";

export function AISummaryCard({ summary, originalNote }) {
  const [showOriginal, setShowOriginal] = useState(false);

  return (
    <div className="rounded-lg border border-blue-200/80 bg-[#F8FAFC] p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Referral Summary</span>
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-blue-50 text-[#1D4ED8] border border-blue-200">
            NLP
          </span>
        </div>

        {originalNote && (
          <button
            type="button"
            onClick={() => setShowOriginal((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition"
          >
            {showOriginal ? "Hide Original Note" : "Compare Original Note"}
            {showOriginal ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      <p className="text-sm text-[#0F172A] leading-relaxed">{summary}</p>

      {showOriginal && originalNote && (
        <div className="pt-2.5 border-t border-[#E2E8F0] text-xs text-[#64748B] leading-relaxed">
          <span className="font-semibold text-[#0F172A] block mb-0.5">
            Original Referrer Note:
          </span>
          {originalNote}
        </div>
      )}
    </div>
  );
}
