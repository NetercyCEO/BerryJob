import { ImageResponse } from "next/og";

import { renderBerryIconElement } from "@/lib/berry-icon";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    renderBerryIconElement({
      dim: size.width,
      theme: "dark",
      maskable: false,
      rounded: false,
    }),
    {
      ...size,
    },
  );
}
