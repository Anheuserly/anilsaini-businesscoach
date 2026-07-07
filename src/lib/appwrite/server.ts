import "server-only";

import { Client, Databases, Storage } from "appwrite";

import { appwriteConfig } from "./config";

export function createAdminAppwriteClient() {
  if (!appwriteConfig.apiKey) {
    throw new Error("APPWRITE_API_KEY is required for server Appwrite calls.");
  }

  return new Client()
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId)
    .setKey(appwriteConfig.apiKey);
}

export function createAdminAppwriteServices() {
  const client = createAdminAppwriteClient();

  return {
    client,
    databases: new Databases(client),
    storage: new Storage(client),
  };
}
