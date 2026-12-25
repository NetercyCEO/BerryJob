import { ImageResponse } from "next/og";

export const alt = "BerryJob — Find your next Dutch role, effortlessly.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const rubyGrad =
  "radial-gradient(circle at 35% 30%, #f46a99 0%, #c1265d 52%, #7a1237 100%)";
const rubyDarkGrad =
  "radial-gradient(circle at 35% 30%, #de4d80 0%, #a31c4e 58%, #650e2e 100%)";
const leafGrad =
  "radial-gradient(circle at 30% 28%, #7cc097 0%, #4e8765 55%, #2f5a40 100%)";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 50% 34%, #f9e6ee 0%, #faf6f3 66%)",
        }}
      >
        {/* Center-safe 3D-shaded pure red berry mark (260x260) */}
        <div
          style={{
            width: 260,
            height: 260,
            display: "flex",
            position: "relative",
          }}
        >
          {/* Soft shadow */}
          <div
            style={{
              position: "absolute",
              width: 122,
              height: 26,
              borderRadius: "50%",
              background: "rgba(122, 18, 55, 0.16)",
              top: 214,
              left: 69,
            }}
          />

          {/* Leaves */}
          <div
            style={{
              position: "absolute",
              width: 68,
              height: 36,
              borderRadius: "36px 6px 36px 6px",
              background: leafGrad,
              top: 26,
              left: 62,
              transform: "rotate(-18deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 68,
              height: 36,
              borderRadius: "6px 36px 6px 36px",
              background: leafGrad,
              top: 26,
              left: 130,
              transform: "rotate(18deg)",
            }}
          />

          {/* Red raspberry drupelets */}
          <div
            style={{
              position: "absolute",
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: rubyGrad,
              top: 56,
              left: 60,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: rubyDarkGrad,
              top: 56,
              left: 128,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 68,
              height: 68,
              borderRadius: "50%",
              background: rubyGrad,
              top: 46,
              left: 96,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: rubyDarkGrad,
              top: 104,
              left: 54,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: rubyDarkGrad,
              top: 104,
              left: 134,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 82,
              height: 82,
              borderRadius: "50%",
              background: rubyGrad,
              top: 94,
              left: 89,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 66,
              height: 66,
              borderRadius: "50%",
              background: rubyDarkGrad,
              top: 148,
              left: 70,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 66,
              height: 66,
              borderRadius: "50%",
              background: rubyDarkGrad,
              top: 148,
              left: 124,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 60,
              height: 60,
              borderRadius: "50%",
              background: rubyGrad,
              top: 162,
              left: 100,
            }}
          />

          {/* Specular highlight */}
          <div
            style={{
              position: "absolute",
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.58)",
              top: 108,
              left: 105,
            }}
          />
        </div>

        {/* Brand wordmark */}
        <div
          style={{
            marginTop: 28,
            display: "flex",
            alignItems: "baseline",
            fontSize: 78,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1,
          }}
        >
          <span style={{ color: "#1f1716" }}>Berry</span>
          <span style={{ color: "#b8295e", fontStyle: "italic" }}>Job</span>
        </div>

        {/* Concise tagline */}
        <div
          style={{
            marginTop: 18,
            fontSize: 28,
            fontWeight: 500,
            color: "#635450",
            letterSpacing: "-0.01em",
          }}
        >
          Find your next Dutch role, effortlessly.
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
