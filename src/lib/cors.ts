import { NextResponse } from "next/server";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Mirrie-Client, X-App-Group",
  "Access-Control-Max-Age": "86400",
};

export function jsonWithCors<T>(data: T, status = 200) {
  return NextResponse.json(data, { status, headers: CORS_HEADERS });
}

export function optionsCors() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
