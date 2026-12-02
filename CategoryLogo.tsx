export type CategoryLogoKey =
  // Spending buckets
  | 'living'
  | 'transport'
  | 'dining'
  | 'personal'
  // Income & side streams
  | 'salary'
  | 'side'
  | 'social_media'
  | 'subscription'
  | 'services'
  | 'ecommerce'
  | 'consulting'
  | 'other'
  // Budget plans
  | 'balanced'
  | 'essentials'
  | 'saver'
  | 'recommend'
  | 'custom'
  // Savings goals
  | 'goal_emergency'
  | 'goal_travel'
  | 'goal_studio'
  | 'goal_default'
  // Moods
  | 'mindful'
  | 'routine'
  | 'impulsive';

interface CategoryLogoProps {
  kind: CategoryLogoKey;
  size?: number;
  framed?: boolean;
}

export function resolveBucketKind(id: string, coverKey?: string): CategoryLogoKey {
  if (coverKey) return coverKey as CategoryLogoKey;
  if (id === 'c-living') return 'living';
  if (id === 'c-move') return 'transport';
  if (id === 'c-fun') return 'dining';
  if (id === 'c-self') return 'personal';
  return 'other';
}

export function resolveGoalKind(goal: { name: string; isEmergency?: boolean; iconKey?: string }): CategoryLogoKey {
  if (goal.iconKey) return goal.iconKey as CategoryLogoKey;
  if (goal.isEmergency || /emerg|safety|طوارئ/i.test(goal.name)) return 'goal_emergency';
  if (/travel|coast|trip|vacation|سفر|إجازة/i.test(goal.name)) return 'goal_travel';
  if (/studio|desk|mac|laptop|home|مكتب/i.test(goal.name)) return 'goal_studio';
  return 'goal_default';
}

/**
 * Unified minimalist animated Nordic vector logos for every PocketBuddy category.
 * Fine geometric linework + subtle warm sand/pine accent + calm continuous micro-motion.
 */
export function CategoryLogo({ kind, size = 44, framed = true }: CategoryLogoProps) {
  const iconSize = framed ? Math.round(size * 0.56) : size;
  const stroke = 'var(--cat-ink)';
  const accent = 'var(--cat-accent)';
  const sand = 'var(--cat-sand)';

  const svg = (() => {
    switch (kind) {
      /* ---------------- SPENDING BUCKETS ---------------- */
      case 'living':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            {/* Minimalist market basket + gently swaying botanical sprout */}
            <g className="ml-sway" style={{ transformOrigin: '16px 13px' }}>
              <path d="M16 12.5c0-4 2.8-6.5 6-6.5-.3 3.4-2.4 5.8-6 6.5z" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.7" strokeLinejoin="round" />
              <path d="M16 12.5c0-3.2-2-5.2-4.6-5.2.2 2.7 1.8 4.6 4.6 5.2z" stroke={accent} strokeWidth="1.6" strokeLinejoin="round" />
            </g>
            <path d="M7.5 14h17l-1.8 10.2a2.4 2.4 0 01-2.4 2H11.7a2.4 2.4 0 01-2.4-2L7.5 14z" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M12 18.5h8" stroke={sand} strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'transport':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            {/* Minimalist winding Nordic road + smoothly gliding motion dot */}
            <path d="M7 25c0-5 5-5 9-9s9-4 9-9" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2 3.5" opacity="0.45" />
            <path d="M7 25c2-4.5 6.5-5.5 9-9s7-4.5 9-9" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="7" cy="25" r="2.2" fill={sand} />
            <circle className="ml-glide" cx="25" cy="7" r="2.8" fill={accent} />
            <circle cx="25" cy="7" r="5" stroke={accent} strokeWidth="1.3" className="ml-ripple" style={{ transformOrigin: '25px 7px' }} />
          </svg>
        );

      case 'dining':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            {/* Minimalist espresso cup + animated curling coffee aroma loop */}
            <path
              className="ml-steam-loop"
              d="M15.5 14.5c.3-2.4 3.4-2.7 3.6-5 .2-2.1-3-2.8-3.6-1.2-.5 1.4 1.8 2.4 3.7 1 1.7-1.2 1.2-3.8-1.6-5.6"
              stroke={sand}
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <g className="ml-float">
              <path d="M8.5 16.5h12.5v4.5a5.5 5.5 0 01-5.5 5.5h-1.5a5.5 5.5 0 01-5.5-5.5v-4.5z" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M21 18h1.8a2.3 2.3 0 010 4.6H21" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
              <path d="M7 26.5h15.5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
            </g>
          </svg>
        );

      case 'personal':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            {/* Minimalist breathing 4-point Nordic star + calm orbiting halo */}
            <circle cx="16" cy="16" r="10.5" stroke={stroke} strokeWidth="1.4" strokeDasharray="3 4" className="ml-spin-slow" style={{ transformOrigin: '16px 16px' }} opacity="0.4" />
            <path
              className="ml-breathe"
              style={{ transformOrigin: '16px 16px' }}
              d="M16 7.5l2.2 6.3L24.5 16l-6.3 2.2L16 24.5l-2.2-6.3L7.5 16l6.3-2.2L16 7.5z"
              fill={accent}
              fillOpacity="0.16"
              stroke={stroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="16" r="2" fill={sand} />
          </svg>
        );

      /* ---------------- INCOME & SIDE STREAMS ---------------- */
      case 'salary':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <rect x="6" y="10.5" width="20" height="14.5" rx="3.5" stroke={stroke} strokeWidth="1.8" />
            <path d="M12 10.5V8.8a2.2 2.2 0 012.2-2.2h3.6A2.2 2.2 0 0120 8.8v1.7" stroke={stroke} strokeWidth="1.8" />
            <path d="M6 16.5h20" stroke={stroke} strokeWidth="1.5" opacity="0.35" />
            <circle className="ml-glint" cx="16" cy="16.5" r="2.2" fill={accent} />
          </svg>
        );

      case 'side':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <circle cx="16" cy="16" r="10.5" stroke={accent} strokeWidth="1.5" strokeDasharray="16 6" className="ml-spin-slow" style={{ transformOrigin: '16px 16px' }} opacity="0.55" />
            <path className="ml-breathe" style={{ transformOrigin: '16px 16px' }} d="M17.2 8.5L10.8 17h4.7l-.7 6.5 6.4-8.5h-4.7l.7-6.5z" fill={sand} fillOpacity="0.22" stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" />
          </svg>
        );

      case 'social_media':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <rect x="6.5" y="8" width="19" height="16" rx="4.5" stroke={stroke} strokeWidth="1.8" />
            <path d="M14 13l5.5 3-5.5 3v-6z" fill={accent} />
            <circle className="ml-ripple" style={{ transformOrigin: '23px 10px' }} cx="23" cy="10" r="2" fill={sand} />
          </svg>
        );

      case 'subscription':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <g className="ml-spin-slow" style={{ transformOrigin: '16px 16px' }}>
              <path d="M23.5 16a7.5 7.5 0 01-12.8 5.3" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
              <path d="M8.5 16a7.5 7.5 0 0112.8-5.3" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
              <path d="M21.8 8.2l-.3 2.8-2.8-.3" stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10.2 23.8l.3-2.8 2.8.3" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <circle cx="16" cy="16" r="2" fill={sand} />
          </svg>
        );

      case 'services':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <g className="ml-tilt" style={{ transformOrigin: '16px 16px' }}>
              <path d="M9.5 22.5L21 11" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" />
              <path d="M18.5 8.5a4 4 0 015 5l-2.5-2.5-2.5-2.5z" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.7" strokeLinejoin="round" />
              <circle cx="10.2" cy="21.8" r="2.6" stroke={sand} strokeWidth="1.7" />
            </g>
          </svg>
        );

      case 'ecommerce':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <g className="ml-float">
              <path d="M16 6.5l8.5 4.8v9.4L16 25.5l-8.5-4.8v-9.4L16 6.5z" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M7.5 11.3L16 16l8.5-4.7M16 16v9.5" stroke={accent} strokeWidth="1.7" strokeLinejoin="round" />
            </g>
          </svg>
        );

      case 'consulting':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <path d="M12.5 22.5h7M13.5 25.5h5" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
            <path className="ml-breathe" style={{ transformOrigin: '16px 14px' }} d="M12 19.5c-2-1.4-3-3.4-3-5.8a7 7 0 1114 0c0 2.4-1 4.4-3 5.8h-8z" fill={sand} fillOpacity="0.2" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="16" cy="13.5" r="2" fill={accent} />
          </svg>
        );

      /* ---------------- BUDGET PLANS ---------------- */
      case 'balanced':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <path d="M16 8v17M11.5 25h9" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
            <g className="ml-balance" style={{ transformOrigin: '16px 11px' }}>
              <path d="M7.5 12.5l17-3" stroke={accent} strokeWidth="1.9" strokeLinecap="round" />
              <circle cx="8.5" cy="16" r="2.6" stroke={stroke} strokeWidth="1.7" />
              <circle cx="23.5" cy="13.2" r="2.6" fill={sand} fillOpacity="0.3" stroke={sand} strokeWidth="1.7" />
            </g>
          </svg>
        );

      case 'essentials':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <path d="M6.5 15L16 7.5 25.5 15" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9.5 13.5V24a1.5 1.5 0 001.5 1.5h10a1.5 1.5 0 001.5-1.5V13.5" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
            <circle className="ml-breathe" style={{ transformOrigin: '16px 19px' }} cx="16" cy="19" r="2.6" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="1.7" />
          </svg>
        );

      case 'saver':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <rect x="7" y="8" width="18" height="16.5" rx="4" stroke={stroke} strokeWidth="1.8" />
            <path className="ml-rise" d="M11.5 20v-4M16 20v-7M20.5 20v-9.5" stroke={accent} strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="20.5" cy="10.5" r="1.5" fill={sand} />
          </svg>
        );

      case 'recommend':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <g className="ml-spin-slow" style={{ transformOrigin: '16px 16px' }}>
              <circle cx="16" cy="16" r="9.5" stroke={accent} strokeWidth="1.5" strokeDasharray="12 6" />
              <circle cx="25.5" cy="16" r="2" fill={sand} />
            </g>
            <path className="ml-breathe" style={{ transformOrigin: '16px 16px' }} d="M16 11l1.4 3.6L21 16l-3.6 1.4L16 21l-1.4-3.6L11 16l3.6-1.4L16 11z" fill={accent} />
          </svg>
        );

      /* ---------------- SAVINGS GOALS ---------------- */
      case 'goal_emergency':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <path d="M16 6.5l8 3.2v6.1c0 5-3.4 8.6-8 10.2-4.6-1.6-8-5.2-8-10.2V9.7l8-3.2z" fill={accent} fillOpacity="0.12" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <path className="ml-breathe" style={{ transformOrigin: '16px 16px' }} d="M12.5 16.2l2.4 2.4 4.8-4.8" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'goal_travel':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <path d="M6.5 23.5c4.5-2.5 12-2.5 19 0" stroke={sand} strokeWidth="1.7" strokeLinecap="round" />
            <path className="ml-glide" d="M8.5 15.5l15-5.5-5.5 11.5-2.8-4.2-6.7-1.8z" fill={accent} fillOpacity="0.18" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
        );

      case 'goal_studio':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <rect x="6.5" y="8" width="19" height="13" rx="2.8" stroke={stroke} strokeWidth="1.8" />
            <path d="M12.5 24.5h7M16 21v3.5" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
            <path className="ml-glint" d="M11 14.5h5M18.5 14.5h2.5" stroke={accent} strokeWidth="1.9" strokeLinecap="round" />
          </svg>
        );

      case 'goal_default':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <circle cx="16" cy="16" r="9.5" stroke={stroke} strokeWidth="1.7" />
            <circle cx="16" cy="16" r="5.2" stroke={accent} strokeWidth="1.7" />
            <circle className="ml-breathe" style={{ transformOrigin: '16px 16px' }} cx="16" cy="16" r="2.2" fill={sand} />
          </svg>
        );

      /* ---------------- MOODS ---------------- */
      case 'mindful':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <path className="ml-sway" style={{ transformOrigin: '16px 24px' }} d="M16 7.5c5.5 5 6.5 11 0 16.5-6.5-5.5-5.5-11.5 0-16.5z" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
        );

      case 'routine':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <circle cx="16" cy="16" r="8.5" stroke={stroke} strokeWidth="1.8" />
            <path className="ml-spin-slow" style={{ transformOrigin: '16px 16px' }} d="M16 11v5l3.5 2" stroke={sand} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'impulsive':
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <path className="ml-glint" d="M17.5 7.5L10.5 17h5l-1 7.5 7-9.5h-5l1-7.5z" fill={sand} fillOpacity="0.25" stroke={sand} strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
        );

      /* ---------------- CUSTOM / OTHER ---------------- */
      default:
        return (
          <svg viewBox="0 0 32 32" width={iconSize} height={iconSize} fill="none">
            <g className="ml-float">
              <rect x="8.5" y="8.5" width="15" height="15" rx="4.5" stroke={stroke} strokeWidth="1.8" />
              <circle cx="16" cy="16" r="2.5" fill={accent} />
            </g>
          </svg>
        );
    }
  })();

  if (!framed) return <span className="cat-logo-inline" aria-hidden="true">{svg}</span>;

  return (
    <span
      className="cat-logo-frame"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.32) }}
      aria-hidden="true"
    >
      {svg}
    </span>
  );
}
