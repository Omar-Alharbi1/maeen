import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16 sm:px-8 sm:py-24">
      <h1 className="font-display text-3xl font-extrabold text-oasis-900 sm:text-4xl">
        لماذا مَعين؟
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-ink/80">
        مَعين مشروع مجاني يهدف إلى تسهيل وصول طلاب الجامعات السعودية إلى فرص
        التدريب التعاوني والصيفي المناسبة لتخصصاتهم.
      </p>
      <p className="mt-4 text-lg leading-relaxed text-ink/80">
        بدل البحث في مصادر متعددة، يختار الطالب جامعته وتخصصه ونوع التدريب،
        ويبحث مَعين في الويب عن الفرص المتاحة ويرتبها بطريقة مبسطة.
      </p>

      <div className="mt-10 space-y-4 rounded-2xl border border-ink/10 bg-white p-6">
        <Principle
          title="لا قاعدة بيانات للفرص"
          body="كل بحث يتم في لحظته عبر SearXNG مفتوح المصدر، وليس من قائمة مُخزّنة مسبقًا."
        />
        <Principle
          title="لا فرص وهمية"
          body="إذا لم تذكر الصفحة الأصلية معلومة، لا نخترعها — نكتب «غير مذكور في المصدر»."
        />
        <Principle
          title="لا حسابات ولا بيانات شخصية"
          body="بلا تسجيل دخول، وبلا جمع اسم أو بريد أو رقم جوال أو موقع دقيق."
        />
      </div>

      <Link
        href="/#search"
        className="mt-10 inline-block rounded-xl bg-oasis-800 px-6 py-3 text-sm font-bold text-sand-50"
      >
        جرّب البحث الآن
      </Link>
    </div>
  );
}

function Principle({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h3 className="font-semibold text-oasis-900">{title}</h3>
      <p className="mt-1 text-sm text-ink/70">{body}</p>
    </div>
  );
}
