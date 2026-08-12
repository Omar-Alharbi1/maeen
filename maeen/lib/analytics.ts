"use client";

// Thin wrapper around GA4's gtag. No personal data is ever passed in —
// only the anonymous selection values (university / major / training type / city / rank).
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

type SearchOpportunitiesParams = {
  university: string;
  major: string;
  training_type: string;
  city?: string;
};

type ViewResultsParams = {
  university: string;
  major: string;
  training_type: string;
  results_count: number;
};

type OpportunityClickParams = {
  university: string;
  major: string;
  training_type: string;
  result_rank: number;
};

function track(eventName: string, params: Record<string, unknown>) {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", eventName, params);
}

export const analytics = {
  searchOpportunities(params: SearchOpportunitiesParams) {
    track("search_opportunities", params);
  },
  viewResults(params: ViewResultsParams) {
    track("view_results", params);
  },
  opportunityClick(params: OpportunityClickParams) {
    track("opportunity_click", params);
  },
};
