import type { Metadata, Viewport } from "next";
import { Almarai, IBM_Plex_Sans_Arabic } from "next/font/google";
import Script from "next/script";
import Link from "next/link";
import "./globals.css";

const almarai = Almarai({
  variable: "--font-almarai",
  subsets: ["arabic", "latin"],
  weight: ["400", "700", "800"],
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "مَعين — فرصتك تبدأ من مَعين",
  description:
    "منصة مجانية تساعد طلاب الجامعات السعودية على إيجاد فرص تدريب تعاوني وصيفي حقيقية داخل السعودية، عبر بحث فوري في الويب دون قواعد بيانات وهمية.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d332c",
};

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${almarai.variable} ${plexArabic.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-sand-50 text-ink antialiased">
        {GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}', { anonymize_ip: true });
              `}
            </Script>
          </>
        ) : null}

        <header className="sticky top-0 z-40 border-b border-ink/10 bg-sand-50/85 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-display text-xl font-extrabold text-oasis-900">
                مَعين
              </span>
              <span className="hidden text-xs text-ink/50 sm:inline">
                MAEEN
              </span>
            </Link>
            <nav className="flex items-center gap-5 text-sm font-medium text-ink/70">
              <Link href="/about" className="transition hover:text-oasis-800">
                عن مَعين
              </Link>
              <Link
                href="/#search"
                className="rounded-full bg-oasis-800 px-4 py-2 text-sand-50 transition hover:bg-oasis-900"
              >
                ابحث عن فرصتك
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-ink/10 bg-sand-100/60">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-ink/60 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>مَعين مشروع مجاني موجّه لطلاب الجامعات السعودية.</p>
            <div className="flex items-center gap-5">
              <Link href="/about" className="hover:text-oasis-800">
                عن المشروع
              </Link>
              <span>لا نجمع بياناتك الشخصية</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
