import { AlertTriangle, Database, Factory, PauseCircle, PlayCircle, WifiOff } from 'lucide-react';
import MachineCard from '../components/MachineCard';
import { api } from '../lib/api';
import { usePolling } from '../lib/hooks';
import { fmtNum } from '../lib/format';

function Stat({ icon: Icon, label, value, color = '#4da3dd' }) {
  return (
    <div className="panel flex items-center gap-3 px-4 py-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${color}1a`, color }}>
        <Icon size={17} />
      </span>
      <div>
        <div className="font-mono text-lg font-bold leading-none text-ink">{value}</div>
        <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</div>
      </div>
    </div>
  );
}

export default function MachinesPage() {
  const { data, error, loading } = usePolling(() => api.machines(), 8000, 'machines');
  const machines = data?.machines || [];
  const pending = loading && !data;
  const counts = {
    running: machines.filter((m) => m.status === 'running').length,
    idle: machines.filter((m) => m.status === 'idle').length,
    offline: machines.filter((m) => m.status === 'offline').length,
    payloads: machines.reduce((a, m) => a + (m.payloadCount || 0), 0),
  };

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-extrabold tracking-tight">Machines</h1>
        <p className="mt-1 text-sm text-muted">
          Live overview of connected plant machinery — refreshes automatically every 8 seconds.
        </p>
      </div>

      {error && !data && (
        <div className="panel mb-6 flex items-center gap-3 border-red-400/40 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle size={16} className="shrink-0" />
          Could not reach the monitoring API ({error.message}). Is the server running on port 5000?
        </div>
      )}

      <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Stat icon={Factory} label="Machines" value={pending ? '…' : machines.length} />
        <Stat icon={PlayCircle} label="Running" value={pending ? '…' : counts.running} color="#10b981" />
        <Stat icon={PauseCircle} label="Idle" value={pending ? '…' : counts.idle} color="#f59e0b" />
        <Stat icon={WifiOff} label="Offline" value={pending ? '…' : counts.offline} color="#94a3b8" />
        <Stat icon={Database} label="Payloads Stored" value={pending ? '…' : fmtNum(counts.payloads)} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {pending
          ? [0, 1, 2].map((i) => <div key={i} className="panel h-[420px] animate-pulse" />)
          : machines.map((m) => <MachineCard key={m.machineId || m._id} item={m} />)}
      </div>

      {!pending && !error && !machines.length && (
        <div className="panel px-6 py-16 text-center text-muted">
          No machines registered yet — they appear here as soon as the first telemetry payload arrives.
        </div>
      )}
    </div>
  );
}
