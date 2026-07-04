import { fmtDateTime } from '../lib/format';

export default function ChartTip({ active, payload, label, unit = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-edge bg-white/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <div className="mb-1 font-mono text-muted">{fmtDateTime(label)}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.stroke }} />
          <span className="text-muted">{p.name}:</span>
          <span className="font-mono font-semibold text-ink">
            {p.value}
            {unit && <span className="ml-0.5 text-muted">{unit}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}
