import { notFound } from "next/navigation";

import { SearchExperience } from "../search-experience";

export const runtime = "edge";

const companyPages = new Set([
  "know",
  "contact",
  "careers",
  "location",
  "privacy",
  "terms",
]);

type PageProps = {
  params: Promise<{ companyPage: string }>;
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

export default async function CompanyPage({ params, searchParams }: PageProps) {
  const { companyPage } = await params;

  if (!companyPages.has(companyPage)) {
    notFound();
  }

  const queryParams = (await searchParams) ?? {};

  return (
    <SearchExperience
      initialQuery=""
      initialVertical="web"
      initialTheme={readParam(queryParams, "theme", "")}
      initialService={companyPage}
      results={null}
    />
  );
}
