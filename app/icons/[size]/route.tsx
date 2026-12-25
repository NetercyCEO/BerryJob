import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

const rubyGrad =
  "radial-gradient(circle at 35% 30%, #f46a99 0%, #c1265d 52%, #7a1237 100%)";
const rubyDarkGrad =
  "radial-gradient(circle at 35% 30%, #de4d80 0%, #a31c4e 58%, #650e2e 100%)";
const leafGrad =
  "radial-gradient(circle at 30% 28%, #7cc097 0%, #4e8765 55%, #2f5a40 100%)";

const ICON_CONFIGS: Record<string, { dim: number; maskable: boolean }> = {
  "192": { dim: 192, maskable: false },
  "512": { dim: 512, maskable: false },
  "maskable-512": { dim: 512, maskable: true },
};

type Context = {
  params: Promise<{ size: string }>;
};

export async function GET(
  _req: NextRequest,
  context: Context,
): Promise<Response> {
  const { size } = await context.params;
  const config = ICON_CONFIGS[size];

  if (!config) {
    return new Response("Not found", { status: 404 });
  }

  const { dim, maskable } = config;
  // Base coordinate system is 180x180; maskable adds extra safe-zone margin.
  const scale = (dim / 180) * (maskable ? 0.72 : 0.92);
  const offset = (dim - 180 * scale) / 2;
  const px = (n: number) => Math.round(n * scale);
  const pos = (n: number) => Math.round(offset + n * scale);

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: maskable
            ? "#faf6f3"
            : "radial-gradient(circle at 50% 35%, #ffffff 0%, #faf6f3 100%)",
          borderRadius: maskable ? 0 : Math.round(dim * 0.22),
        }}
      >
        {/* Soft shadow */}
        <div
          style={{
            position: "absolute",
            width: px(84),
            height: px(18),
            borderRadius: "50%",
            background: "rgba(122, 18, 55, 0.16)",
            top: pos(142),
            left: pos(48),
          }}
        />

        {/* Leaves */}
        <div
          style={{
            position: "absolute",
            width: px(46),
            height: px(25),
            borderRadius: `${px(25)}px ${px(4)}px ${px(25)}px ${px(4)}px`,
            background: leafGrad,
            top: pos(26),
            left: pos(44),
            transform: "rotate(-18deg)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: px(46),
            height: px(25),
            borderRadius: `${px(4)}px ${px(25)}px ${px(4)}px ${px(25)}px`,
            background: leafGrad,
            top: pos(26),
            left: pos(90),
            transform: "rotate(18deg)",
          }}
        />

        {/* Red raspberry drupelets */}
        <div
          style={{
            position: "absolute",
            width: px(48),
            height: px(48),
            borderRadius: "50%",
            background: rubyGrad,
            top: pos(46),
            left: pos(44),
          }}
        />
        <div
          style={{
            position: "absolute",
            width: px(48),
            height: px(48),
            borderRadius: "50%",
            background: rubyDarkGrad,
            top: pos(46),
            left: pos(88),
          }}
        />
        <div
          style={{
            position: "absolute",
            width: px(46),
            height: px(46),
            borderRadius: "50%",
            background: rubyGrad,
            top: pos(40),
            left: pos(67),
          }}
        />
        <div
          style={{
            position: "absolute",
            width: px(48),
            height: px(48),
            borderRadius: "50%",
            background: rubyDarkGrad,
            top: pos(76),
            left: pos(40),
          }}
        />
        <div
          style={{
            position: "absolute",
            width: px(48),
            height: px(48),
            borderRadius: "50%",
            background: rubyDarkGrad,
            top: pos(76),
            left: pos(92),
          }}
        />
        <div
          style={{
            position: "absolute",
            width: px(54),
            height: px(54),
            borderRadius: "50%",
            background: rubyGrad,
            top: pos(69),
            left: pos(63),
          }}
        />
        <div
          style={{
            position: "absolute",
            width: px(44),
            height: px(44),
            borderRadius: "50%",
            background: rubyDarkGrad,
            top: pos(103),
            left: pos(50),
          }}
        />
        <div
          style={{
            position: "absolute",
            width: px(44),
            height: px(44),
            borderRadius: "50%",
            background: rubyDarkGrad,
            top: pos(103),
            left: pos(86),
          }}
        />
        <div
          style={{
            position: "absolute",
            width: px(40),
            height: px(40),
            borderRadius: "50%",
            background: rubyGrad,
            top: pos(111),
            left: pos(70),
          }}
        />

        {/* Specular highlight */}
        <div
          style={{
            position: "absolute",
            width: px(15),
            height: px(15),
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.56)",
            top: pos(79),
            left: pos(74),
          }}
        />
      </div>
    ),
    {
      width: dim,
      height: dim,
    },
  );

  image.headers.set(
    "Cache-Control",
    "public, max-age=31536000, immutable",
  );
  return image;
}
