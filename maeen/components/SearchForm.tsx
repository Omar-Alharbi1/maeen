"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { UNIVERSITIES, MAJORS, TRAINING_TYPES, CITIES } from "@/lib/data";

export default function SearchForm() {
  const router = useRouter();
  const [university, setUniversity] = useState("");
  const [major, setMajor] = useState("");
  const [trainingType, setTrainingType] = useState("coop");
  const [city, setCity] = useState("all");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!university || !major) {
      setError("اختر جامعتك وتخصصك أولًا.");
      return;
    }
    setError("");
    const params = new URLSearchParams({
      university,
      major,
      trainingType,
      city,
    });
    router.push(`/results?${params.toString()}`);
  }

  return (
    <form
      id="search"
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-2xl scroll-mt-28 rounded-3xl border border-ink/10 bg-white/80 p-6 shadow-[0_20px_60px_-30px_rgba(13,51,44,0.4)] backdrop-blur sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="اختر جامعتك">
          <select
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            className="field"
          >
            <option value="">— اختر الجامعة —</option>
            {UNIVERSITIES.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </Field>

        <Field label="اختر تخصصك">
          <select
            value={major}
            onChange={(e) => setMajor(e.target.value)}
            className="field"
          >
            <option value="">— اختر التخصص —</option>
            {MAJORS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </Field>

        <Field label="نوع التدريب">
          <div className="grid grid-cols-3 gap-2">
            {TRAINING_TYPES.map((t) => (
              <button
                type="button"
                key={t.value}
                onClick={() => setTrainingType(t.value)}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  trainingType === t.value
                    ? "border-oasis-700 bg-oasis-800 text-sand-50"
                    : "border-ink/15 bg-white text-ink/70 hover:border-oasis-600"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="المدينة (اختياري)">
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="field"
          >
            {CITIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {error && (
        <p className="mt-4 text-sm font-medium text-red-700" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-oasis-900 to-oasis-700 px-6 py-4 text-base font-bold text-sand-50 shadow-lg shadow-oasis-900/20 transition hover:from-oasis-800 hover:to-oasis-600 active:scale-[0.99]"
      >
        <span aria-hidden>🔎</span> ابحث عن فرصتي
      </button>

      <style jsx global>{`
        .field {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid rgba(18, 33, 29, 0.15);
          background: white;
          padding: 0.7rem 0.9rem;
          font-size: 0.95rem;
          color: var(--color-ink);
        }
        .field:focus {
          border-color: var(--color-oasis-600);
        }
      `}</style>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink/70">
        {label}
      </span>
      {children}
    </label>
  );
}
