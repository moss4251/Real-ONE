import React from 'react';
import { CraftShape } from '../data/craftShapes';

interface CraftShapeSvgProps {
  shape: CraftShape;
  showCrease?: boolean;
  creaseRed?: boolean;
  creaseHighlight?: boolean;
  foldProgress?: number; // 0 = unfolded, 1 = folded left
  className?: string;
}

export const CraftShapeSvg: React.FC<CraftShapeSvgProps> = ({
  shape,
  showCrease = true,
  creaseRed = false,
  creaseHighlight = false,
  foldProgress = 0,
  className = '',
}) => {
  const renderHalfContent = () => (
    <>
      <path
        d={shape.halfFillPath}
        fill={shape.paperTint}
        stroke="#CBD5E1"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {shape.detailStrokes?.map((d, idx) => (
        <path
          key={idx}
          d={d}
          fill="none"
          stroke="#94A3B8"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {shape.detailDots?.map((dot, idx) => (
        <circle key={idx} cx={dot.cx} cy={dot.cy} r={dot.r} fill="#475569" />
      ))}
    </>
  );

  // If foldProgress > 0, use 3D CSS folding wrapper so user sees overlapping halves
  if (foldProgress > 0) {
    const angle = -180 * foldProgress;
    return (
      <div
        className={`relative select-none ${className}`}
        style={{ aspectRatio: '400 / 440', perspective: '1200px' }}
      >
        {/* Left Fixed Half */}
        <svg
          viewBox="0 0 200 440"
          className="absolute left-0 top-0 h-full w-1/2 overflow-visible drop-shadow-md"
        >
          {renderHalfContent()}
        </svg>

        {/* Right Folding Half */}
        <div
          className="absolute left-1/2 top-0 h-full w-1/2 transition-transform duration-700 ease-in-out"
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transform: `rotateY(${angle}deg)`,
          }}
        >
          {/* Front face (when unfolded) */}
          <svg
            viewBox="0 0 200 440"
            className="absolute inset-0 h-full w-full overflow-visible"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'scaleX(-1)',
            }}
          >
            {renderHalfContent()}
          </svg>
          {/* Back face (when folded over onto left half) */}
          <svg
            viewBox="0 0 200 440"
            className="absolute inset-0 h-full w-full overflow-visible opacity-90"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            {renderHalfContent()}
          </svg>
        </div>

        {/* Center crease line overlay */}
        {showCrease && (
          <svg
            viewBox="0 0 400 440"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <line
              x1="200"
              y1={Math.max(24, shape.creaseTopY - 12)}
              x2="200"
              y2={Math.min(416, shape.creaseBottomY + 12)}
              stroke={creaseRed ? '#DC2626' : '#94A3B8'}
              strokeWidth={creaseHighlight ? '6' : creaseRed ? '4' : '2'}
              strokeDasharray={creaseRed ? '10 6' : '6 6'}
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 400 440"
      className={`select-none overflow-visible drop-shadow-[0_10px_20px_rgba(65,52,38,0.16)] ${className}`}
    >
      {/* Left Half */}
      <g>{renderHalfContent()}</g>

      {/* Mirrored Right Half */}
      <g transform="translate(400, 0) scale(-1, 1)">{renderHalfContent()}</g>

      {/* Center Fold Crease */}
      {showCrease && (
        <line
          x1="200"
          y1={creaseRed ? Math.max(16, shape.creaseTopY - 28) : shape.creaseTopY + 4}
          x2="200"
          y2={creaseRed ? Math.min(424, shape.creaseBottomY + 28) : shape.creaseBottomY - 4}
          stroke={creaseRed ? '#DC2626' : '#CBD5E1'}
          strokeWidth={creaseHighlight ? '6' : creaseRed ? '4' : '1.8'}
          strokeDasharray={creaseRed ? '10 7' : '6 6'}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};
