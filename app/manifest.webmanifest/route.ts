import { NextRequest, NextResponse } from "next/server";

import type { IconTheme } from "@/lib/berry-icon";

export const dynamic = "force-dynamic";

function resolveIconTheme(req: NextRequest): IconTheme {
  const queryTheme = req.nextUrl.searchParams.get("theme");
  if (queryTheme === "light" || queryTheme === "dark") {
    return queryTheme;
  }

  const cookieTheme = req.cookies.get("berryjob_theme")?.value;
  if (cookieTheme === "light" || cookieTheme === "dark") {
    return cookieTheme;
  }

  const chScheme = req.headers
    .get("sec-ch-prefers-color-scheme")
    ?.replace(/"/g, "")
    .trim()
    .toLowerCase();
  if (chScheme === "light" || chScheme === "dark") {
    return chScheme;
  }

  return "dark";
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const theme = resolveIconTheme(req);
  const surfaceColor = theme === "light" ? "#faf6f3" : "#242528";

  return NextResponse.json(
    {
      id: "/",
      name: "BerryJob",
      short_name: "BerryJob",
      description: "Netherlands AI job & internship assistant",
      start_url: "/dashboard",
      scope: "/",
      display: "standalone",
      display_override: ["standalone", "minimal-ui"],
      orientation: "portrait",
      background_color: surfaceColor,
      theme_color: surfaceColor,
      icons: [
        {
          src: `/icons/192-${theme}`,
          sizes: "192x192",
          type: "image/png",
          purpose: "any",
        },
        {
          src: `/icons/512-${theme}`,
          sizes: "512x512",
          type: "image/png",
          purpose: "any",
        },
        {
          src: `/icons/maskable-512-${theme}`,
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
    },
    {
      headers: {
        "Content-Type": "application/manifest+json; charset=utf-8",
        "Cache-Control": "no-cache, must-revalidate",
        Vary: "Cookie, Sec-CH-Prefers-Color-Scheme",
      },
    },
  );
}
