"use client";

import { useEffect, useState } from "react";

const STAGES = [
  "فهم تخصصك",
  "البحث عن فرص في السعودية",
  "تحليل النتائج",
  "مطابقة الفرص مع تخصصك",
  "ترتيب أفضل النتائج",
];

export default function SearchProgress() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((i) => Math.min(i + 1, STAGES.length - 1));
    }, 1100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="font-display text-xl font-bold text-oasis-900">
        🔎 مَعين يبحث لك…
      </p>
      <ul className="mt-8 space-y-3 text-right">
        {STAGES.map((stage, i) => (
          <li
            key={stage}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
              i <= activeIndex
                ? "border-oasis-600/30 bg-sand-100 text-oasis-900"
                : "border-ink/10 bg-white text-ink/40"
            }`}
          >
            <span aria-hidden>{i <= activeIndex ? "✓" : "○"}</span>
            {stage}
          </li>
        ))}
      </ul>
    </div>
  );
}
