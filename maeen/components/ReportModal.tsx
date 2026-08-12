"use client";

import { useState } from "react";

export default function ReportModal({
  opportunityUrl,
  onClose,
}: {
  opportunityUrl: string;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );

  async function submit() {
    if (!reason.trim()) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityUrl, reason }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-[var(--color-sand-50)] p-6 shadow-xl border border-[var(--color-line)]"
        onClick={(e) => e.stopPropagation()}
      >
        {status === "sent" ? (
          <>
            <p className="font-display font-bold text-lg mb-2">شكرًا لك</p>
            <p className="text-sm text-[var(--color-ink)]/70 mb-6">
              وصلنا بلاغك وسنراجعه.
            </p>
            <button
              onClick={onClose}
              className="w-full rounded-full bg-[var(--color-oasis-700)] text-[var(--color-sand-50)] py-2.5 text-sm font-medium"
            >
              إغلاق
            </button>
          </>
        ) : (
          <>
            <p className="font-display font-bold text-lg mb-1">
              وجدت فرصة غير صحيحة؟
            </p>
            <p className="text-xs text-[var(--color-ink)]/60 mb-4 break-all">
              {opportunityUrl}
            </p>
            <label className="block text-sm font-medium mb-1.5">
              سبب البلاغ
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-[var(--color-line)] bg-white p-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-[var(--color-oasis-600)]"
              placeholder="مثال: الرابط لا يعمل، أو الفرصة غير متعلقة بالتدريب"
            />
            {status === "error" && (
              <p className="text-xs text-red-600 mb-3">
                تعذر إرسال البلاغ، حاول مرة أخرى.
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={submit}
                disabled={status === "sending" || !reason.trim()}
                className="flex-1 rounded-full bg-[var(--color-oasis-700)] text-[var(--color-sand-50)] py-2.5 text-sm font-medium disabled:opacity-50"
              >
                {status === "sending" ? "جارٍ الإرسال…" : "إرسال البلاغ"}
              </button>
              <button
                onClick={onClose}
                className="flex-1 rounded-full border border-[var(--color-line)] py-2.5 text-sm font-medium"
              >
                إلغاء
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
