export default function StatCard({ label, value, accent = "sea" }) {
  const accentStyles = {
    sea: "from-brand-sea/25 to-white",
    amber: "from-brand-amber/25 to-white",
    coral: "from-brand-coral/20 to-white",
  };

  return (
    <article className={`rounded-2xl border border-brand-ink/10 bg-gradient-to-br ${accentStyles[accent]} p-5 shadow-soft`}>
      <p className="text-xs uppercase tracking-[0.14em] text-brand-ink/60">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-brand-ink">{value}</p>
    </article>
  );
}
