import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

const rubyGrad =
  "radial-gradient(circle at 35% 30%, #f46a99 0%, #c1265d 52%, #7a1237 100%)";
const rubyDarkGrad =
  "radial-gradient(circle at 35% 30%, #de4d80 0%, #a31c4e 58%, #650e2e 100%)";
const blueGrad =
  "radial-gradient(circle at 34% 30%, #7e89c9 0%, #424b7f 55%, #262c52 100%)";
const leafGrad =
  "radial-gradient(circle at 30% 28%, #7cc097 0%, #4e8765 55%, #2f5a40 100%)";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 35%, #ffffff 0%, #faf6f3 100%)",
          borderRadius: 40,
        }}
      >
        {/* Soft shadow */}
        <div
          style={{
            position: "absolute",
            width: 96,
            height: 20,
            borderRadius: "50%",
            background: "rgba(122, 18, 55, 0.16)",
            top: 138,
            left: 42,
          }}
        />

        {/* Leaves */}
        <div
          style={{
            position: "absolute",
            width: 44,
            height: 24,
            borderRadius: "24px 4px 24px 4px",
            background: leafGrad,
            top: 30,
            left: 46,
            transform: "rotate(-18deg)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 44,
            height: 24,
            borderRadius: "4px 24px 4px 24px",
            background: leafGrad,
            top: 30,
            left: 90,
            transform: "rotate(18deg)",
          }}
        />

        {/* Blueberries */}
        <div
          style={{
            position: "absolute",
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: blueGrad,
            top: 90,
            left: 24,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 52,
            height: 52,
            borderRadius: "50%",
            background: blueGrad,
            top: 86,
            left: 104,
          }}
        />

        {/* Raspberry drupelets */}
        <div
          style={{
            position: "absolute",
            width: 46,
            height: 46,
            borderRadius: "50%",
            background: rubyGrad,
            top: 48,
            left: 46,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 46,
            height: 46,
            borderRadius: "50%",
            background: rubyDarkGrad,
            top: 48,
            left: 88,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: rubyGrad,
            top: 42,
            left: 68,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 46,
            height: 46,
            borderRadius: "50%",
            background: rubyDarkGrad,
            top: 76,
            left: 42,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 46,
            height: 46,
            borderRadius: "50%",
            background: rubyDarkGrad,
            top: 76,
            left: 92,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 52,
            height: 52,
            borderRadius: "50%",
            background: rubyGrad,
            top: 70,
            left: 64,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 42,
            height: 42,
            borderRadius: "50%",
            background: rubyDarkGrad,
            top: 102,
            left: 52,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 42,
            height: 42,
            borderRadius: "50%",
            background: rubyDarkGrad,
            top: 102,
            left: 86,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 38,
            height: 38,
            borderRadius: "50%",
            background: rubyGrad,
            top: 109,
            left: 71,
          }}
        />

        {/* Specular highlight */}
        <div
          style={{
            position: "absolute",
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.56)",
            top: 80,
            left: 74,
          }}
        />
      </div>
    ),
    {
      ...size,
    },
  );
}
