import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// No admin system or database is used for reports. By default the report is
// simply written to the server logs (visible in your hosting provider's log
// stream). Optionally set REPORT_WEBHOOK_URL (e.g. a Slack/Discord incoming
// webhook) to also forward reports there in real time.
export async function POST(req: NextRequest) {
  let body: { opportunityUrl?: string; reason?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }

  const opportunityUrl = (body.opportunityUrl ?? "").trim();
  const reason = (body.reason ?? "").trim();

  if (!opportunityUrl || !reason) {
    return NextResponse.json(
      { error: "رابط الفرصة وسبب البلاغ مطلوبان." },
      { status: 400 }
    );
  }

  console.warn("[maeen] بلاغ عن فرصة:", {
    opportunityUrl,
    reason,
    reportedAt: new Date().toISOString(),
  });

  const webhook = process.env.REPORT_WEBHOOK_URL;
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `🚩 بلاغ جديد في مَعين\nالرابط: ${opportunityUrl}\nالسبب: ${reason}`,
        }),
      });
    } catch {
      // Forwarding failed — the report is still captured in server logs above.
    }
  }

  return NextResponse.json({ ok: true });
}
