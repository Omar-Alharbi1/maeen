"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { cityLabel, trainingLabel } from "@/lib/data";
import { analytics } from "@/lib/analytics";
import type { Opportunity } from "@/lib/ai";
import SearchProgress from "@/components/SearchProgress";
import OpportunityCard from "@/components/OpportunityCard";

type ApiResponse = {
  opportunities?: Opportunity[];
  checkedAt?: string;
  error?: string;
};

type Params = {
  university: string;
  major: string;
  trainingType: string;
  city: string;
};

// Keyed by the full param string in ResultsGate below, so this component
// fully remounts (fresh initial state) whenever the search changes instead
// of resetting state synchronously inside an effect.
function ResultsContent({ university, major, trainingType, city }: Params) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [checkedAt, setCheckedAt] = useState<string>("");

  useEffect(() => {
    let cancelled = false;

    analytics.searchOpportunities({
      university,
      major,
      training_type: trainingType,
      city,
    });

    fetch("/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ university, major, trainingType, city }),
    })
      .then(async (res) => {
        const data: ApiResponse = await res.json();
        if (cancelled) return;
        if (!res.ok || data.error) {
          setError(data.error ?? "حدث خطأ غير متوقع.");
          setLoading(false);
          return;
        }
        const results = data.opportunities ?? [];
        setOpportunities(results);
        setCheckedAt(data.checkedAt ?? new Date().toISOString());
        setLoading(false);
        analytics.viewResults({
          university,
          major,
          training_type: trainingType,
          results_count: results.length,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setError("تعذر البحث حاليًا، حاول مرة أخرى.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [university, major, trainingType, city]);

  return (
    <div className="mx-auto max-w-4xl px-5 pb-24 pt-10 sm:px-8">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm font-medium text-ink/70">
        <span className="rounded-full bg-sand-100 px-3 py-1.5">
          🎓 {university}
        </span>
        <span className="rounded-full bg-sand-100 px-3 py-1.5">
          💻 {major}
        </span>
        <span className="rounded-full bg-sand-100 px-3 py-1.5">
          🏢 {trainingLabel(trainingType)}
        </span>
        {city !== "all" && (
          <span className="rounded-full bg-sand-100 px-3 py-1.5">
            📍 {cityLabel(city)}
          </span>
        )}
      </div>

      {loading && <SearchProgress />}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
          <p className="font-semibold">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl bg-red-700 px-5 py-2 text-sm font-bold text-white"
          >
            حاول مرة أخرى
          </button>
        </div>
      )}

      {!loading && !error && opportunities.length === 0 && (
        <div className="rounded-2xl border border-ink/10 bg-white p-8 text-center">
          <p className="font-display text-lg font-bold text-oasis-900">
            لم نجد حاليًا فرصًا مؤكدة مطابقة لاختياراتك.
          </p>
          <p className="mt-3 text-sm text-ink/70">جرّب:</p>
          <ul className="mt-2 space-y-1 text-sm text-ink/70">
            <li>اختيار «كلاهما» في نوع التدريب</li>
            <li>تغيير المدينة أو اختيار «جميع المدن»</li>
            <li>البحث مرة أخرى لاحقًا</li>
          </ul>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-oasis-800 px-5 py-2.5 text-sm font-bold text-sand-50"
          >
            بحث جديد
          </Link>
        </div>
      )}

      {!loading && !error && opportunities.length > 0 && (
        <>
          <p className="mb-5 font-display text-lg font-bold text-oasis-900">
            وجدنا {opportunities.length} فرص مناسبة لك — أفضل الفرص لك
          </p>
          <div className="space-y-5">
            {opportunities.map((o, i) => (
              <OpportunityCard
                key={o.sourceUrl + i}
                opportunity={o}
                rank={i + 1}
                checkedAt={checkedAt}
                context={{ university, major, trainingType }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ResultsGate() {
  const params = useSearchParams();
  const university = params.get("university") ?? "";
  const major = params.get("major") ?? "";
  const trainingType = params.get("trainingType") ?? "coop";
  const city = params.get("city") ?? "all";

  if (!university || !major) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <p className="text-ink/70">لم يتم تحديد بيانات البحث.</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-xl bg-oasis-800 px-5 py-2.5 text-sm font-bold text-sand-50"
        >
          العودة للبحث
        </Link>
      </div>
    );
  }

  return (
    <ResultsContent
      key={params.toString()}
      university={university}
      major={major}
      trainingType={trainingType}
      city={city}
    />
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<SearchProgress />}>
      <ResultsGate />
    </Suspense>
  );
}
