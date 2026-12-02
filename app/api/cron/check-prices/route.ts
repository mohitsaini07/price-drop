import { NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { runScheduledPriceChecks } from "@/lib/services/price-monitor";

async function handleCronRequest(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminClient = createAdminClient();
    const summary = await runScheduledPriceChecks(adminClient);

    if (summary.locked) {
      return NextResponse.json(
        {
          success: false,
          message: "Another price-check job is currently running.",
          summary,
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Price checks completed.",
      results: summary,
    });
  } catch (error) {
    console.error("Cron job error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handleCronRequest(request);
}

export async function POST(request: Request) {
  return handleCronRequest(request);
}
