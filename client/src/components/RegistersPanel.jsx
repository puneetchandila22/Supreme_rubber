import { ChevronDown, Cpu } from 'lucide-react';

/** Collapsible dump of the raw PLC D-registers from the latest payload. */
export default function RegistersPanel({ registers }) {
  const entries = Object.entries(registers || {}).sort(
    (a, b) => (parseInt(a[0].replace(/\D/g, ''), 10) || 0) - (parseInt(b[0].replace(/\D/g, ''), 10) || 0)
  );
  if (!entries.length) return null;
  return (
    <details className="panel group overflow-hidden">
      <summary className="flex cursor-pointer select-none items-center justify-between px-5 py-4 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2 text-sm font-bold text-ink">
          <Cpu size={16} className="text-brand-light" /> Raw PLC Registers
          <span className="chip font-mono">{entries.length}</span>
        </span>
        <ChevronDown size={16} className="text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="grid grid-cols-3 gap-1.5 border-t border-edge p-4 sm:grid-cols-6 lg:grid-cols-8">
        {entries.map(([reg, val]) => (
          <div key={reg} className="rounded-md border border-edge bg-[#eef4fb] px-2 py-1.5 text-center">
            <div className="text-[9px] font-semibold uppercase tracking-wider text-muted">{reg}</div>
            <div className="font-mono text-xs font-semibold text-ink">{String(val)}</div>
          </div>
        ))}
      </div>
    </details>
  );
}
