import React, { useEffect, useState, useRef } from 'react';

/**
 * RunnerCharacter renders vector animations for all vehicle tiers:
 * - 跑步 (1 米/秒)
 * - 自行车 (4 米/秒)
 * - 电驴 (9 米/秒)
 * - 汽车 (16 米/秒)
 * - 飞机 (25 米/秒, 最多保持30秒)
 * - 超人 (45 米/秒, 刷新30秒)
 */
export default function RunnerCharacter({
  vehicleType = 'run',
  currentSpeed = 1,
  flightTimeLeft = 0,
  flightCooldown = 0,
  isParachuting = false,
  parachuteTarget = 'run',
}) {
  // Animation cycle duration based on actual physical speed
  const animDuration = Math.max(0.12, 0.52 / Math.sqrt(currentSpeed));

  const prevTierRef = useRef(vehicleType);
  const [showUpgradeFlash, setShowUpgradeFlash] = useState(false);

  useEffect(() => {
    if (prevTierRef.current !== vehicleType) {
      if (vehicleType !== 'run') {
        setShowUpgradeFlash(true);
        const timer = setTimeout(() => setShowUpgradeFlash(false), 1000);
        prevTierRef.current = vehicleType;
        return () => clearTimeout(timer);
      }
      prevTierRef.current = vehicleType;
    }
  }, [vehicleType]);

  const isAirborne = vehicleType === 'plane' || vehicleType === 'superman';

  return (
    <div
      className={`absolute transition-all duration-[2000ms] ease-in-out z-20 ${
        isAirborne && !isParachuting
          ? 'top-7 left-[20%]'
          : 'bottom-1.5 left-[17%]'
      }`}
    >
      {/* SVG Milestone Upgrade Burst */}
      {showUpgradeFlash && !isParachuting && (
        <svg
          viewBox="0 0 160 160"
          className="absolute -inset-8 w-40 h-40 pointer-events-none z-30"
          style={{ animation: 'upgradeBurst 0.9s ease-out forwards' }}
        >
          <circle cx="80" cy="80" r="38" fill="none" stroke="#fde047" strokeWidth="4" strokeDasharray="10 8" />
          <circle cx="80" cy="80" r="56" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="6 10" />
          <polygon points="80,12 85,28 102,28 88,38 93,54 80,44 67,54 72,38 58,28 75,28" fill="#facc15" opacity="0.9" />
        </svg>
      )}

      {/* Floating Speed & Flight Timer Badges */}
      <div className="absolute -top-7 -right-4 flex items-center space-x-1 pointer-events-none z-30">
        {/* Speed */}
        <div className="px-1.5 py-0.5 rounded-full bg-slate-900/85 border border-amber-400/50 text-[10px] font-mono font-black text-amber-300 shadow-sm flex items-center space-x-0.5">
          <span>⚡</span>
          <span>{currentSpeed}m/s</span>
        </div>

        {/* Flight 30s Countdown Badge */}
        {isAirborne && !isParachuting && flightTimeLeft > 0 && (
          <div className="px-1.5 py-0.5 rounded-full bg-rose-950/85 border border-rose-400/60 text-[10px] font-mono font-black text-rose-300 shadow-sm flex items-center space-x-0.5 animate-pulse">
            <span>{vehicleType === 'superman' ? '🦸' : '✈️'}</span>
            <span>{Math.ceil(flightTimeLeft)}s</span>
          </div>
        )}

        {/* 1-Minute Cooldown Badge */}
        {!isAirborne && !isParachuting && flightCooldown > 0 && (
          <div className="px-1.5 py-0.5 rounded-full bg-sky-950/85 border border-sky-400/60 text-[10px] font-mono font-black text-sky-300 shadow-sm flex items-center space-x-0.5">
            <span>❄️</span>
            <span>{Math.ceil(flightCooldown)}s</span>
          </div>
        )}
      </div>

      {isParachuting ? (
        <ParachuteAnimation target={parachuteTarget} />
      ) : (
        <>
          {vehicleType === 'run' && <RunnerAnimation animDuration={animDuration} />}
          {vehicleType === 'bike' && <BicycleAnimation animDuration={animDuration} />}
          {vehicleType === 'scooter' && <ScooterAnimation animDuration={animDuration} />}
          {vehicleType === 'car' && <CarAnimation animDuration={animDuration} />}
          {vehicleType === 'plane' && <PlaneAnimation animDuration={animDuration} />}
          {vehicleType === 'superman' && <SupermanAnimation animDuration={animDuration} />}
        </>
      )}

      <style>{`
        @keyframes spinWheel {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes upgradeBurst {
          0% { transform: scale(0.4) rotate(0deg); opacity: 1; }
          100% { transform: scale(1.45) rotate(75deg); opacity: 0; }
        }
        @keyframes driftBackFade {
          0% { transform: translateX(0) scale(0.7); opacity: 0.9; }
          100% { transform: translateX(-34px) translateY(-6px) scale(1.5); opacity: 0; }
        }
        @keyframes streakFly {
          0% { transform: translateX(18px); opacity: 0; }
          30% { opacity: 0.9; }
          100% { transform: translateX(-52px); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

/* ================= 1. RUNNER ANIMATION ================= */
function RunnerAnimation({ animDuration }) {
  const halfDur = animDuration;
  const fullDur = animDuration * 2;

  return (
    <div className="relative flex items-end">
      <div
        className="absolute -bottom-0.5 left-4 w-16 h-2.5 bg-black/35 rounded-full blur-[1px]"
        style={{ animation: `shadowPulse ${halfDur}s ease-in-out infinite alternate` }}
      />

      <svg viewBox="0 0 120 105" className="w-28 h-24 relative z-10 overflow-visible">
        <g style={{ animation: `driftBackFade ${fullDur}s ease-out infinite` }}>
          <circle cx="28" cy="92" r="4.5" fill="#fef3c7" opacity="0.75" />
          <circle cx="20" cy="88" r="3" fill="#fde68a" opacity="0.6" />
        </g>

        <g style={{ animation: `bodyStrideBounce ${halfDur}s ease-in-out infinite alternate` }}>
          {/* BACK ARM */}
          <g style={{ transformOrigin: '60px 44px', animation: `armBackSwing ${fullDur}s ease-in-out infinite` }}>
            <line x1="60" y1="44" x2="50" y2="58" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" />
            <line x1="50" y1="58" x2="62" y2="62" stroke="#fcd34d" strokeWidth="5" strokeLinecap="round" />
            <circle cx="64" cy="62" r="3.5" fill="#fcd34d" />
          </g>

          {/* BACK LEG */}
          <g style={{ transformOrigin: '56px 66px', animation: `legBackSwing ${fullDur}s ease-in-out infinite` }}>
            <line x1="56" y1="66" x2="50" y2="82" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" />
            <g style={{ transformOrigin: '50px 82px', animation: `kneeBendBack ${fullDur}s ease-in-out infinite` }}>
              <line x1="50" y1="82" x2="40" y2="94" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
              <path d="M36,92 L48,92 Q51,96 47,98 L34,98 Z" fill="#f43f5e" />
            </g>
          </g>

          {/* Fluttering Headband Tails */}
          <g style={{ transformOrigin: '45px 22px', animation: `ribbonWave ${halfDur}s ease-in-out infinite alternate` }}>
            <path d="M45,22 Q32,18 22,24 Q32,26 44,25 Z" fill="#ef4444" />
            <path d="M45,24 Q34,27 25,32 Q35,31 44,26 Z" fill="#dc2626" />
          </g>

          {/* TORSO */}
          <path d="M52,38 Q62,35 67,42 L62,68 Q54,70 49,66 Z" fill="#0284c7" />
          <path d="M55,40 L63,40 L60,65 L52,65 Z" fill="#38bdf8" opacity="0.5" />

          {/* HEAD */}
          <circle cx="63" cy="24" r="12.5" fill="#fcd34d" />
          <path d="M50,21 Q62,8 75,20 Z" fill="#ef4444" />
          <path d="M68,18 L81,21 L72,22 Z" fill="#b91c1c" />
          <circle cx="68" cy="24" r="1.8" fill="#0f172a" />
          <circle cx="64" cy="28" r="2.2" fill="#fb7185" opacity="0.6" />
          <path d="M66,30 Q70,33 73,29" fill="none" stroke="#92400e" strokeWidth="1.8" strokeLinecap="round" />

          {/* FRONT LEG */}
          <g style={{ transformOrigin: '56px 66px', animation: `legFrontSwing ${fullDur}s ease-in-out infinite` }}>
            <line x1="56" y1="66" x2="64" y2="81" stroke="#0f172a" strokeWidth="7.5" strokeLinecap="round" />
            <g style={{ transformOrigin: '64px 81px', animation: `kneeBendFront ${fullDur}s ease-in-out infinite` }}>
              <line x1="64" y1="81" x2="60" y2="95" stroke="#1e293b" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M57,93 L70,93 Q73,97 69,99 L55,99 Z" fill="#e11d48" />
              <line x1="58" y1="98" x2="69" y2="98" stroke="#ffffff" strokeWidth="1.5" />
            </g>
          </g>

          {/* FRONT ARM */}
          <g style={{ transformOrigin: '58px 44px', animation: `armFrontSwing ${fullDur}s ease-in-out infinite` }}>
            <line x1="58" y1="44" x2="50" y2="57" stroke="#0ea5e9" strokeWidth="6.5" strokeLinecap="round" />
            <line x1="50" y1="57" x2="64" y2="58" stroke="#fcd34d" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="66" cy="58" r="3.8" fill="#fcd34d" />
          </g>
        </g>
      </svg>

      <style>{`
        @keyframes bodyStrideBounce {
          0% { transform: translateY(0px) rotate(4deg); }
          100% { transform: translateY(-5px) rotate(8deg); }
        }
        @keyframes shadowPulse {
          0% { transform: scaleX(1); opacity: 0.4; }
          100% { transform: scaleX(0.78); opacity: 0.25; }
        }
        @keyframes ribbonWave {
          0% { transform: rotate(-6deg) scaleX(0.95); }
          100% { transform: rotate(8deg) scaleX(1.08); }
        }
        @keyframes legFrontSwing {
          0%, 100% { transform: rotate(-36deg); }
          50% { transform: rotate(34deg); }
        }
        @keyframes legBackSwing {
          0%, 100% { transform: rotate(34deg); }
          50% { transform: rotate(-36deg); }
        }
        @keyframes kneeBendFront {
          0%, 100% { transform: rotate(12deg); }
          50% { transform: rotate(45deg); }
        }
        @keyframes kneeBendBack {
          0%, 100% { transform: rotate(45deg); }
          50% { transform: rotate(12deg); }
        }
        @keyframes armFrontSwing {
          0%, 100% { transform: rotate(36deg); }
          50% { transform: rotate(-34deg); }
        }
        @keyframes armBackSwing {
          0%, 100% { transform: rotate(-34deg); }
          50% { transform: rotate(36deg); }
        }
      `}</style>
    </div>
  );
}

/* ================= 2. BICYCLE ANIMATION ================= */
function BicycleAnimation({ animDuration }) {
  const wheelSpeed = Math.max(0.18, animDuration * 1.15);

  return (
    <div className="relative flex items-end">
      <div className="absolute -bottom-0.5 left-4 w-28 h-2.5 bg-black/35 rounded-full blur-[1px]" />

      <svg viewBox="0 0 150 105" className="w-36 h-24 relative z-10 overflow-visible">
        <g style={{ animation: `bikeSuspension ${wheelSpeed * 0.5}s ease-in-out infinite alternate` }}>
          <g style={{ transformOrigin: '34px 76px', animation: `spinWheel ${wheelSpeed}s linear infinite` }}>
            <circle cx="34" cy="76" r="20" fill="none" stroke="#1e293b" strokeWidth="4.5" />
            <circle cx="34" cy="76" r="16.5" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="34" y1="56" x2="34" y2="96" stroke="#cbd5e1" strokeWidth="1.2" />
            <line x1="14" y1="76" x2="54" y2="76" stroke="#cbd5e1" strokeWidth="1.2" />
            <line x1="20" y1="62" x2="48" y2="90" stroke="#cbd5e1" strokeWidth="1.2" />
            <line x1="48" y1="62" x2="20" y2="90" stroke="#cbd5e1" strokeWidth="1.2" />
            <circle cx="34" cy="76" r="4" fill="#0284c7" />
          </g>

          <g style={{ transformOrigin: '116px 76px', animation: `spinWheel ${wheelSpeed}s linear infinite` }}>
            <circle cx="116" cy="76" r="20" fill="none" stroke="#1e293b" strokeWidth="4.5" />
            <circle cx="116" cy="76" r="16.5" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="116" y1="56" x2="116" y2="96" stroke="#cbd5e1" strokeWidth="1.2" />
            <line x1="96" y1="76" x2="136" y2="76" stroke="#cbd5e1" strokeWidth="1.2" />
            <line x1="102" y1="62" x2="130" y2="90" stroke="#cbd5e1" strokeWidth="1.2" />
            <line x1="130" y1="62" x2="102" y2="90" stroke="#cbd5e1" strokeWidth="1.2" />
            <circle cx="116" cy="76" r="4" fill="#0284c7" />
          </g>

          <g style={{ transformOrigin: '64px 52px', animation: `pedalThighFar ${wheelSpeed}s linear infinite` }}>
            <line x1="64" y1="52" x2="74" y2="66" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            <g style={{ transformOrigin: '74px 66px', animation: `pedalCalfFar ${wheelSpeed}s linear infinite` }}>
              <line x1="74" y1="66" x2="68" y2="82" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
              <rect x="65" y="80" width="10" height="5" rx="2" fill="#be123c" />
            </g>
          </g>

          <polygon points="34,76 72,76 62,44" fill="none" stroke="#0284c7" strokeWidth="4.5" strokeLinejoin="round" />
          <polygon points="72,76 100,40 62,44" fill="none" stroke="#0ea5e9" strokeWidth="4.5" strokeLinejoin="round" />
          <line x1="98" y1="35" x2="116" y2="76" stroke="#0284c7" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="22" y1="44" x2="22" y2="62" stroke="#475569" strokeWidth="2" />
          <path
            d="M22,44 L8,48 L22,53 Z"
            fill="#facc15"
            style={{ transformOrigin: '22px 48px', animation: `ribbonWave ${wheelSpeed * 0.6}s ease-in-out infinite alternate` }}
          />
          <path d="M53,40 L67,40" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
          <path d="M98,35 L102,29 L110,29" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />

          <g style={{ transformOrigin: '72px 76px', animation: `spinWheel ${wheelSpeed}s linear infinite` }}>
            <circle cx="72" cy="76" r="7" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="63" y1="76" x2="81" y2="76" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
          </g>

          <path d="M58,28 Q68,26 75,35 L68,53 L56,51 Z" fill="#2563eb" />
          <path
            d="M62,27 Q44,20 34,26 Q45,30 61,31 Z"
            fill="#f43f5e"
            style={{ transformOrigin: '61px 28px', animation: `ribbonWave ${wheelSpeed * 0.6}s ease-in-out infinite alternate` }}
          />
          <circle cx="74" cy="18" r="10.5" fill="#fcd34d" />
          <path d="M62,16 Q75,4 87,16 Z" fill="#10b981" />
          <circle cx="78" cy="18" r="1.8" fill="#0f172a" />
          <path d="M76,23 Q80,25 82,22" fill="none" stroke="#92400e" strokeWidth="1.6" strokeLinecap="round" />

          <line x1="70" y1="33" x2="87" y2="33" stroke="#3b82f6" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="87" y1="33" x2="104" y2="30" stroke="#fcd34d" strokeWidth="4.5" strokeLinecap="round" />

          <g style={{ transformOrigin: '63px 51px', animation: `pedalThighNear ${wheelSpeed}s linear infinite` }}>
            <line x1="63" y1="51" x2="73" y2="66" stroke="#1e293b" strokeWidth="6.5" strokeLinecap="round" />
            <g style={{ transformOrigin: '73px 66px', animation: `pedalCalfNear ${wheelSpeed}s linear infinite` }}>
              <line x1="73" y1="66" x2="67" y2="83" stroke="#334155" strokeWidth="5.5" strokeLinecap="round" />
              <path d="M64,81 L76,81 Q79,85 75,87 L63,87 Z" fill="#e11d48" />
            </g>
          </g>
        </g>
      </svg>

      <style>{`
        @keyframes bikeSuspension {
          0% { transform: translateY(0); }
          100% { transform: translateY(-2.5px); }
        }
        @keyframes pedalThighNear {
          0%, 100% { transform: rotate(-16deg); }
          50% { transform: rotate(22deg); }
        }
        @keyframes pedalCalfNear {
          0%, 100% { transform: rotate(26deg); }
          50% { transform: rotate(-12deg); }
        }
        @keyframes pedalThighFar {
          0%, 100% { transform: rotate(22deg); }
          50% { transform: rotate(-16deg); }
        }
        @keyframes pedalCalfFar {
          0%, 100% { transform: rotate(-12deg); }
          50% { transform: rotate(26deg); }
        }
      `}</style>
    </div>
  );
}

/* ================= 3. ELECTRIC SCOOTER ================= */
function ScooterAnimation({ animDuration }) {
  const wheelSpeed = Math.max(0.14, animDuration * 0.85);
  return (
    <div className="relative flex items-end">
      <div className="absolute -bottom-0.5 left-4 w-28 h-2.5 bg-black/40 rounded-full blur-[1px]" />

      <svg viewBox="0 0 150 105" className="w-36 h-24 relative z-10 overflow-visible">
        <g style={{ animation: `driftBackFade ${wheelSpeed * 1.4}s ease-out infinite` }}>
          <polygon points="18,62 24,54 20,54 25,46 15,56 19,56" fill="#38bdf8" />
          <polygon points="8,76 13,70 10,70 14,64 6,72 9,72" fill="#facc15" />
        </g>

        <g style={{ animation: `scooterHover ${wheelSpeed * 0.7}s ease-in-out infinite alternate` }}>
          <g style={{ transformOrigin: '36px 80px', animation: `spinWheel ${wheelSpeed}s linear infinite` }}>
            <circle cx="36" cy="80" r="15" fill="#0f172a" />
            <circle cx="36" cy="80" r="8" fill="#06b6d4" />
            <line x1="36" y1="72" x2="36" y2="88" stroke="#ecfeff" strokeWidth="2" />
            <line x1="28" y1="80" x2="44" y2="80" stroke="#ecfeff" strokeWidth="2" />
          </g>
          <g style={{ transformOrigin: '118px 80px', animation: `spinWheel ${wheelSpeed}s linear infinite` }}>
            <circle cx="118" cy="80" r="15" fill="#0f172a" />
            <circle cx="118" cy="80" r="8" fill="#06b6d4" />
            <line x1="118" y1="72" x2="118" y2="88" stroke="#ecfeff" strokeWidth="2" />
            <line x1="110" y1="80" x2="126" y2="80" stroke="#ecfeff" strokeWidth="2" />
          </g>

          <polygon points="122,45 165,33 165,58" fill="#fef08a" opacity="0.32" />

          <path d="M28,74 L52,74 L65,80 L102,80 L112,48 L113,26 L122,22" fill="none" stroke="#0891b2" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40,56 L72,56 Q78,56 78,64 L40,64 Z" fill="#0f172a" />
          <polygon points="107,42 120,42 114,62 103,62" fill="#22d3ee" />
          <circle cx="120" cy="45" r="4" fill="#fef08a" />
          <circle cx="27" cy="70" r="3" fill="#f43f5e" />

          <path
            d="M72,30 Q50,24 38,31 Q52,35 71,34 Z"
            fill="#f43f5e"
            style={{ transformOrigin: '71px 32px', animation: `ribbonWave ${wheelSpeed * 0.55}s ease-in-out infinite alternate` }}
          />
          <path d="M68,34 L83,35 L78,58 L64,57 Z" fill="#ec4899" />
          <circle cx="78" cy="21" r="11" fill="#fcd34d" />
          <path d="M66,19 Q79,6 91,20 Z" fill="#f59e0b" />
          <path d="M82,16 L90,19 L84,22 Z" fill="#38bdf8" opacity="0.85" />
          <line x1="78" y1="39" x2="114" y2="27" stroke="#fcd34d" strokeWidth="5" strokeLinecap="round" />
          <line x1="70" y1="57" x2="82" y2="75" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
          <rect x="78" y="73" width="11" height="5" rx="2.5" fill="#0284c7" />
        </g>
      </svg>

      <style>{`
        @keyframes scooterHover {
          0% { transform: translateY(0) rotate(-1deg); }
          100% { transform: translateY(-2.5px) rotate(1deg); }
        }
      `}</style>
    </div>
  );
}

/* ================= 4. SPORTS CAR ================= */
function CarAnimation({ animDuration }) {
  const wheelSpeed = Math.max(0.1, animDuration * 0.65);
  return (
    <div className="relative flex items-end">
      <div className="absolute -bottom-0.5 left-4 w-34 h-3 bg-black/45 rounded-full blur-[1px]" />

      <svg viewBox="0 0 165 100" className="w-40 h-24 relative z-10 overflow-visible">
        <g style={{ animation: `driftBackFade ${wheelSpeed * 1.6}s ease-out infinite` }}>
          <circle cx="10" cy="70" r="4" fill="#cbd5e1" opacity="0.7" />
          <circle cx="2" cy="66" r="5.5" fill="#94a3b8" opacity="0.5" />
        </g>

        <g style={{ animation: `carRev ${wheelSpeed * 0.8}s ease-in-out infinite alternate` }}>
          <polygon points="152,60 192,48 192,72" fill="#fef08a" opacity="0.35" />

          <path
            d="M84,32 Q60,26 48,34 Q63,37 83,35 Z"
            fill="#facc15"
            style={{ transformOrigin: '83px 33px', animation: `ribbonWave ${wheelSpeed * 0.6}s ease-in-out infinite alternate` }}
          />
          <circle cx="92" cy="28" r="10" fill="#fcd34d" />
          <path d="M81,26 Q92,15 103,26 Z" fill="#0284c7" />
          <rect x="93" y="22" width="9" height="5" rx="2" fill="#0f172a" />
          <path d="M85,36 L98,36 L102,49 L82,49 Z" fill="#2563eb" />

          <polygon points="16,46 8,36 22,36 26,46" fill="#9f1239" />

          <path d="M16,66 L24,46 L68,46 L80,35 L112,35 L130,48 L153,53 L156,72 L16,72 Z" fill="#e11d48" />
          <polygon points="104,35 113,35 124,48 100,48" fill="#38bdf8" opacity="0.85" />
          <rect x="20" y="59" width="132" height="5" fill="#ffffff" />
          <circle cx="152" cy="60" r="4.5" fill="#fef08a" />

          <g style={{ transformOrigin: '44px 74px', animation: `spinWheel ${wheelSpeed}s linear infinite` }}>
            <circle cx="44" cy="74" r="16" fill="#0f172a" />
            <circle cx="44" cy="74" r="9" fill="#e2e8f0" stroke="#e11d48" strokeWidth="2" />
            <line x1="44" y1="65" x2="44" y2="83" stroke="#0f172a" strokeWidth="2" />
            <line x1="35" y1="74" x2="53" y2="74" stroke="#0f172a" strokeWidth="2" />
          </g>
          <g style={{ transformOrigin: '128px 74px', animation: `spinWheel ${wheelSpeed}s linear infinite` }}>
            <circle cx="128" cy="74" r="16" fill="#0f172a" />
            <circle cx="128" cy="74" r="9" fill="#e2e8f0" stroke="#e11d48" strokeWidth="2" />
            <line x1="128" y1="65" x2="128" y2="83" stroke="#0f172a" strokeWidth="2" />
            <line x1="119" y1="74" x2="137" y2="74" stroke="#0f172a" strokeWidth="2" />
          </g>
        </g>
      </svg>

      <style>{`
        @keyframes carRev {
          0% { transform: translateY(0) rotate(-0.5deg); }
          100% { transform: translateY(-2px) rotate(0.5deg); }
        }
      `}</style>
    </div>
  );
}

/* ================= 5. AIRPLANE IN SKY ================= */
function PlaneAnimation({ animDuration }) {
  const propSpeed = Math.max(0.05, animDuration * 0.3);

  return (
    <div
      className="relative flex items-center"
      style={{ animation: 'planeBank 1.8s ease-in-out infinite alternate' }}
    >
      <svg viewBox="0 0 175 100" className="w-40 h-24 relative z-10 overflow-visible">
        <g style={{ animation: `streakFly ${animDuration * 2.2}s linear infinite` }}>
          <line x1="16" y1="50" x2="-35" y2="50" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
          <line x1="56" y1="22" x2="-15" y2="22" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <line x1="54" y1="78" x2="-18" y2="78" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </g>

        <polygon points="75,40 52,16 86,16 98,40" fill="#d97706" />

        <path d="M68,36 Q86,20 105,36 Z" fill="#38bdf8" opacity="0.7" stroke="#ffffff" strokeWidth="1.5" />
        <circle cx="86" cy="30" r="8.5" fill="#fcd34d" />
        <path d="M77,28 Q86,19 95,28 Z" fill="#78350f" />
        <rect x="86" y="25" width="7" height="4" rx="1.5" fill="#0f172a" />

        <polygon points="24,48 12,20 38,32 42,48" fill="#dc2626" />

        <ellipse cx="86" cy="50" rx="60" ry="18" fill="#f59e0b" />
        <path d="M35,50 L140,50" stroke="#ffffff" strokeWidth="3" strokeDasharray="16 8" opacity="0.7" />
        <path d="M138,40 Q152,50 138,60 Z" fill="#b45309" />

        <polygon points="70,54 45,82 82,82 96,54" fill="#b45309" />

        <g style={{ transformOrigin: '150px 50px', animation: `propSpin ${propSpeed}s linear infinite` }}>
          <ellipse cx="150" cy="50" rx="3" ry="26" fill="#e2e8f0" opacity="0.9" />
          <ellipse cx="150" cy="50" rx="2" ry="26" fill="#ffffff" opacity="0.6" transform="rotate(90 150 50)" />
        </g>
        <circle cx="150" cy="50" r="4.5" fill="#0f172a" />
      </svg>

      <style>{`
        @keyframes planeBank {
          0% { transform: translateY(0px) rotate(-3deg); }
          100% { transform: translateY(-9px) rotate(4deg); }
        }
        @keyframes propSpin {
          0% { transform: scaleY(1); opacity: 0.95; }
          50% { transform: scaleY(0.25); opacity: 0.55; }
          100% { transform: scaleY(1); opacity: 0.95; }
        }
      `}</style>
    </div>
  );
}

/* ================= 6. SUPERMAN IN SKY ================= */
function SupermanAnimation({ animDuration }) {
  return (
    <div
      className="relative flex items-center"
      style={{ animation: 'supermanSoar 1.3s ease-in-out infinite alternate' }}
    >
      <svg viewBox="0 0 170 100" className="w-40 h-26 relative z-10 overflow-visible">
        <g style={{ animation: `streakFly ${animDuration * 1.4}s linear infinite` }}>
          <path d="M135,20 Q155,50 135,80" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.7" />
          <path d="M115,26 Q132,50 115,74" fill="none" stroke="#fde047" strokeWidth="2" opacity="0.6" />
        </g>

        <g style={{ animation: `driftBackFade ${animDuration * 1.8}s ease-out infinite` }}>
          <polygon points="18,48 21,54 27,54 22,58 24,64 18,60 12,64 14,58 9,54 15,54" fill="#fde047" />
          <circle cx="8" cy="40" r="3" fill="#38bdf8" />
        </g>

        <g style={{ transformOrigin: '92px 42px', animation: 'capeBillow 0.24s ease-in-out infinite alternate' }}>
          <path d="M95,40 Q60,18 12,26 Q42,42 18,62 Q58,56 95,48 Z" fill="#dc2626" />
          <path d="M95,43 Q65,28 24,35 Q50,46 32,56 Q62,52 95,46 Z" fill="#ef4444" opacity="0.8" />
        </g>

        <path d="M32,52 L64,45 L64,55 L32,62 Z" fill="#1d4ed8" />
        <path d="M22,55 L34,52 L34,62 L22,64 Z" fill="#dc2626" />

        <path d="M62,40 L102,38 L100,56 L62,55 Z" fill="#2563eb" />
        <rect x="62" y="42" width="6" height="13" fill="#facc15" />
        <polygon points="84,41 86,46 91,46 87,49 88,54 84,51 80,54 81,49 77,46 82,46" fill="#fde047" />

        <line x1="96" y1="41" x2="136" y2="33" stroke="#2563eb" strokeWidth="7" strokeLinecap="round" />
        <circle cx="139" cy="32" r="4.5" fill="#fcd34d" />

        <circle cx="105" cy="36" r="12" fill="#fcd34d" />
        <path d="M94,32 Q106,19 117,32 Z" fill="#1e293b" />
        <path d="M100,32 L117,32 L115,38 L100,38 Z" fill="#f59e0b" />
        <circle cx="111" cy="35" r="2" fill="#ffffff" />
      </svg>

      <style>{`
        @keyframes supermanSoar {
          0% { transform: translateY(0px) rotate(-2deg); }
          100% { transform: translateY(-10px) rotate(3deg); }
        }
        @keyframes capeBillow {
          0% { transform: scaleY(0.92) skewY(-4deg); }
          100% { transform: scaleY(1.12) skewY(5deg); }
        }
      `}</style>
    </div>
  );
}

/* ================= 7. PARACHUTE DESCENT ANIMATION ================= */
function ParachuteAnimation({ target = 'run' }) {
  return (
    <div className="relative flex flex-col items-center">
      {/* Ground vehicle silhouette/car docking underneath when target is car */}
      {target === 'car' && (
        <div className="absolute top-16 -left-3 w-40 opacity-80 pointer-events-none">
          <CarAnimation animDuration={0.6} />
        </div>
      )}

      {/* Swaying Parachute & Suspended Character */}
      <div
        className="relative flex flex-col items-center"
        style={{
          animation: 'parachuteSway 1.8s ease-in-out infinite alternate',
          transformOrigin: 'top center',
        }}
      >
        <svg viewBox="0 0 160 145" className="w-40 h-36 overflow-visible">
          {/* Canopy billow & flutter */}
          <g style={{ animation: 'canopyBillow 1.2s ease-in-out infinite alternate' }}>
            {/* Top air vent */}
            <ellipse cx="80" cy="14" rx="14" ry="4" fill="#ffffff" opacity="0.85" />

            {/* Segmented Colorful Canopy Shell (Red, Yellow, Sky, Emerald, Royal Blue) */}
            <path
              d="M16,58 Q28,12 80,12 Q56,18 46,58 Q31,60 16,58 Z"
              fill="#ef4444"
            />
            <path
              d="M46,58 Q56,18 80,12 Q70,16 68,58 Q57,60 46,58 Z"
              fill="#facc15"
            />
            <path
              d="M68,58 Q70,16 80,12 Q90,16 92,58 Q80,60 68,58 Z"
              fill="#38bdf8"
            />
            <path
              d="M92,58 Q90,16 80,12 Q104,18 114,58 Q103,60 92,58 Z"
              fill="#10b981"
            />
            <path
              d="M114,58 Q104,18 80,12 Q132,12 144,58 Q130,60 114,58 Z"
              fill="#2563eb"
            />

            {/* Scalloped hem arches with white border trim */}
            <path
              d="M16,58 Q31,63 46,58 Q57,63 68,58 Q80,63 92,58 Q103,63 114,58 Q129,63 144,58"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          {/* Suspension Lines (Shroud cords) connecting from canopy hem to harness */}
          <line x1="20" y1="58" x2="77" y2="92" stroke="#e2e8f0" strokeWidth="1.2" opacity="0.85" />
          <line x1="46" y1="58" x2="77" y2="92" stroke="#e2e8f0" strokeWidth="1.2" opacity="0.85" />
          <line x1="68" y1="58" x2="79" y2="92" stroke="#e2e8f0" strokeWidth="1.2" opacity="0.85" />
          <line x1="92" y1="58" x2="81" y2="92" stroke="#e2e8f0" strokeWidth="1.2" opacity="0.85" />
          <line x1="114" y1="58" x2="83" y2="92" stroke="#e2e8f0" strokeWidth="1.2" opacity="0.85" />
          <line x1="140" y1="58" x2="83" y2="92" stroke="#e2e8f0" strokeWidth="1.2" opacity="0.85" />

          {/* CHARACTER SUSPENDED IN HARNESS */}
          <g>
            {/* Fluttering headband */}
            <path d="M72,78 Q56,72 48,79 Q58,82 71,81 Z" fill="#ef4444" />

            {/* Hands gripping the suspension risers */}
            <line x1="77" y1="92" x2="71" y2="86" stroke="#0284c7" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="71" cy="86" r="3.5" fill="#fcd34d" />
            <line x1="83" y1="92" x2="89" y2="86" stroke="#0284c7" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="89" cy="86" r="3.5" fill="#fcd34d" />

            {/* Torso & Harness */}
            <path d="M74,88 Q80,85 86,88 L88,108 Q80,111 72,108 Z" fill="#0284c7" />
            {/* Black webbing harness cross-straps */}
            <line x1="76" y1="89" x2="84" y2="107" stroke="#0f172a" strokeWidth="2" />
            <line x1="84" y1="89" x2="76" y2="107" stroke="#0f172a" strokeWidth="2" />

            {/* Head */}
            <circle cx="80" cy="77" r="9.5" fill="#fcd34d" />
            <path d="M70,74 Q80,63 90,74 Z" fill="#b45309" />
            <circle cx="83" cy="77" r="1.5" fill="#0f172a" />
            <path d="M81,81 Q83,83 85,81" fill="none" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" />

            {/* Dangling legs swaying slightly */}
            <g style={{ animation: 'legsDangle 1.2s ease-in-out infinite alternate' }}>
              <line x1="75" y1="108" x2="72" y2="124" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
              <path d="M69,123 L77,123 Q79,127 75,128 L67,128 Z" fill="#f43f5e" />

              <line x1="85" y1="108" x2="88" y2="124" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
              <path d="M85,123 L93,123 Q95,127 91,128 L83,128 Z" fill="#e11d48" />
            </g>
          </g>
        </svg>
      </div>

      <style>{`
        @keyframes parachuteSway {
          0% { transform: rotate(-7deg); }
          100% { transform: rotate(7deg); }
        }
        @keyframes canopyBillow {
          0% { transform: scaleX(0.97) scaleY(1.02); }
          100% { transform: scaleX(1.03) scaleY(0.98); }
        }
        @keyframes legsDangle {
          0% { transform: rotate(-6deg); }
          100% { transform: rotate(6deg); }
        }
      `}</style>
    </div>
  );
}
