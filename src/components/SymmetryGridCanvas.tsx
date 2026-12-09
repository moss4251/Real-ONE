import React, { useId } from 'react';
import { AxisId, QuizShape } from '../data/quizShapes';

interface SymmetryGridCanvasProps {
  shape: QuizShape;
  /** Currently active trial-fold axis (flips half the shape across this axis) */
  activeFoldAxis: AxisId | null;
  isFolded: boolean;
  /** Selected axes in Quiz 2 ("找出对称轴") */
  selectedAxes?: AxisId[];
  /** Highlighted correct axes after verification */
  revealedAxes?: AxisId[];
  /** Infinite axis animation for Circle finale */
  showInfiniteAxes?: boolean;
  onAxisClick: (axis: AxisId) => void;
  onCanvasClickWhenFolded?: () => void;
}

const AXIS_CONFIG: Record<
  AxisId,
  { x1: number; y1: number; x2: number; y2: number; angle: number }
> = {
  v: { x1: 180, y1: 22, x2: 180, y2: 338, angle: 0 },
  h: { x1: 22, y1: 180, x2: 338, y2: 180, angle: 90 },
  d1: { x1: 36, y1: 324, x2: 324, y2: 36, angle: 45 },
  d2: { x1: 36, y1: 36, x2: 324, y2: 324, angle: -45 },
};

export const SymmetryGridCanvas: React.FC<SymmetryGridCanvasProps> = ({
  shape,
  activeFoldAxis,
  isFolded,
  selectedAxes = [],
  revealedAxes = [],
  showInfiniteAxes = false,
  onAxisClick,
  onCanvasClickWhenFolded,
}) => {
  const uid = useId().replace(/:/g, '');
  const leftClipId = `clip-left-${uid}`;
  const rightClipId = `clip-right-${uid}`;

  const foldAngle = activeFoldAxis ? AXIS_CONFIG[activeFoldAxis].angle : 0;

  return (
    <div
      onClick={() => {
        if (isFolded && onCanvasClickWhenFolded) {
          onCanvasClickWhenFolded();
        }
      }}
      className={`relative flex items-center justify-center rounded-2xl bg-[#FFFDF8] p-3 shadow-[0_12px_32px_rgba(65,52,38,0.14)] ring-1 ring-stone-300/80 w-[300px] h-[300px] sm:w-[360px] sm:h-[360px] ${
        isFolded && onCanvasClickWhenFolded ? 'cursor-pointer' : ''
      }`}
    >
      {/* Layer 1: 3D Shape & Trial Fold Engine */}
      <div
        className="relative h-full w-full"
        style={{
          transform: `rotate(${foldAngle}deg)`,
        }}
      >
        <div
          className="relative h-full w-full"
          style={{
            perspective: '900px',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Fixed Left Half (in rotated axis frame: x <= 180) */}
          <svg
            viewBox="0 0 360 360"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <clipPath id={leftClipId}>
                <rect x="-80" y="-80" width="260" height="520" />
              </clipPath>
            </defs>
            <g clipPath={`url(#${leftClipId})`}>
              <path
                d={shape.path}
                fill={shape.fill}
                stroke={shape.stroke}
                strokeWidth="3.5"
                strokeLinejoin="round"
                transform={`rotate(${-foldAngle} 180 180)`}
              />
            </g>
          </svg>

          {/* Folding Right Half (flips -180deg across x=180 onto left half) */}
          <div
            className="pointer-events-none absolute inset-0 h-full w-full transition-transform duration-700 ease-in-out"
            style={{
              transformOrigin: '50% 50%',
              transformStyle: 'preserve-3d',
              transform: isFolded ? 'rotateY(-180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* Front Face (visible 0deg -> -90deg on the right half x >= 180) */}
            <svg
              viewBox="0 0 360 360"
              className="absolute inset-0 h-full w-full overflow-visible"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <defs>
                <clipPath id={rightClipId}>
                  <rect x="180" y="-80" width="260" height="520" />
                </clipPath>
              </defs>
              <g clipPath={`url(#${rightClipId})`}>
                <path
                  d={shape.path}
                  fill={shape.fill}
                  stroke={shape.stroke}
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                  transform={`rotate(${-foldAngle} 180 180)`}
                />
              </g>
            </svg>

            {/* Back Face (visible -90deg -> -180deg folded over onto left half x <= 180) */}
            <svg
              viewBox="0 0 360 360"
              className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.12)]"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              {/* Mirror x >= 180 across x=180 so it lands cleanly on x <= 180 when folded */}
              <g transform="translate(360, 0) scale(-1, 1)">
                <g clipPath={`url(#${rightClipId})`}>
                  <path
                    d={shape.path}
                    fill={shape.fill}
                    fillOpacity="0.68"
                    stroke={shape.stroke}
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                    transform={`rotate(${-foldAngle} 180 180)`}
                  />
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Layer 2: 米字格 Dashed Grid & Interactive Axis Lines */}
      <svg
        viewBox="0 0 360 360"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible p-3"
      >
        {/* Outer 米字格 dashed square frame — hidden while folded so no static dashed box remains */}
        <rect
          x="36"
          y="36"
          width="288"
          height="288"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="1.8"
          strokeDasharray="6 6"
          className={`transition-opacity duration-200 ${
            isFolded ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Infinite rotating axes overlay for Circle finale */}
        {showInfiniteAxes && !isFolded && (
          <g className="pointer-events-none animate-axis-sweep">
            {[15, 30, 60, 75, 105, 120, 150, 165].map((deg) => (
              <line
                key={deg}
                x1="180"
                y1="26"
                x2="180"
                y2="334"
                stroke="#FB7185"
                strokeWidth="2"
                strokeDasharray="6 6"
                strokeOpacity="0.65"
                transform={`rotate(${deg} 180 180)`}
              />
            ))}
          </g>
        )}

        {/* The 4 interactive 米字格 fold lines */}
        {(Object.keys(AXIS_CONFIG) as AxisId[]).map((axis) => {
          const cfg = AXIS_CONFIG[axis];
          const isSelected = selectedAxes.includes(axis);
          const isRevealed = revealedAxes.includes(axis);
          const isActiveFold = activeFoldAxis === axis && isFolded;

          // While folded, hide all other axes completely so no static dashed lines remain in place
          if (isFolded && !isActiveFold) {
            return null;
          }

          const strokeColor = isActiveFold
            ? isSelected || isRevealed
              ? '#DC2626'
              : '#D97706'
            : isSelected || isRevealed
            ? '#DC2626'
            : '#94A3B8';

          const strokeWidth =
            isActiveFold || isSelected || isRevealed ? 4 : 2;

          return (
            <g
              key={axis}
              onClick={(e) => {
                e.stopPropagation();
                onAxisClick(axis);
              }}
              className="pointer-events-auto cursor-pointer group"
            >
              {/* Solid crease when actively folded or selected/revealed; dashed only on unfolded grid */}
              <line
                x1={cfg.x1}
                y1={cfg.y1}
                x2={cfg.x2}
                y2={cfg.y2}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeDasharray={
                  isActiveFold || isSelected || isRevealed ? undefined : '6 6'
                }
                strokeLinecap="round"
                className="transition-colors duration-150 group-hover:stroke-amber-600"
              />

              {/* Endpoint clickable fold handles */}
              <circle
                cx={cfg.x1}
                cy={cfg.y1}
                r="7.5"
                fill={
                  isActiveFold
                    ? '#D97706'
                    : isSelected || isRevealed
                    ? '#DC2626'
                    : '#FFFFFF'
                }
                stroke={
                  isActiveFold
                    ? '#D97706'
                    : isSelected || isRevealed
                    ? '#DC2626'
                    : '#64748B'
                }
                strokeWidth="2.2"
                className="transition-all duration-150 group-hover:scale-125 group-hover:stroke-amber-600"
                style={{ transformOrigin: `${cfg.x1}px ${cfg.y1}px` }}
              />
              <circle
                cx={cfg.x2}
                cy={cfg.y2}
                r="7.5"
                fill={
                  isActiveFold
                    ? '#D97706'
                    : isSelected || isRevealed
                    ? '#DC2626'
                    : '#FFFFFF'
                }
                stroke={
                  isActiveFold
                    ? '#D97706'
                    : isSelected || isRevealed
                    ? '#DC2626'
                    : '#64748B'
                }
                strokeWidth="2.2"
                className="transition-all duration-150 group-hover:scale-125 group-hover:stroke-amber-600"
                style={{ transformOrigin: `${cfg.x2}px ${cfg.y2}px` }}
              />

              {/* Wide transparent hit area for effortless clicking */}
              <line
                x1={cfg.x1}
                y1={cfg.y1}
                x2={cfg.x2}
                y2={cfg.y2}
                stroke="transparent"
                strokeWidth="28"
                strokeLinecap="round"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
