import React, { useEffect, useRef, useState } from 'react';
import { buildScrapPath, CRAFT_SHAPES, CraftShape } from '../data/craftShapes';
import { playPaperOutSound } from '../utils/sound';
import oldManImg from '../../assets/old.png';
import girlStandImg from '../../assets/girl-stand.png';
import boyStandImg from '../../assets/boy-stand.png';

type CraftPhase =
  | 'sway'
  | 'straighten'
  | 'enter'
  | 'fold'
  | 'draw'
  | 'guess'
  | 'cut'
  | 'scrap_fly'
  | 'unfold'
  | 'revealed';

interface PaperCraftStageProps {
  onComplete: () => void;
}

export const PaperCraftStage: React.FC<PaperCraftStageProps> = ({ onComplete }) => {
  const [shapeIndex, setShapeIndex] = useState(0);
  const [exitingShape, setExitingShape] = useState<CraftShape | null>(null);
  const [phase, setPhase] = useState<CraftPhase>('sway');

  // Dynamic stroke/scissor progress (0..1)
  const [drawProgress, setDrawProgress] = useState(0);
  const [cutProgress, setCutProgress] = useState(0);
  const [toolPos, setToolPos] = useState<{ x: number; y: number; angle: number }>({
    x: 200,
    y: 120,
    angle: 0,
  });
  const [snipOpen, setSnipOpen] = useState(false);

  const curvePathRef = useRef<SVGPathElement | null>(null);
  const [pathLength, setPathLength] = useState(500);

  const currentShape = CRAFT_SHAPES[shapeIndex];

  // Measure path length whenever shape changes
  useEffect(() => {
    if (curvePathRef.current) {
      const len = curvePathRef.current.getTotalLength();
      if (len > 0) setPathLength(len);
    }
  }, [shapeIndex]);

  // Clear exiting shape after sprint animation completes
  useEffect(() => {
    if (!exitingShape) return;
    const t = window.setTimeout(() => {
      setExitingShape(null);
    }, 950);
    return () => window.clearTimeout(t);
  }, [exitingShape]);

  // Phase automation timeline
  useEffect(() => {
    let timer: number | undefined;
    let rafId: number | undefined;

    if (phase === 'sway') {
      setDrawProgress(0);
      setCutProgress(0);
      timer = window.setTimeout(() => {
        setPhase('straighten');
      }, 2400);
    } else if (phase === 'straighten') {
      timer = window.setTimeout(() => {
        setPhase('fold');
      }, 550);
    } else if (phase === 'enter') {
      setDrawProgress(0);
      setCutProgress(0);
      timer = window.setTimeout(() => {
        setPhase('fold');
      }, 950);
    } else if (phase === 'fold') {
      timer = window.setTimeout(() => {
        setPhase('draw');
      }, 950);
    } else if (phase === 'draw') {
      const duration = 1250;
      const start = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        // Smooth ease-in-out progress
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        setDrawProgress(eased);

        if (curvePathRef.current) {
          const total = curvePathRef.current.getTotalLength();
          const pt = curvePathRef.current.getPointAtLength(eased * total);
          setToolPos({ x: pt.x, y: pt.y, angle: -25 });
        }

        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setPhase('guess');
        }
      };

      rafId = requestAnimationFrame(step);
    } else if (phase === 'cut') {
      const duration = 1400;
      const start = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        setCutProgress(eased);
        setSnipOpen(Math.floor(t * 14) % 2 === 0);

        if (curvePathRef.current) {
          const total = curvePathRef.current.getTotalLength();
          const dist = eased * total;
          const pt = curvePathRef.current.getPointAtLength(dist);
          const ptAhead = curvePathRef.current.getPointAtLength(
            Math.min(total, dist + 2)
          );
          const ptBehind = curvePathRef.current.getPointAtLength(
            Math.max(0, dist - 2)
          );
          const angle =
            (Math.atan2(ptAhead.y - ptBehind.y, ptAhead.x - ptBehind.x) * 180) /
            Math.PI;
          setToolPos({ x: pt.x, y: pt.y, angle });
        }

        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setPhase('scrap_fly');
        }
      };

      rafId = requestAnimationFrame(step);
    } else if (phase === 'scrap_fly') {
      timer = window.setTimeout(() => {
        setPhase('unfold');
      }, 700);
    } else if (phase === 'unfold') {
      timer = window.setTimeout(() => {
        setPhase('revealed');
      }, 950);
    }

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      if (rafId !== undefined) cancelAnimationFrame(rafId);
    };
  }, [phase, shapeIndex]);

  const handleNext = () => {
    if (phase === 'guess') {
      setPhase('cut');
      return;
    }

    if (phase === 'revealed') {
      playPaperOutSound();
      if (shapeIndex < CRAFT_SHAPES.length - 1) {
        setExitingShape(currentShape);
        setShapeIndex((prev) => prev + 1);
        setPhase('enter');
      } else {
        onComplete();
      }
    }
  };

  const isFolded =
    phase === 'fold' ||
    phase === 'draw' ||
    phase === 'guess' ||
    phase === 'cut' ||
    phase === 'scrap_fly';

  const isCutDone = phase === 'scrap_fly' || phase === 'unfold' || phase === 'revealed';
  const showScrap = phase === 'fold' || phase === 'draw' || phase === 'guess' || phase === 'cut' || phase === 'scrap_fly';
  const scrapFlying = phase === 'scrap_fly';

  const renderShapeHalfBody = (shape: CraftShape) => (
    <>
      <path
        d={shape.halfFillPath}
        fill={shape.paperTint}
        stroke="#CBD5E1"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {isCutDone && (
        <>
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
      )}
    </>
  );

  // Subtle paper stage wrapper animation
  const paperEntryClass =
    phase === 'sway'
      ? 'animate-paper-sway'
      : phase === 'enter'
      ? 'animate-paper-enter-right'
      : 'transition-transform duration-500 ease-out';

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6 py-8">
      {/* Hidden measurement path */}
      <svg className="pointer-events-none absolute h-0 w-0 opacity-0" viewBox="0 0 200 440">
        <path ref={curvePathRef} d={currentShape.cutCurve} />
      </svg>

      {/* Main Desk Workspace */}
      <div className="relative flex w-full max-w-4xl flex-1 items-center justify-center">
        {/* Exiting old cut-out paper sprinting left */}
        {exitingShape && (
          <div
            key={`exit-${exitingShape.id}`}
            className="pointer-events-none absolute z-10 w-[300px] sm:w-[340px] animate-paper-sprint-left"
            style={{ aspectRatio: '400 / 440' }}
          >
            <svg
              viewBox="0 0 400 440"
              className="h-full w-full overflow-visible drop-shadow-[0_14px_24px_rgba(65,52,38,0.18)]"
            >
              <g>
                <path
                  d={exitingShape.halfFillPath}
                  fill={exitingShape.paperTint}
                  stroke="#CBD5E1"
                  strokeWidth="2.5"
                />
                {exitingShape.detailStrokes?.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                ))}
                {exitingShape.detailDots?.map((dot, i) => (
                  <circle key={i} cx={dot.cx} cy={dot.cy} r={dot.r} fill="#475569" />
                ))}
              </g>
              <g transform="translate(400, 0) scale(-1, 1)">
                <path
                  d={exitingShape.halfFillPath}
                  fill={exitingShape.paperTint}
                  stroke="#CBD5E1"
                  strokeWidth="2.5"
                />
                {exitingShape.detailStrokes?.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                ))}
                {exitingShape.detailDots?.map((dot, i) => (
                  <circle key={i} cx={dot.cx} cy={dot.cy} r={dot.r} fill="#475569" />
                ))}
              </g>
              <line
                x1="200"
                y1={exitingShape.creaseTopY + 4}
                x2="200"
                y2={exitingShape.creaseBottomY - 4}
                stroke="#CBD5E1"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
            </svg>
          </div>
        )}

        {/* Active Paper Assembly */}
        <div
          key={`active-${currentShape.id}`}
          className={`relative z-20 w-[300px] sm:w-[340px] ${paperEntryClass}`}
          style={{
            aspectRatio: '400 / 440',
            perspective: '1400px',
          }}
        >
          {/* Left Half Base */}
          <div className="absolute left-0 top-0 h-full w-1/2">
            {!isCutDone ? (
              <div className="h-full w-full rounded-l-[3px] bg-white shadow-[0_10px_28px_rgba(65,52,38,0.16)] ring-1 ring-stone-300/70" />
            ) : (
              <svg viewBox="0 0 200 440" className="h-full w-full overflow-visible drop-shadow-[0_10px_20px_rgba(65,52,38,0.16)]">
                {renderShapeHalfBody(currentShape)}
              </svg>
            )}
          </div>

          {/* Outer Scrap Paper (only visible when cut starts / flying off) */}
          {scrapFlying && (
            <svg
              viewBox="0 0 200 440"
              className="pointer-events-none absolute left-0 top-0 z-30 h-full w-1/2 overflow-visible animate-scrap-fly-away"
            >
              <path
                d={buildScrapPath(currentShape)}
                fill="#FFFFFF"
                fillRule="evenodd"
                stroke="#CBD5E1"
                strokeWidth="1.5"
              />
            </svg>
          )}

          {/* Right Flap (folds from right to left across center crease x=200) */}
          <div
            className="absolute left-1/2 top-0 h-full w-1/2 transition-transform duration-[900ms] ease-in-out"
            style={{
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
              transform: isFolded ? 'rotateY(-180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* Front Face (visible when flat or unfolded) */}
            <div
              className="absolute inset-0 h-full w-full"
              style={{ backfaceVisibility: 'hidden' }}
            >
              {!isCutDone ? (
                <div className="h-full w-full rounded-r-[3px] bg-white shadow-[0_10px_28px_rgba(65,52,38,0.16)] ring-1 ring-stone-300/70" />
              ) : (
                <svg
                  viewBox="0 0 200 440"
                  className="h-full w-full overflow-visible drop-shadow-[0_10px_20px_rgba(65,52,38,0.16)]"
                  style={{ transform: 'scaleX(-1)' }}
                >
                  {renderShapeHalfBody(currentShape)}
                </svg>
              )}
            </div>

            {/* Back Face (visible when folded right-to-left) */}
            <div
              className="absolute inset-0 h-full w-full"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              {showScrap && !scrapFlying ? (
                <div className="relative h-full w-full rounded-l-[3px] bg-[#FDFCF9] shadow-[inset_-4px_0_12px_rgba(0,0,0,0.06),0_12px_28px_rgba(65,52,38,0.2)] ring-1 ring-stone-300/80">
                  {/* Folded spine highlight on right edge */}
                  <div className="absolute right-0 top-0 h-full w-[3px] bg-gradient-to-l from-stone-300/80 to-transparent" />
                </div>
              ) : (
                <svg
                  viewBox="0 0 200 440"
                  className="h-full w-full overflow-visible"
                >
                  {renderShapeHalfBody(currentShape)}
                </svg>
              )}
            </div>
          </div>

          {/* Drawing & Cutting Overlay on the folded left side (0..200) */}
          {(phase === 'draw' || phase === 'guess' || phase === 'cut') && (
            <svg
              viewBox="0 0 200 440"
              className="pointer-events-none absolute left-0 top-0 z-30 h-full w-1/2 overflow-visible"
            >
              {/* Drawn pencil outline */}
              <path
                d={currentShape.cutCurve}
                fill="none"
                stroke="#334155"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={pathLength}
                strokeDashoffset={
                  phase === 'draw' ? pathLength * (1 - drawProgress) : 0
                }
              />

              {/* Subtle dashed cut progress during cutting */}
              {phase === 'cut' && (
                <path
                  d={currentShape.cutCurve}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={pathLength}
                  strokeDashoffset={pathLength * (1 - cutProgress)}
                />
              )}

              {/* Animated Pencil while drawing */}
              {phase === 'draw' && (
                <g
                  transform={`translate(${toolPos.x}, ${toolPos.y}) rotate(-28)`}
                >
                  <path
                    d="M 0 0 L 8 -22 L 16 -18 L 6 4 Z"
                    fill="#F59E0B"
                    stroke="#78350F"
                    strokeWidth="1.4"
                  />
                  <path d="M 0 0 L 3 -8 L 7 -6 Z" fill="#1E293B" />
                  <rect
                    x="7"
                    y="-48"
                    width="10"
                    height="28"
                    rx="2"
                    transform="rotate(20 8 -22)"
                    fill="#FBBF24"
                    stroke="#78350F"
                    strokeWidth="1.4"
                  />
                </g>
              )}

              {/* Animated Scissors while cutting */}
              {phase === 'cut' && (
                <g
                  transform={`translate(${toolPos.x}, ${toolPos.y}) rotate(${toolPos.angle})`}
                >
                  {/* Upper Blade */}
                  <g
                    transform={`rotate(${snipOpen ? -16 : -2})`}
                    style={{ transition: 'transform 65ms linear' }}
                  >
                    <path
                      d="M -2 0 L 28 -5 L 26 2 L -2 2 Z"
                      fill="#E2E8F0"
                      stroke="#475569"
                      strokeWidth="1.4"
                    />
                    <ellipse
                      cx="-18"
                      cy="-8"
                      rx="11"
                      ry="7"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="4"
                    />
                  </g>
                  {/* Lower Blade */}
                  <g
                    transform={`rotate(${snipOpen ? 16 : 2})`}
                    style={{ transition: 'transform 65ms linear' }}
                  >
                    <path
                      d="M -2 0 L 28 5 L 26 -2 L -2 -2 Z"
                      fill="#CBD5E1"
                      stroke="#475569"
                      strokeWidth="1.4"
                    />
                    <ellipse
                      cx="-18"
                      cy="8"
                      rx="11"
                      ry="7"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="4"
                    />
                  </g>
                  <circle cx="0" cy="0" r="2.5" fill="#334155" />
                </g>
              )}
            </svg>
          )}

          {/* Subtle center crease line when revealed */}
          {phase === 'revealed' && (
            <svg
              viewBox="0 0 400 440"
              className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
            >
              <line
                x1="200"
                y1={currentShape.creaseTopY + 6}
                x2="200"
                y2={currentShape.creaseBottomY - 6}
                stroke="#CBD5E1"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
            </svg>
          )}
        </div>

        {/* Character Presence (no extra text/nameplates, strictly using required prompts) */}
        {phase === 'sway' && (
          <div className="pointer-events-none absolute bottom-2 left-4 hidden items-end gap-3 md:flex">
            <img
              src={oldManImg}
              alt=""
              className="h-44 w-auto object-contain drop-shadow-md"
            />
          </div>
        )}

        {phase === 'guess' && (
          <div className="pointer-events-none absolute bottom-2 left-4 hidden items-end gap-3 md:flex">
            <img
              src={shapeIndex % 2 === 0 ? girlStandImg : boyStandImg}
              alt=""
              className="h-40 w-auto object-contain drop-shadow-md"
            />
          </div>
        )}
      </div>

      {/* Bottom Prompt & Action Zone */}
      <div className="relative z-30 flex min-h-[104px] w-full max-w-2xl flex-col items-center justify-center gap-4">
        {phase === 'sway' && (
          <p className="animate-caption-fade-io text-center text-2xl font-bold tracking-wide text-stone-800 sm:text-3xl">
            这，是一张白纸
          </p>
        )}

        {phase === 'guess' && (
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
            <p className="text-center text-2xl font-bold tracking-wide text-stone-800 sm:text-3xl">
              猜猜，这是什么？
            </p>
            <button
              type="button"
              onClick={handleNext}
              className="cursor-pointer whitespace-nowrap rounded-xl bg-amber-600 px-7 py-3 text-lg font-semibold text-white shadow-md transition-all duration-150 hover:bg-amber-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              下一步
            </button>
          </div>
        )}

        {phase === 'revealed' && (
          <button
            type="button"
            onClick={handleNext}
            className="animate-envelope-pull cursor-pointer whitespace-nowrap rounded-xl bg-amber-600 px-8 py-3 text-lg font-semibold text-white shadow-md transition-all duration-150 hover:bg-amber-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            下一步
          </button>
        )}
      </div>
    </div>
  );
};
