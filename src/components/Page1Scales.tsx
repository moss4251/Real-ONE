import React, { useState } from 'react';
import { RefreshCw, RotateCcw, Check, Sparkles, X } from 'lucide-react';
import { playPopSound, playSuccessSound, playErrorSound } from '../utils/audio';

interface ScaleProblem {
  id: number;
  circlesPerTriangle: number; // k1 (default 7)
  trianglesPerSquare: number; // k2 (default 7)
  targetTrianglesCount: number; // default 2
}

const INITIAL_PROBLEM: ScaleProblem = {
  id: 1,
  circlesPerTriangle: 7,
  trianglesPerSquare: 7,
  targetTrianglesCount: 2,
};

function generateRandomProblem(prevId: number): ScaleProblem {
  const choices = [3, 4, 5, 6, 7, 8, 9];
  const k1 = choices[Math.floor(Math.random() * choices.length)];
  const k2 = choices[Math.floor(Math.random() * choices.length)];
  const targetTrianglesCount = [2, 3, 4][Math.floor(Math.random() * 3)];
  return {
    id: prevId + 1,
    circlesPerTriangle: k1,
    trianglesPerSquare: k2,
    targetTrianglesCount,
  };
}

// Crisp SVG shapes
const CircleToken: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="#F43F5E" stroke="#BE123C" strokeWidth="2" />
    <circle cx="9" cy="8.5" r="2.2" fill="#FFE4E6" opacity="0.7" />
  </svg>
);

const TriangleToken: React.FC<{ size?: number; className?: string }> = ({ size = 26, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" className={className} aria-hidden="true">
    <path
      d="M14 3.5 L25 23.5 L3 23.5 Z"
      fill="#F59E0B"
      stroke="#B45309"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M14 8.5 L18 16 L11.5 16 Z" fill="#FEF3C7" opacity="0.45" />
  </svg>
);

const SquareToken: React.FC<{ size?: number; className?: string }> = ({ size = 28, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" className={className} aria-hidden="true">
    <rect x="4" y="4" width="20" height="20" rx="3.5" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
    <rect x="7.5" y="7.5" width="6" height="6" rx="1.5" fill="#E0F2FE" opacity="0.55" />
  </svg>
);

interface BalanceScaleVisualProps {
  tiltDeg: number; // negative tilts left down, positive tilts right down, 0 is balanced
  leftContent: React.ReactNode;
  rightContent: React.ReactNode;
  isBalanced: boolean;
  compact?: boolean;
}

const BalanceScaleVisual: React.FC<BalanceScaleVisualProps> = ({
  tiltDeg,
  leftContent,
  rightContent,
  isBalanced,
  compact = false,
}) => {
  const beamWidth = compact ? 320 : 380;
  const panOffset = compact ? 116 : 138;

  return (
    <div className="relative flex flex-col items-center select-none" style={{ width: beamWidth + 40 }}>
      {/* Balance Beam */}
      <div
        className="relative flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          width: beamWidth,
          height: compact ? 105 : 124,
          transform: `rotate(${tiltDeg}deg)`,
          transformOrigin: '50% 82%',
        }}
      >
        {/* Horizontal Bar */}
        <div
          className="absolute bottom-3 h-2.5 rounded-full bg-slate-700 shadow-sm"
          style={{ width: beamWidth - 28 }}
        />
        {/* Center Pivot Pin */}
        <div
          className={`absolute bottom-1.5 w-5 h-5 rounded-full border-2 border-slate-800 transition-colors ${
            isBalanced ? 'bg-emerald-400' : 'bg-amber-300'
          }`}
        />

        {/* Left Pan */}
        <div
          className="absolute bottom-4 flex flex-col items-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            left: '50%',
            marginLeft: -panOffset - 68,
            width: 136,
            transform: `rotate(${-tiltDeg}deg)`,
            transformOrigin: '50% 100%',
          }}
        >
          <div className="min-h-[54px] w-full flex flex-wrap items-end justify-center gap-1 pb-1.5 px-1.5">
            {leftContent}
          </div>
          <div className="w-full h-3 rounded-b-full bg-amber-700/90 border-t-2 border-amber-900 shadow-sm" />
          <div className="w-1.5 h-3.5 bg-slate-600" />
        </div>

        {/* Right Pan */}
        <div
          className="absolute bottom-4 flex flex-col items-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            left: '50%',
            marginLeft: panOffset - 68,
            width: 136,
            transform: `rotate(${-tiltDeg}deg)`,
            transformOrigin: '50% 100%',
          }}
        >
          <div className="min-h-[54px] w-full flex flex-wrap items-end justify-center gap-1 pb-1.5 px-1.5">
            {rightContent}
          </div>
          <div className="w-full h-3 rounded-b-full bg-amber-700/90 border-t-2 border-amber-900 shadow-sm" />
          <div className="w-1.5 h-3.5 bg-slate-600" />
        </div>
      </div>

      {/* Fulcrum Stand Base */}
      <div className="-mt-3 flex flex-col items-center">
        <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-b-[26px] border-l-transparent border-r-transparent border-b-slate-700" />
        <div className="w-28 h-2.5 rounded-full bg-slate-800 shadow-sm" />
      </div>
    </div>
  );
};

export const Page1Scales: React.FC = () => {
  const [problem, setProblem] = useState<ScaleProblem>(INITIAL_PROBLEM);
  const [problemPhase, setProblemPhase] = useState<'idle' | 'exiting' | 'entering'>('idle');
  const [cloudMode, setCloudMode] = useState<'none' | 'triangle' | 'square'>('none');
  const [cloudExiting, setCloudExiting] = useState(false);

  // Interactive workbench state
  const [activeTarget, setActiveTarget] = useState<'square' | 'triangles'>('square');
  const [placedCircles, setPlacedCircles] = useState<number>(0);
  const [placedTriangles, setPlacedTriangles] = useState<number>(0);

  // Equation answers
  const [ans1, setAns1] = useState<string>('');
  const [ans2, setAns2] = useState<string>('');
  const [checkState, setCheckState] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Progressive reveal: 信息 / 题目 / 操作
  const [showInfo, setShowInfo] = useState<boolean>(true);
  const [showQuestion, setShowQuestion] = useState<boolean>(false);
  const [showOperate, setShowOperate] = useState<boolean>(false);

  const k1 = problem.circlesPerTriangle;
  const k2 = problem.trianglesPerSquare;
  const targetN = problem.targetTrianglesCount;

  const expected1 = k1 * k2; // 1 square = k1*k2 circles
  const expected2 = targetN * k1; // targetN triangles = targetN*k1 circles

  const targetWeightInCircles = activeTarget === 'square' ? expected1 : expected2;
  const currentWeightInCircles = placedCircles + placedTriangles * k1;
  const diff = currentWeightInCircles - targetWeightInCircles;

  let workbenchTilt = 0;
  if (diff < 0) {
    workbenchTilt = Math.max(-13, (diff / targetWeightInCircles) * 14);
  } else if (diff > 0) {
    workbenchTilt = Math.min(13, (diff / targetWeightInCircles) * 14);
  }
  const workbenchBalanced = diff === 0;

  const openCloud = (type: 'triangle' | 'square') => {
    playPopSound(type === 'triangle' ? 560 : 480);
    if (cloudMode === type) {
      closeCloud();
      return;
    }
    setCloudExiting(false);
    setCloudMode(type);
  };

  const closeCloud = () => {
    setCloudExiting(true);
    setTimeout(() => {
      setCloudMode('none');
      setCloudExiting(false);
    }, 360);
  };

  const handleAddCircles = (count: number) => {
    const nextTotal = currentWeightInCircles + count;
    if (nextTotal > targetWeightInCircles + k1 * 3) {
      playErrorSound();
      return;
    }
    setPlacedCircles((c) => c + count);
    if (nextTotal === targetWeightInCircles) {
      playSuccessSound();
    } else {
      playPopSound(count > 1 ? 640 : 520);
    }
  };

  const handleAddTriangle = () => {
    const nextTotal = currentWeightInCircles + k1;
    if (nextTotal > targetWeightInCircles + k1 * 3) {
      playErrorSound();
      return;
    }
    setPlacedTriangles((t) => t + 1);
    if (nextTotal === targetWeightInCircles) {
      playSuccessSound();
    } else {
      playPopSound(590);
    }
  };

  const handleExpandTrianglesToCircles = () => {
    if (placedTriangles === 0) return;
    playPopSound(680);
    setPlacedCircles((c) => c + placedTriangles * k1);
    setPlacedTriangles(0);
  };

  const handleResetPan = () => {
    playPopSound(400);
    setPlacedCircles(0);
    setPlacedTriangles(0);
  };

  const handleSwitchTarget = (target: 'square' | 'triangles') => {
    playPopSound(500);
    setActiveTarget(target);
    setPlacedCircles(0);
    setPlacedTriangles(0);
  };

  const handleCheck = () => {
    const v1 = parseInt(ans1.trim(), 10);
    const v2 = parseInt(ans2.trim(), 10);
    if (v1 === expected1 && v2 === expected2) {
      setCheckState('correct');
      playSuccessSound();
    } else {
      setCheckState('wrong');
      playErrorSound();
    }
  };

  const handleNextRandom = () => {
    playPopSound(540);
    setProblemPhase('exiting');
    setTimeout(() => {
      setProblem((prev) => generateRandomProblem(prev.id));
      setPlacedCircles(0);
      setPlacedTriangles(0);
      setAns1('');
      setAns2('');
      setCheckState('idle');
      setCloudMode('none');
      setProblemPhase('entering');
      setTimeout(() => setProblemPhase('idle'), 450);
    }, 420);
  };

  const phaseClass =
    problemPhase === 'exiting'
      ? 'animate-dash-exit-left'
      : problemPhase === 'entering'
      ? 'animate-slide-in-right'
      : '';

  return (
    <div className={`w-full h-full flex flex-col gap-4 p-4 lg:p-6 ${phaseClass}`}>
      {/* Click-to-reveal stage controls: 信息 / 题目 / 操作 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 p-1.5 bg-slate-200/75 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              playPopSound(520);
              setShowInfo((v) => !v);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              showInfo
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            信息
          </button>
          <button
            type="button"
            onClick={() => {
              playPopSound(560);
              setShowQuestion((v) => !v);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              showQuestion
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            题目
          </button>
          <button
            type="button"
            onClick={() => {
              playPopSound(600);
              setShowOperate((v) => !v);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              showOperate
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            操作
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 items-stretch justify-center">
        {/* Left Column: 信息 (Two Reference Balanced Scales + Thought Cloud) */}
        {showInfo && (
          <div className="flex-1 max-w-2xl mx-auto w-full flex flex-col justify-between bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 relative overflow-hidden animate-envelope-in">
            <div className="flex flex-col items-center gap-4 my-auto">
          {/* Scale 1: k1 circles = 1 triangle */}
          <div className="w-full flex flex-col items-center py-2 border-b border-slate-100">
            <BalanceScaleVisual
              tiltDeg={0}
              isBalanced={true}
              compact
              leftContent={
                <div className="flex flex-wrap justify-center gap-1 max-w-[120px]">
                  {Array.from({ length: k1 }).map((_, idx) => (
                    <CircleToken key={idx} size={18} />
                  ))}
                </div>
              }
              rightContent={
                <button
                  type="button"
                  onClick={() => openCloud('triangle')}
                  className="group relative p-1.5 rounded-xl hover:bg-amber-50 active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
                  title="点击查看浮想云"
                >
                  <TriangleToken size={34} className="group-hover:scale-110 transition-transform" />
                </button>
              }
            />
          </div>

          {/* Scale 2: k2 triangles = 1 square */}
          <div className="w-full flex flex-col items-center py-2">
            <BalanceScaleVisual
              tiltDeg={0}
              isBalanced={true}
              compact
              leftContent={
                <div className="flex flex-wrap justify-center gap-1 max-w-[126px]">
                  {Array.from({ length: k2 }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => openCloud('triangle')}
                      className="hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                    >
                      <TriangleToken size={21} />
                    </button>
                  ))}
                </div>
              }
              rightContent={
                <button
                  type="button"
                  onClick={() => openCloud('square')}
                  className="group relative p-1.5 rounded-xl hover:bg-sky-50 active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-500"
                  title="点击查看浮想云"
                >
                  <SquareToken size={34} className="group-hover:scale-110 transition-transform" />
                </button>
              }
            />
          </div>
        </div>

        {/* Thought Cloud Bubble (浮想云框) */}
        {cloudMode !== 'none' && (
          <div
            className={`absolute inset-x-4 bottom-4 z-20 ${
              cloudExiting ? 'animate-dash-exit-left' : 'animate-envelope-in'
            }`}
          >
            <div className="relative bg-white/95 backdrop-blur-md border-2 border-sky-200 rounded-[28px] shadow-xl p-4 flex items-center justify-between gap-4">
              {/* Cloud bumps */}
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2 shrink-0">
                  {cloudMode === 'triangle' ? (
                    <button
                      type="button"
                      onClick={() => openCloud('triangle')}
                      className="cursor-pointer"
                    >
                      <TriangleToken size={34} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openCloud('square')}
                      className="cursor-pointer"
                    >
                      <SquareToken size={34} />
                    </button>
                  )}
                  <span className="text-xl font-bold text-slate-700 font-math">=</span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 bg-slate-50 px-3 py-2 rounded-2xl border border-slate-200/80">
                  {cloudMode === 'triangle'
                    ? Array.from({ length: k1 }).map((_, i) => <CircleToken key={i} size={22} />)
                    : Array.from({ length: k2 }).map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => openCloud('triangle')}
                          className="hover:scale-110 transition-transform cursor-pointer"
                        >
                          <TriangleToken size={24} />
                        </button>
                      ))}
                </div>

                {cloudMode === 'square' && (
                  <span className="text-sm font-semibold text-sky-700 font-math">
                    ({k2} × {k1} = {expected1} 个⭕)
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={closeCloud}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer shrink-0"
                aria-label="关闭"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
          </div>
        )}

      {/* Right Column: 题目 + 操作 */}
      {(showQuestion || showOperate) && (
      <div className="flex-[1.15] max-w-2xl mx-auto w-full flex flex-col gap-5 justify-between">
        {/* Equations Card: 题目 */}
        {showQuestion && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 flex flex-col gap-4 animate-envelope-in">
          <div className="flex flex-col gap-3.5">
            {/* Equation 1 */}
            <div className="flex flex-wrap items-center gap-2.5 text-lg sm:text-xl font-semibold text-slate-800">
              <span className="font-math">1个</span>
              <button
                type="button"
                onClick={() => openCloud('square')}
                className="hover:scale-110 transition-transform cursor-pointer"
              >
                <SquareToken size={28} />
              </button>
              <span className="font-math">=</span>
              <span className="inline-flex items-center gap-1">
                <span>（</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={ans1}
                  onChange={(e) => {
                    setAns1(e.target.value);
                    setCheckState('idle');
                  }}
                  className="w-16 h-10 text-center font-math text-lg font-bold rounded-xl border-2 border-slate-300 focus:border-sky-500 focus:outline-none bg-slate-50"
                />
                <span>）</span>
              </span>
              <span className="font-math">个</span>
              <CircleToken size={22} />
            </div>

            {/* Equation 2 */}
            <div className="flex flex-wrap items-center gap-2.5 text-lg sm:text-xl font-semibold text-slate-800">
              <span className="font-math">{targetN}个</span>
              <button
                type="button"
                onClick={() => openCloud('triangle')}
                className="hover:scale-110 transition-transform cursor-pointer"
              >
                <TriangleToken size={28} />
              </button>
              <span className="font-math">=</span>
              <span className="inline-flex items-center gap-1">
                <span>（</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={ans2}
                  onChange={(e) => {
                    setAns2(e.target.value);
                    setCheckState('idle');
                  }}
                  className="w-16 h-10 text-center font-math text-lg font-bold rounded-xl border-2 border-slate-300 focus:border-amber-500 focus:outline-none bg-slate-50"
                />
                <span>）</span>
              </span>
              <span className="font-math">个</span>
              <CircleToken size={22} />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCheck}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              检查答案
            </button>

            <button
              type="button"
              onClick={handleNextRandom}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 text-sm font-semibold hover:bg-sky-100 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              随机同类型题
            </button>

            {checkState === 'correct' && (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 animate-envelope-in">
                <Sparkles className="w-4 h-4" />
                答对了！
              </span>
            )}
            {checkState === 'wrong' && (
              <span className="text-sm font-semibold text-rose-600">
                再试试天平摆放验证一下！
              </span>
            )}
          </div>
        </div>
        )}

        {/* Interactive Manipulation Workbench: 操作 */}
        {showOperate && (
        <div className="flex-1 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 flex flex-col items-center justify-between gap-3 animate-envelope-in">
          {/* Target Selector */}
          <div className="w-full flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => handleSwitchTarget('square')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTarget === 'square'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="font-math">1个</span>
                <SquareToken size={18} />
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTarget('triangles')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTarget === 'triangles'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="font-math">{targetN}个</span>
                <TriangleToken size={18} />
              </button>
            </div>

            <div className="flex items-center gap-2 text-sm font-bold font-math">
              <span className={workbenchBalanced ? 'text-emerald-700' : 'text-slate-700'}>
                {workbenchBalanced ? '天平持平！' : diff < 0 ? '左边重' : '右边重'}
              </span>
              {workbenchBalanced && (
                <button
                  type="button"
                  onClick={() => {
                    playPopSound(660);
                    if (activeTarget === 'square') {
                      setAns1(String(targetWeightInCircles));
                    } else {
                      setAns2(String(targetWeightInCircles));
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-semibold hover:bg-emerald-200 cursor-pointer whitespace-nowrap"
                >
                  填入 {targetWeightInCircles}
                </button>
              )}
            </div>
          </div>

          {/* Interactive Scale */}
          <BalanceScaleVisual
            tiltDeg={workbenchTilt}
            isBalanced={workbenchBalanced}
            leftContent={
              <div className="flex items-center justify-center gap-1.5">
                {activeTarget === 'square' ? (
                  <button
                    type="button"
                    onClick={() => openCloud('square')}
                    className="hover:scale-110 transition-transform cursor-pointer"
                  >
                    <SquareToken size={36} />
                  </button>
                ) : (
                  Array.from({ length: targetN }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => openCloud('triangle')}
                      className="hover:scale-110 transition-transform cursor-pointer"
                    >
                      <TriangleToken size={28} />
                    </button>
                  ))
                )}
              </div>
            }
            rightContent={
              <div className="flex flex-col items-center gap-1 w-full">
                <div className="flex flex-wrap items-center justify-center gap-0.5 max-h-[54px] overflow-hidden">
                  {Array.from({ length: placedTriangles }).map((_, i) => (
                    <TriangleToken key={`t-${i}`} size={18} />
                  ))}
                  {Array.from({ length: Math.min(placedCircles, 21) }).map((_, i) => (
                    <CircleToken key={`c-${i}`} size={11} />
                  ))}
                  {placedCircles > 21 && (
                    <span className="text-xs font-bold font-math text-rose-700 ml-0.5">
                      +{placedCircles - 21}
                    </span>
                  )}
                </div>
                {(placedCircles > 0 || placedTriangles > 0) && (
                  <span className="text-[11px] font-bold font-math text-slate-600">
                    {placedTriangles > 0 ? `${placedTriangles}🔺 ` : ''}
                    {placedCircles > 0 ? `${placedCircles}⭕` : ''}
                  </span>
                )}
              </div>
            }
          />

          {/* Placement Controls: 1 circle, k1 batch circles, 1 triangle, expand, reset */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleAddCircles(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-sm font-semibold hover:bg-rose-100 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <CircleToken size={16} />
              +1 个
            </button>

            <button
              type="button"
              onClick={() => handleAddCircles(k1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 active:scale-95 transition-all cursor-pointer whitespace-nowrap shadow-sm"
            >
              <CircleToken size={16} />
              批量 +{k1} 个
            </button>

            <button
              type="button"
              onClick={handleAddTriangle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-sm font-semibold hover:bg-amber-100 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <TriangleToken size={16} />
              +1 个
            </button>

            {placedTriangles > 0 && (
              <button
                type="button"
                onClick={handleExpandTrianglesToCircles}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 text-xs font-semibold hover:bg-sky-100 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                🔺换成⭕
              </button>
            )}

            <button
              type="button"
              onClick={handleResetPan}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              清空
            </button>
          </div>
        </div>
        )}
      </div>
      )}
      </div>
    </div>
  );
};
