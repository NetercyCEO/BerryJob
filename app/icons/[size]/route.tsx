import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

import {
  renderBerryFaviconSvg,
  renderBerryIconElement,
  type IconTheme,
} from "@/lib/berry-icon";

type PngIconConfig = {
  dim: number;
  theme: IconTheme;
  maskable: boolean;
  rounded: boolean;
};

const PNG_ICON_CONFIGS: Record<string, PngIconConfig> = {
  "192": { dim: 192, theme: "dark", maskable: false, rounded: true },
  "512": { dim: 512, theme: "dark", maskable: false, rounded: true },
  "maskable-512": { dim: 512, theme: "dark", maskable: true, rounded: false },
  "192-dark": { dim: 192, theme: "dark", maskable: false, rounded: true },
  "512-dark": { dim: 512, theme: "dark", maskable: false, rounded: true },
  "maskable-512-dark": {
    dim: 512,
    theme: "dark",
    maskable: true,
    rounded: false,
  },
  "apple-180-dark": { dim: 180, theme: "dark", maskable: false, rounded: false },
  "192-light": { dim: 192, theme: "light", maskable: false, rounded: true },
  "512-light": { dim: 512, theme: "light", maskable: false, rounded: true },
  "maskable-512-light": {
    dim: 512,
    theme: "light",
    maskable: true,
    rounded: false,
  },
  "apple-180-light": {
    dim: 180,
    theme: "light",
    maskable: false,
    rounded: false,
  },
};

const IMMUTABLE_CACHE_HEADER = "public, max-age=31536000, immutable";

type Context = {
  params: Promise<{ size: string }>;
};

export async function GET(
  _req: NextRequest,
  context: Context,
): Promise<Response> {
  const { size } = await context.params;

  if (size === "favicon-dark" || size === "favicon-light") {
    const mode: IconTheme = size === "favicon-light" ? "light" : "dark";
    return new Response(renderBerryFaviconSvg(mode), {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": IMMUTABLE_CACHE_HEADER,
      },
    });
  }

  const config = PNG_ICON_CONFIGS[size];
  if (!config) {
    return new Response("Not found", { status: 404 });
  }

  const image = new ImageResponse(renderBerryIconElement(config), {
    width: config.dim,
    height: config.dim,
  });

  image.headers.set("Cache-Control", IMMUTABLE_CACHE_HEADER);
  return image;
}
