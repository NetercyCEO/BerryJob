import type { ReactElement } from "react";

export type IconTheme = "dark" | "light";

const rubyGrad =
  "radial-gradient(circle at 35% 30%, #f46a99 0%, #c1265d 52%, #7a1237 100%)";
const rubyDarkGrad =
  "radial-gradient(circle at 35% 30%, #de4d80 0%, #a31c4e 58%, #650e2e 100%)";
const leafGrad =
  "radial-gradient(circle at 30% 28%, #7cc097 0%, #4e8765 55%, #2f5a40 100%)";

export function renderBerryIconElement({
  dim,
  theme,
  maskable,
  rounded,
}: {
  dim: number;
  theme: IconTheme;
  maskable: boolean;
  rounded: boolean;
}): ReactElement {
  // Base coordinate system is 180x180; maskable adds extra safe-zone margin.
  const scaleFactor = maskable ? 0.72 : rounded ? 0.92 : 0.88;
  const scale = (dim / 180) * scaleFactor;
  const offset = (dim - 180 * scale) / 2;
  const px = (n: number): number => Math.round(n * scale);
  const pos = (n: number): number => Math.round(offset + n * scale);

  const isDark = theme === "dark";
  const background = isDark
    ? maskable
      ? "radial-gradient(circle at 50% 35%, #303136 0%, #242528 75%)"
      : "radial-gradient(circle at 50% 32%, #32343a 0%, #242528 100%)"
    : maskable
      ? "#faf6f3"
      : "radial-gradient(circle at 50% 35%, #ffffff 0%, #faf6f3 100%)";

  const border =
    rounded && !maskable
      ? `${Math.max(1, Math.round(dim * 0.008))}px solid ${
          isDark ? "rgba(255, 255, 255, 0.09)" : "rgba(31, 23, 22, 0.08)"
        }`
      : "none";

  const shadowColor = isDark ? "rgba(0, 0, 0, 0.45)" : "rgba(122, 18, 55, 0.16)";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        boxSizing: "border-box",
        background,
        border,
        borderRadius: rounded && !maskable ? Math.round(dim * 0.22) : 0,
      }}
    >
      {/* Soft shadow */}
      <div
        style={{
          position: "absolute",
          width: px(84),
          height: px(18),
          borderRadius: "50%",
          background: shadowColor,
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
          background: "rgba(255, 255, 255, 0.58)",
          top: pos(79),
          left: pos(74),
        }}
      />
    </div>
  );
}

export function renderBerryFaviconSvg(mode: IconTheme | "auto"): string {
  const autoStyle =
    mode === "auto"
      ? `
  <style>
    .bg-tile { fill: url(#tileDark); stroke: rgba(255, 255, 255, 0.1); }
    .berry-shadow { fill: rgba(0, 0, 0, 0.45); }
    @media (prefers-color-scheme: light) {
      .bg-tile { fill: url(#tileLight); stroke: #e5d8d0; }
      .berry-shadow { fill: rgba(122, 18, 55, 0.18); }
    }
  </style>`
      : "";

  const tileFill =
    mode === "auto"
      ? 'class="bg-tile"'
      : mode === "dark"
        ? 'fill="url(#tileDark)" stroke="rgba(255, 255, 255, 0.1)"'
        : 'fill="url(#tileLight)" stroke="#e5d8d0"';

  const shadowAttr =
    mode === "auto"
      ? 'class="berry-shadow"'
      : mode === "dark"
        ? 'fill="rgba(0, 0, 0, 0.45)"'
        : 'fill="rgba(122, 18, 55, 0.18)"';

  const tileGradients =
    mode === "dark"
      ? `<radialGradient id="tileDark" cx="50%" cy="32%" r="75%">
      <stop offset="0%" stop-color="#32343a" />
      <stop offset="100%" stop-color="#242528" />
    </radialGradient>`
      : mode === "light"
        ? `<radialGradient id="tileLight" cx="50%" cy="35%" r="75%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#faf6f3" />
    </radialGradient>`
        : `<radialGradient id="tileDark" cx="50%" cy="32%" r="75%">
      <stop offset="0%" stop-color="#32343a" />
      <stop offset="100%" stop-color="#242528" />
    </radialGradient>
    <radialGradient id="tileLight" cx="50%" cy="35%" r="75%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#faf6f3" />
    </radialGradient>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">${autoStyle}
  <defs>
    ${tileGradients}
    <radialGradient id="ruby" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#f46a99" />
      <stop offset="52%" stop-color="#c1265d" />
      <stop offset="100%" stop-color="#7a1237" />
    </radialGradient>
    <radialGradient id="rubyDark" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#de4d80" />
      <stop offset="58%" stop-color="#a31c4e" />
      <stop offset="100%" stop-color="#650e2e" />
    </radialGradient>
    <radialGradient id="leaf" cx="30%" cy="28%" r="75%">
      <stop offset="0%" stop-color="#7cc097" />
      <stop offset="55%" stop-color="#4e8765" />
      <stop offset="100%" stop-color="#2f5a40" />
    </radialGradient>
  </defs>

  <rect x="2" y="2" width="60" height="60" rx="15" stroke-width="1" ${tileFill} />

  <g transform="translate(5.5 5.5) scale(0.83)">
    <ellipse cx="32" cy="57" rx="14" ry="3.6" ${shadowAttr} />

    <path d="M32 18 C24 8, 12 8, 10 19 C19 22, 27 21, 32 18Z" fill="url(#leaf)" />
    <path d="M32 18 C40 8, 52 8, 54 19 C45 22, 37 21, 32 18Z" fill="url(#leaf)" />

    <circle cx="23.5" cy="27" r="10.4" fill="url(#ruby)" />
    <circle cx="40.5" cy="27" r="10.4" fill="url(#rubyDark)" />
    <circle cx="32" cy="23" r="9.6" fill="url(#ruby)" />
    <circle cx="21.5" cy="38.5" r="10.6" fill="url(#rubyDark)" />
    <circle cx="42.5" cy="38.5" r="10.6" fill="url(#rubyDark)" />
    <circle cx="32" cy="35" r="11.4" fill="url(#ruby)" />
    <circle cx="26.5" cy="47.5" r="9.2" fill="url(#rubyDark)" />
    <circle cx="37.5" cy="47.5" r="9.2" fill="url(#rubyDark)" />
    <circle cx="32" cy="50.5" r="8.2" fill="url(#ruby)" />

    <circle cx="28.5" cy="30.5" r="2.9" fill="#ffffff" opacity="0.6" />
    <circle cx="20.8" cy="23.5" r="2.1" fill="#ffffff" opacity="0.46" />
    <circle cx="37.8" cy="23.8" r="1.8" fill="#ffffff" opacity="0.38" />
  </g>
</svg>
`;
}
