import SearchForm from "@/components/SearchForm";

const STEPS = [
  { label: "الجامعة", icon: "🎓" },
  { label: "التخصص", icon: "💻" },
  { label: "نوع التدريب", icon: "🧭" },
  { label: "فرص حقيقية", icon: "🌿" },
];

export default function Home() {
  return (
    <div>
      <section className="flow-field relative overflow-hidden bg-oasis-950 pb-20 pt-16 text-sand-50 sm:pb-28 sm:pt-24">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <p className="mb-4 text-sm font-semibold tracking-wide text-gold-400">
            فرصتك تبدأ من مَعين
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-6xl">
            مَعين
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-sand-100/90 sm:text-xl">
            فرصتك القادمة تبدأ من بحث واحد.
          </p>
          <p className="mx-auto mt-3 max-w-lg text-sm text-sand-100/70 sm:text-base">
            اختر جامعتك وتخصصك ونوع التدريب، ودع مَعين يبحث لك عن فرص التدريب
            التعاوني والصيفي الحقيقية داخل السعودية.
          </p>

          <ol className="mx-auto mt-10 flex max-w-xl items-center justify-between gap-2 text-xs text-sand-100/70 sm:text-sm">
            {STEPS.map((s) => (
              <li key={s.label} className="flex flex-1 flex-col items-center gap-2">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-400/40 bg-white/5 text-lg"
                  aria-hidden
                >
                  {s.icon}
                </span>
                <span>{s.label}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto -mt-12 max-w-6xl px-5 pb-24 sm:-mt-16 sm:px-8">
        <SearchForm />

        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          <InfoCard
            title="بحث فوري، لا قوائم جاهزة"
            body="كل عملية بحث تُجرى لحظة الطلب عبر SearXNG، بلا قاعدة بيانات ثابتة للفرص وبلا فرص مُدخلة يدويًا."
          />
          <InfoCard
            title="لا فرص وهمية"
            body="إذا لم تذكر الصفحة الأصلية معلومة، نكتب لك ذلك بوضوح بدل تخمينها — الشفافية أهم من الاكتمال."
          />
          <InfoCard
            title="مصمم لخصوصيتك"
            body="بلا تسجيل دخول وبلا جمع بيانات شخصية. نقيس فقط استخدام المنتج لتحسينه للطلاب."
          />
        </div>
      </section>
    </div>
  );
}

function InfoCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white/70 p-6">
      <h3 className="font-display text-lg font-bold text-oasis-900">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ink/70">{body}</p>
    </div>
  );
}
