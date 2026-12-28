import React from 'react';

/**
 * Crisp custom flat-illustrated SVG icons for all 20 supermarket products
 * Ensures consistent vivid visuals across every browser/OS without emoji font issues.
 */
export default function ProductIcon({ id, className = 'w-14 h-14' }) {
  switch (id) {
    /* ============ 玩具 (Toys) ============ */
    case 'toy-car':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 38l5-13a5 5 0 0 1 4.7-3.2h20.6a5 5 0 0 1 4.7 3.2l5 13H12z" fill="#ef4444" />
          <path d="M19 34l3.5-8.5a2 2 0 0 1 1.9-1.3h15.2a2 2 0 0 1 1.9 1.3L45 34H19z" fill="#bae6fd" />
          <rect x="8" y="34" width="48" height="12" rx="5" fill="#dc2626" />
          <rect x="8" y="39" width="6" height="4" rx="1.5" fill="#fef08a" />
          <rect x="50" y="39" width="6" height="4" rx="1.5" fill="#fef08a" />
          <circle cx="20" cy="47" r="7" fill="#1e293b" />
          <circle cx="20" cy="47" r="3" fill="#cbd5e1" />
          <circle cx="44" cy="47" r="7" fill="#1e293b" />
          <circle cx="44" cy="47" r="3" fill="#cbd5e1" />
        </svg>
      );
    case 'toy-bear':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="19" cy="18" r="7" fill="#b45309" />
          <circle cx="19" cy="18" r="3.5" fill="#fde68a" />
          <circle cx="45" cy="18" r="7" fill="#b45309" />
          <circle cx="45" cy="18" r="3.5" fill="#fde68a" />
          <ellipse cx="32" cy="45" rx="14" ry="13" fill="#b45309" />
          <ellipse cx="32" cy="46" rx="8" ry="8" fill="#fde68a" />
          <circle cx="16" cy="41" r="5" fill="#92400e" />
          <circle cx="48" cy="41" r="5" fill="#92400e" />
          <circle cx="22" cy="54" r="5.5" fill="#92400e" />
          <circle cx="42" cy="54" r="5.5" fill="#92400e" />
          <circle cx="32" cy="27" r="14" fill="#d97706" />
          <ellipse cx="32" cy="31" rx="6.5" ry="5" fill="#fef3c7" />
          <circle cx="27" cy="24" r="2.2" fill="#1e293b" />
          <circle cx="37" cy="24" r="2.2" fill="#1e293b" />
          <ellipse cx="32" cy="29.5" rx="2.8" ry="2" fill="#451a03" />
          <path d="M29 33q3 2.5 6 0" stroke="#451a03" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M26 39l6 3 6-3" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'toy-blocks':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="10" y="34" width="22" height="22" rx="3" fill="#3b82f6" />
          <rect x="14" y="38" width="14" height="14" rx="2" fill="#60a5fa" opacity="0.5" />
          <text x="21" y="50" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold">A</text>
          <rect x="32" y="34" width="22" height="22" rx="3" fill="#f59e0b" />
          <rect x="36" y="38" width="14" height="14" rx="2" fill="#fcd34d" opacity="0.5" />
          <text x="43" y="50" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold">B</text>
          <rect x="21" y="12" width="22" height="22" rx="3" fill="#ef4444" />
          <rect x="25" y="16" width="14" height="14" rx="2" fill="#f87171" opacity="0.5" />
          <polygon points="32,16 34.5,21 40,21.5 36,25 37,30 32,27.5 27,30 28,25 24,21.5 29.5,21" fill="#fef08a" />
        </svg>
      );
    case 'toy-cube':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <g transform="translate(8 8)">
            <rect x="0" y="0" width="48" height="48" rx="6" fill="#0f172a" />
            <rect x="3" y="3" width="12" height="12" rx="2" fill="#ef4444" />
            <rect x="18" y="3" width="12" height="12" rx="2" fill="#3b82f6" />
            <rect x="33" y="3" width="12" height="12" rx="2" fill="#facc15" />
            <rect x="3" y="18" width="12" height="12" rx="2" fill="#22c55e" />
            <rect x="18" y="18" width="12" height="12" rx="2" fill="#ffffff" />
            <rect x="33" y="18" width="12" height="12" rx="2" fill="#f97316" />
            <rect x="3" y="33" width="12" height="12" rx="2" fill="#facc15" />
            <rect x="18" y="33" width="12" height="12" rx="2" fill="#ef4444" />
            <rect x="33" y="33" width="12" height="12" rx="2" fill="#3b82f6" />
          </g>
        </svg>
      );

    /* ============ 蔬菜 (Vegetables) ============ */
    case 'veg-cabbage':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M18 52c-6-6-8-18-4-28 4-9 10-12 18-12s14 3 18 12c4 10 2 22-4 28-4 4-24 4-28 0z" fill="#4ade80" />
          <path d="M22 54c-4-7-5-19-2-29 3-8 7-11 12-11s9 3 12 11c3 10 2 22-2 29H22z" fill="#86efac" />
          <path d="M27 54c-1.5-8-1.5-20 0-30 1-6 3-9 5-9s4 3 5 9c1.5 10 1.5 22 0 30H27z" fill="#f0fdf4" />
          <path d="M22 22c5 4 15 4 20 0M19 34c7 3 19 3 26 0" stroke="#22c55e" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        </svg>
      );
    case 'veg-tomato':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="36" rx="21" ry="18" fill="#ef4444" />
          <ellipse cx="24" cy="29" rx="6" ry="3.5" transform="rotate(-24 24 29)" fill="#fca5a5" opacity="0.7" />
          <path d="M32 19c-2-5-2-9 0-11 2 2 2 6 0 11z" fill="#15803d" />
          <path d="M32 19c-6-4-11-3-13-1 4 2 8 3 13 1zM32 19c6-4 11-3 13-1-4 2-8 3-13 1zM32 19c-4 5-6 8-5 10 3-2 5-5 5-10zM32 19c4 5 6 8 5 10-3-2-5-5-5-10z" fill="#16a34a" />
        </svg>
      );
    case 'veg-carrot':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M40 16c4-6 10-8 14-6-3 4-7 7-12 8M38 14c1-6 4-10 8-10-1 5-3 9-7 12M43 20c6-2 11-1 13 3-5 1-9 0-13-2" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 52c-2 2 0 4 2 2l29-20c5-3.5 6-10 2-14s-10.5-3-14 2L12 52z" fill="#f97316" />
          <path d="M29 29l5 5M22 37l4 4M35 23l4 4" stroke="#c2410c" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'veg-broccoli':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M27 36h10l3 18c.3 1.8-1 3-2.8 3H26.8c-1.8 0-3.1-1.2-2.8-3l3-18z" fill="#86efac" />
          <path d="M29 40l-7-6M35 40l7-6" stroke="#4ade80" strokeWidth="4" strokeLinecap="round" />
          <circle cx="20" cy="27" r="10" fill="#16a34a" />
          <circle cx="44" cy="27" r="10" fill="#15803d" />
          <circle cx="32" cy="20" r="11" fill="#22c55e" />
          <circle cx="26" cy="28" r="8" fill="#16a34a" />
          <circle cx="38" cy="28" r="8" fill="#15803d" />
          <circle cx="29" cy="17" r="3" fill="#4ade80" opacity="0.65" />
        </svg>
      );

    /* ============ 水果 (Fruits) ============ */
    case 'fruit-apple':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 18c0-5 2-9 5-11" stroke="#78350f" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M33 14c5-5 12-5 14-2-2 5-8 7-14 2z" fill="#22c55e" />
          <path d="M32 21c-5-5-17-4-19 8-2 13 6 25 14 25 3 0 4-1.5 5-1.5s2 1.5 5 1.5c8 0 16-12 14-25-2-12-14-13-19-8z" fill="#ef4444" />
          <ellipse cx="22" cy="30" rx="3.5" ry="7" transform="rotate(14 22 30)" fill="#fca5a5" opacity="0.65" />
        </svg>
      );
    case 'fruit-banana':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M46 10l-4 6" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <path d="M45 16c2 15-8 31-27 36-3 .8-6-2-4-4 14-9 22-21 24-32h7z" fill="#eab308" />
          <path d="M42 15c1 14-9 29-26 34-2 .5-4-1.5-2-3.5 13-9 21-20 22-30.5h6z" fill="#facc15" />
          <path d="M16 49l-3 2" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          <path d="M36 22c-3 11-9 19-18 25" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        </svg>
      );
    case 'fruit-strawberry':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M16 24c0-5 7-9 16-9s16 4 16 9c0 16-10 30-16 30S16 40 16 24z" fill="#e11d48" />
          <path d="M32 16l-6-7 6 3 6-3-6 7zM32 16l-13-1 7 5 6-4zM32 16l13-1-7 5-6-4z" fill="#16a34a" />
          <circle cx="25" cy="27" r="1.5" fill="#fde047" />
          <circle cx="32" cy="26" r="1.5" fill="#fde047" />
          <circle cx="39" cy="27" r="1.5" fill="#fde047" />
          <circle cx="28" cy="34" r="1.5" fill="#fde047" />
          <circle cx="36" cy="34" r="1.5" fill="#fde047" />
          <circle cx="32" cy="41" r="1.5" fill="#fde047" />
          <circle cx="24" cy="36" r="1.3" fill="#fde047" />
          <circle cx="40" cy="36" r="1.3" fill="#fde047" />
          <circle cx="32" cy="47" r="1.3" fill="#fde047" />
        </svg>
      );
    case 'fruit-watermelon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M8 26a24 24 0 0 0 48 0H8z" fill="#15803d" />
          <path d="M12 26a20 20 0 0 0 40 0H12z" fill="#bbf7d0" />
          <path d="M15 26a17 17 0 0 0 34 0H15z" fill="#f43f5e" />
          <circle cx="24" cy="32" r="1.8" fill="#1e293b" />
          <circle cx="32" cy="35" r="1.8" fill="#1e293b" />
          <circle cx="40" cy="32" r="1.8" fill="#1e293b" />
          <circle cx="28" cy="38" r="1.5" fill="#1e293b" />
          <circle cx="36" cy="38" r="1.5" fill="#1e293b" />
        </svg>
      );

    /* ============ 文具 (Stationery) ============ */
    case 'stat-pencil':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <g transform="rotate(42 32 32)">
            <rect x="25" y="10" width="14" height="34" rx="1" fill="#facc15" />
            <rect x="25" y="10" width="4.5" height="34" fill="#fde047" />
            <rect x="34.5" y="10" width="4.5" height="34" fill="#eab308" />
            <rect x="25" y="5" width="14" height="6" rx="2" fill="#f472b6" />
            <rect x="25" y="10" width="14" height="4" fill="#94a3b8" />
            <polygon points="25,44 39,44 32,58" fill="#fed7aa" />
            <polygon points="29.3,52.5 34.7,52.5 32,58" fill="#1e293b" />
          </g>
        </svg>
      );
    case 'stat-eraser':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <g transform="rotate(-18 32 32)">
            <rect x="12" y="21" width="40" height="22" rx="4" fill="#f472b6" />
            <rect x="31" y="21" width="21" height="22" rx="4" fill="#38bdf8" />
            <rect x="30" y="21" width="4" height="22" fill="#f8fafc" />
            <line x1="16" y1="26" x2="26" y2="26" stroke="#fbcfe8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'stat-notebook':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="14" y="8" width="38" height="48" rx="4" fill="#3b82f6" />
          <rect x="14" y="8" width="7" height="48" rx="2" fill="#1d4ed8" />
          <rect x="25" y="16" width="20" height="11" rx="2" fill="#eff6ff" />
          <line x1="28" y1="20" x2="42" y2="20" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
          <line x1="28" y1="24" x2="38" y2="24" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
          {[14, 22, 30, 38, 46].map((y) => (
            <circle key={y} cx="14" cy={y} r="2.2" fill="#e2e8f0" stroke="#475569" strokeWidth="1" />
          ))}
        </svg>
      );
    case 'stat-crayons':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          {[
            { x: 14, color: '#ef4444' },
            { x: 23, color: '#f59e0b' },
            { x: 32, color: '#22c55e' },
            { x: 41, color: '#3b82f6' },
          ].map((c) => (
            <g key={c.x}>
              <polygon points={`${c.x},20 ${c.x + 8},20 ${c.x + 4},10`} fill={c.color} />
              <rect x={c.x} y="20" width="8" height="22" fill={c.color} />
            </g>
          ))}
          <rect x="10" y="28" width="44" height="26" rx="4" fill="#fef08a" stroke="#eab308" strokeWidth="2" />
          <rect x="16" y="36" width="32" height="10" rx="2" fill="#fde047" />
          <circle cx="24" cy="41" r="2.5" fill="#ef4444" />
          <circle cx="32" cy="41" r="2.5" fill="#22c55e" />
          <circle cx="40" cy="41" r="2.5" fill="#3b82f6" />
        </svg>
      );

    /* ============ 工具 (Tools) ============ */
    case 'tool-scissors':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M22 36L48 12" stroke="#94a3b8" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M22 28L48 52" stroke="#cbd5e1" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="17" cy="43" r="8" stroke="#ef4444" strokeWidth="5" fill="#fff" />
          <circle cx="17" cy="21" r="8" stroke="#ef4444" strokeWidth="5" fill="#fff" />
          <circle cx="32" cy="32" r="2.6" fill="#334155" />
        </svg>
      );
    case 'tool-tape-measure':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 46V26a16 16 0 0 1 16-16h4a18 18 0 0 1 18 18v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#f59e0b" />
          <circle cx="31" cy="29" r="10" fill="#1e293b" />
          <circle cx="31" cy="29" r="5" fill="#64748b" />
          <rect x="40" y="42" width="18" height="8" rx="1" fill="#fde047" stroke="#b45309" strokeWidth="1.2" />
          <path d="M44 42v4M48 42v3M52 42v4M56 42v3" stroke="#1e293b" strokeWidth="1.2" />
        </svg>
      );
    case 'tool-screwdriver':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <g transform="rotate(42 32 32)">
            <rect x="24" y="6" width="16" height="22" rx="6" fill="#ef4444" />
            <rect x="28" y="9" width="3" height="16" rx="1.5" fill="#fca5a5" opacity="0.6" />
            <rect x="22" y="25" width="20" height="4" rx="2" fill="#facc15" />
            <rect x="29.5" y="29" width="5" height="22" fill="#94a3b8" />
            <polygon points="28.5,51 35.5,51 34,58 30,58" fill="#475569" />
          </g>
        </svg>
      );
    case 'tool-tape':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="34" rx="20" ry="18" fill="#fef08a" stroke="#eab308" strokeWidth="2.5" />
          <ellipse cx="32" cy="34" rx="9" ry="8" fill="#f8fafc" stroke="#d97706" strokeWidth="2.5" />
          <rect x="38" y="42" width="18" height="7" rx="1.5" fill="#fef9c3" stroke="#eab308" strokeWidth="1.5" transform="rotate(-12 46 45)" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="14" y="14" width="36" height="36" rx="8" fill="#cbd5e1" />
        </svg>
      );
  }
}
