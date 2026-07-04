import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ChevronLeft,
  Clock3,
  Gauge,
  History,
  Radio,
  Repeat,
  Settings2,
  Timer,
  TrendingUp,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import PressIllustration from '../components/PressIllustration';
import KpiCard from '../components/KpiCard';
import TrendChart from '../components/TrendChart';
import StatusTimeline from '../components/StatusTimeline';
import DowntimeList from '../components/DowntimeList';
import HistoryTable from '../components/HistoryTable';
import ParamGrid from '../components/ParamGrid';
import RegistersPanel from '../components/RegistersPanel';
import { api } from '../lib/api';
import { usePolling } from '../lib/hooks';
import {
  fmtDateTime,
  fmtDuration,
  fmtNum,
  machineDisplayName,
  PRESSURE_UNIT,
  timeAgo,
} from '../lib/format';

const RANGES = [
  { hours: 1, label: '1h' },
  { hours: 6, label: '6h' },
  { hours: 24, label: '24h' },
  { hours: 72, label: '3d' },
];

function BackLink() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-1 text-xs font-semibold text-muted transition-colors hover:text-brand-light"
    >
      <ChevronLeft size={14} /> All machines
    </Link>
  );
}

function HeroMeta({ label, value, title }) {
  return (
    <div title={title}>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</div>
      <div className="mt-0.5 truncate font-mono text-sm font-semibold text-ink">{value}</div>
    </div>
  );
}

export default function MachineDetailPage() {
  const { machineId } = useParams();
  const [hours, setHours] = useState(24);
  const [histLimit, setHistLimit] = useState(50);

  const detail = usePolling(() => api.machine(machineId), 8000, machineId);
  const series = usePolling(() => api.telemetry(machineId, { hours }), 10000, `${machineId}:${hours}:t`);
  const segs = usePolling(() => api.segments(machineId, { hours }), 10000, `${machineId}:${hours}:s`);
  const hist = usePolling(() => api.history(machineId, { limit: histLimit }), 15000, `${machineId}:${histLimit}:h`);

  const machine = detail.data?.machine;
  const latest = detail.data?.latest;
  const d = latest?.data || {};
  const status = detail.data?.status || 'offline';
  const lastSeen = latest?.serverTs || machine?.lastSeenAt;

  const points = useMemo(
    () =>
      (series.data?.rows || []).map((r) => ({
        ts: new Date(r.serverTs).getTime(),
        currentPressure: r.data?.currentPressure ?? null,
        curingTimeLeft: r.data?.curingTimeLeft ?? null,
        idleSeconds: r.data?.idleSeconds ?? null,
        runningSeconds: r.data?.runningSeconds ?? null,
      })),
    [series.data]
  );

  if (detail.error && !detail.data) {
    return (
      <div>
        <BackLink />
        <div className="panel mt-4 flex items-center gap-3 border-red-400/40 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle size={16} className="shrink-0" /> {detail.error.message}
        </div>
      </div>
    );
  }

  if (!machine) {
    return (
      <div>
        <BackLink />
        <div className="panel mt-4 h-56 animate-pulse" />
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="panel h-20 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const name = machineDisplayName(machine, d);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <BackLink />
        <span className="font-mono text-[11px] text-muted">auto-refresh · 8s</span>
      </div>

      {status === 'offline' && (
        <div className="panel mb-5 flex items-center gap-3 border-slate-300 bg-slate-100 px-4 py-3 text-sm text-slate-600">
          <Radio size={16} className="shrink-0 animate-pulse" />
          <span>
            Machine is <b>offline</b> — no telemetry received since{' '}
            <b className="font-mono">{fmtDateTime(lastSeen)}</b> ({timeAgo(lastSeen)}). Showing last known values.
          </span>
        </div>
      )}

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="panel relative mb-6 overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative flex flex-col gap-6 p-6 lg:flex-row lg:items-center">
          <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl border border-edge bg-gradient-to-b from-[#0e1a2e] to-[#0a1424] lg:w-72">
            <PressIllustration status={status} className="h-full w-full p-2" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{name}</h1>
              <StatusBadge status={status} size="lg" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="chip font-mono">{machine.machineId}</span>
              {d.type && <span className="chip">{d.type}</span>}
              {d.dept && <span className="chip capitalize">{d.dept} department</span>}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
              <HeroMeta label="Last data" value={timeAgo(lastSeen)} title={fmtDateTime(lastSeen)} />
              <HeroMeta label="Registered" value={fmtDateTime(machine.registeredAt || machine.createdAt)} />
              <HeroMeta label="Payloads" value={fmtNum(machine.payloadCount)} />
              <HeroMeta label="Metrics tracked" value={fmtNum(machine.metricsSeen?.length)} />
            </div>
          </div>
        </div>
      </section>

      {/* ── KPIs ─────────────────────────────────────────────── */}
      <section className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <KpiCard icon={Repeat} label="Lifetime Cycles" value={fmtNum(d.cyclesCompleted)} sub="molding cycles completed" />
        <KpiCard icon={Activity} label="Session Cycles" value={fmtNum(d.cyclesSession)} sub="current power-on session" accent="#10b981" />
        <KpiCard
          icon={Gauge}
          label="Pressure"
          value={fmtNum(d.currentPressure)}
          sub={`setpoint ${fmtNum(d.finalPressure)} ${PRESSURE_UNIT}`}
          accent="#f59e0b"
        />
        <KpiCard
          icon={Timer}
          label="Curing Left"
          value={`${fmtNum(d.curingTimeLeft)} s`}
          sub={`cycle set ${fmtNum(d.curingTimeSet)} s`}
          accent="#a78bfa"
        />
        <KpiCard
          icon={TrendingUp}
          label="Availability"
          value={segs.data ? `${segs.data.availabilityPct}%` : '…'}
          sub={`last ${hours}h · ${fmtDuration(segs.data?.totals?.running || 0)} running`}
        />
      </section>

      {/* ── Trends ───────────────────────────────────────────── */}
      <section className="panel mb-6 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <TrendingUp size={16} className="text-brand-light" /> Telemetry Trends
          </h2>
          <div className="flex gap-1 rounded-lg border border-edge bg-[#eef4fb] p-1">
            {RANGES.map((r) => (
              <button
                key={r.hours}
                onClick={() => setHours(r.hours)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  hours === r.hours ? 'bg-brand text-white' : 'text-muted hover:text-ink'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {!series.data ? (
          <div className="h-60 animate-pulse rounded-xl bg-[#eef4fb]" />
        ) : points.length ? (
          <div className="grid gap-x-6 gap-y-7 lg:grid-cols-2">
            <div>
              <div className="section-title mb-2">Hydraulic Pressure ({PRESSURE_UNIT})</div>
              <TrendChart
                points={points}
                series={[{ dataKey: 'currentPressure', name: 'Pressure', color: '#4da3dd' }]}
                refValue={d.finalPressure}
                refLabel={`Set ${d.finalPressure}`}
              />
            </div>
            <div>
              <div className="section-title mb-2">Curing Countdown (s)</div>
              <TrendChart
                points={points}
                series={[{ dataKey: 'curingTimeLeft', name: 'Curing left', color: '#a78bfa' }]}
                refValue={d.curingTimeSet}
                refLabel={`Set ${d.curingTimeSet}`}
              />
            </div>
            <div className="lg:col-span-2">
              <div className="section-title mb-2">Run / Idle State Counters (s)</div>
              <TrendChart
                points={points}
                height={200}
                series={[
                  { dataKey: 'runningSeconds', name: 'Running s', color: '#10b981' },
                  { dataKey: 'idleSeconds', name: 'Idle s', color: '#f59e0b' },
                ]}
              />
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-sm text-muted">
            No telemetry in the last {hours}h — try a wider range.
          </div>
        )}
      </section>

      {/* ── Timeline + downtime ──────────────────────────────── */}
      <section className="mb-6 grid gap-6 lg:grid-cols-5">
        <div className="panel p-5 lg:col-span-3">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <Activity size={16} className="text-brand-light" /> Activity Timeline
            <span className="chip">last {hours}h</span>
          </h2>
          {segs.data ? (
            <StatusTimeline segments={segs.data.segments} observedSec={segs.data.observedSec} totals={segs.data.totals} />
          ) : (
            <div className="h-24 animate-pulse rounded-xl bg-[#eef4fb]" />
          )}
          {segs.data?.longestDowntime && (
            <div className="mt-4 rounded-xl border border-edge bg-[#eef4fb] px-4 py-3 text-xs text-muted">
              Longest downtime: <b className="font-mono text-ink">{fmtDuration(segs.data.longestDowntime.durationSec)}</b>{' '}
              ({segs.data.longestDowntime.status}) starting {fmtDateTime(segs.data.longestDowntime.start)}
            </div>
          )}
        </div>
        <div className="panel p-5 lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <Clock3 size={16} className="text-idle" /> Downtime Log
            <span className="chip">{segs.data ? `${segs.data.downtimeCount} events` : '…'}</span>
          </h2>
          <DowntimeList segments={segs.data?.segments || []} />
        </div>
      </section>

      {/* ── Machine values + history ─────────────────────────── */}
      <section className="mb-6 grid gap-6 lg:grid-cols-5">
        <div className="panel p-5 lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <Settings2 size={16} className="text-brand-light" /> Machine Values
            <span className="chip">latest payload</span>
          </h2>
          <ParamGrid data={d} />
        </div>
        <div className="panel p-5 lg:col-span-3">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <History size={16} className="text-brand-light" /> Telemetry History
            <span className="chip">
              device ts vs server ts Δ{' '}
              {latest?.deviceTs && latest?.serverTs
                ? `${Math.abs(new Date(latest.serverTs) - new Date(latest.deviceTs))} ms`
                : '—'}
            </span>
          </h2>
          <HistoryTable
            rows={hist.data?.rows || []}
            total={hist.data?.total || 0}
            onLoadMore={() => setHistLimit((l) => l + 50)}
            loading={hist.loading}
          />
        </div>
      </section>

      <RegistersPanel registers={d.rawRegisters} />

      <p className="mt-6 text-center text-[11px] text-muted">
        Source: MongoDB <span className="font-mono">sanmati.machines</span> +{' '}
        <span className="font-mono">sanmati.telemetries</span> · read-only · times shown in your local timezone
      </p>
    </div>
  );
}
