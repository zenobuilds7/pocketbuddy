import React from 'react';

interface BrandDef {
  match: RegExp;
  bg: string;
  fg: string;
  render: () => React.ReactNode;
}

const BRANDS: BrandDef[] = [
  {
    match: /netflix|نتفلكس/i,
    bg: '#141414',
    fg: '#E50914',
    render: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M6.5 3h3.2l4.8 12.2V3h3v18h-3.1L9.5 8.8V21h-3V3z" fill="#E50914" />
      </svg>
    ),
  },
  {
    match: /spotify|سبوتيفاي/i,
    bg: '#1DB954',
    fg: '#FFFFFF',
    render: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M5.5 9.2c4.2-1.2 9.2-.9 13.1 1.2" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M6.6 13c3.5-1 7.6-.7 10.8 1" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M7.8 16.5c2.7-.7 5.8-.5 8.3.8" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    match: /apple|icloud|أبل|ايكلاود/i,
    bg: '#1D1D1F',
    fg: '#FFFFFF',
    render: () => (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="#fff">
        <path d="M16.5 12.7c0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.6-1.7-3.1-1.7-1.3-.1-2.6.8-3.3.8-.7 0-1.7-.8-2.8-.8-1.5 0-2.8.8-3.6 2.1-1.5 2.7-.4 6.6 1.1 8.8.7 1 1.6 2.2 2.7 2.2 1.1 0 1.5-.7 2.8-.7s1.7.7 2.8.7c1.2 0 1.9-1.1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.4-.1 0-2.2-.9-2.2-3.7zM14.3 6.2c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2z" />
      </svg>
    ),
  },
  {
    match: /youtube|يوتيوب/i,
    bg: '#FF0000',
    fg: '#FFFFFF',
    render: () => (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
        <path d="M9.5 7.5l7 4.5-7 4.5v-9z" fill="#fff" />
      </svg>
    ),
  },
  {
    match: /amazon|prime|امازون|أمازون/i,
    bg: '#232F3E',
    fg: '#FF9900',
    render: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <text x="12" y="13.5" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800" fontFamily="sans-serif">a</text>
        <path d="M6 16.5c3.5 2.2 8.5 2.2 12 0" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" />
        <path d="M16.5 15.6l2 .7-.8 2" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    match: /shahid|شاهد/i,
    bg: '#0C1F2E',
    fg: '#00D29D',
    render: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="7.5" stroke="#00D29D" strokeWidth="2.4" />
        <path d="M10 9l5.2 3-5.2 3V9z" fill="#00D29D" />
      </svg>
    ),
  },
  {
    match: /chatgpt|openai|ai|cloud/i,
    bg: '#10A37F',
    fg: '#FFFFFF',
    render: () => (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="6.5" stroke="#fff" strokeWidth="2" strokeDasharray="6 3" />
        <circle cx="12" cy="12" r="2.2" fill="#fff" />
      </svg>
    ),
  },
  {
    match: /carrefour|كارفور/i,
    bg: '#004E9E',
    fg: '#FFFFFF',
    render: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M11 6l-5 6 5 6v-3.2L8.7 12 11 9.2V6z" fill="#E30613" />
        <path d="M13 6l5 6-5 6v-3.2l2.3-2.8L13 9.2V6z" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    match: /starbucks|ستاربكس|coffee|30 north|cafe|قهوة/i,
    bg: '#00704A',
    fg: '#FFFFFF',
    render: () => (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
        <path d="M7 9h9v5.5a4.5 4.5 0 01-9 0V9z" stroke="#fff" strokeWidth="2" />
        <path d="M16 10.5h1.5a2 2 0 010 4H16" stroke="#fff" strokeWidth="1.9" />
        <path d="M9.5 5.8v1.4M13 5.2v2" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    match: /uber|اوبر|أوبر/i,
    bg: '#111111',
    fg: '#FFFFFF',
    render: () => (
      <span style={{ fontWeight: 800, fontSize: 10.5, letterSpacing: '-0.03em', color: '#fff' }}>Uber</span>
    ),
  },
  {
    match: /talabat|طلبات/i,
    bg: '#FF5A00',
    fg: '#FFFFFF',
    render: () => (
      <span style={{ fontWeight: 900, fontSize: 13, color: '#fff', fontFamily: 'sans-serif' }}>t</span>
    ),
  },
  {
    match: /noon|نون/i,
    bg: '#FEEE00',
    fg: '#1A1A1A',
    render: () => (
      <span style={{ fontWeight: 900, fontSize: 10, color: '#1A1A1A', letterSpacing: '-0.03em' }}>noon</span>
    ),
  },
  {
    match: /\bcib\b/i,
    bg: '#003B71',
    fg: '#FFFFFF',
    render: () => (
      <span style={{ fontWeight: 900, fontSize: 10.5, color: '#fff', letterSpacing: '0.02em' }}>CIB</span>
    ),
  },
  {
    match: /\bnbe\b|الأهلي/i,
    bg: '#006B3F',
    fg: '#F2C94C',
    render: () => (
      <span style={{ fontWeight: 900, fontSize: 10.5, color: '#F2C94C', letterSpacing: '0.02em' }}>NBE</span>
    ),
  },
  {
    match: /emirates nbd|enbd/i,
    bg: '#002664',
    fg: '#F2B705',
    render: () => (
      <span style={{ fontWeight: 900, fontSize: 9.5, color: '#F2B705' }}>ENBD</span>
    ),
  },
  {
    match: /\bqnb\b/i,
    bg: '#5B1F69',
    fg: '#FFFFFF',
    render: () => (
      <span style={{ fontWeight: 900, fontSize: 10, color: '#fff' }}>QNB</span>
    ),
  },
  {
    match: /instapay|إنستاباي/i,
    bg: '#5C2D91',
    fg: '#FFFFFF',
    render: () => (
      <span style={{ fontWeight: 900, fontSize: 9.5, color: '#fff' }}>IPN</span>
    ),
  },
  {
    match: /valu|فاليو/i,
    bg: '#00A88F',
    fg: '#FFFFFF',
    render: () => (
      <span style={{ fontWeight: 900, fontSize: 10, color: '#fff' }}>valU</span>
    ),
  },
  {
    match: /\bwe\b|fiber|telecom|إنترنت/i,
    bg: '#5F259F',
    fg: '#FFFFFF',
    render: () => (
      <span style={{ fontWeight: 900, fontSize: 11, color: '#fff' }}>we</span>
    ),
  },
  {
    match: /vodafone|فودافون/i,
    bg: '#E60000',
    fg: '#FFFFFF',
    render: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="8" fill="#fff" />
        <circle cx="12" cy="13" r="3.5" fill="#E60000" />
        <path d="M12 6c2 0 4 1.5 4 4" stroke="#E60000" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    match: /gym|fitness|جيم/i,
    bg: '#1A2E28',
    fg: '#7CE6C7',
    render: () => (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
        <path d="M6 9v6M18 9v6M4 10.5v3M20 10.5v3M6 12h12" stroke="#7CE6C7" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    match: /chillout|fuel|petrol|بنزين|adnoc/i,
    bg: '#0D5C4A',
    fg: '#F0D095',
    render: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M6 19V6a2 2 0 012-2h6a2 2 0 012 2v13M4 19h14M16 9h2a2 2 0 012 2v4a1.5 1.5 0 01-3 0v-2" stroke="#F0D095" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    match: /pharmacy|ezaby|صيدلية|health/i,
    bg: '#0F8A5F',
    fg: '#FFFFFF',
    render: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 6v12M6 12h12" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    match: /rent|housing|إيجار|شقة/i,
    bg: '#1F3A33',
    fg: '#F0D095',
    render: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M4 11l8-6 8 6v8a1 1 0 01-1 1h-5v-5h-4v5H5a1 1 0 01-1-1v-8z" stroke="#F0D095" strokeWidth="1.9" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    match: /macbook|laptop|لابتوب/i,
    bg: '#23272A',
    fg: '#FFFFFF',
    render: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="5" y="6" width="14" height="9.5" rx="1.5" stroke="#fff" strokeWidth="1.9" />
        <path d="M3 18h18" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

const FALLBACK_PALETTE = ['#0D5C4A', '#2B5B84', '#8C5A3C', '#52796F', '#3A4F48', '#9B7333'];

function hashColor(label: string) {
  let h = 0;
  for (let i = 0; i < label.length; i++) h = (h * 31 + label.charCodeAt(i)) | 0;
  return FALLBACK_PALETTE[Math.abs(h) % FALLBACK_PALETTE.length];
}

export function BrandLogo({
  name,
  size = 40,
  radius = 12,
}: {
  name: string;
  size?: number;
  radius?: number;
}) {
  const hit = BRANDS.find((b) => b.match.test(name));
  if (hit) {
    return (
      <div
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          background: hit.bg,
          color: hit.fg,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14)',
        }}
      >
        {hit.render()}
      </div>
    );
  }

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'PB';

  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: hashColor(name),
        color: '#ffffff',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
        fontSize: Math.round(size * 0.34),
        fontWeight: 800,
        letterSpacing: '-0.02em',
      }}
    >
      {initials}
    </div>
  );
}

export function CardNetworkBadge({ kind }: { kind: 'debit' | 'credit' | 'prepaid' }) {
  if (kind === 'credit') {
    return (
      <svg width="34" height="22" viewBox="0 0 34 22" fill="none" aria-label="Mastercard style">
        <circle cx="13" cy="11" r="8" fill="#EB001B" fillOpacity="0.9" />
        <circle cx="21" cy="11" r="8" fill="#F79E1B" fillOpacity="0.88" />
      </svg>
    );
  }
  return (
    <span
      style={{
        fontStyle: 'italic',
        fontWeight: 900,
        fontSize: 13,
        letterSpacing: '0.04em',
        color: 'rgba(255,255,255,0.92)',
      }}
    >
      VISA
    </span>
  );
}
