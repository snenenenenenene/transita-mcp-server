/**
 * Mirror of the Transita web app types we consume from the public
 * JSON API. Kept narrow on purpose — only the fields the MCP server
 * actually surfaces. Source of truth lives in apps/web/src/lib.
 */

export interface VisaEntry {
  id: string;
  country: string;
  countryName: string;
  countryFlag: string;
  name: string;
  code: string;
  category: string;
  description: string;
  /** True when the authority's terms bar reuse: every figure is null, and the display fields say to check the official page. */
  linkOnly?: boolean;
  processingTimeMonths: { min: number; max: number } | null;
  costUSD: number | null;
  validityYears: number | null;
  /** Set when each embassy sets the fee; costUSD is then one example, converted. */
  feeVaries?: { display: string } | null;
  validityVaries?: { display: string } | null;
  /** Set when no fixed processing time is published; print display instead of the range. */
  processingVaries?: { display: string } | null;
  /** No official page states a time: processingTimeMonths is only a sort value. */
  processingUnpublished?: boolean;
  /** Announced changes that are NOT in force yet; never the current figure. */
  pendingChanges?: { summary: string; effectiveFrom: string; status: string; sourceUrl: string; checkedAt: string }[] | null;
  fundsEvidence?: { display: string } | null;
  /** Null: not shown, check the official page. */
  pathToPR: boolean | null;
  prTimelineYears?: number | null;
  /** The official page says nothing about PR: pathToPR and prTimelineYears are null. */
  prNotStated?: boolean;
  /** Null: not shown, check the official page. */
  pointsBased: boolean | null;
  officialUrl: string;
  targetGoals: string[];
  requiresEmployerSponsor?: boolean | null;
}

export interface ChecklistDoc {
  name: string;
  where: string;
  url?: string;
  time?: string;
  cost?: string;
  selfHeld?: boolean;
}

export interface ChecklistSection {
  label: string;
  docs: ChecklistDoc[];
}

export interface ChecklistPreview {
  leadTime: string;
  ancillaryCost: string;
  totalSections: number;
  firstSection: ChecklistSection | null;
  paidPlanUrl: string;
}

export interface VisaPath {
  id: string;
  country: string;
  countryName: string;
  countryFlag: string;
  visaName: string;
  visaCode: string;
  matchScore: number;
  timelineMonths: string;
  costRange: string;
  description: string;
  highlights?: string[];
  blockers?: string[];
  pathToPR?: boolean;
  prTimelineYears?: number;
  prNotStated?: boolean;
  officialUrl?: string;
  officialSource?: string;
  dataUpdatedAt?: string;
}

export interface CityCostOfLiving {
  city: string;
  monthlyUSD: string;
  note?: string;
}

export interface ScoreDimension {
  label: string;
  score: number;
}

export interface CountryConfig {
  code: string;
  iso2: string;
  name: string;
  flag: string;
  slug: string;
  isEUMember: boolean;
  isActive: boolean;
  cardDescription: string;
  guideIntro: string;
  guideHighlights: string[];
  scoreDimensions: ScoreDimension[];
  cities: CityCostOfLiving[];
  drawbacks: string[];
  /** Null: not shown, check the official pages. */
  prTimelineYears: number | null;
  citizenshipTimelineYears: number | null;
  visaCount?: number;
}

export interface NationalityPageData {
  slug: string;
  nationality: string;
  country: string;
  flag: string;
  headline: string;
  intro: string;
  topDestinations: {
    country: string;
    flag: string;
    visaName: string;
    why: string;
  }[];
  keyStats: { value: string; label: string }[];
  faq: { q: string; a: string }[];
  metaDescription: string;
}
