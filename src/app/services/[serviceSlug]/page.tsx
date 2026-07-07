import { notFound } from "next/navigation";

import { searchDocuments } from "@/lib/amcmep/search";
import type { SearchVertical } from "@/lib/amcmep/types";

import { SearchExperience } from "../../search-experience";

export const runtime = "edge";

const serviceVerticals: Record<string, SearchVertical | undefined> = {
  search: "web",
  images: "images",
  videos: "videos",
  news: "news",
  maps: "maps",
  businesses: "businesses",
  marketplace: "marketplace",
  shopping: "shopping",
  scholar: "scholar",
  finance: "finance",
};

const serviceSlugs = new Set([
  "search",
  "images",
  "videos",
  "news",
  "maps",
  "businesses",
  "marketplace",
  "shopping",
  "services",
  "ai",
  "translate",
  "scholar",
  "finance",
  "weather",
  "mail",
  "drive",
  "docs",
  "sheets",
  "slides",
  "calendar",
  "keep",
  "cloud",
  "dev-tools",
  "studio",
  "domain-connect",
  "analytics",
]);

type PageProps = {
  params: Promise<{ serviceSlug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(
  params: Record<string, string | string[] | undefined>,
  key: string,
  fallback: string,
) {
  const value = params[key];
  return Array.isArray(value) ? (value[0] ?? fallback) : (value ?? fallback);
}

export default async function ServicePage({ params, searchParams }: PageProps) {
  const { serviceSlug } = await params;

  if (!serviceSlugs.has(serviceSlug)) {
    notFound();
  }

  const queryParams = (await searchParams) ?? {};
  const theme = readParam(queryParams, "theme", "");
  const vertical = serviceVerticals[serviceSlug] ?? "web";
  const shouldLoadServiceData = ["businesses", "marketplace", "shopping", "videos"].includes(serviceSlug);
  const results = shouldLoadServiceData
    ? await searchDocuments({ query: "", vertical, limit: 30 })
    : null;

  return (
    <SearchExperience
      initialQuery=""
      initialVertical={vertical}
      initialTheme={theme}
      initialService={serviceSlug}
      results={results}
    />
  );
}
