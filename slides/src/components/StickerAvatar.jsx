const FACE = {
  eyes: "#2B2B33",
  blush: "#F5A3A3",
  smile: "#5B3A33",
};
function Eyes({ squint }) {
  if (squint) {
    return (
      <g stroke={FACE.eyes} strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M42 62 Q47 65 52 62" />
        <path d="M68 62 Q73 65 78 62" />
      </g>
    );
  }
  return (
    <g fill={FACE.eyes}>
      <ellipse cx="47" cy="62" rx="4.2" ry="5.2" />
      <ellipse cx="73" cy="62" rx="4.2" ry="5.2" />
      <circle cx="48.5" cy="60" r="1.5" fill="#fff" />
      <circle cx="74.5" cy="60" r="1.5" fill="#fff" />
    </g>
  );
}
function Hair({ style, color }) {
  if (style === "curly") {
    return (
      <g fill={color}>
        <ellipse cx="60" cy="34" rx="37" ry="20" />
        <circle cx="27" cy="44" r="11" />
        <circle cx="38" cy="30" r="11" />
        <circle cx="52" cy="24" r="11" />
        <circle cx="66" cy="24" r="11" />
        <circle cx="80" cy="30" r="11" />
        <circle cx="92" cy="44" r="11" />
      </g>
    );
  }
  if (style === "fringe") {
    return (
      <g fill={color}>
        <path d="M23 60 Q20 22 60 20 Q100 22 97 60 L90 52 L86 60 L80 50 L74 60 L68 50 L62 60 L56 50 L50 60 L44 50 L38 60 L32 52 Z" />
      </g>
    );
  }
  if (style === "sidepart") {
    return (
      <g fill={color}>
        <path d="M23 62 Q20 22 58 20 Q100 20 97 60 Q94 40 84 34 Q70 26 52 30 Q34 34 28 50 Z" />
        <path d="M52 30 Q66 26 84 34 L82 40 Q66 33 54 36 Z" fill="rgba(255,255,255,.14)" />
      </g>
    );
  }
  if (style === "crop") {
    return (
      <g fill={color}>
        <path d="M24 58 Q24 24 60 22 Q96 24 96 58 Q92 40 80 36 Q60 30 40 36 Q28 40 24 58 Z" />
      </g>
    );
  }
  if (style === "long") {
    return (
      <g fill={color}>
        <path d="M22 62 Q18 20 60 18 Q102 20 98 62 Q104 84 96 104 Q90 112 84 100 Q90 84 88 66 Q84 44 60 42 Q36 44 32 66 Q30 84 36 100 Q30 112 24 104 Q16 84 22 62 Z" />
        <path d="M34 40 Q48 30 66 30" stroke="rgba(255,255,255,.16)" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    );
  }
  return null;
}
function Glasses({ color }) {
  return (
    <g stroke={color} strokeWidth="3" fill="rgba(255,255,255,.12)">
      <rect x="36" y="54" width="20" height="15" rx="5" />
      <rect x="64" y="54" width="20" height="15" rx="5" />
      <path d="M56 60 Q60 57 64 60" fill="none" />
    </g>
  );
}
export default function StickerAvatar({ member }) {
  const { key, skin, hair, hairStyle, sweater, glasses, squint, scarf } = member;
  return (
    <svg viewBox="0 0 120 148" style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }} role="img" aria-label={member.name}>
      <ellipse cx="60" cy="74" rx="55" ry="68" fill="#fff" />
      {hairStyle === "long" && <Hair style="long" color={hair} />}
      <path d="M32 148 Q32 116 60 116 Q88 116 88 148 Z" fill={sweater} />
      {scarf && <path d="M36 126 Q60 136 84 126 L84 136 Q60 146 36 136 Z" fill={scarf} />}
      <rect x="52" y="94" width="16" height="16" rx="6" fill={skin} />
      <circle cx="25" cy="64" r="7" fill={skin} />
      <circle cx="95" cy="64" r="7" fill={skin} />
      <ellipse cx="60" cy="62" rx="36" ry="38" fill={skin} />
      {hairStyle !== "long" && <Hair style={hairStyle} color={hair} />}
      {hairStyle === "long" && (
        <path d="M26 58 Q26 30 60 28 Q94 30 94 58 Q90 44 80 40 Q60 34 40 40 Q30 44 26 58 Z" fill={hair} />
      )}
      <Eyes squint={squint} />
      {glasses && <Glasses color={glasses} />}
      <ellipse cx="38" cy="72" rx="6" ry="4" fill={FACE.blush} opacity="0.65" />
      <ellipse cx="82" cy="72" rx="6" ry="4" fill={FACE.blush} opacity="0.65" />
      <path d="M52 78 Q60 84 68 78" stroke={FACE.smile} strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}
export const MEMBERS = [
  { key: "aldair", name: "Colona Cahuana Anilton Aldair", short: "Aldair", skin: "#B57A45", hair: "#191919", hairStyle: "sidepart", sweater: "#2F6BFF" },
  { key: "ahilton", name: "Díaz Pisfil Ahilton César", short: "Ahilton", skin: "#9C6B3C", hair: "#141414", hairStyle: "curly", sweater: "#FFB020" },
  { key: "renzo", name: "Gamboa Valderrama Renzo Moises", short: "Renzo", skin: "#C08A55", hair: "#1C1C1C", hairStyle: "fringe", sweater: "#22C39A" },
  { key: "bremner", name: "López Valverde Bemner Starlyn", short: "Bremner", skin: "#D9A066", hair: "#232323", hairStyle: "crop", sweater: "#C9BFA8", glasses: "#2B2B33", scarf: "#B9C2CF" },
  { key: "azumi", name: "Méndez Gutierrez Azumi Lindsay", short: "Azumi", skin: "#A06A35", hair: "#26232B", hairStyle: "long", sweater: "#3A4A7C", glasses: "#B9A7E6" },
  { key: "abraham", name: "Polonio Velásquez, Abraham Antero", short: "Abraham", skin: "#E8B88A", hair: "#181818", hairStyle: "crop", sweater: "#E05D5D", squint: true },
];
