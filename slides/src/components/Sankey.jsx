import { useState, useEffect } from "react";
const FLOWS = [
  { v: 12, c: "#2F6BFF", w: 26, sy: 60, ey: 265 },
  { v: 18, c: "#7C5CFF", w: 40, sy: 140, ey: 50 },
  { v: 14, c: "#22C39A", w: 58, sy: 220, ey: 180 },
  { v: 20, c: "#FFB020", w: 80, sy: 295, ey: 105 },
];
const GLYPHS = "0123456789ABCDEF#$%&";
const END_X = 1120;
function rand2() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)] + GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}
export default function Sankey() {
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [codes, setCodes] = useState(() => FLOWS.map((f) => String(f.v)));
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => {
      setCodes(() => FLOWS.map(() => (Math.random() < 0.7 ? rand2() : rand2())));
    }, 160);
    return () => clearInterval(t);
  }, [reduced]);
  const path = (f, k) => `M0,${f.sy + k} C 400,${f.sy + k} 560,${f.ey + k} ${END_X},${f.ey + k}`;
  return (
    <div aria-hidden="true" style={{ width: "100%" }}>
      <svg viewBox="0 0 1160 340" style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}>
        <defs>
          <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          {FLOWS.map((f, i) => (
            <path key={f.v} id={`sank-${i}`} d={path(f, 0)} fill="none" />
          ))}
        </defs>
        {FLOWS.map((f, i) => (
          <g key={f.v}>
            <path d={path(f, 0)} fill="none" stroke={f.c} strokeWidth={f.w} strokeLinecap="butt" opacity="0.3" />
            <path d={path(f, -f.w * 0.22)} fill="none" stroke="#fff" strokeWidth={Math.max(1.5, f.w * 0.12)} opacity="0.55" strokeDasharray="10 14" className="drift" style={{ animationDuration: `${9 + i * 2}s` }} />
            <path d={path(f, f.w * 0.22)} fill="none" stroke="#fff" strokeWidth={Math.max(1.5, f.w * 0.12)} opacity="0.4" strokeDasharray="4 18" className="drift" style={{ animationDuration: `${12 + i * 2}s` }} />
          </g>
        ))}
        {FLOWS.map((f, i) => (
          <circle key={f.v} r="7" fill="#fff" stroke={f.c} strokeWidth="3.5" filter="url(#glow)">
            <animateMotion dur={`${2.4 + i * 0.4}s`} repeatCount="indefinite">
              <mpath href={`#sank-${i}`} />
            </animateMotion>
          </circle>
        ))}
        {FLOWS.map((f, i) => (
          <text key={f.v} x={END_X + 14} y={f.ey + 5} fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="15" letterSpacing="1" fill={f.c}>{codes[i]}</text>
        ))}
      </svg>
    </div>
  );
}
