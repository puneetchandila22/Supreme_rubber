import { statusMeta } from '../lib/format';

export default function StatusBadge({ status, size = 'md' }) {
  const m = statusMeta(status);
  const pulse = status === 'running' || status === 'idle';
  const pad = size === 'lg' ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-[11px]';
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border font-bold uppercase tracking-wide ${pad}`}
      style={{ color: m.color, background: m.soft, borderColor: m.ring }}
    >
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
            style={{ background: m.color }}
          />
        )}
        <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: m.color }} />
      </span>
      {m.label}
    </span>
  );
}
