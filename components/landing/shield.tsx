import { useId } from "react"
export function Shield({ active = false }: { active?: boolean }) {
  const id = useId().replaceAll(":", "")
  const ref = (key: string) => "url(#" + id + key + ")"
  const metal = [
    "#4d4185",
    "#c6bdff",
    "#fff",
    "#9381f9",
    "#373262",
    "#a390ff",
    "#e6dcff",
    "#7860df",
    "#32264d",
  ]
  const surface = ["#b6a2ff", "#6658ab", "#28214f", "#0f0d26", "#65589e", "#b5a3ff"]
  const shape =
    "M260 62 Q319 102 410 117 Q427 119 426 137 C420 303 361 387 263 443 Q259 446 252 443 C157 391 93 305 88 136 Q88 121 105 117 Q190 103 247 63 Q254 58 260 62Z"
  return (
    <svg viewBox="0 0 540 510" aria-hidden className={"shield " + (active ? "active" : "")}>
      <defs>
        {[
          metal,
          surface,
          ["#3a3068", "#19162d", "#090915", "#231c4d", "#594a92"],
          ["#fff", "#d6caff", "#9880fb", "#f3efff"],
          ["#ffffff00", "#e9e3ff", "#c2adff00"],
        ].map((colors, i) => (
          <linearGradient
            key={i}
            id={id + i}
            x1={i === 2 ? 1 : 0}
            x2={i === 2 ? 0 : 1}
            y2={i === 0 ? 0.46 : 1}
          >
            {colors.map((c, j) => (
              <stop key={j} offset={j / (colors.length - 1)} stopColor={c} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id={id + "g"}>
          <stop stopColor="#997bff" stopOpacity=".33" />
          <stop offset="1" stopColor="#8062ff" stopOpacity="0" />
        </radialGradient>
        <path
          id={id + "spark"}
          d="M0-15C2-3 3-2 14 0 3 2 2 3 0 15-2 3-3 2-14 0-3-2-2-3 0-15"
          fill="#f3edff"
        />
        <path id={id + "face"} d={shape} />
        <clipPath id={id + "cut"}>
          <use href={"#" + id + "face"} />
        </clipPath>
      </defs>
      <ellipse cx="273" cy="248" rx="268" ry="259" fill={ref("g")} />
      <g fill="none" stroke="#b09bfc" strokeOpacity=".36">
        {[212, 236, 242].map((r) => (
          <circle
            key={r}
            cx="264"
            cy="251"
            r={r}
            strokeDasharray={r === 236 ? "1 8" : r === 212 ? "5 12" : undefined}
            opacity={r === 236 ? 1 : 0.4}
          />
        ))}
        <ellipse cx="264" cy="251" rx="276" ry="90" transform="rotate(-23 264 251)" />
        <ellipse cx="264" cy="251" rx="253" ry="126" transform="rotate(39 264 251)" strokeDasharray="3 7" />
      </g>
      <g className="float">
        <g transform="translate(24 0) skewX(-5) rotate(6 258 256)">
          {Array.from({ length: 14 }, (_, i) => (
            <use
              key={i}
              href={"#" + id + "face"}
              fill={ref("0")}
              stroke={ref("0")}
              transform={`translate(${(14 - i) * 1.6} ${(14 - i) * 0.45})`}
            />
          ))}
          <use href={"#" + id + "face"} fill={ref("1")} stroke={ref("0")} strokeWidth="4" />
          <g clipPath={ref("cut")}>
            <path d="M85 120 258 258 254 30M258 258 400 400 255 470" fill="white" opacity=".27" />
            <path d="M256 256 425 116 260 60M256 256 96 400 255 465" fill="#1e1357" opacity=".5" />
            <use
              href={"#" + id + "face"}
              transform="translate(25.6 25.6) scale(.9)"
              fill={ref("2")}
              stroke={ref("0")}
              strokeWidth="8"
            />
            <use
              href={"#" + id + "face"}
              transform="translate(34.56 34.56) scale(.865)"
              fill="none"
              stroke="#cfc5ff"
              opacity=".5"
              strokeWidth="1.5"
            />
            <path fill={ref("4")} opacity=".12" d="M254 88 258 418 115 359 77 149Z" />
            {Array.from({ length: 22 }, (_, i) => (
              <use
                key={i}
                href={"#" + id + "face"}
                transform={`translate(${40 + i * 3} ${40 + i * 3}) scale(${(216 - i * 3) / 256})`}
                stroke="#d7ccff"
                strokeOpacity={0.15 - i * 0.006}
                fill="none"
              />
            ))}
            <path d="M80 262 440 97 440 130 80 295Z" fill={ref("4")} opacity=".08" />
            <path
              d="M185 252 239 307 334 187"
              stroke="#050318"
              strokeWidth="41"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[7, 3, 0].map((p, i) => (
              <path
                key={p}
                transform={`translate(${p} ${p})`}
                d="M183 245 237 300 332 181"
                stroke={ref(i === 2 ? "3" : "0")}
                strokeWidth="35"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>
          <use href={"#" + id + "spark"} transform="translate(115 116) scale(1.3)" />
          <use href={"#" + id + "spark"} transform="translate(367 353)" />
        </g>
      </g>
      <g className="orbit">
        <path d="M12 316C-9 455 504 229 518 165" stroke={ref("4")} strokeWidth="1.4" fill="none" />
        {[
          [79, 88, 1],
          [438, 73, 1.3],
          [453, 394, 0.76],
          [52, 382, 0.72],
          [473, 225, 0.45],
          [130, 439, 0.5],
          [384, 448, 0.3],
        ].map(([x, y, r], i) => (
          <use
            className="gleam"
            key={x}
            href={"#" + id + "spark"}
            transform={`translate(${x} ${y}) scale(${r})`}
            style={{ animationDelay: i * 0.67 + "s" }}
          />
        ))}
        {[
          [36, 362, 7],
          [505, 177, 6],
          [460, 110, 4],
          [166, 29, 3],
          [493, 315, 4],
          [83, 399, 4],
          [43, 180, 4],
          [336, 479, 4],
        ].map(([x, y, r]) => (
          <g key={x}>
            <circle cx={x} cy={y} r={r * 4} fill={ref("g")} />
            <circle cx={x} cy={y} r={r} fill={ref("3")} />
          </g>
        ))}
      </g>
    </svg>
  )
}
