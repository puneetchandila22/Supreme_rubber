import { AlertTriangle, PauseCircle, WifiOff } from 'lucide-react';
import { fmtDateTime, fmtDuration, statusMeta } from '../lib/format';

const ICONS = { offline: WifiOff, idle: PauseCircle };

/** Newest-first log of every non-running stretch (idle + offline). */
export default function DowntimeList({ segments = [] }) {
  const events = segments.filter((s) => s.status !== 'running').slice().reverse();
  if (!events.length) {
    return <div className="py-8 text-center text-sm text-muted">No downtime recorded in this window.</div>;
  }
  return (
    <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
      {events.map((s, i) => {
        const m = statusMeta(s.status);
        const Icon = ICONS[s.status] || AlertTriangle;
        return (
          <li key={i} className="flex items-center gap-3 rounded-xl border border-edge bg-[#eef4fb] px-3.5 py-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              style={{ background: m.soft, color: m.color }}
            >
              <Icon size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: m.color }}>
                {m.label}
                {s.ongoing && (
                  <span className="animate-pulse rounded bg-brand/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink">
                    ongoing
                  </span>
                )}
              </div>
              <div className="truncate font-mono text-[11px] text-muted">
                {fmtDateTime(s.start)} → {s.ongoing ? 'now' : fmtDateTime(s.end)}
              </div>
            </div>
            <div className="shrink-0 font-mono text-sm font-bold text-ink">{fmtDuration(s.durationSec)}</div>
          </li>
        );
      })}
    </ul>
  );
}
