type Props = {
  className?: string;
  /** Strokes use the brand gradient instead of currentColor. Give each gradient instance a unique id. */
  gradientId?: string;
  /** Replay or trigger the entrance animation */
  animate?: boolean;
};

// Geometry taken directly from DevDynamo.svg
const bigCircles: [number, number][] = [
  [346, 197],
  [250, 142],
  [155, 308],
  [155, 197],
  [346, 308],
  [250, 364],
];
const smallCircles: [number, number][] = [
  [250, 253],
  [319, 250],
  [286, 194],
  [214, 194],
  [181, 250],
  [217, 313],
  [284, 313],
];
const beams = [
  "163 191 241 145",
  "346 207 345 298",
  "249.71 262.68 249.45 353.44",
  "154 206 153 299",
  "258 359 338 313",
  "258 248 338 202",
  "162 314 241 361",
  "162 201 241 247",
  "259 146 338 192",
];
const links: [number, number, number, number][] = [
  [244.13, 149.46, 219.24, 186.08],
  [255.87, 149.46, 280.76, 186.08],
  [164, 308.94, 208.14, 312.41],
  [158.18, 298.74, 177.67, 258.98],
  [341.71, 300.21, 323.22, 259.98],
  [335.64, 310.26, 291.43, 312.63],
];

export default function Logo({ className = "", gradientId, animate = true }: Props) {
  return (
    <svg
      viewBox="136 124 224 258"
      className={`devdynamo-logo ${animate ? "is-animated" : ""} ${className}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {gradientId && (
        <defs>
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="150" y1="140" x2="350" y2="370">
            <stop offset="0" style={{ stopColor: "var(--blue, #3b82f6)" }} />
            <stop offset="1" style={{ stopColor: "var(--purple, #8b5cf6)" }} />
          </linearGradient>
        </defs>
      )}
      <g
        stroke={gradientId ? `url(#${gradientId})` : "currentColor"}
        strokeMiterlimit={10}
        strokeLinecap="round"
        fill="none"
      >
        {/* 1. Outer structural nodes */}
        {bigCircles.map(([cx, cy], i) => (
          <circle
            key={`b${cx}-${cy}`}
            data-draw="node"
            cx={cx}
            cy={cy}
            r={9.5}
            strokeWidth={8}
            pathLength={1}
            style={{ "--delay": `${i * 0.05}s` } as React.CSSProperties}
          />
        ))}

        {/* 2. Main cube beams */}
        {beams.map((pts, i) => (
          <polyline
            key={pts}
            data-draw="line"
            points={pts}
            strokeWidth={10}
            pathLength={1}
            style={{ "--delay": `${0.15 + i * 0.04}s` } as React.CSSProperties}
          />
        ))}

        {/* 3. Inner nodes */}
        {smallCircles.map(([cx, cy], i) => (
          <circle
            key={`s${cx}-${cy}`}
            data-draw="node"
            cx={cx}
            cy={cy}
            r={9.5}
            strokeWidth={5}
            pathLength={1}
            style={{ "--delay": `${0.35 + i * 0.04}s` } as React.CSSProperties}
          />
        ))}

        {/* 4. Connecting links */}
        {links.map(([x1, y1, x2, y2], i) => (
          <line
            key={`${x1}-${y1}`}
            data-draw="line"
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            strokeWidth={5}
            pathLength={1}
            style={{ "--delay": `${0.45 + i * 0.04}s` } as React.CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}