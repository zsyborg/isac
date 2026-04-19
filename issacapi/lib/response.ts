import { NextRequest, NextResponse } from "next/server";

import { getAllowedOrigins } from "./env";

function resolveOrigin(request: NextRequest) {
  const requestOrigin = request.headers.get("origin");
  const allowedOrigins = getAllowedOrigins();

  if (!requestOrigin) {
    return null;
  }

  if (allowedOrigins.length === 0 || allowedOrigins.includes("*")) {
    return "*";
  }

  return allowedOrigins.includes(requestOrigin) ? requestOrigin : null;
}

function applyCorsHeaders(request: NextRequest, response: NextResponse) {
  const origin = resolveOrigin(request);

  response.headers.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  response.headers.set("Access-Control-Max-Age", "86400");
  response.headers.set("Vary", "Origin");

  if (origin) {
    response.headers.set("Access-Control-Allow-Origin", origin);
  }

  return response;
}

export function jsonResponse(
  request: NextRequest,
  body: unknown,
  init?: ResponseInit,
) {
  return applyCorsHeaders(request, NextResponse.json(body, init));
}

export function optionsResponse(request: NextRequest) {
  return applyCorsHeaders(request, new NextResponse(null, { status: 204 }));
}
