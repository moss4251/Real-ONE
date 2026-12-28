import React from 'react';

/**
 * High-Fidelity SVG Render of Chinese RMB Banknotes
 * Supports Front / Back 3D flip and Quiz Macro Crop View.
 */
export default function RmbBill({
  bill,
  isFront = true,
  isFlipped = false,
  isCropped = false,
  onClick,
  className = '',
}) {
  if (!bill) return null;

  // If in cropped view for quiz, render the macro crop
  if (isCropped) {
    return (
      <div
        onClick={onClick}
        className={`relative overflow-hidden rounded-2xl shadow-xl border-4 border-amber-400 bg-slate-900 cursor-pointer transition-transform hover:scale-105 ${className}`}
        style={{ width: '280px', height: '170px' }}
      >
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden"
          style={{
            transform: bill.cropTransform || 'scale(2.2) translate(-15%, -8%)',
            transformOrigin: 'center center',
          }}
        >
          {bill.cropImg || bill.frontImg ? (
            <img
              src={bill.cropImg || bill.frontImg}
              alt={bill.displayLabel}
              className="w-full h-full object-cover"
              draggable={false}
            />
          ) : (
            <BillFrontFace bill={bill} />
          )}
        </div>
        {/* Subtle magnifying glass badge & crop hint */}
        <div className="absolute top-2 right-2 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-full border border-amber-400/60 text-[11px] text-amber-300 font-bold flex items-center space-x-1 z-10 shadow">
          <span>🔍</span>
          <span>特征局部</span>
        </div>
      </div>
    );
  }

  // Standard interactive 3D flip card
  return (
    <div
      onClick={onClick}
      className={`relative select-none cursor-pointer perspective-1000 transition-all ${className}`}
      style={{
        aspectRatio: '155/77',
      }}
    >
      <div
        className={`w-full h-full relative transition-transform duration-700 transform-style-preserve-3d ${
          isFlipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* FRONT FACE (xx正) */}
        <div className={`absolute inset-0 w-full h-full backface-hidden shadow-xl rounded-xl overflow-hidden border border-white/20 ${bill.isCoin ? 'bg-slate-800/95 flex items-center justify-center p-1.5' : 'bg-slate-900'}`}>
          {bill.frontImg ? (
            <img
              src={bill.frontImg}
              alt={`${bill.displayLabel}正面`}
              className={`w-full h-full ${bill.isCoin ? 'object-contain drop-shadow-lg' : 'object-fill'} select-none`}
              draggable={false}
            />
          ) : (
            <BillFrontFace bill={bill} />
          )}
        </div>

        {/* BACK FACE (xx反) */}
        <div className={`absolute inset-0 w-full h-full backface-hidden rotate-y-180 shadow-xl rounded-xl overflow-hidden border border-white/20 ${bill.isCoin ? 'bg-slate-800/95 flex items-center justify-center p-1.5' : 'bg-slate-900'}`}>
          {bill.backImg ? (
            <img
              src={bill.backImg}
              alt={`${bill.displayLabel}背面`}
              className={`w-full h-full ${bill.isCoin ? 'object-contain drop-shadow-lg' : 'object-fill'} select-none`}
              draggable={false}
            />
          ) : (
            <BillBackFace bill={bill} />
          )}
        </div>
      </div>

      <style>{`
        .perspective-1000 {
          perspective: 1200px;
        }
        .transform-style-preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}

/* ================= FRONT FACE OF RMB ================= */
function BillFrontFace({ bill }) {
  const isJiao = bill.unit === '角';

  return (
    <svg
      viewBox="0 0 310 154"
      className="w-full h-full block"
      style={{ backgroundColor: bill.baseColor }}
    >
      <defs>
        {/* Banknote guilloche background texture */}
        <pattern id={`guilloche-${bill.id}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0,10 Q10,0 20,10 Q10,20 0,10 Z" fill="none" stroke="#ffffff" strokeWidth="0.4" opacity="0.15" />
          <circle cx="10" cy="10" r="4" fill="none" stroke="#ffffff" strokeWidth="0.3" opacity="0.12" />
        </pattern>
        {/* Optical color-shifting gradient for denomination numeral */}
        <linearGradient id={`opticGrad-${bill.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        {/* Security thread metallic gradient */}
        <linearGradient id="securityThread" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="50%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>

      {/* Background tint and fine guilloche mesh */}
      <rect width="310" height="154" fill={bill.baseColor} />
      <rect width="310" height="154" fill={`url(#guilloche-${bill.id})`} />

      {/* Left watermark white area */}
      <rect x="8" y="8" width="70" height="138" rx="6" fill="#ffffff" opacity="0.18" />
      <circle cx="43" cy="77" r="24" fill="none" stroke="#ffffff" strokeWidth="1" strokeDasharray="3 3" opacity="0.3" />

      {/* Holographic Security Thread (for 元 bills) */}
      {!isJiao && (
        <g opacity="0.8">
          <rect x="74" y="0" width="5" height="154" fill="url(#securityThread)" />
          <text x="76.5" y="30" fontSize="4.5" fill="#0f172a" fontWeight="bold" textAnchor="middle" transform="rotate(90 76.5 30)">
            ¥{bill.value}
          </text>
          <text x="76.5" y="80" fontSize="4.5" fill="#0f172a" fontWeight="bold" textAnchor="middle" transform="rotate(90 76.5 80)">
            ¥{bill.value}
          </text>
          <text x="76.5" y="130" fontSize="4.5" fill="#0f172a" fontWeight="bold" textAnchor="middle" transform="rotate(90 76.5 130)">
            ¥{bill.value}
          </text>
        </g>
      )}

      {/* TOP HEADER: 中国人民银行 */}
      <text
        x="92"
        y="28"
        fontFamily="'STKaiti', 'KaiTi', 'SimSun', serif"
        fontSize="17"
        fontWeight="bold"
        fill="#ffffff"
        letterSpacing="2.5"
        style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
      >
        中国人民银行
      </text>

      {/* National Emblem (国徽) in top left */}
      <g transform="translate(18, 14) scale(0.38)">
        <circle cx="25" cy="25" r="23" fill="#dc2626" stroke="#facc15" strokeWidth="2.5" />
        <polygon points="25,9 28,17 36,17 30,22 32,30 25,25 18,30 20,22 14,17 22,17" fill="#facc15" />
        <circle cx="16" cy="18" r="2.2" fill="#facc15" />
        <circle cx="20" cy="13" r="2.2" fill="#facc15" />
        <circle cx="30" cy="13" r="2.2" fill="#facc15" />
        <circle cx="34" cy="18" r="2.2" fill="#facc15" />
        <rect x="15" y="32" width="20" height="7" rx="1.5" fill="#facc15" />
      </g>

      {/* Denomination Numeral in Top Left */}
      <text
        x="42"
        y="30"
        fontSize="18"
        fontWeight="900"
        fontFamily="Arial, sans-serif"
        fill="#ffffff"
        opacity="0.9"
      >
        {bill.value >= 1 ? bill.value : '5'}
      </text>

      {/* Floral / Ethnic Decorative Rosette in Middle Left */}
      <g transform="translate(120, 82)">
        {/* Stylized flower petals */}
        <circle cx="0" cy="0" r="16" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.35" />
        <circle cx="0" cy="0" r="8" fill="#ffffff" opacity="0.2" />
        {[0, 60, 120, 180, 240, 300].map((angle, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="0"
            rx="5"
            ry="14"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.8"
            opacity="0.3"
            transform={`rotate(${angle})`}
          />
        ))}
      </g>

      {/* Center Traditional Name: e.g. 壹佰圆 */}
      <text
        x="120"
        y="114"
        fontFamily="'SimSun', 'Songti SC', serif"
        fontSize="13"
        fontWeight="bold"
        fill="#ffffff"
        textAnchor="middle"
        letterSpacing="2"
        opacity="0.9"
      >
        {bill.traditionalName}
      </text>

      {/* Large Optical Variable Denomination (Bottom Left / Center) */}
      <g transform="translate(88, 54)">
        <text
          x="0"
          y="26"
          fontSize="36"
          fontWeight="900"
          fontFamily="'Arial Black', Impact, sans-serif"
          fill={`url(#opticGrad-${bill.id})`}
          stroke="#ffffff"
          strokeWidth="0.8"
          letterSpacing="-1"
          style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.35))' }}
        >
          {bill.value >= 1 ? bill.value : (bill.value === 0.5 ? '5角' : '1角')}
        </text>
      </g>

      {/* Portrait of Chairman Mao Zedong (Right Side for 元) or Ethnic Figures (for 角) */}
      <g transform="translate(205, 12)">
        {!isJiao ? (
          // Stylized Mao Portrait Cameo
          <g>
            <ellipse cx="50" cy="65" rx="36" ry="46" fill="#ffffff" opacity="0.12" />
            {/* Head & Collar line artwork */}
            <path
              d="M32,38 Q50,22 68,36 Q74,52 70,72 Q65,92 50,96 Q32,92 28,70 Q28,50 32,38 Z"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              opacity="0.75"
            />
            {/* Hair */}
            <path d="M30,36 Q50,18 70,36 Q62,26 50,26 Q38,26 30,36 Z" fill="#ffffff" opacity="0.6" />
            {/* Eyes & Eyebrows */}
            <path d="M38,46 Q45,44 48,47" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.8" />
            <path d="M54,47 Q57,44 64,46" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.8" />
            {/* Nose & Mouth */}
            <path d="M51,48 L53,60 L48,62" stroke="#ffffff" strokeWidth="1.4" fill="none" opacity="0.7" />
            <path d="M44,70 Q51,74 58,70" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.7" />
            {/* Jacket Collar */}
            <path d="M22,98 L36,88 L50,102 L64,88 L78,98" stroke="#ffffff" strokeWidth="2.4" fill="none" opacity="0.85" />
          </g>
        ) : (
          // Ethnic Figures Cameo for 5角 & 1角
          <g>
            <ellipse cx="48" cy="65" rx="36" ry="46" fill="#ffffff" opacity="0.15" />
            {/* Headwear / Silver Headdress */}
            <path d="M25,32 Q48,16 72,32 Q60,20 48,20 Q36,20 25,32 Z" fill="#ffffff" opacity="0.75" />
            <circle cx="34" cy="26" r="2.5" fill="#facc15" />
            <circle cx="48" cy="22" r="3" fill="#facc15" />
            <circle cx="62" cy="26" r="2.5" fill="#facc15" />
            {/* Profile lines */}
            <path d="M34,42 Q48,34 62,42 Q66,58 60,74 Q48,88 34,74 Z" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.8" />
            <path d="M22,96 Q48,82 74,96" stroke="#ffffff" strokeWidth="2.5" fill="none" opacity="0.85" />
          </g>
        )}
      </g>

      {/* Serial Number (Bottom Left) */}
      <text
        x="18"
        y="140"
        fontFamily="monospace"
        fontSize="9.5"
        fontWeight="bold"
        fill="#dc2626"
        letterSpacing="1.2"
        style={{ filter: 'drop-shadow(0 0.5px 1px rgba(0,0,0,0.5))' }}
      >
        {bill.serialPrefix}
      </text>

      {/* Year & Chinese Label (Bottom Right) */}
      <text
        x="276"
        y="142"
        fontSize="7.5"
        fontWeight="bold"
        fill="#ffffff"
        textAnchor="end"
        opacity="0.8"
      >
        {bill.year}年版
      </text>

      {/* Braille Marks (Bottom Right Corner for visually impaired learners) */}
      <circle cx="288" cy="136" r="2.5" fill="#ffffff" opacity="0.75" />
      {bill.value >= 10 && <circle cx="295" cy="136" r="2.5" fill="#ffffff" opacity="0.75" />}
      {bill.value >= 50 && <circle cx="295" cy="143" r="2.5" fill="#ffffff" opacity="0.75" />}
      {bill.value >= 100 && <circle cx="288" cy="143" r="2.5" fill="#ffffff" opacity="0.75" />}
    </svg>
  );
}

/* ================= BACK FACE OF RMB ================= */
function BillBackFace({ bill }) {
  const isJiao = bill.unit === '角';

  return (
    <svg
      viewBox="0 0 310 154"
      className="w-full h-full block"
      style={{ backgroundColor: bill.baseColor }}
    >
      <defs>
        <pattern id={`back-guilloche-${bill.id}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="8" fill="none" stroke="#ffffff" strokeWidth="0.35" opacity="0.14" />
          <line x1="0" y1="0" x2="20" y2="20" stroke="#ffffff" strokeWidth="0.3" opacity="0.1" />
        </pattern>
      </defs>

      {/* Base tint & guilloche */}
      <rect width="310" height="154" fill={bill.baseColor} />
      <rect width="310" height="154" fill={`url(#back-guilloche-${bill.id})`} />

      {/* Decorative Border Frame */}
      <rect x="6" y="6" width="298" height="142" rx="4" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.4" />
      <rect x="9" y="9" width="292" height="136" rx="3" fill="none" stroke="#ffffff" strokeWidth="0.6" strokeDasharray="3 3" opacity="0.3" />

      {/* Top Header: ZHONGGUO RENMIN YINHANG (Pinyin) */}
      <text
        x="18"
        y="23"
        fontSize="9"
        fontWeight="bold"
        fontFamily="'Arial', sans-serif"
        fill="#ffffff"
        letterSpacing="1.2"
        opacity="0.9"
      >
        ZHONGGUO RENMIN YINHANG
      </text>

      {/* Minority Languages text block in top right */}
      <g transform="translate(180, 14)" opacity="0.7">
        <text x="0" y="5" fontSize="4.5" fill="#ffffff" fontFamily="sans-serif">MONGOL • TIBETAN</text>
        <text x="0" y="11" fontSize="4.5" fill="#ffffff" fontFamily="sans-serif">UYGHUR • ZHUANG</text>
      </g>

      {/* MAIN LANDMARK ILLUSTRATION IN CENTER */}
      <g transform="translate(30, 32)">
        {bill.id === 'rmb-100' && <GreatHallOfThePeopleArtwork />}
        {bill.id === 'rmb-50' && <PotalaPalaceArtwork />}
        {bill.id === 'rmb-20' && <GuilinLandscapeArtwork />}
        {bill.id === 'rmb-10' && <ThreeGorgesKuimenArtwork />}
        {bill.id === 'rmb-5' && <MountTaiArtwork />}
        {bill.id === 'rmb-1' && <WestLakeArtwork />}
        {isJiao && <NationalEmblemDecorativeArtwork bill={bill} />}
      </g>

      {/* Landmark Caption Badge */}
      <g transform="translate(155, 128)">
        <rect x="-65" y="-10" width="130" height="16" rx="4" fill="#0f172a" opacity="0.35" />
        <text
          x="0"
          y="2"
          fontSize="8.5"
          fontWeight="bold"
          fontFamily="'SimSun', serif"
          fill="#ffffff"
          textAnchor="middle"
          letterSpacing="1"
        >
          {bill.landmark}
        </text>
      </g>

      {/* Bottom Left Year and Big Denomination */}
      <text
        x="20"
        y="140"
        fontSize="8"
        fontWeight="bold"
        fill="#ffffff"
        opacity="0.8"
      >
        {bill.year}年
      </text>

      {/* Top Right Big Numeral */}
      <text
        x="288"
        y="30"
        fontSize="22"
        fontWeight="900"
        fontFamily="'Arial Black', Impact, sans-serif"
        fill="#ffffff"
        textAnchor="end"
        opacity="0.9"
      >
        {bill.value >= 1 ? bill.value : '5'}
      </text>

      {/* Bottom Right English Unit */}
      <text
        x="288"
        y="140"
        fontSize="11"
        fontWeight="900"
        fontFamily="'Arial Black', sans-serif"
        fill="#ffffff"
        textAnchor="end"
        opacity="0.9"
      >
        {bill.value >= 1 ? 'YUAN' : 'JIAO'}
      </text>
    </svg>
  );
}

/* ================= 100元: 人民大会堂 ================= */
function GreatHallOfThePeopleArtwork() {
  return (
    <g>
      <rect x="0" y="10" width="220" height="74" fill="#ffffff" opacity="0.08" rx="4" />
      {/* Roof Pediment */}
      <polygon points="110,6 20,24 200,24" fill="#ffffff" opacity="0.65" />
      <rect x="25" y="24" width="170" height="6" fill="#ffffff" opacity="0.8" />
      {/* 12 Grand Classical Pillars */}
      {[36, 49, 62, 75, 88, 101, 114, 127, 140, 153, 166, 179].map((x, i) => (
        <rect key={i} x={x} y="30" width="6.5" height="42" fill="#ffffff" opacity="0.85" rx="1" />
      ))}
      {/* Base steps */}
      <rect x="15" y="72" width="190" height="6" fill="#ffffff" opacity="0.75" />
      <rect x="5" y="78" width="210" height="8" fill="#ffffff" opacity="0.85" />
      {/* National Crest on Top */}
      <circle cx="110" cy="18" r="4.5" fill="#facc15" />
    </g>
  );
}

/* ================= 50元: 布达拉宫 ================= */
function PotalaPalaceArtwork() {
  return (
    <g>
      {/* Mountain base */}
      <polygon points="0,85 70,35 150,30 220,85" fill="#ffffff" opacity="0.3" />
      {/* White Palace Terraces */}
      <polygon points="30,85 45,45 175,45 190,85" fill="#ffffff" opacity="0.75" />
      {/* Red Palace (Center Sacred Chamber) */}
      <rect x="85" y="28" width="50" height="52" fill="#b91c1c" opacity="0.85" rx="1" />
      {/* Golden Roofs (Gilded canopies) */}
      <polygon points="82,28 110,18 138,28" fill="#facc15" />
      <polygon points="95,18 110,12 125,18" fill="#facc15" />
      {/* Rows of palace windows */}
      {[52, 64, 76, 144, 156, 168].map((x, i) => (
        <g key={i}>
          <rect x={x} y="52" width="4" height="6" fill="#1e293b" opacity="0.7" />
          <rect x={x} y="64" width="4" height="6" fill="#1e293b" opacity="0.7" />
        </g>
      ))}
    </g>
  );
}

/* ================= 20元: 桂林山水 ================= */
function GuilinLandscapeArtwork() {
  return (
    <g>
      {/* Karst Mountain Peaks */}
      <path d="M10,85 Q40,15 70,85" fill="#ffffff" opacity="0.45" />
      <path d="M60,85 Q95,10 130,85" fill="#ffffff" opacity="0.6" />
      <path d="M120,85 Q155,25 185,85" fill="#ffffff" opacity="0.45" />
      <path d="M170,85 Q195,35 220,85" fill="#ffffff" opacity="0.35" />
      {/* Li River Waters */}
      <line x1="0" y1="72" x2="220" y2="72" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="16 8" opacity="0.6" />
      <line x1="0" y1="78" x2="220" y2="78" stroke="#ffffff" strokeWidth="1" strokeDasharray="24 12" opacity="0.5" />
      {/* Bamboo Raft & Fisherman with Cormorant */}
      <g transform="translate(75, 62)">
        <line x1="0" y1="12" x2="42" y2="10" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        {/* Fisherman with straw conical hat */}
        <path d="M22,3 L15,10 L29,10 Z" fill="#0f172a" />
        <circle cx="22" cy="2" r="2.5" fill="#0f172a" />
        <line x1="22" y1="7" x2="27" y2="1" stroke="#0f172a" strokeWidth="1.5" />
        {/* Cormorant bird perched on raft */}
        <circle cx="34" cy="7" r="2" fill="#0f172a" />
      </g>
    </g>
  );
}

/* ================= 10元: 长江三峡·夔门 ================= */
function ThreeGorgesKuimenArtwork() {
  return (
    <g>
      {/* Towering Kuimen Gate Cliffs Left */}
      <path d="M0,85 L0,15 Q30,12 60,35 L75,85 Z" fill="#ffffff" opacity="0.65" />
      {/* Towering Kuimen Gate Cliffs Right */}
      <path d="M220,85 L220,10 Q190,12 155,30 L140,85 Z" fill="#ffffff" opacity="0.65" />
      {/* Distant Gorge Mountains */}
      <path d="M60,85 Q105,25 150,85" fill="#ffffff" opacity="0.35" />
      {/* River Gorge Waves & Ship */}
      <line x1="70" y1="70" x2="145" y2="70" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="12 6" opacity="0.7" />
      <polygon points="100,68 114,68 118,63 103,63" fill="#ffffff" opacity="0.8" />
    </g>
  );
}

/* ================= 5元: 泰山 ================= */
function MountTaiArtwork() {
  return (
    <g>
      {/* Rising Sun Glow */}
      <circle cx="165" cy="24" r="14" fill="#facc15" opacity="0.65" />
      {/* Mount Tai Peaks */}
      <polygon points="20,85 70,25 125,85" fill="#ffffff" opacity="0.45" />
      <polygon points="90,85 140,15 195,85" fill="#ffffff" opacity="0.75" />
      {/* Winding mountain stone stair trail */}
      <path d="M125,85 Q135,55 140,25" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="4 2" />
      {/* Welcome Pine on Cliff edge */}
      <path d="M98,46 L108,44 Q114,40 120,44" stroke="#ffffff" strokeWidth="2.5" fill="none" opacity="0.8" />
    </g>
  );
}

/* ================= 1元: 西湖三潭印月 ================= */
function WestLakeArtwork() {
  return (
    <g>
      {/* Gentle West Lake Hills in Background */}
      <path d="M0,75 Q60,40 120,75 Q170,45 220,75" fill="#ffffff" opacity="0.35" />
      {/* Calm Water */}
      <line x1="0" y1="75" x2="220" y2="75" stroke="#ffffff" strokeWidth="1.2" opacity="0.5" />
      {/* Three Stone Pagodas (Three Pools Mirroring the Moon) */}
      {/* Left Pagoda */}
      <g transform="translate(45, 45)">
        <rect x="8" y="18" width="6" height="12" fill="#ffffff" opacity="0.8" />
        <circle cx="11" cy="14" r="5" fill="#ffffff" opacity="0.9" />
        <circle cx="11" cy="8" r="2.5" fill="#ffffff" opacity="0.9" />
      </g>
      {/* Center Pagoda (Largest) */}
      <g transform="translate(100, 36)">
        <rect x="9" y="24" width="8" height="15" fill="#ffffff" opacity="0.85" />
        <circle cx="13" cy="18" r="7" fill="#ffffff" opacity="0.95" />
        <circle cx="13" cy="10" r="3.5" fill="#ffffff" opacity="0.95" />
      </g>
      {/* Right Pagoda */}
      <g transform="translate(160, 48)">
        <rect x="7" y="16" width="5" height="11" fill="#ffffff" opacity="0.8" />
        <circle cx="9.5" cy="12" r="4.5" fill="#ffffff" opacity="0.9" />
        <circle cx="9.5" cy="7" r="2" fill="#ffffff" opacity="0.9" />
      </g>
    </g>
  );
}

/* ================= 5角 / 1角: 国徽与民族织锦 ================= */
function NationalEmblemDecorativeArtwork({ bill }) {
  return (
    <g transform="translate(110, 38)">
      {/* Large decorative rosette */}
      <circle cx="0" cy="0" r="32" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.5" />
      <circle cx="0" cy="0" r="24" fill="#ffffff" opacity="0.15" />
      {/* National Emblem outline */}
      <circle cx="0" cy="0" r="14" fill="#dc2626" stroke="#facc15" strokeWidth="1.5" />
      <polygon points="0,-8 2,-3 7,-3 3,0 5,6 0,2 -5,6 -3,0 -7,-3 -2,-3" fill="#facc15" />
    </g>
  );
}
