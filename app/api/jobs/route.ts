import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { JOBS_PAGE_SIZE, MATCH_THRESHOLD } from "@/lib/utils";
import type { Job } from "@/types";

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const supabase = await createClient();
    const { searchParams } = req.nextUrl;

    const search = searchParams.get("search")?.trim() ?? "";
    const matchFilter = searchParams.get("matchFilter") ?? "all";
    const internshipFilter = searchParams.get("internshipFilter") ?? "all";
    const mboFilter = searchParams.get("mboFilter") ?? "all";
    const sortOption = searchParams.get("sortOption") ?? "score";
    const rawPage = parseInt(searchParams.get("page") ?? "1", 10);
    const page = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

    let query = supabase
      .from("jobs")
      .select("*", { count: "exact" })
      .eq("user_id", user.id);

    if (matchFilter === "high") {
      query = query.gte("match_score", MATCH_THRESHOLD);
    } else if (matchFilter === "low") {
      query = query.lt("match_score", MATCH_THRESHOLD);
    }

    if (internshipFilter === "internship") {
      query = query.eq("is_internship", true);
    } else if (internshipFilter === "regular") {
      query = query.eq("is_internship", false);
    }

    if (mboFilter === "yes" || mboFilter === "no" || mboFilter === "unknown") {
      query = query.eq("accepts_mbo", mboFilter);
    }

    if (search) {
      query = query.or(`title.ilike.%${search}%,company.ilike.%${search}%`);
    }

    if (sortOption === "score") {
      query = query
        .order("match_score", { ascending: false, nullsFirst: false })
        .order("found_at", { ascending: false })
        .order("id", { ascending: false });
    } else if (sortOption === "newest") {
      query = query
        .order("found_at", { ascending: false })
        .order("id", { ascending: false });
    } else if (sortOption === "oldest") {
      query = query
        .order("found_at", { ascending: true })
        .order("id", { ascending: true });
    }

    const from = (page - 1) * JOBS_PAGE_SIZE;
    const to = from + JOBS_PAGE_SIZE - 1;
    const { data, error, count } = await query.range(from, to);

    if (error) {
      console.error("[api/jobs]", error);
      return NextResponse.json(
        { success: false, error: "Failed to fetch jobs." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        jobs: (data as Job[] | null) ?? [],
        totalCount: count ?? 0,
        page,
        pageSize: JOBS_PAGE_SIZE,
      },
    });
  } catch (error) {
    console.error("[api/jobs]", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
