import { Query, type Models } from "appwrite";
import { NextResponse } from "next/server";

import { appwriteConfig } from "@/lib/appwrite/config";
import { createAdminAppwriteServices } from "@/lib/appwrite/server";

export const runtime = "edge";

type GenericDocument = Models.Document & Record<string, unknown>;

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePhone(value: string) {
  return value.replace(/\D/g, "");
}

function phoneVariants(phone: string) {
  const raw = phone.trim();
  const digits = normalizePhone(raw);
  const values = new Set<string>();

  if (raw) values.add(raw);
  if (digits) values.add(digits);
  if (digits.length === 10) {
    values.add(`+91${digits}`);
    values.add(`91${digits}`);
  }
  if (digits.startsWith("91") && digits.length === 12) {
    values.add(`+${digits}`);
    values.add(digits.slice(2));
  }

  return [...values].filter(Boolean);
}

function docValue(doc: GenericDocument, keys: string[]) {
  for (const key of keys) {
    const value = doc[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return "";
}

function matchesProvidedDetails({
  doc,
  email,
  phone,
  customerId,
}: {
  doc: GenericDocument;
  email: string;
  phone: string;
  customerId: string;
}) {
  const checks: boolean[] = [];

  if (email) {
    checks.push(docValue(doc, ["email"]).toLowerCase() === email.toLowerCase());
  }

  if (phone) {
    const normalizedInput = normalizePhone(phone);
    const normalizedDoc = normalizePhone(docValue(doc, ["phone", "phoneNumber", "mobile"]));
    checks.push(Boolean(normalizedInput && normalizedDoc && normalizedInput === normalizedDoc));
  }

  if (customerId) {
    checks.push(
      docValue(doc, ["customerId", "user_id", "userId", "$id"]).toLowerCase() ===
        customerId.toLowerCase(),
    );
  }

  return checks.length > 0 && checks.every(Boolean);
}

function isUnknownAttribute(error: unknown) {
  if (!(error instanceof Error)) return false;
  return /unknown attribute|invalid document structure/i.test(error.message);
}

async function listByField(field: string, value: string) {
  const { databases } = createAdminAppwriteServices();

  try {
    const response = await databases.listDocuments<GenericDocument>({
      databaseId: appwriteConfig.databaseId,
      collectionId: appwriteConfig.collections.userData,
      queries: [Query.equal(field, value), Query.limit(20)],
    });
    return response.documents;
  } catch {
    return [];
  }
}

async function findMatchingUserData({
  email,
  phone,
  customerId,
}: {
  email: string;
  phone: string;
  customerId: string;
}) {
  const candidates = new Map<string, GenericDocument>();

  if (email) {
    for (const doc of await listByField("email", email)) candidates.set(doc.$id, doc);
  }

  for (const variant of phoneVariants(phone)) {
    for (const doc of await listByField("phone", variant)) candidates.set(doc.$id, doc);
  }

  if (customerId) {
    for (const field of ["customerId", "user_id", "userId"]) {
      for (const doc of await listByField(field, customerId)) candidates.set(doc.$id, doc);
    }
  }

  return [...candidates.values()].find((doc) =>
    matchesProvidedDetails({ doc, email, phone, customerId }),
  );
}

async function updateBestEffort(documentId: string) {
  const { databases } = createAdminAppwriteServices();
  const now = new Date().toISOString();
  const payloads = [
    {
      isDeleted: true,
      isActive: false,
      deletionRequestedAt: now,
      deletionSource: "amcmep.in/delete-account",
      fcmToken: "",
      updatedAt: now,
    },
    {
      isDeleted: true,
      isActive: false,
      fcmToken: "",
      updatedAt: now,
    },
    {
      isDeleted: true,
      isActive: false,
      updatedAt: now,
    },
    {
      isDeleted: true,
      updatedAt: now,
    },
  ];

  let lastError: unknown;

  for (const data of payloads) {
    try {
      return await databases.updateDocument({
        databaseId: appwriteConfig.databaseId,
        collectionId: appwriteConfig.collections.userData,
        documentId,
        data,
      });
    } catch (error) {
      lastError = error;
      if (!isUnknownAttribute(error)) break;
    }
  }

  throw lastError;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = readString(body.name);
    const email = readString(body.email);
    const phone = readString(body.phone);
    const customerId = readString(body.customerId);
    const confirm = readString(body.confirm);

    if (!email && !phone && !customerId) {
      return NextResponse.json(
        { error: "Enter the email, phone number, or customer ID used in the app." },
        { status: 400 },
      );
    }

    if (confirm !== "DELETE") {
      return NextResponse.json({ error: "Type DELETE to confirm this request." }, { status: 400 });
    }

    const providedCount = [email, phone, customerId].filter(Boolean).length;
    if (providedCount < 2) {
      return NextResponse.json(
        { error: "For safety, provide at least two account identifiers." },
        { status: 400 },
      );
    }

    const userData = await findMatchingUserData({ email, phone, customerId });

    if (!userData) {
      return NextResponse.json(
        { error: "No matching userData record was found for those details." },
        { status: 404 },
      );
    }

    await updateBestEffort(userData.$id);

    return NextResponse.json({
      ok: true,
      requestId: `ADR-${Date.now()}`,
      matchedName: docValue(userData, ["name"]) || name || "AMC MEP user",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to submit account deletion request.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
