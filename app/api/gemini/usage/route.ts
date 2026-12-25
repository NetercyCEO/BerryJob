import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { getGeminiModel, isGeminiConfigured } from "@/lib/gemini";
import { getTodayGeminiUsage } from "@/lib/gemini-usage";
import { createClient } from "@/lib/supabase/server";

export async function GET(): Promise<NextResponse> {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const supabase = await createClient();
  const summary = await getTodayGeminiUsage(supabase, user.id);

  return NextResponse.json(
    {
      success: true,
      data: {
        configured: isGeminiConfigured(),
        model: getGeminiModel(),
        ...summary,
        resetsAtLabel: "Midnight PT",
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
