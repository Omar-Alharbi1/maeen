"use client";

import { useState } from "react";
import type { Opportunity } from "@/lib/ai";
import { analytics } from "@/lib/analytics";
import ReportModal from "./ReportModal";

const STATUS_STYLES: Record<
  Opportunity["status"],
  { dot: string; label: string; className: string }
> = {
  open: {
    dot: "🟢",
    label: "يبدو أن التقديم مفتوح",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  unclear: {
    dot: "🟡",
    label: "حالة التقديم غير واضحة",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  closed: {
    dot: "🔴",
    label: "يبدو أن التقديم مغلق",
    className: "bg-red-50 text-red-800 border-red-200",
  },
};

const RELEVANCE_LABEL = { high: "مرتفع", medium: "متوسط", low: "منخفض" };

export default function OpportunityCard({
  opportunity,
  rank,
  checkedAt,
  context,
}: {
  opportunity: Opportunity;
  rank: number;
  checkedAt: string;
  context: { university: string; major: string; trainingType: string };
}) {
  const [reportOpen, setReportOpen] = useState(false);
  const status = STATUS_STYLES[opportunity.status];

  return (
    <article className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-semibold text-ink/40">
            {String(rank).padStart(2, "0")}
          </span>
          <h3 className="font-display mt-1 text-lg font-bold text-oasis-900">
            {opportunity.company}
          </h3>
          <p className="text-sm text-ink/70">{opportunity.programName}</p>
        </div>
        <span
          className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${status.className}`}
        >
          {status.dot} {status.label}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Detail label="نوع التدريب" value={opportunity.trainingType} />
        <Detail label="المدينة" value={opportunity.city} />
        <Detail label="موعد التقديم" value={opportunity.applicationDeadline} />
        <Detail
          label="مدى الملاءمة"
          value={RELEVANCE_LABEL[opportunity.relevance]}
        />
      </dl>

      {opportunity.whyRecommended && (
        <p className="mt-4 rounded-xl bg-sand-100/70 p-3 text-sm text-ink/70">
          <span className="font-semibold text-ink">لماذا رشحناها لك؟ </span>
          {opportunity.whyRecommended}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4 text-xs text-ink/50">
        <span>آخر تحقق: {new Date(checkedAt).toLocaleString("ar-SA")}</span>
        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="underline decoration-dotted hover:text-red-700"
        >
          وجدت فرصة غير صحيحة؟
        </button>
      </div>

      <a
        href={opportunity.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          analytics.opportunityClick({
            university: context.university,
            major: context.major,
            training_type: context.trainingType,
            result_rank: rank,
          })
        }
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-oasis-800 px-4 py-3 text-sm font-bold text-sand-50 transition hover:bg-oasis-900"
      >
        عرض الفرصة والمصدر
      </a>

      {reportOpen && (
        <ReportModal
          opportunityUrl={opportunity.sourceUrl}
          onClose={() => setReportOpen(false)}
        />
      )}
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-ink/45">{label}</dt>
      <dd className="mt-0.5 font-medium text-ink">{value}</dd>
    </div>
  );
}
