import React from 'react';

// Panoramic seamless background image assets from assets folder
const SCENE_IMAGES = {
  forest: './assets/forest.png',
  village: './assets/village.png',
  city: './assets/city.png',
  future: './assets/future.png',
  space: './assets/station.png',
};

/**
 * ParallaxScenery renders seamless panoramic scroll illustrations:
 * - 0 ~ 19: forest.png (森林)
 * - 20 ~ 39: village.png (村庄)
 * - 40 ~ 59: city.png (城市)
 * - 60 ~ 79: future.png (未来城市)
 * - 80+: station.png (宇宙空间站)
 * - isAirborne (飞机 / 超人): Glides up to Sky Mode with seamless clouds
 * - Scroll speed is calibrated to currentSpeed (1, 4, 9, 16, 25, 45 m/s)
 */
export default function ParallaxScenery({
  totalCorrect = 0,
  isAirborne = false,
  isSuperman = false,
  currentSpeed = 1,
}) {
  // Scenery tier by cumulative correct answers
  let sceneType = 'forest';
  if (totalCorrect >= 80) {
    sceneType = 'space';
  } else if (totalCorrect >= 60) {
    sceneType = 'future';
  } else if (totalCorrect >= 40) {
    sceneType = 'city';
  } else if (totalCorrect >= 20) {
    sceneType = 'village';
  }

  // Loop duration: faster as speed increases
  const baseDuration = Math.max(0.6, 14 / Math.sqrt(currentSpeed));

  return (
    <div className="relative w-full h-44 overflow-hidden select-none border-b border-white/10 shadow-inner">
      {/* Vertical camera glide between Sky Mode and Ground Mode (2s parachute glide) */}
      <div
        className="absolute inset-0 w-full h-[200%] transition-transform duration-[2000ms] ease-in-out"
        style={{
          transform: isAirborne ? 'translateY(0%)' : 'translateY(-50%)',
        }}
      >
        {/* ================= UPPER HALF: SKY PANORAMA (isAirborne) ================= */}
        <div className="relative w-full h-1/2 overflow-hidden bg-gradient-to-b from-sky-500 via-sky-300 to-sky-100">
          {/* Rotating Sun */}
          <svg viewBox="0 0 100 100" className="absolute -top-3 right-5 w-24 h-24 pointer-events-none opacity-90">
            <g style={{ transformOrigin: '50px 50px', animation: 'rotateSlow 14s linear infinite' }}>
              <line x1="50" y1="6" x2="50" y2="18" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
              <line x1="50" y1="82" x2="50" y2="94" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
              <line x1="6" y1="50" x2="18" y2="50" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
              <line x1="82" y1="50" x2="94" y2="50" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
              <line x1="19" y1="19" x2="27" y2="27" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="73" y1="73" x2="81" y2="81" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="81" y1="19" x2="73" y2="27" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="27" y1="73" x2="19" y2="81" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <circle cx="50" cy="50" r="18" fill="#fef08a" />
          </svg>

          {/* Seamless Far Clouds */}
          <div
            className="absolute top-2 w-[200%] h-20 flex opacity-75"
            style={{ animation: `scrollSeamless ${baseDuration * 2.6}s linear infinite` }}
          >
            <SeamlessSkyFar />
            <SeamlessSkyFar />
          </div>

          {/* Seamless Mid Clouds */}
          <div
            className="absolute top-8 w-[200%] h-24 flex opacity-90"
            style={{ animation: `scrollSeamless ${baseDuration * 1.8}s linear infinite` }}
          >
            <SeamlessSkyMid />
            <SeamlessSkyMid />
          </div>

          {/* Seamless Fore Clouds */}
          <div
            className="absolute bottom-0 w-[200%] h-24 flex"
            style={{ animation: `scrollSeamless ${baseDuration * 1.1}s linear infinite` }}
          >
            <SeamlessSkyFore />
            <SeamlessSkyFore />
          </div>

          {/* Supersonic wind streaks when in Superman flight */}
          {isSuperman && (
            <div
              className="absolute inset-0 w-[200%] flex pointer-events-none opacity-80"
              style={{ animation: `scrollSeamless ${baseDuration * 0.4}s linear infinite` }}
            >
              <SeamlessSpeedLines />
              <SeamlessSpeedLines />
            </div>
          )}
        </div>

        {/* ================= LOWER HALF: NATURAL SEAMLESS GROUND PANORAMAS ================= */}
        <div className="relative w-full h-1/2 overflow-hidden bg-slate-900">
          {Object.entries(SCENE_IMAGES).map(([type, src]) => {
            const isActive = sceneType === type;
            return (
              <div
                key={type}
                className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out pointer-events-none ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              >
                <div
                  className="absolute inset-0 w-[200%] h-full flex"
                  style={{
                    animation: `scrollSeamless ${baseDuration}s linear infinite`,
                  }}
                >
                  <img
                    src={src}
                    alt=""
                    className="w-1/2 h-full object-cover object-bottom shrink-0 select-none pointer-events-none"
                    draggable={false}
                  />
                  <img
                    src={src}
                    alt=""
                    className="w-1/2 h-full object-cover object-bottom shrink-0 select-none pointer-events-none"
                    draggable={false}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes scrollSeamless {
          0% { transform: translate3d(0%, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes rotateSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

/* ------------------- SEAMLESS SKY LAYERS ------------------- */
function SeamlessSkyFar() {
  return (
    <svg viewBox="0 0 600 80" className="w-1/2 h-full shrink-0">
      <path d="M0,50 Q40,30 80,40 Q130,22 170,45 Q210,32 250,50 L250,80 L0,80 Z" fill="#ffffff" opacity="0.65" />
      <path d="M300,52 Q340,30 380,40 Q430,22 470,45 Q530,32 600,50 L600,80 L300,80 Z" fill="#ffffff" opacity="0.65" />
    </svg>
  );
}

function SeamlessSkyMid() {
  return (
    <svg viewBox="0 0 600 100" className="w-1/2 h-full shrink-0">
      <path d="M0,70 Q60,35 120,50 Q180,28 240,60 Q300,42 360,70 L360,100 L0,100 Z" fill="#ffffff" opacity="0.85" />
      <path d="M360,70 Q420,35 480,50 Q540,28 600,70 L600,100 L360,100 Z" fill="#ffffff" opacity="0.85" />
    </svg>
  );
}

function SeamlessSkyFore() {
  return (
    <svg viewBox="0 0 600 100" className="w-1/2 h-full shrink-0">
      <path d="M0,90 Q40,48 90,68 Q140,36 190,76 Q240,55 300,90 L300,100 L0,100 Z" fill="#ffffff" opacity="0.95" />
      <path d="M300,90 Q340,48 390,68 Q440,36 490,76 Q540,55 600,90 L600,100 L300,100 Z" fill="#ffffff" opacity="0.95" />
    </svg>
  );
}

function SeamlessSpeedLines() {
  return (
    <svg viewBox="0 0 600 120" className="w-1/2 h-full shrink-0">
      <line x1="50" y1="30" x2="200" y2="30" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="50,25" />
      <line x1="240" y1="65" x2="420" y2="65" stroke="#fef08a" strokeWidth="3" strokeDasharray="60,30" />
      <line x1="120" y1="92" x2="310" y2="92" stroke="#ffffff" strokeWidth="2" strokeDasharray="40,20" />
      <line x1="430" y1="46" x2="580" y2="46" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="50,25" />
    </svg>
  );
}
