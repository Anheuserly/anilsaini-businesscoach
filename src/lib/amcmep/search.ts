import { ID, Query, type Models } from "appwrite";

import { appwriteConfig, hasServerAppwriteConfig } from "@/lib/appwrite/config";
import { createAdminAppwriteServices } from "@/lib/appwrite/server";
import type { SearchDocument, SearchVertical } from "./types";

export type SearchRequest = {
  query: string;
  vertical?: SearchVertical;
  region?: string;
  language?: string;
  limit?: number;
};

export async function searchDocuments({
  query,
  vertical = "web",
  region = "global",
  language = "en",
  limit = 10,
}: SearchRequest) {
  const startedAt = Date.now();

  if (!hasServerAppwriteConfig()) {
    return {
      documents: [],
      latencyMs: Date.now() - startedAt,
      source: "appwrite" as const,
    };
  }

  try {
    const { databases } = createAdminAppwriteServices();

    if (vertical === "videos") {
      const documents = await searchFeedDocuments({ query, vertical, limit });

      return {
        documents,
        latencyMs: Date.now() - startedAt,
        source: "appwrite" as const,
      };
    }

    if (
      vertical === "businesses" ||
      vertical === "services" ||
      vertical === "marketplace" ||
      vertical === "products" ||
      vertical === "shopping"
    ) {
      const documents = await searchBusinessMarketplaceDocuments({
        query,
        vertical,
        limit,
      });

      return {
        documents,
        latencyMs: Date.now() - startedAt,
        source: "appwrite" as const,
      };
    }

    const response = await databases.listDocuments<SearchDocument>({
      databaseId: appwriteConfig.databaseId,
      collectionId: appwriteConfig.collections.searchDocuments,
      queries: [
        Query.equal("vertical", vertical),
        Query.equal("language", language),
        Query.search("content", query),
        Query.orderDesc("rankScore"),
        Query.limit(limit),
      ],
    });

    const latencyMs = Date.now() - startedAt;

    try {
      await databases.createDocument({
        databaseId: appwriteConfig.databaseId,
        collectionId: appwriteConfig.collections.queryLogs,
        documentId: ID.unique(),
        data: {
          query,
          vertical,
          region,
          language,
          resultCount: response.total,
          latencyMs,
        },
      });
    } catch {
      // Search should still work if analytics logging is not provisioned yet.
    }

    return {
      documents: response.documents,
      latencyMs,
      source: "appwrite" as const,
    };
  } catch {
    return {
      documents: [],
      latencyMs: Date.now() - startedAt,
      source: "appwrite" as const,
    };
  }
}

type GenericDocument = Models.Document & Record<string, unknown>;

async function searchFeedDocuments({
  query,
  vertical,
  limit,
}: {
  query: string;
  vertical: SearchVertical;
  limit: number;
}) {
  const { databases } = createAdminAppwriteServices();
  const normalized = query.trim().toLowerCase();

  try {
    const response = await databases.listDocuments<GenericDocument>({
      databaseId: appwriteConfig.databaseId,
      collectionId: appwriteConfig.collections.feed,
      queries: [Query.orderDesc("$createdAt"), Query.limit(60)],
    });

    return response.documents
      .filter((item) => matchesDocument(item, normalized))
      .map((item) => toFeedResult(item, vertical))
      .slice(0, limit);
  } catch {
    return [];
  }
}

async function searchBusinessMarketplaceDocuments({
  query,
  vertical,
  limit,
}: {
  query: string;
  vertical: SearchVertical;
  limit: number;
}) {
  const { databases } = createAdminAppwriteServices();
  const normalized = query.trim().toLowerCase();
  const results: SearchDocument[] = [];

  async function list(collectionId: string) {
    try {
      const response = await databases.listDocuments<GenericDocument>({
        databaseId: appwriteConfig.databaseId,
        collectionId,
        queries: [Query.limit(60)],
      });
      return response.documents;
    } catch {
      return [];
    }
  }

  const administrators = await list(appwriteConfig.collections.administrators);

  if (vertical === "businesses" || vertical === "services") {
    for (const doc of administrators.filter((item) => matchesDocument(item, normalized))) {
      results.push(toBusinessResult(doc, vertical));
    }
  }

  if (vertical === "marketplace" || vertical === "products" || vertical === "shopping") {
    const showcaseItems = await list(appwriteConfig.collections.marketplaceItems);

    for (const doc of showcaseItems.filter((item) => matchesDocument(item, normalized))) {
      results.push(toShowcaseResult(doc, vertical));
    }
  }

  return results.slice(0, limit);
}

function readString(doc: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = doc[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return "";
}

function readNumber(doc: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = doc[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  }
  return undefined;
}

function readBoolean(doc: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = doc[key];
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
      if (value.toLowerCase() === "true") return true;
      if (value.toLowerCase() === "false") return false;
    }
  }
  return undefined;
}

function readStringArray(doc: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = doc[key];
    if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
    if (typeof value === "string" && value.trim()) {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function matchesDocument(doc: Record<string, unknown>, normalizedQuery: string) {
  if (!normalizedQuery) return true;
  const searchableValues = [
    "name",
    "businessName",
    "businessType",
    "city",
    "state",
    "serviceAreas",
    "specialization",
    "skills",
    "title",
    "description",
    "category",
    "brand",
    "serviceType",
    "location",
    "tags",
    "price",
  ].map((key) => (Array.isArray(doc[key]) ? (doc[key] as unknown[]).join(" ") : String(doc[key] ?? "")));

  return searchableValues.some((value) => value.toLowerCase().includes(normalizedQuery));
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function toSearchDocument({
  id,
  title,
  domain,
  url,
  snippet,
  vertical,
  score = 0.9,
  metadata = {},
}: {
  id: string;
  title: string;
  domain: string;
  url: string;
  snippet: string;
  vertical: SearchVertical;
  score?: number;
  metadata?: Partial<SearchDocument>;
}): SearchDocument {
  return {
    $id: id,
    $collectionId: "",
    $databaseId: appwriteConfig.databaseId,
    $createdAt: new Date().toISOString(),
    $updatedAt: new Date().toISOString(),
    $permissions: [],
    $sequence: "0",
    title,
    url,
    domain,
    snippet,
    vertical,
    language: "en",
    region: "global",
    rankScore: score,
    freshnessScore: 0.82,
    authorityScore: 0.84,
    indexedAt: new Date().toISOString(),
    safeSearch: "moderate",
    ...metadata,
  };
}

function toBusinessResult(doc: GenericDocument, vertical: SearchVertical) {
  const businessName = readString(doc, ["businessName", "name"]) || "AMC MEP business";
  const city = readString(doc, ["city", "state", "serviceAreas"]);
  const businessType = readString(doc, ["businessType", "role", "specialization"]);
  const website = readString(doc, ["websiteUrl", "website", "url"]);
  const slug = slugify(businessName || doc.$id);

  return toSearchDocument({
    id: `business-${doc.$id}`,
    title: businessName,
    domain: "businesses.amcmep.in",
    url: website || `https://businesses.amcmep.in/${slug}`,
    snippet: `${businessType || "Business listing"}${city ? ` in ${city}` : ""}. Verified administrator business profile with service areas, contact routes, marketplace readiness, and Domain Connect support.`,
    vertical,
    score: Number(doc.rating) || 0.92,
  });
}

function toShowcaseResult(doc: GenericDocument, vertical: SearchVertical) {
  const title = readString(doc, ["title", "name", "brand", "businessName"]);
  const description = readString(doc, ["description", "summary", "details", "brand"]);
  const category = readString(doc, ["category", "serviceType", "businessType"]);
  const location = readString(doc, ["location", "city", "state", "serviceAreas"]);
  const brand = readString(doc, ["brand"]);
  const mediaId = readString(doc, ["mediaId", "imageId", "fileId"]);
  const mediaType = readString(doc, ["mediaType"]);
  const price = readString(doc, ["price", "rate", "amount"]);
  const website = readString(doc, ["websiteUrl", "website", "url", "link"]);
  const tags = readStringArray(doc, ["tags"]);
  const views = readNumber(doc, ["views"]);
  const likes = readNumber(doc, ["likes"]);
  const isService = readBoolean(doc, ["isService"]);
  const slug = slugify(title || doc.$id);

  return toSearchDocument({
    id: `showcase-${doc.$id}`,
    title: title || doc.$id,
    domain: "marketplace.amcmep.in",
    url: website || `https://marketplace.amcmep.in/showcase/${slug}`,
    snippet: [
      description,
      category ? `Category: ${category}.` : "",
      brand ? `Brand: ${brand}.` : "",
      price ? `Price: ${price}.` : "",
      location ? `Location: ${location}.` : "",
    ].filter(Boolean).join(" "),
    vertical,
    score: Number(doc.rankScore) || views || 0.82,
    metadata: {
      category,
      brand,
      price,
      location,
      mediaType,
      mediaUrl: mediaId
        ? `${appwriteConfig.endpoint}/storage/buckets/${appwriteConfig.buckets.marketplaceMedia}/files/${mediaId}/view?project=${appwriteConfig.projectId}`
        : undefined,
      isService,
      tags,
      views,
      likes,
    },
  });
}

function toFeedResult(doc: GenericDocument, vertical: SearchVertical) {
  const author = readString(doc, ["name"]);
  const content = readString(doc, ["content"]);
  const contentType = readString(doc, ["contentType"]);
  const mediaUrl = readString(doc, ["mediaUrl"]);
  const serviceRequestId = readString(doc, ["serviceRequestId"]);
  const createdAt = readString(doc, ["createdAt", "$createdAt"]);
  const likes = readNumber(doc, ["likes"]);
  const commentsCount = readNumber(doc, ["commentsCount"]);
  const title = content || `${author || "AMC MEP"} ${contentType || "feed"} post`;

  return toSearchDocument({
    id: `feed-${doc.$id}`,
    title,
    domain: "videos.amcmep.in",
    url: serviceRequestId
      ? `https://videos.amcmep.in/request/${serviceRequestId}`
      : `https://videos.amcmep.in/feed/${doc.$id}`,
    snippet: [
      author ? `By ${author}.` : "",
      contentType ? `Type: ${contentType}.` : "",
      createdAt ? `Posted: ${createdAt}.` : "",
    ].filter(Boolean).join(" "),
    vertical,
    score: likes ?? 0.82,
    metadata: {
      contentType,
      mediaType: contentType,
      mediaUrl,
      likes,
      commentsCount,
      tags: serviceRequestId ? [serviceRequestId] : [],
    },
  });
}
