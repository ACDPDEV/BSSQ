import { useRef, useEffect } from "react";
const VALUES = [12, 18, 10, 15, 14, 20];
function MiniBox() {
  return (
    <svg viewBox="0 0 120 104" width="72" height="62" role="img" aria-label="Cajita">
      <polygon points="35,30 8,20 8,40 35,50" fill="#E9A93F" stroke="#1A2333" strokeWidth="4" strokeLinejoin="round" />
      <polygon points="85,30 112,20 112,40 85,50" fill="#E9A93F" stroke="#1A2333" strokeWidth="4" strokeLinejoin="round" />
      <polygon points="35,30 85,30 75,48 45,48" fill="#4A3010" stroke="#1A2333" strokeWidth="4" strokeLinejoin="round" />
      <rect x="35" y="48" width="50" height="44" rx="3" fill="#F5BC45" stroke="#1A2333" strokeWidth="4" />
      <polygon points="85,48 99,40 99,78 85,92" fill="#D9962B" stroke="#1A2333" strokeWidth="4" strokeLinejoin="round" />
      <rect x="55" y="48" width="10" height="44" fill="#FFE1A1" opacity="0.85" />
    </svg>
  );
}
export default function DataLane() {
  const lane = useRef(null);
  useEffect(() => {
    const el = lane.current;
    if (!el) return;
    const setW = () => el.style.setProperty("--lane-w", `${el.clientWidth + 80}px`);
    setW();
    window.addEventListener("resize", setW);
    return () => window.removeEventListener("resize", setW);
  }, []);
  return (
    <div ref={lane} aria-hidden="true" style={{ position: "relative", height: 132, overflow: "hidden", perspective: 700 }}>
      <style>{`@keyframes travel{0%{transform:translateX(-140px) translateY(30px) scale(.7);opacity:0}7%{opacity:1}14%{transform:translateX(60px) translateY(-24px) scale(1.02)}24%{transform:translateX(150px) translateY(0) scale(1)}100%{transform:translateX(var(--lane-w, 1180px)) translateY(0) scale(1)}}
@keyframes flip{0%{transform:translateY(2px) rotateY(-30deg)}100%{transform:translateY(-10px) rotateY(30deg)}}
@keyframes carry{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@media (prefers-reduced-motion: reduce){.travel{animation:none!important;position:static!important;margin-right:26px;opacity:1!important;transform:none!important}.flip{animation:none!important}.carry{animation:none!important}.lane-row{display:flex;align-items:flex-end}}`}</style>
      <div style={{ position: "absolute", left: 16, right: 16, top: "46%", borderTop: "2px dashed #D9DEE7" }} />
      <div className="lane-row" style={{ position: "absolute", inset: 0 }}>
        {VALUES.map((v, i) => (
          <div key={v} className="travel" style={{ position: "absolute", top: 16, left: 0, animation: `travel ${9 + i * 0.9}s linear infinite`, animationDelay: `${-i * 1.7}s`, transformStyle: "preserve-3d" }}>
            <div className="carry" style={{ display: "flex", flexDirection: "column", alignItems: "center", animation: "carry 1.8s ease-in-out infinite alternate", filter: "drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 10px 12px rgba(26,35,51,.22))" }}>
              <div className="flip" style={{ width: 46, height: 46, borderRadius: 13, background: "#fff", border: "1px solid #E6E9EF", display: "grid", placeItems: "center", fontFamily: "var(--mono-font)", fontWeight: 700, fontSize: 17, color: "#1A2333", marginBottom: -8, zIndex: 1, animation: "flip 1.8s ease-in-out infinite alternate" }}>
                {v}
              </div>
              <MiniBox />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
