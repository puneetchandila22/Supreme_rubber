import { useId } from 'react';
import { statusMeta } from '../lib/format';

/** Stylised hydraulic rubber molding press. Glow + indicator lamps follow live status. */
export default function PressIllustration({ status = 'offline', className = '' }) {
  const m = statusMeta(status);
  const active = status === 'running';
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (n) => `${n}-${uid}`;

  return (
    <svg viewBox="0 0 240 170" className={className} aria-hidden preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={id('steelV')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#33476b" />
          <stop offset="1" stopColor="#1a2740" />
        </linearGradient>
        <linearGradient id={id('steelH')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2b3d5e" />
          <stop offset="0.5" stopColor="#3a5078" />
          <stop offset="1" stopColor="#2b3d5e" />
        </linearGradient>
        <radialGradient id={id('glow')} cx="0.5" cy="0.5" r="0.65">
          <stop offset="0" stopColor={m.color} stopOpacity="0.5" />
          <stop offset="1" stopColor={m.color} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ambient glow behind the mold */}
      <ellipse cx="120" cy="84" rx="80" ry="42" fill={`url(#${id('glow')})`} opacity={active ? 1 : 0.45} />

      {/* base */}
      <rect x="28" y="146" width="184" height="12" rx="3" fill="#111c30" stroke="#33476b" strokeWidth="1" />
      <rect x="40" y="138" width="160" height="10" rx="2" fill={`url(#${id('steelH')})`} />

      {/* columns / tie rods */}
      <rect x="52" y="30" width="12" height="110" rx="2" fill={`url(#${id('steelV')})`} />
      <rect x="176" y="30" width="12" height="110" rx="2" fill={`url(#${id('steelV')})`} />
      <rect x="49" y="52" width="18" height="6" rx="1.5" fill="#0f1a2e" />
      <rect x="173" y="52" width="18" height="6" rx="1.5" fill="#0f1a2e" />

      {/* crosshead */}
      <rect x="40" y="16" width="160" height="20" rx="4" fill={`url(#${id('steelH')})`} stroke="#3a5078" strokeWidth="1" />
      <circle cx="120" cy="26" r="4" fill="#0f1a2e" />

      {/* top platen */}
      <rect x="68" y="52" width="104" height="13" rx="2" fill="#22334f" stroke="#3a5078" strokeWidth="0.8" />

      {/* heated mold block */}
      <rect x="78" y="67" width="84" height="24" rx="2.5" fill="#101b30" stroke={m.color} strokeOpacity="0.85" strokeWidth="1.4" />
      <rect x="84" y="73" width="72" height="5" rx="1.5" fill={m.color} opacity={active ? 0.85 : 0.35} />
      <rect x="84" y="81" width="72" height="5" rx="1.5" fill={m.color} opacity={active ? 0.5 : 0.18} />

      {/* bottom platen */}
      <rect x="68" y="93" width="104" height="13" rx="2" fill="#22334f" stroke="#3a5078" strokeWidth="0.8" />

      {/* hydraulic ram */}
      <rect x="104" y="106" width="32" height="22" rx="3" fill={`url(#${id('steelV')})`} />
      <rect x="92" y="126" width="56" height="14" rx="3" fill="#182741" stroke="#33476b" strokeWidth="1" />

      {/* control cabinet with status lamps */}
      <rect x="196" y="88" width="26" height="50" rx="3" fill="#101b30" stroke="#33476b" strokeWidth="1" />
      <circle cx="209" cy="100" r="3" fill={status === 'running' ? '#10b981' : '#1f2f4a'} />
      <circle cx="209" cy="111" r="3" fill={status === 'idle' ? '#f59e0b' : '#1f2f4a'} />
      <circle cx="209" cy="122" r="3" fill={status === 'offline' ? '#94a3b8' : '#1f2f4a'} />
      <rect x="202" y="129" width="14" height="4" rx="1" fill="#1f2f4a" />

      {/* pressure gauge */}
      <circle cx="26" cy="96" r="12" fill="#101b30" stroke="#33476b" strokeWidth="1.5" />
      <line x1="26" y1="96" x2="33" y2="89" stroke={m.color} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="26" cy="96" r="2" fill={m.color} />
      <rect x="23" y="108" width="6" height="30" fill="#182741" />
    </svg>
  );
}
