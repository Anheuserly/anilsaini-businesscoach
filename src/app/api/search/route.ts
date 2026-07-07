import { NextResponse } from "next/server";

import { searchDocuments } from "@/lib/amcmep/search";
import type { SearchVertical } from "@/lib/amcmep/types";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";

  if (!query) {
    return NextResponse.json(
      { error: "Query parameter `q` is required." },
      { status: 400 },
    );
  }

  const vertical = (searchParams.get("vertical") ?? "web") as SearchVertical;
  const region = searchParams.get("region") ?? "global";
  const language = searchParams.get("language") ?? "en";

  const results = await searchDocuments({ query, vertical, region, language });

  return NextResponse.json({
    query,
    vertical,
    region,
    language,
    ...results,
  });
}
