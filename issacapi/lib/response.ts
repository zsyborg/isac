import { NextRequest, NextResponse } from "next/server";

import { getAllowedOrigins } from "./env";

function resolveOrigin(request: NextRequest) {
  const requestOrigin = request.headers.get("origin");
  const allowedOrigins = getAllowedOrigins();

  if (!requestOrigin) {
    return null;
  }

  if (allowedOrigins.length === 0) {
    return "*";
  }

  return allowedOrigins.includes(requestOrigin) ? requestOrigin : null;
}

export function jsonResponse(
  request: NextRequest,
  body: unknown,
  init?: ResponseInit,
) {
  const response = NextResponse.json(body, init);
  const origin = resolveOrigin(request);

  response.headers.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  response.headers.set("Vary", "Origin");

  if (origin) {
    response.headers.set("Access-Control-Allow-Origin", origin);
  }

  return response;
}

export function optionsResponse(request: NextRequest) {
  return jsonResponse(request, {}, { status: 204 });
}
