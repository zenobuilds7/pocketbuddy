import React from 'react';

/** Balance burn-rate trend: solid curve = actual remaining balance, dashed line = straight-line plan */
export function BalanceSparkline({
  data,
  ideal,
  total,
  height = 76,
}: {
  data: number[];
  ideal: number[];
  total: number;
  height?: number;
}) {
  const width = 460;
  const padX = 8;
  const padY = 8;
  const n = Math.max(2, total + 1);
  const all = [...data, ...ideal, 0];
  const max = Math.max(...all, 1);
  const min = Math.min(...all, 0);

  const x = (i: number) => padX + (i / (n - 1)) * (width - padX * 2);
  const y = (v: number) => padY + (1 - (v - min) / (max - min || 1)) * (height - padY * 2);

  const line = (arr: number[]) =>
    arr.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');

  const last = Math.max(0, data.length - 1);
  const area =
    data.length > 1
      ? `${line(data)} L${x(last).toFixed(1)},${height} L${x(0).toFixed(1)},${height} Z`
      : '';

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: '100%', height, display: 'block', overflow: 'visible' }}
      role="img"
      aria-label="Cycle balance burn rate chart"
    >
      <defs>
        <linearGradient id="pbSparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ideal.length > 1 && (
        <path
          d={line(ideal)}
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1.6"
          strokeDasharray="5 5"
          fill="none"
        />
      )}
      {area && <path d={area} fill="url(#pbSparkFill)" />}
      {data.length > 1 && (
        <path
          d={line(data)}
          stroke="#5EEAD4"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {data.length > 0 && (
        <>
          <circle cx={x(last)} cy={y(data[last])} r="6.5" fill="rgba(94,234,212,0.22)" />
          <circle cx={x(last)} cy={y(data[last])} r="3.6" fill="#5EEAD4" />
        </>
      )}
    </svg>
  );
}

/** Circular gauge for Today's Safe-to-Spend */
export function SafeRing({
  progress,
  over,
  size = 78,
  children,
}: {
  progress: number;
  over: boolean;
  size?: number;
  children?: React.ReactNode;
}) {
  const stroke = 6.5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, progress));
  const offset = circ * (1 - clamped);
  const color = over ? '#FCA5A5' : '#5EEAD4';

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0, display: 'grid', placeItems: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          fill="none"
          style={{ transition: 'stroke-dashoffset 500ms cubic-bezier(0.2,0.8,0.2,1)' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
        {children}
      </div>
    </div>
  );
}

/** Circular ring for PocketBuddy Real-Time Budget Health Score */
export function HealthRing({ score, size = 76 }: { score: number; size?: number }) {
  const stroke = 7;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, score)) / 100;
  const offset = circ * (1 - clamped);
  const color = score >= 80 ? 'var(--positive)' : score >= 60 ? 'var(--amber)' : 'var(--danger)';

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0, display: 'grid', placeItems: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--surface-muted)"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          fill="none"
          style={{ transition: 'stroke-dashoffset 550ms cubic-bezier(0.2,0.8,0.2,1)' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <strong className="num" style={{ fontSize: 20, fontWeight: 800, lineHeight: 1, color }}>
          {score}
        </strong>
        <span style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--ink-muted)', marginTop: 2 }}>/100</span>
      </div>
    </div>
  );
}

/** Crisp SVG Donut Chart for Spending Category Breakdown */
export function CategoryDonut({
  segments,
  centerLabel,
  centerValue,
  size = 158,
}: {
  segments: { key: string; value: number; color: string }[];
  centerLabel: string;
  centerValue: string;
  size?: number;
}) {
  const stroke = 18;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const total = segments.reduce((t, s) => t + Math.max(0, s.value), 0);

  const slices = segments
    .filter((s) => s.value > 0)
    .reduce<{ key: string; color: string; dash: number; offset: number; next: number }[]>(
      (acc, seg) => {
        const prev = acc.length ? acc[acc.length - 1].next : 0;
        const frac = total > 0 ? seg.value / total : 0;
        acc.push({
          key: seg.key,
          color: seg.color,
          dash: Math.max(0, frac * circ - 2.5),
          offset: -prev * circ,
          next: prev + frac,
        });
        return acc;
      },
      [],
    );

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0, display: 'grid', placeItems: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--surface-muted)"
          strokeWidth={stroke}
          fill="none"
        />
        {total > 0 &&
          slices.map((sl) => (
            <circle
              key={sl.key}
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={sl.color}
              strokeWidth={stroke}
              strokeDasharray={`${sl.dash} ${circ}`}
              strokeDashoffset={sl.offset}
              fill="none"
              style={{ transition: 'all 450ms ease' }}
            />
          ))}
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 22,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {centerLabel}
        </span>
        <strong className="num" style={{ fontSize: 15, fontWeight: 800, marginTop: 2, letterSpacing: '-0.02em' }}>
          {centerValue}
        </strong>
      </div>
    </div>
  );
}
