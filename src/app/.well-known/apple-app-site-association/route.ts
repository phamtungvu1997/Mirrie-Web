import { NextResponse } from "next/server";
import { APPLE_BUNDLE_ID, APPLE_TEAM_ID } from "@/config/brand";

export async function GET() {
  return NextResponse.json(
    {
      applinks: {
        apps: [],
        details: [
          {
            appID: `${APPLE_TEAM_ID}.${APPLE_BUNDLE_ID}`,
            paths: ["/unlock/*", "/welcome/*"],
          },
        ],
      },
    },
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=3600",
      },
    }
  );
}
