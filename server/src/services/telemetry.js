// Derives run/idle/offline history from raw telemetry snapshots.
// A gap between consecutive payloads larger than OFFLINE_GAP_SEC is treated
// as the machine (or its gateway) being offline.
const OFFLINE_GAP_SEC = 90;

function statusOf(row) {
  const d = row.data || {};
  if (d.machineRunning === true || d.status === 'running') return 'running';
  return typeof d.status === 'string' && d.status ? d.status : 'idle';
}

/**
 * Build a continuous status timeline from telemetry rows (sorted ascending).
 * Falls back to a single "offline since lastSeenAt" segment when the window
 * has no samples at all.
 */
function buildSegments(rows, machine, now = Date.now()) {
  const segs = [];
  let prevTs = null;

  for (const r of rows) {
    const ts = new Date(r.serverTs).getTime();
    if (Number.isNaN(ts)) continue;

    if (prevTs != null && ts - prevTs > OFFLINE_GAP_SEC * 1000) {
      segs.push({ status: 'offline', startMs: prevTs, endMs: ts });
    }
    const st = statusOf(r);
    const last = segs[segs.length - 1];
    if (last && last.status === st) {
      last.endMs = ts;
    } else {
      segs.push({ status: st, startMs: last ? last.endMs : ts, endMs: ts });
    }
    prevTs = ts;
  }

  if (prevTs == null) {
    const lastSeen = machine?.lastSeenAt ? new Date(machine.lastSeenAt).getTime() : null;
    if (lastSeen && !Number.isNaN(lastSeen) && lastSeen < now) {
      segs.push({ status: 'offline', startMs: lastSeen, endMs: now, ongoing: true });
    }
  } else if (now - prevTs > OFFLINE_GAP_SEC * 1000) {
    segs.push({ status: 'offline', startMs: prevTs, endMs: now, ongoing: true });
  } else if (segs.length) {
    segs[segs.length - 1].ongoing = true;
    segs[segs.length - 1].endMs = Math.max(segs[segs.length - 1].endMs, prevTs);
  }

  return segs.map((s) => ({
    status: s.status,
    start: new Date(s.startMs).toISOString(),
    end: new Date(s.endMs).toISOString(),
    durationSec: Math.max(0, Math.round((s.endMs - s.startMs) / 1000)),
    ongoing: !!s.ongoing,
  }));
}

function summarize(segments) {
  const totals = {};
  for (const s of segments) totals[s.status] = (totals[s.status] || 0) + s.durationSec;
  const observedSec = Object.values(totals).reduce((a, b) => a + b, 0);
  const runningSec = totals.running || 0;
  const downtimeEvents = segments.filter((s) => s.status !== 'running');
  const longestDowntime = downtimeEvents.reduce(
    (m, s) => (s.durationSec > (m?.durationSec || 0) ? s : m),
    null
  );
  return {
    observedSec,
    totals,
    availabilityPct: observedSec ? +((100 * runningSec) / observedSec).toFixed(1) : 0,
    downtimeCount: downtimeEvents.length,
    longestDowntime,
    currentSegment: segments[segments.length - 1] || null,
  };
}

/** Live status shown in the UI: offline when data stops arriving. */
function liveStatus(machine, latest) {
  const lastTs = latest?.serverTs || machine?.lastSeenAt;
  const ageSec = lastTs ? (Date.now() - new Date(lastTs).getTime()) / 1000 : Infinity;
  if (ageSec > OFFLINE_GAP_SEC) return 'offline';
  return latest ? statusOf(latest) : 'idle';
}

module.exports = { OFFLINE_GAP_SEC, buildSegments, summarize, liveStatus, statusOf };
