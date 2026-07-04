import { Layers, Repeat, Timer } from 'lucide-react';
import { fmtNum, PRESSURE_UNIT } from '../lib/format';

const GROUPS = [
  {
    title: 'Curing & Press',
    icon: Timer,
    items: [
      ['curingTimeSet', 'Curing time (set)', 's'],
      ['curingTimeLeft', 'Curing time left', 's'],
      ['pressHoldTime', 'Press hold time', 's'],
      ['currentPressure', 'Current pressure', PRESSURE_UNIT],
      ['finalPressure', 'Final pressure (set)', PRESSURE_UNIT],
    ],
  },
  {
    title: 'Bump Sequence',
    icon: Layers,
    items: [
      ['totalBumpsReq', 'Bumps required', ''],
      ['bump2Pressure', 'Bump 2 pressure', PRESSURE_UNIT],
      ['bump2HoldTime', 'Bump 2 hold', 's'],
      ['bump2DownTime', 'Bump 2 down', 's'],
      ['bump3Pressure', 'Bump 3 pressure', PRESSURE_UNIT],
      ['bump4Pressure', 'Bump 4 pressure', PRESSURE_UNIT],
      ['bump5Pressure', 'Bump 5 pressure', PRESSURE_UNIT],
    ],
  },
  {
    title: 'Counters',
    icon: Repeat,
    items: [
      ['cyclesCompleted', 'Cycles (lifetime)', ''],
      ['cyclesSession', 'Cycles (session)', ''],
      ['runningSeconds', 'Running seconds', 's'],
      ['idleSeconds', 'Idle seconds', 's'],
      ['runningCount', 'Run count', ''],
      ['idleCount', 'Idle count', ''],
    ],
  },
];

/** Every operator-facing machine value from the latest telemetry payload. */
export default function ParamGrid({ data = {} }) {
  return (
    <div className="space-y-5">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <div className="section-title mb-2 flex items-center gap-1.5">
            <g.icon size={12} /> {g.title}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {g.items.map(([key, label, unit]) => (
              <div key={key} className="rounded-lg border border-edge bg-[#eef4fb] px-3 py-2">
                <div className="text-[9.5px] font-medium uppercase tracking-wide text-muted">{label}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {fmtNum(data[key])}
                  {unit && data[key] != null && <span className="ml-1 text-[9px] text-muted">{unit}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
