export default function KpiCard({ icon: Icon, label, value, sub, accent = '#4da3dd' }) {
  return (
    <div className="panel flex items-center gap-3.5 p-4">
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
        style={{ background: `${accent}1a`, borderColor: `${accent}40`, color: accent }}
      >
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</div>
        <div className="truncate font-mono text-xl font-bold leading-snug text-ink">{value}</div>
        {sub && <div className="truncate text-[11px] text-muted">{sub}</div>}
      </div>
    </div>
  );
}
