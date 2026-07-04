// Pressure unit assumed for gauge display — adjust here if the plant uses bar/psi.
export const PRESSURE_UNIT = 'kg/cm²';

const nfIN = new Intl.NumberFormat('en-IN');

export function fmtNum(n) {
  return n == null || Number.isNaN(Number(n)) ? '—' : nfIN.format(n);
}

export function fmtDuration(sec) {
  if (sec == null || Number.isNaN(sec)) return '—';
  sec = Math.max(0, Math.round(sec));
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${s}s`;
  return `${s}s`;
}

export function fmtTime(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function fmtDateTime(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString([], {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function timeAgo(ts) {
  if (!ts) return '—';
  const s = Math.round((Date.now() - new Date(ts).getTime()) / 1000);
  if (s < 5) return 'just now';
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m ago`;
  const d = Math.floor(h / 24);
  return `${d}d ${h % 24}h ago`;
}

export const STATUS_META = {
  running: { label: 'Running', color: '#10b981', soft: 'rgba(16,185,129,0.12)', ring: 'rgba(16,185,129,0.4)' },
  idle: { label: 'Idle', color: '#f59e0b', soft: 'rgba(245,158,11,0.12)', ring: 'rgba(245,158,11,0.4)' },
  offline: { label: 'Offline', color: '#94a3b8', soft: 'rgba(148,163,184,0.12)', ring: 'rgba(148,163,184,0.35)' },
  fault: { label: 'Fault', color: '#ef4444', soft: 'rgba(239,68,68,0.12)', ring: 'rgba(239,68,68,0.4)' },
};

export function statusMeta(status) {
  return (
    STATUS_META[status] || {
      label: status ? status[0].toUpperCase() + status.slice(1) : 'Unknown',
      color: '#94a3b8',
      soft: 'rgba(148,163,184,0.12)',
      ring: 'rgba(148,163,184,0.35)',
    }
  );
}

/** "RUBBERMOLDING01" + data.type → "Rubber Molding Press #1" when machineName is blank. */
export function machineDisplayName(machine, data) {
  if (machine?.machineName) return machine.machineName;
  const type = data?.type || machine?.machineType;
  const idNum = /(\d+)$/.exec(machine?.machineId || '')?.[1];
  if (type) return idNum ? `${type} #${parseInt(idNum, 10)}` : type;
  return machine?.machineId || 'Machine';
}
