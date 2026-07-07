import { searchDocuments } from "@/lib/amcmep/search";
import type { SearchVertical } from "@/lib/amcmep/types";

import { SearchExperience } from "./search-experience";

export const runtime = "edge";

type PageProps = {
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

export default async function Home({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};
  const query = readParam(params, "q", "");
  const rawVertical = readParam(params, "vertical", "web");
  const theme = readParam(params, "theme", "");
  const service = readParam(params, "service", "");
  const serviceVerticals = ["businesses", "marketplace", "shopping"];
  const resolvedVertical =
    rawVertical === "web" && serviceVerticals.includes(service)
      ? service
      : rawVertical === "all"
        ? "web"
        : rawVertical;
  const vertical = resolvedVertical as SearchVertical;
  const shouldLoadDirectory =
    !query.trim() &&
    ["businesses", "marketplace", "products", "services", "shopping"].includes(
      vertical,
    );
  const results = query.trim() || shouldLoadDirectory
    ? await searchDocuments({ query, vertical, limit: shouldLoadDirectory ? 30 : 8 })
    : null;

  return (
    <SearchExperience
      initialQuery={query}
      initialVertical={vertical}
      initialTheme={theme}
      initialService={service}
      results={results}
    />
  );
}
