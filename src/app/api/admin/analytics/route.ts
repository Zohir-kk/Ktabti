import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { getAnalyticsSummary } from "@/lib/analytics";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await getAnalyticsSummary();
    return NextResponse.json(summary);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load analytics.",
      },
      { status: 500 }
    );
  }
}
