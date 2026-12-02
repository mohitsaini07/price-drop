import { NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";

export async function GET() {
  try {
    const admin = createAdminClient();
    const { error } = await admin.from("products").select("id").limit(1);

    if (error) {
      return NextResponse.json(
        { ok: false, error: "Database connectivity check failed." },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      service: "pricedrop",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Health check failed",
      },
      { status: 503 }
    );
  }
}
