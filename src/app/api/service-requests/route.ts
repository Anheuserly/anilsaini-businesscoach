import { ID } from "appwrite";
import { NextResponse } from "next/server";

import { appwriteConfig } from "@/lib/appwrite/config";
import { createAdminAppwriteServices } from "@/lib/appwrite/server";

export const runtime = "edge";

const SERVICE_TYPES = new Set([
  "Fire Fighting Systems",
  "Plumbing Services",
  "Electrical Maintenance",
  "HVAC Services",
  "Generator & Backup Power Services",
  "Pump Room Services",
  "Water Supply & Drainage Systems",
  "AMC / Preventive Maintenance Management",
]);

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const serviceType = readString(body.serviceType);
    const name = readString(body.name);
    const phone = readString(body.phone);
    const email = readString(body.email);
    const city = readString(body.city);
    const address = readString(body.address);
    const notes = readString(body.notes);

    if (!SERVICE_TYPES.has(serviceType)) {
      return NextResponse.json({ error: "Select a valid service type." }, { status: 400 });
    }

    if (!name || !phone) {
      return NextResponse.json({ error: "Name and phone are required." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const requestId = `SR${Date.now()}`;
    const { databases } = createAdminAppwriteServices();

    const document = await databases.createDocument({
      databaseId: appwriteConfig.databaseId,
      collectionId: appwriteConfig.collections.serviceRequests,
      documentId: ID.unique(),
      data: {
        name,
        phone,
        email,
        city,
        address,
        serviceType,
        notes,
        status: "pending",
        paymentStatus: "pending",
        paymentMethod: "pending",
        requestId,
        submittedAt: now,
        createdAt: now,
        updatedAt: now,
        type: "service",
        isActive: true,
        source: "amcmep_web",
        requestorName: name,
        requestorPhoneNumber: phone,
        requestorEmail: email,
        requestorCity: city,
        serviceDescription: notes || `Service request for ${serviceType}`,
      },
    });

    return NextResponse.json({ ok: true, id: document.$id, requestId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save service request.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
