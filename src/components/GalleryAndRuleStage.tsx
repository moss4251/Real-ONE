import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CRAFT_SHAPES } from '../data/craftShapes';
import { CraftShapeSvg } from './CraftShapeSvg';
import oldManImg from '../../assets/old.png';
import boy2Img from '../../assets/boy-2.png';
import girl2Img from '../../assets/girl-2.png';

type RulePhase =
  | 'gallery'
  | 'zooming'
  | 'rule_overlap'
  | 'rule_axis_shape'
  | 'rule_axis_crease';

interface GalleryAndRuleStageProps {
  onComplete: () => void;
}

export const GalleryAndRuleStage: React.FC<GalleryAndRuleStageProps> = ({
  onComplete,
}) => {
  const [phase, setPhase] = useState<RulePhase>('gallery');
  const [pickedIndex, setPickedIndex] = useState<number>(0);
  const [isFoldedDemo, setIsFoldedDemo] = useState<boolean>(false);

  // FLIP animation state for cross-page preserved element
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const targetStageRef = useRef<HTMLDivElement | null>(null);
  const [flipTransform, setFlipTransform] = useState<{
    dx: number;
    dy: number;
    scale: number;
  } | null>(null);
  const [flipActive, setFlipActive] = useState(false);

  const pickedShape = CRAFT_SHAPES[pickedIndex];

  // Auto toggle fold demonstration during rule_overlap so overlap is crystal clear
  useEffect(() => {
    if (phase !== 'rule_overlap') {
      setIsFoldedDemo(false);
      return;
    }
    const t1 = window.setTimeout(() => setIsFoldedDemo(true), 350);
    const interval = window.setInterval(() => {
      setIsFoldedDemo((prev) => !prev);
    }, 2400);
    return () => {
      window.clearTimeout(t1);
      window.clearInterval(interval);
    };
  }, [phase]);

  // Measure FLIP start -> end coordinates when transitioning from gallery -> zooming
  const startRectRef = useRef<DOMRect | null>(null);

  const handleGalleryNext = () => {
    const randomIdx = Math.floor(Math.random() * CRAFT_SHAPES.length);
    const sourceEl = itemRefs.current[randomIdx];
    startRectRef.current = sourceEl ? sourceEl.getBoundingClientRect() : null;
    setPickedIndex(randomIdx);
    setFlipActive(false);
    setPhase('zooming');
  };

  useLayoutEffect(() => {
    if (phase !== 'zooming') return;
    const startRect = startRectRef.current;
    const targetEl = targetStageRef.current;

    if (!startRect || !targetEl) {
      setPhase('rule_overlap');
      return;
    }

    const endRect = targetEl.getBoundingClientRect();
    const dx =
      startRect.left + startRect.width / 2 - (endRect.left + endRect.width / 2);
    const dy =
      startRect.top + startRect.height / 2 - (endRect.top + endRect.height / 2);
    const scale = Math.max(0.25, startRect.width / endRect.width);

    setFlipTransform({ dx, dy, scale });

    // Next frame: trigger slow-fast-slow FLIP transition to center stage
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlipActive(true);
      });
    });

    const timer = window.setTimeout(() => {
      setPhase('rule_overlap');
    }, 1250);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [phase]);

  const handleRuleNext = () => {
    if (phase === 'rule_overlap') {
      setPhase('rule_axis_shape');
    } else if (phase === 'rule_axis_shape') {
      setPhase('rule_axis_crease');
    } else if (phase === 'rule_axis_crease') {
      onComplete();
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6 py-6">
      {/* Gallery View (also stays fading out during zooming over 2s) */}
      {(phase === 'gallery' || phase === 'zooming') && (
        <div
          className={`flex h-full w-full max-w-5xl flex-col items-center justify-between transition-opacity duration-[2000ms] ease-in-out ${
            phase === 'zooming' ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <div className="flex flex-1 items-center justify-center w-full">
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 max-w-4xl">
              {CRAFT_SHAPES.map((shape, idx) => {
                const isPicked = phase === 'zooming' && idx === pickedIndex;
                return (
                  <div
                    key={shape.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    className={`flex items-center justify-center rounded-2xl bg-amber-50/40 p-3 shadow-sm ring-1 ring-stone-300/60 transition-opacity duration-300 w-[124px] sm:w-[152px] ${
                      isPicked ? 'opacity-0' : 'opacity-100'
                    }`}
                    style={{ aspectRatio: '400 / 440' }}
                  >
                    <CraftShapeSvg shape={shape} className="h-full w-full" />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-20 flex min-h-[100px] items-center justify-center gap-6">
            <img
              src={boy2Img}
              alt=""
              className="hidden h-28 w-auto object-contain drop-shadow md:block"
            />
            <p className="text-center text-2xl font-bold tracking-wide text-stone-800 sm:text-3xl">
              你发现了他们都有什么特点？
            </p>
            <button
              type="button"
              onClick={handleGalleryNext}
              className="cursor-pointer whitespace-nowrap rounded-xl bg-amber-600 px-7 py-3 text-lg font-semibold text-white shadow-md transition-all duration-150 hover:bg-amber-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              下一步
            </button>
          </div>
        </div>
      )}

      {/* Cross-Page Preserved Zoom & Rule Demonstration */}
      {phase !== 'gallery' && (
        <div className="absolute inset-0 flex flex-col items-center justify-between px-6 py-6">
          <div className="relative flex flex-1 w-full max-w-4xl items-center justify-center overflow-visible">
            {/* Target container for FLIP & zoom-in onto crease */}
            <div
              ref={targetStageRef}
              className="relative flex items-center justify-center w-[280px] sm:w-[330px]"
              style={{
                aspectRatio: '400 / 440',
                transform:
                  phase === 'zooming' && flipTransform && !flipActive
                    ? `translate(${flipTransform.dx}px, ${flipTransform.dy}px) scale(${flipTransform.scale})`
                    : phase === 'rule_axis_crease'
                    ? 'translate(0px, 0px) scale(1.65)'
                    : 'translate(0px, 0px) scale(1)',
                transition:
                  phase === 'zooming'
                    ? 'transform 1200ms cubic-bezier(0.45, 0, 0.55, 1)'
                    : 'transform 1100ms cubic-bezier(0.45, 0, 0.55, 1)',
              }}
            >
              {/* Soft spotlight halo behind red symmetry axis during rule_axis_crease */}
              {phase === 'rule_axis_crease' && (
                <div className="pointer-events-none absolute inset-y-4 left-1/2 w-10 -translate-x-1/2 rounded-full bg-rose-500/20 blur-md" />
              )}

              <CraftShapeSvg
                shape={pickedShape}
                showCrease={true}
                creaseRed={phase !== 'zooming'}
                creaseHighlight={phase === 'rule_axis_crease'}
                foldProgress={phase === 'rule_overlap' && isFoldedDemo ? 1 : 0}
                className={`h-full w-full transition-opacity duration-700 ${
                  phase === 'rule_axis_crease' ? 'opacity-95' : 'opacity-100'
                }`}
              />
            </div>

            {/* Character presence */}
            {phase !== 'zooming' && (
              <div className="pointer-events-none absolute bottom-2 left-4 hidden items-end md:flex">
                <img
                  src={phase === 'rule_overlap' ? girl2Img : oldManImg}
                  alt=""
                  className="h-40 w-auto object-contain drop-shadow-md"
                />
              </div>
            )}
          </div>

          {/* Caption & Next Button */}
          <div
            className={`relative z-30 flex min-h-[104px] flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6 transition-opacity duration-700 ${
              phase === 'zooming' ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          >
            {phase === 'rule_overlap' && (
              <p className="text-center text-2xl font-bold tracking-wide text-stone-800 sm:text-3xl">
                规律一：这些图片对折后都能有所重叠
              </p>
            )}

            {phase === 'rule_axis_shape' && (
              <p className="text-center text-2xl font-medium tracking-wide text-stone-700 sm:text-3xl">
                具有这种规律的图形就是
                <strong className="mx-1 font-black text-stone-950 underline decoration-rose-600 decoration-4 underline-offset-4">
                  轴对称图形
                </strong>
              </p>
            )}

            {phase === 'rule_axis_crease' && (
              <p className="text-center text-2xl font-bold tracking-wide text-stone-800 sm:text-3xl">
                折痕就是这个图形的“
                <span className="font-black text-rose-700">对称轴</span>”
              </p>
            )}

            <button
              type="button"
              onClick={handleRuleNext}
              className="cursor-pointer whitespace-nowrap rounded-xl bg-amber-600 px-7 py-3 text-lg font-semibold text-white shadow-md transition-all duration-150 hover:bg-amber-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              下一步
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
