import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Gauge, Repeat, Timer } from 'lucide-react';
import StatusBadge from './StatusBadge';
import PressIllustration from './PressIllustration';
import { fmtNum, machineDisplayName, PRESSURE_UNIT, timeAgo } from '../lib/format';

function Metric({ icon: Icon, label, value, unit }) {
  return (
    <div className="rounded-xl border border-edge bg-[#eef4fb] px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-wider text-muted">
        <Icon size={11} /> {label}
      </div>
      <div className="mt-1 truncate font-mono text-base font-semibold text-ink">
        {value}
        {unit && <span className="ml-1 text-[10px] font-medium text-muted">{unit}</span>}
      </div>
    </div>
  );
}

export default function MachineCard({ item }) {
  const d = item.latest?.data || {};
  const name = machineDisplayName(item, d);
  return (
    <Link
      to={`/machines/${encodeURIComponent(item.machineId)}`}
      className="panel group relative block overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-brand-light/40 hover:shadow-[0_18px_48px_rgba(28,110,164,0.28)]"
    >
      {/* illustration header */}
      <div className="bg-grid relative h-44 border-b border-edge bg-gradient-to-b from-[#0e1a2e] to-[#0a1424]">
        <PressIllustration status={item.status} className="absolute inset-0 h-full w-full p-3" />
        <div className="absolute right-3 top-3">
          <StatusBadge status={item.status} />
        </div>
        <div className="chip absolute left-3 top-3 font-mono">{item.machineId}</div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold tracking-tight text-ink">{name}</h3>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {d.dept && <span className="chip capitalize">{d.dept} dept</span>}
          {d.type && <span className="chip">{d.type}</span>}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <Metric icon={Repeat} label="Cycles" value={fmtNum(d.cyclesCompleted)} />
          <Metric icon={Gauge} label="Set Press." value={fmtNum(d.finalPressure)} unit={PRESSURE_UNIT} />
          <Metric icon={Timer} label="Curing Set" value={fmtNum(d.curingTimeSet)} unit="s" />
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-edge pt-3.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock size={12} /> Last seen {timeAgo(item.latest?.serverTs || item.lastSeenAt)}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-brand-light transition-transform group-hover:translate-x-0.5">
            View machine <ArrowRight size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}
