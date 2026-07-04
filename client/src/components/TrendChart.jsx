import { useId } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartTip from './ChartTip';
import { fmtTime } from '../lib/format';

/**
 * Time-series area chart.
 * points: [{ ts: <ms>, ...values }] sorted ascending.
 * series: [{ dataKey, name, color }]
 */
export default function TrendChart({ points = [], series = [], refValue, refLabel, unit = '', height = 240 }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  let rawMax = refValue ?? 0;
  for (const p of points) {
    for (const s of series) {
      const v = p[s.dataKey];
      if (typeof v === 'number' && v > rawMax) rawMax = v;
    }
  }
  const yMax = Number.isFinite(rawMax) && rawMax > 0 ? Math.ceil(rawMax * 1.15) : 10;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={points} margin={{ top: 12, right: 14, left: -6, bottom: 0 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.dataKey} id={`grad-${s.dataKey}-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke="rgba(28,110,164,0.12)" vertical={false} />
        <XAxis
          dataKey="ts"
          type="number"
          domain={['dataMin', 'dataMax']}
          tickFormatter={fmtTime}
          tick={{ fill: '#5b7186', fontSize: 11 }}
          stroke="rgba(28,110,164,0.22)"
          minTickGap={48}
        />
        <YAxis
          domain={[0, yMax]}
          tick={{ fill: '#5b7186', fontSize: 11 }}
          stroke="rgba(28,110,164,0.22)"
          width={48}
        />
        <Tooltip content={<ChartTip unit={unit} />} />
        {refValue != null && (
          <ReferenceLine
            y={refValue}
            stroke="#f59e0b"
            strokeDasharray="6 4"
            label={{ value: refLabel || `set ${refValue}`, fill: '#f59e0b', fontSize: 11, position: 'insideTopRight' }}
          />
        )}
        {series.map((s) => (
          <Area
            key={s.dataKey}
            type="stepAfter"
            dataKey={s.dataKey}
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            fill={`url(#grad-${s.dataKey}-${uid})`}
            dot={false}
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
