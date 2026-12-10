import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Play, RotateCcw, Sparkles } from 'lucide-react';
import { playErrorSound, playPopSound, playSuccessSound } from '../utils/audio';

type ShapeKind = 'circle' | 'square' | 'triangle';

interface TopSlot {
  id: string;
  label: string;
  shape: ShapeKind;
  pin: { x: number; y: number } | null; // 0..100 SVG coords
  angle: number;
  elapsed: number;
  maxDuration: number;
  finished: boolean;
  offCenterRatio: number; // 0 (center) .. 1 (edge)
  fallDirection: number; // +1 or -1 for topple angle
}

const SHAPE_CENTER: Record<ShapeKind, { x: number; y: number }> = {
  circle: { x: 50, y: 50 },
  square: { x: 50, y: 50 },
  triangle: { x: 50, y: 60 },
};

const MAX_RADIUS: Record<ShapeKind, number> = {
  circle: 38,
  square: 36,
  triangle: 34,
};

// Ideal center durations: Circle = 10s, Square = 7s, Triangle = 5s
// Each shape uses a distinct decreasing function of normalized distance r from center
function computeSpinDuration(shape: ShapeKind, dist: number): { duration: number; ratio: number } {
  const r = Math.min(1, dist / MAX_RADIUS[shape]);
  if (shape === 'circle') {
    // Power-law decay from 10.0s
    const d = 10.0 * Math.pow(1 - r * 0.91, 1.35);
    return { duration: Math.max(0.9, Number(d.toFixed(2))), ratio: r };
  }
  if (shape === 'square') {
    // Exponential decay from 7.0s
    const d = 7.0 * Math.exp(-2.25 * r);
    return { duration: Math.max(0.75, Number(d.toFixed(2))), ratio: r };
  }
  // Inverse-square decay from 5.0s
  const d = 5.0 / (1 + 5.2 * r * r);
  return { duration: Math.max(0.7, Number(d.toFixed(2))), ratio: r };
}

function isPointInsideShape(shape: ShapeKind, x: number, y: number): boolean {
  if (shape === 'circle') {
    return Math.hypot(x - 50, y - 50) <= 40;
  }
  if (shape === 'square') {
    return x >= 14 && x <= 86 && y >= 14 && y <= 86;
  }
  const ax = 50, ay = 14;
  const bx = 14, by = 83;
  const cx = 86, cy = 83;
  const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
  const l1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / det;
  const l2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / det;
  const l3 = 1 - l1 - l2;
  return l1 >= 0.04 && l2 >= 0.04 && l3 >= 0.04;
}

function createCompare1Slots(): TopSlot[] {
  return [
    { id: 'c1', label: '圆形纸片', shape: 'circle', pin: null, angle: 0, elapsed: 0, maxDuration: 10, finished: false, offCenterRatio: 0, fallDirection: 1 },
    { id: 's1', label: '正方形纸片', shape: 'square', pin: null, angle: 0, elapsed: 0, maxDuration: 7, finished: false, offCenterRatio: 0, fallDirection: -1 },
    { id: 't1', label: '三角形纸片', shape: 'triangle', pin: null, angle: 0, elapsed: 0, maxDuration: 5, finished: false, offCenterRatio: 0, fallDirection: 1 },
  ];
}

function createCompare2Slots(shape: ShapeKind): TopSlot[] {
  const name = shape === 'circle' ? '圆形' : shape === 'square' ? '正方形' : '三角形';
  const base = shape === 'circle' ? 10 : shape === 'square' ? 7 : 5;
  return [
    { id: 'p1', label: `${name} 1号`, shape, pin: null, angle: 0, elapsed: 0, maxDuration: base, finished: false, offCenterRatio: 0, fallDirection: 1 },
    { id: 'p2', label: `${name} 2号`, shape, pin: null, angle: 0, elapsed: 0, maxDuration: base, finished: false, offCenterRatio: 0, fallDirection: -1 },
    { id: 'p3', label: `${name} 3号`, shape, pin: null, angle: 0, elapsed: 0, maxDuration: base, finished: false, offCenterRatio: 0, fallDirection: 1 },
  ];
}

const MatchstickIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg width="56" height="16" viewBox="0 0 56 16" className={className} aria-hidden="true">
    <rect x="2" y="5.5" width="42" height="5" rx="2" fill="#E3B778" stroke="#9A6B32" strokeWidth="1.2" />
    <ellipse cx="47" cy="8" rx="6.5" ry="5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.2" />
    <ellipse cx="48.5" cy="6.5" rx="2" ry="1.2" fill="#FCA5A5" opacity="0.7" />
  </svg>
);

export const Page4SpinningTop: React.FC = () => {
  const [mode, setMode] = useState<'compare1' | 'compare2' | 'summary'>('compare1');
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [completedTrials, setCompletedTrials] = useState<boolean[]>([false, false, false]);

  const [slots, setSlots] = useState<TopSlot[]>(() => createCompare1Slots());
  const [hasSpun, setHasSpun] = useState<boolean>(false);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [compare1Done, setCompare1Done] = useState<boolean>(false);
  const [compare2Done, setCompare2Done] = useState<boolean>(false);
  const [hintMsg, setHintMsg] = useState<string>('');

  const rafRef = useRef<number | null>(null);
  const spinStartTimeRef = useRef<number>(0);
  const spinTargetsRef = useRef<{ id: string; maxDuration: number }[]>([]);

  const trialShapes: ShapeKind[] = ['circle', 'square', 'triangle'];

  const stopAnim = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopAnim();
  }, []);

  const handleSvgClick = (slotId: string, e: React.MouseEvent<SVGSVGElement>) => {
    if (isSpinning) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const targetSlot = slots.find((s) => s.id === slotId);
    if (!targetSlot) return;

    if (!isPointInsideShape(targetSlot.shape, x, y)) {
      setHintMsg('请点击纸片内部来扎入火柴棍！');
      playErrorSound();
      return;
    }

    setHintMsg('');
    setHasSpun(false);
    playPopSound(580);
    setSlots((prev) =>
      prev.map((s) =>
        s.id === slotId
          ? { ...s, pin: { x, y }, angle: 0, elapsed: 0, finished: false }
          : s
      )
    );
  };

  const handleQuickCenterAll = () => {
    if (isSpinning) return;
    playPopSound(600);
    setHintMsg('');
    setHasSpun(false);
    if (mode === 'compare1') {
      setSlots((prev) =>
        prev.map((s) => ({
          ...s,
          pin: { ...SHAPE_CENTER[s.shape] },
          angle: 0,
          elapsed: 0,
          finished: false,
        }))
      );
    } else {
      const shape = trialShapes[trialIndex];
      const c = SHAPE_CENTER[shape];
      const offsets = [
        { x: c.x, y: c.y },
        { x: c.x + 12, y: c.y + 6 },
        { x: c.x - 21, y: c.y + 12 },
      ];
      setSlots((prev) =>
        prev.map((s, idx) => ({
          ...s,
          pin: offsets[idx],
          angle: 0,
          elapsed: 0,
          finished: false,
        }))
      );
    }
  };

  const startSpin = () => {
    if (isSpinning) return;
    if (slots.some((s) => !s.pin)) {
      setHintMsg('请先点击三张纸片内部，扎上火柴棍！');
      playErrorSound();
      return;
    }
    stopAnim();
    setHintMsg('');
    playPopSound(660);

    const prepared = slots.map((s, idx) => {
      const c = SHAPE_CENTER[s.shape];
      const dist = s.pin ? Math.hypot(s.pin.x - c.x, s.pin.y - c.y) : 0;
      const { duration, ratio } = computeSpinDuration(s.shape, dist);
      return {
        ...s,
        angle: 0,
        elapsed: 0,
        maxDuration: duration,
        finished: false,
        offCenterRatio: ratio,
        fallDirection: idx % 2 === 0 ? 1 : -1,
      };
    });

    spinTargetsRef.current = prepared.map((p) => ({ id: p.id, maxDuration: p.maxDuration }));
    spinStartTimeRef.current = performance.now();

    setSlots(prepared);
    setHasSpun(true);
    setIsSpinning(true);

    const tick = (now: number) => {
      const elapsedGlobal = Math.max(0, (now - spinStartTimeRef.current) / 1000);
      const allDone = spinTargetsRef.current.every((t) => elapsedGlobal >= t.maxDuration);

      setSlots((prev) =>
        prev.map((s) => {
          const t = Math.min(s.maxDuration, elapsedGlobal);
          const progress = s.maxDuration > 0 ? t / s.maxDuration : 1;
          // Analytical integral of angular velocity: v(t) = 1080 * (1 - progress)^0.72 deg/s
          const angle = ((1080 * s.maxDuration) / 1.72) * (1 - Math.pow(1 - progress, 1.72));
          const done = elapsedGlobal >= s.maxDuration;
          return {
            ...s,
            elapsed: t,
            angle,
            finished: done,
          };
        })
      );

      if (!allDone) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setIsSpinning(false);
        playSuccessSound();
        if (mode === 'compare1') {
          setCompare1Done(true);
        } else if (mode === 'compare2') {
          setCompletedTrials((prev) => {
            const next = [...prev];
            next[trialIndex] = true;
            if (next.every(Boolean)) {
              setCompare2Done(true);
            }
            return next;
          });
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const switchMode = (nextMode: 'compare1' | 'compare2' | 'summary') => {
    stopAnim();
    setIsSpinning(false);
    setHasSpun(false);
    setHintMsg('');
    playPopSound(540);
    setMode(nextMode);
    if (nextMode === 'compare1') {
      setSlots(createCompare1Slots());
    } else if (nextMode === 'compare2') {
      setTrialIndex(0);
      setSlots(createCompare2Slots(trialShapes[0]));
    }
  };

  const selectTrial = (idx: number) => {
    stopAnim();
    setIsSpinning(false);
    setHasSpun(false);
    setHintMsg('');
    playPopSound(540);
    setTrialIndex(idx);
    setSlots(createCompare2Slots(trialShapes[idx]));
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 lg:p-6">
      {/* Top Question Banner & Matchstick Supply */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg sm:text-xl font-bold text-slate-900">
          用不同形状的纸板做陀螺，你认为火柴棍扎在哪里陀螺转得最稳？
        </p>

        <div className="flex items-center gap-2 bg-amber-50/80 border border-amber-200/80 px-3.5 py-2 rounded-2xl shrink-0">
          <div className="flex flex-col -space-y-1">
            <MatchstickIcon />
            <MatchstickIcon className="-translate-x-1" />
          </div>
          <span className="text-sm font-bold text-amber-900">火柴棍</span>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-2xl">
          <button
            type="button"
            onClick={() => switchMode('compare1')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              mode === 'compare1'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            第一次比较：不同图形
          </button>
          <button
            type="button"
            onClick={() => switchMode('compare2')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              mode === 'compare2'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            第二次比较：相同图形（3次）
          </button>
          <button
            type="button"
            onClick={() => switchMode('summary')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              mode === 'summary'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            旋转现象与特点
          </button>
        </div>

        {mode === 'compare2' && (
          <div className="flex items-center gap-1.5">
            {['第1次：圆形', '第2次：正方形', '第3次：三角形'].map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => selectTrial(idx)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                  trialIndex === idx
                    ? 'bg-sky-600 text-white border-sky-600'
                    : completedTrials[idx]
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {completedTrials[idx] && <Check className="w-3.5 h-3.5" />}
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content Stage */}
      {mode !== 'summary' ? (
        <div className="flex-1 flex flex-col gap-4 justify-between">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 flex-1">
            {slots.map((slot) => {
              const center = SHAPE_CENTER[slot.shape];
              const px = slot.pin ? slot.pin.x : center.x;
              const py = slot.pin ? slot.pin.y : center.y;
              const progress = slot.maxDuration > 0 ? slot.elapsed / slot.maxDuration : 0;

              // Dynamic 3D tilt & topple physics:
              // - Before spinning: flat 0deg top-down for accurate clicking
              // - During spin: upright tilted 3D spinning perspective + growing precession sway as it slows or when off-center
              // - Finished: toppled sideways flat onto the tabletop!
              let stageTransform = 'perspective(580px) rotateX(0deg) rotateZ(0deg)';
              let shadowScale = 1;
              let shadowShiftX = 0;

              if (hasSpun) {
                if (slot.finished) {
                  // Toppled onto the table!
                  const fallRoll = slot.fallDirection * 24;
                  stageTransform = `perspective(580px) rotateX(68deg) rotateY(${slot.fallDirection * 18}deg) rotateZ(${fallRoll}deg) translateY(18px)`;
                  shadowScale = 1.15;
                  shadowShiftX = slot.fallDirection * 12;
                } else {
                  // Spinning upright with precession wobble proportional to off-center + deceleration
                  const decelBoost = progress > 0.65 ? ((progress - 0.65) / 0.35) * 18 : 0;
                  const offCenterAmp = slot.offCenterRatio * 14;
                  const wobbleAmp = 3 + offCenterAmp + decelBoost;
                  const wobblePhase = slot.elapsed * 11;
                  const tiltY = Math.sin(wobblePhase) * wobbleAmp;
                  const tiltX = 44 + Math.cos(wobblePhase) * (wobbleAmp * 0.45);
                  stageTransform = `perspective(580px) rotateX(${tiltX.toFixed(1)}deg) rotateY(${tiltY.toFixed(1)}deg)`;
                  shadowScale = 0.85;
                  shadowShiftX = Math.sin(wobblePhase) * (wobbleAmp * 0.5);
                }
              }

              return (
                <div
                  key={slot.id}
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 flex flex-col items-center justify-between gap-2 relative overflow-hidden"
                >
                  {/* Header: Shape name & live timer */}
                  <div className="w-full flex items-center justify-between">
                    <span className="text-base font-bold text-slate-800">{slot.label}</span>
                    <span
                      className={`text-sm font-bold font-math ${
                        slot.finished
                          ? 'text-rose-600'
                          : hasSpun
                          ? 'text-sky-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {hasSpun
                        ? slot.finished
                          ? `已倒地 · ${slot.elapsed.toFixed(1)}s`
                          : `旋转中 · ${slot.elapsed.toFixed(1)}s`
                        : '点击扎火柴'}
                    </span>
                  </div>

                  {/* 3D Tabletop Stage */}
                  <div className="relative w-52 h-52 flex items-center justify-center">
                    {/* Tabletop Shadow */}
                    {hasSpun && (
                      <div
                        className="absolute bottom-4 w-32 h-6 rounded-full bg-slate-900/12 blur-[3px] pointer-events-none transition-all duration-300"
                        style={{
                          transform: `translateX(${shadowShiftX}px) scale(${shadowScale})`,
                        }}
                      />
                    )}

                    {/* Tilting/Spinning Top Wrapper */}
                    <div
                      className="w-44 h-44 flex items-center justify-center"
                      style={{
                        transform: stageTransform,
                        transition: slot.finished
                          ? 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)'
                          : !hasSpun
                          ? 'transform 300ms ease'
                          : 'none',
                      }}
                    >
                      <svg
                        viewBox="0 0 100 100"
                        onClick={(e) => handleSvgClick(slot.id, e)}
                        className={`w-full h-full overflow-visible ${
                          isSpinning ? 'cursor-default' : 'cursor-crosshair'
                        }`}
                      >
                        {/* Native SVG rotation transform around exact matchstick pierce point (px, py) */}
                        <g transform={`rotate(${slot.angle.toFixed(1)} ${px} ${py})`}>
                          {slot.shape === 'circle' && (
                            <g>
                              <circle
                                cx="50"
                                cy="50"
                                r="40"
                                fill="#FEF3C7"
                                stroke="#D97706"
                                strokeWidth="2.5"
                              />
                              {/* Vivid rotating sectors so spin is crystal clear */}
                              <path d="M50 50 L50 10 A40 40 0 0 1 90 50 Z" fill="#F59E0B" opacity="0.55" />
                              <path d="M50 50 L50 90 A40 40 0 0 1 10 50 Z" fill="#FBBF24" opacity="0.55" />
                              <line x1="50" y1="10" x2="50" y2="90" stroke="#B45309" strokeWidth="1.5" />
                              <line x1="10" y1="50" x2="90" y2="50" stroke="#B45309" strokeWidth="1.5" />
                              <circle cx="50" cy="20" r="3.5" fill="#DC2626" />
                            </g>
                          )}

                          {slot.shape === 'square' && (
                            <g>
                              <rect
                                x="14"
                                y="14"
                                width="72"
                                height="72"
                                rx="4"
                                fill="#E0F2FE"
                                stroke="#0284C7"
                                strokeWidth="2.5"
                              />
                              <path d="M50 14 L86 14 L86 50 L50 50 Z" fill="#38BDF8" opacity="0.4" />
                              <path d="M14 50 L50 50 L50 86 L14 86 Z" fill="#7DD3FC" opacity="0.4" />
                              <circle cx="50" cy="23" r="3.5" fill="#DC2626" />
                            </g>
                          )}

                          {slot.shape === 'triangle' && (
                            <g>
                              <path
                                d="M50 14 L14 83 L86 83 Z"
                                fill="#FCE7F3"
                                stroke="#DB2777"
                                strokeWidth="2.5"
                                strokeLinejoin="round"
                              />
                              <path d="M50 14 L50 60 L86 83 Z" fill="#F472B6" opacity="0.42" />
                              <circle cx="50" cy="28" r="3.5" fill="#DC2626" />
                            </g>
                          )}

                          {/* Center guide mark */}
                          <circle cx={center.x} cy={center.y} r="2.2" fill="#475569" opacity="0.55" />

                          {/* Matchstick pierced at user point */}
                          {slot.pin && (
                            <g>
                              <circle cx={slot.pin.x} cy={slot.pin.y} r="4.5" fill="#78350F" opacity="0.3" />
                              <line
                                x1={slot.pin.x}
                                y1={slot.pin.y}
                                x2={slot.pin.x + 5}
                                y2={slot.pin.y - 28}
                                stroke="#C28E4E"
                                strokeWidth="4"
                                strokeLinecap="round"
                              />
                              <circle
                                cx={slot.pin.x + 5.5}
                                cy={slot.pin.y - 29}
                                r="4.5"
                                fill="#DC2626"
                                stroke="#7F1D1D"
                                strokeWidth="1"
                              />
                              <circle cx={slot.pin.x} cy={slot.pin.y} r="2.5" fill="#92400E" />
                            </g>
                          )}
                        </g>
                      </svg>
                    </div>
                  </div>

                  {/* Position & Remaining Progress Bar */}
                  <div className="w-full flex flex-col items-center gap-1.5">
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-100 ${
                          slot.finished ? 'bg-rose-400' : 'bg-sky-500'
                        }`}
                        style={{
                          width: hasSpun
                            ? `${Math.max(0, 100 - progress * 100).toFixed(1)}%`
                            : '0%',
                        }}
                      />
                    </div>
                    <div className="text-xs font-semibold text-slate-600 h-5 flex items-center">
                      {slot.pin ? (
                        Math.hypot(slot.pin.x - center.x, slot.pin.y - center.y) <= 5 ? (
                          <span className="text-emerald-700">扎在中心位置</span>
                        ) : (
                          <span className="text-amber-700">扎在偏离中心位置</span>
                        )
                      ) : (
                        <span className="text-slate-400">未扎入火柴棍</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Controls & Conclusions Bar */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={startSpin}
                  disabled={isSpinning}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-bold hover:bg-sky-700 disabled:opacity-50 active:scale-95 transition-all cursor-pointer whitespace-nowrap shadow-xs"
                >
                  <Play className="w-4 h-4" />
                  同时旋转比较
                </button>

                <button
                  type="button"
                  onClick={handleQuickCenterAll}
                  disabled={isSpinning}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-sm font-semibold hover:bg-amber-100 disabled:opacity-50 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  {mode === 'compare1' ? '全部扎在中心' : '摆成不同位置'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopAnim();
                    setIsSpinning(false);
                    setHasSpun(false);
                    setHintMsg('');
                    playPopSound(440);
                    setSlots(
                      mode === 'compare1'
                        ? createCompare1Slots()
                        : createCompare2Slots(trialShapes[trialIndex])
                    );
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  重置
                </button>

                {hintMsg && <span className="text-sm font-semibold text-rose-600">{hintMsg}</span>}
              </div>

              {mode === 'compare1' && compare1Done && (
                <button
                  type="button"
                  onClick={() => switchMode('compare2')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                >
                  进入第二次比较
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {mode === 'compare2' && trialIndex < 2 && completedTrials[trialIndex] && (
                <button
                  type="button"
                  onClick={() => selectTrial(trialIndex + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                >
                  下一次图形对比
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {mode === 'compare2' && compare2Done && (
                <button
                  type="button"
                  onClick={() => switchMode('summary')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                >
                  查看旋转结论
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {mode === 'compare1' && compare1Done && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm sm:text-base font-semibold flex items-center gap-2 animate-envelope-in">
                <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  结论一：不同图形都在中心位置时，圆形转得最久（10秒），正方形其次（7秒），三角形最短（5秒）。
                </span>
              </div>
            )}

            {mode === 'compare2' && compare2Done && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm sm:text-base font-semibold flex items-center gap-2 animate-envelope-in">
                <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  结论二：相同图形在不同位置时，扎在中心位置的陀螺转得最久、最稳。
                </span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 lg:p-8 flex flex-col justify-center gap-5 animate-envelope-in">
          <div className="p-5 rounded-2xl bg-emerald-50/75 border border-emerald-200 text-slate-900 text-base sm:text-lg font-semibold leading-relaxed">
            1. 相同位置（中心）比不同图形：圆形转得最久（10秒），正方形其次（7秒），三角形最短（5秒）。
            <br />
            2. 相同图形比不同位置：扎在中心位置转得最久、最稳，越偏离中心越容易倾斜倒地。
          </div>

          <div className="p-6 rounded-2xl bg-sky-50 border border-sky-200 text-slate-900 text-lg sm:text-xl font-bold leading-relaxed">
            像陀螺这样，绕着一个轴或一个点进行圆周运动的现象就是旋转。
          </div>

          <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-slate-900 text-lg sm:text-xl font-bold leading-relaxed">
            旋转的特点：物体在转动时，形状、大小不变，位置和自身方向发生了改变。
          </div>
        </div>
      )}
    </div>
  );
};
