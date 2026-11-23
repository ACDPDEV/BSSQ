export default function SpeakerBadge({ name, light }) {
  if (!name) return null;
  return (
    <div
      aria-label={`Expone: ${name}`}
      style={{
        position: "absolute",
        top: 20,
        right: 24,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 16px",
        borderRadius: 999,
        background: light ? "rgba(255,255,255,.92)" : "#1A2333",
        color: light ? "#1A2333" : "#fff",
        fontFamily: "var(--body-font)",
        fontSize: 16,
        fontWeight: 700,
        letterSpacing: ".01em",
        boxShadow: "0 6px 18px rgba(26,35,51,.18)",
        border: light ? "1px solid var(--line)" : "1px solid #1A2333",
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: "#22C39A",
          boxShadow: "0 0 0 4px rgba(34,195,154,.22)",
          flexShrink: 0,
        }}
      />
      Expone: {name}
    </div>
  );
}
