import { fmtDateTime, fmtNum, statusMeta } from '../lib/format';

const COLS = ['Time', 'Status', 'Pressure', 'Curing left', 'Cycles', 'Session', 'Idle s', 'Run s'];

/** Newest-first raw payload log with incremental loading. */
export default function HistoryTable({ rows = [], total = 0, onLoadMore, loading }) {
  return (
    <div>
      <div className="max-h-96 overflow-auto rounded-xl border border-edge">
        <table className="w-full min-w-[720px] border-collapse text-left text-xs">
          <thead className="sticky top-0 z-10 bg-[#e6eef8] text-[10px] uppercase tracking-wider text-muted">
            <tr>
              {COLS.map((c) => (
                <th key={c} className="whitespace-nowrap border-b border-edge px-3 py-2.5 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const d = r.data || {};
              const m = statusMeta(d.machineRunning ? 'running' : d.status);
              return (
                <tr key={r._id} className="border-b border-edge/60 transition-colors hover:bg-[#f2f7fc]">
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-muted">{fmtDateTime(r.serverTs)}</td>
                  <td className="px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: m.color }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: m.color }} />
                      {m.label}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono">{fmtNum(d.currentPressure)}</td>
                  <td className="px-3 py-2 font-mono">{fmtNum(d.curingTimeLeft)}</td>
                  <td className="px-3 py-2 font-mono">{fmtNum(d.cyclesCompleted)}</td>
                  <td className="px-3 py-2 font-mono">{fmtNum(d.cyclesSession)}</td>
                  <td className="px-3 py-2 font-mono">{fmtNum(d.idleSeconds)}</td>
                  <td className="px-3 py-2 font-mono">{fmtNum(d.runningSeconds)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-muted">
        <span>
          Showing <b className="font-mono text-ink">{rows.length}</b> of{' '}
          <b className="font-mono text-ink">{fmtNum(total)}</b> payloads
        </span>
        {rows.length < total && (
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="rounded-lg border border-edge bg-brand/[0.06] px-3 py-1.5 font-semibold text-brand transition-colors hover:border-brand/40 hover:bg-brand/15 disabled:opacity-50"
          >
            {loading ? 'Loading…' : 'Load more'}
          </button>
        )}
      </div>
    </div>
  );
}
