import { fmtDateTime, fmtDuration, statusMeta } from '../lib/format';

/** Horizontal run/idle/offline band for the selected window. */
export default function StatusTimeline({ segments = [], observedSec = 0, totals = {} }) {
  if (!segments.length) {
    return <div className="py-6 text-center text-sm text-muted">No activity recorded in this window.</div>;
  }
  const total = Math.max(1, observedSec);
  const start = segments[0]?.start;

  return (
    <div>
      <div className="flex h-5 w-full overflow-hidden rounded-lg border border-edge bg-[#eef4fb]">
        {segments.map((s, i) => {
          const m = statusMeta(s.status);
          const w = Math.max(0.4, (s.durationSec / total) * 100);
          return (
            <div
              key={i}
              className={s.ongoing ? 'striped' : ''}
              style={{ width: `${w}%`, background: m.color, opacity: s.status === 'offline' ? 0.35 : 0.9 }}
              title={`${m.label} · ${fmtDateTime(s.start)} → ${s.ongoing ? 'now' : fmtDateTime(s.end)} · ${fmtDuration(s.durationSec)}${s.ongoing ? ' · ongoing' : ''}`}
            />
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted">
        <span>{fmtDateTime(start)}</span>
        <span>now</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {['running', 'idle', 'offline'].map((st) => {
          const m = statusMeta(st);
          return (
            <span key={st} className="chip">
              <span className="h-2 w-2 rounded-full" style={{ background: m.color }} />
              {m.label}: <b className="font-mono text-ink">{fmtDuration(totals[st] || 0)}</b>
            </span>
          );
        })}
      </div>
    </div>
  );
}
