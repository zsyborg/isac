import { NextRequest } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { jsonResponse, optionsResponse } from "@/lib/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    return jsonResponse(request, {
      ok: true,
      dbMode: "mongo",
    });
  } catch (error) {
    return jsonResponse(
      request,
      {
        ok: false,
        dbMode: "disconnected",
        message: "MongoDB connection failed.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request);
}
