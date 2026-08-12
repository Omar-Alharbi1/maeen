import { NextRequest, NextResponse } from "next/server";
import { buildSearchQueries, type SearchRequest } from "@/lib/queries";
import { searchSearxngMany } from "@/lib/searxng";
import { analyzeAndRankResults } from "@/lib/ai";

export const dynamic = "force-dynamic";

function rankScore(o: { relevance: string; status: string }) {
  const relevanceScore = { high: 3, medium: 2, low: 1 }[o.relevance] ?? 0;
  const statusScore = { open: 2, unclear: 1, closed: 0 }[o.status] ?? 0;
  return relevanceScore * 10 + statusScore;
}

export async function POST(req: NextRequest) {
  let body: Partial<SearchRequest>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "طلب غير صالح." },
      { status: 400 }
    );
  }

  const { university, major, trainingType, city } = body;
  if (!university || !major || !trainingType) {
    return NextResponse.json(
      { error: "الجامعة والتخصص ونوع التدريب مطلوبة." },
      { status: 400 }
    );
  }

  const searchReq: SearchRequest = {
    university,
    major,
    trainingType: trainingType as SearchRequest["trainingType"],
    city,
  };

  const queries = buildSearchQueries(searchReq);

  let rawResults;
  try {
    rawResults = await searchSearxngMany(queries);
  } catch {
    return NextResponse.json(
      { error: "تعذر البحث حاليًا، حاول مرة أخرى.", stage: "search" },
      { status: 502 }
    );
  }

  if (rawResults.length === 0) {
    return NextResponse.json({
      opportunities: [],
      checkedAt: new Date().toISOString(),
      queriesUsed: queries.length,
    });
  }

  let opportunities;
  try {
    opportunities = await analyzeAndRankResults(searchReq, rawResults);
  } catch {
    return NextResponse.json(
      { error: "تعذر تحليل النتائج حاليًا.", stage: "ai" },
      { status: 502 }
    );
  }

  opportunities.sort((a, b) => rankScore(b) - rankScore(a));

  return NextResponse.json({
    opportunities,
    checkedAt: new Date().toISOString(),
    queriesUsed: queries.length,
    resultsScanned: rawResults.length,
  });
}
