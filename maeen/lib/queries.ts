import { cityLabel } from "./data";

export type SearchRequest = {
  university: string;
  major: string;
  trainingType: "coop" | "summer" | "both";
  city?: string;
};

const currentYear = new Date().getFullYear();
const years = [currentYear, currentYear + 1];

const TRAINING_AR: Record<string, string[]> = {
  coop: ["تدريب تعاوني", "تدريب تعاون"],
  summer: ["تدريب صيفي", "برنامج تدريب صيفي"],
  both: ["تدريب تعاوني", "تدريب صيفي"],
};

const TRAINING_EN: Record<string, string[]> = {
  coop: ["Cooperative Training", "Co-op"],
  summer: ["Summer Training", "Summer Internship"],
  both: ["Cooperative Training", "Summer Internship"],
};

/**
 * Builds a set of diverse Arabic + English search queries for a given
 * university / major / training-type combination. Multiple short queries
 * consistently surface more real postings from a general-purpose search
 * engine than a single long query.
 */
export function buildSearchQueries(req: SearchRequest): string[] {
  const { major, trainingType, city } = req;
  const cityName = city && city !== "all" ? cityLabel(city) : "";
  const trainingAr = TRAINING_AR[trainingType] ?? TRAINING_AR.both;
  const trainingEn = TRAINING_EN[trainingType] ?? TRAINING_EN.both;

  const queries = new Set<string>();

  for (const tAr of trainingAr) {
    for (const year of years) {
      queries.add(`"${tAr}" "${major}" السعودية ${year}`);
      if (cityName) queries.add(`"${tAr}" "${major}" ${cityName} ${year}`);
    }
  }

  for (const tEn of trainingEn) {
    for (const year of years) {
      queries.add(`"${tEn}" "${major}" Saudi Arabia ${year}`);
    }
  }

  // Broader fallback queries that widen the net without dropping the major.
  queries.add(`${trainingAr[0]} ${major} فرصة تقديم السعودية`);
  queries.add(`${trainingEn[0]} ${major} apply Saudi Arabia`);
  queries.add(`${trainingAr[0]} ${major} شركات سعودية`);
  queries.add(`${trainingAr[0]} ${major} جهات حكومية السعودية`);

  return Array.from(queries).slice(0, 12);
}
