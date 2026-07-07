import type { Models } from "appwrite";

export type SearchVertical =
  | "web"
  | "businesses"
  | "marketplace"
  | "products"
  | "services"
  | "images"
  | "videos"
  | "news"
  | "maps"
  | "shopping"
  | "scholar"
  | "finance";

export type SearchDocument = Models.Document & {
  title: string;
  url: string;
  domain: string;
  snippet: string;
  content?: string;
  vertical: SearchVertical;
  language: string;
  region: string;
  rankScore: number;
  freshnessScore: number;
  authorityScore: number;
  indexedAt: string;
  safeSearch: "strict" | "moderate" | "off";
  category?: string;
  brand?: string;
  price?: string;
  location?: string;
  mediaUrl?: string;
  mediaType?: string;
  contentType?: string;
  isService?: boolean;
  tags?: string[];
  views?: number;
  likes?: number;
  commentsCount?: number;
};

export type SearchQueryLog = Models.Document & {
  query: string;
  vertical: SearchVertical;
  region: string;
  language: string;
  resultCount: number;
  latencyMs: number;
  userId?: string;
};

export type EcosystemService = {
  domain: string;
  service: string;
  description: string;
  group: "Search" | "AI" | "Productivity" | "Developer";
  status: "planned" | "building" | "ready";
};
