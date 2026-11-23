import SpeakerBadge from "./SpeakerBadge.jsx";

export default function SlideShell({ eyebrow, title, children, full, speaker }) {
  return (
    <section className="neo" style={full ? { flex: 1, borderRadius: 0, border: "none", boxShadow: "none", padding: "clamp(24px,6vw,72px)", paddingTop: 72, minHeight: "100%", width: "100%", position: "relative" } : { padding: 32, minHeight: "70vh", position: "relative" }}>
      <SpeakerBadge name={speaker} light />
      <p style={{ color: "var(--ink-soft)", margin: "0 0 8px", fontSize: 20 }}>{eyebrow}</p>
      <h2 style={{ fontSize: "clamp(38px,4.6vw,60px)", marginBottom: 16 }}>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
