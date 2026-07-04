import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { Factory } from 'lucide-react';
import MachinesPage from './pages/MachinesPage';
import MachineDetailPage from './pages/MachineDetailPage';

function LiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="hidden flex-col items-end leading-tight sm:flex">
      <span className="font-mono text-sm font-semibold text-ink">
        {now.toLocaleTimeString([], { hour12: false })}
      </span>
      <span className="text-[10px] uppercase tracking-widest text-muted">
        {now.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' })}
      </span>
    </div>
  );
}

function LogoMark() {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden>
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1c6ea4" />
          <stop offset="1" stopColor="#0d3a5c" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="10" fill="url(#logo-grad)" stroke="rgba(148,183,220,0.3)" />
      {/* V-belt pulley mark */}
      <circle cx="20" cy="20" r="9.5" fill="none" stroke="#e8eef7" strokeWidth="3" />
      <circle cx="20" cy="20" r="3" fill="#e8eef7" />
    </svg>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-edge bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="group flex items-center gap-3">
            <LogoMark />
            <div className="leading-tight">
              <div className="text-[15px] font-extrabold tracking-[0.08em] text-ink transition-colors group-hover:text-brand-light">
                SUPREME RUBBER
              </div>
              <div className="text-[9.5px] font-medium uppercase tracking-[0.3em] text-muted">
                Industries · Machine Monitor
              </div>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <span className="chip">
              <Factory size={12} /> Molding Plant
            </span>
            <LiveClock />
          </div>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-brand to-transparent opacity-80" />
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Routes>
          <Route path="/" element={<MachinesPage />} />
          <Route path="/machines/:machineId" element={<MachineDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-edge py-5">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-[11px] text-muted sm:px-6">
          <span>© {new Date().getFullYear()} Supreme Rubber Industries — Manufacturers &amp; Exporters of V-Belts</span>
          <span className="font-mono">live telemetry · read-only</span>
        </div>
      </footer>
    </div>
  );
}
