export default function SlideShell({ eyebrow, title, children, full }) {
  return (
    <section className="neo" style={full ? { flex: 1, borderRadius: 0, border: "none", boxShadow: "none", padding: "clamp(24px,6vw,72px)", paddingTop: 72, minHeight: "100%", width: "100%" } : { padding: 32, minHeight: "70vh" }}>
      <p style={{ color: "var(--ink-soft)", margin: "0 0 8px" }}>{eyebrow}</p>
      <h2 style={{ fontSize: "clamp(32px,4vw,52px)", marginBottom: 16 }}>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
