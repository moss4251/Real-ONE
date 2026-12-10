import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Check, RefreshCw, RotateCcw, Sparkles } from 'lucide-react';
import { playErrorSound, playPopSound, playSuccessSound } from '../utils/audio';

interface MultProblem {
  id: number;
  count: number;
  symbol: string;
}

const SYMBOLS = ['🤍', '⭐', '🍎', '🌸', '🎈', '🔷'];

const INITIAL_MULT_PROBLEM: MultProblem = {
  id: 1,
  count: 6,
  symbol: '🤍',
};

function generateMultProblem(prev: MultProblem): MultProblem {
  const counts = [3, 4, 5, 6, 7, 8, 9].filter((c) => c !== prev.count);
  const nextCount = counts[Math.floor(Math.random() * counts.length)];
  const nextSymbols = SYMBOLS.filter((s) => s !== prev.symbol);
  const nextSymbol = nextSymbols[Math.floor(Math.random() * nextSymbols.length)];
  return {
    id: prev.id + 1,
    count: nextCount,
    symbol: nextSymbol,
  };
}

export const Page2Multiplication: React.FC = () => {
  // Click-paced left demo:
  // stage 0: concept only
  // stage 1: 8+8+8+8+8+8=48 appears slowly left-to-right (addendIndex 0..7)
  // stage 2: arrow + 6个8连加 = 48
  // stage 3: arrow + 6 × 8 = 48
  const [demoStage, setDemoStage] = useState<number>(0);
  const [addendVisibleCount, setAddendVisibleCount] = useState<number>(0);

  // Right practice panel is hidden until user clicks "开始练习"
  const [showPractice, setShowPractice] = useState<boolean>(false);

  // Practice sub-steps:
  // practiceStep 1: Blank 1 ([ ] 个 [ ] 连加)
  // practiceStep 2: Blank 2 ([ ] × [ ])
  // practiceStep 3: = symbol × ▪️, 请问 ▪️ = ？
  const [practiceStep, setPracticeStep] = useState<1 | 2 | 3>(1);

  const [problem, setProblem] = useState<MultProblem>(INITIAL_MULT_PROBLEM);
  const [problemPhase, setProblemPhase] = useState<'idle' | 'exiting' | 'entering'>('idle');

  const [blank1Count, setBlank1Count] = useState<string>('');
  const [blank1Symbol, setBlank1Symbol] = useState<string>('');
  const [blank2Count, setBlank2Count] = useState<string>('');
  const [blank2Symbol, setBlank2Symbol] = useState<string>('');
  const [blankError, setBlankError] = useState<string>('');

  const [squareAns, setSquareAns] = useState<string>('');
  const [finalState, setFinalState] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Deliberate, unhurried left-to-right appearance ONLY when entering stage 1
  useEffect(() => {
    if (demoStage < 1) {
      setAddendVisibleCount(0);
      return;
    }
    if (demoStage > 1) {
      setAddendVisibleCount(7);
      return;
    }
    setAddendVisibleCount(1);
    const timers: number[] = [];
    for (let s = 2; s <= 7; s++) {
      const id = window.setTimeout(() => {
        setAddendVisibleCount(s);
      }, (s - 1) * 620);
      timers.push(id);
    }
    return () => timers.forEach((t) => clearTimeout(t));
  }, [demoStage]);

  const handleAdvanceDemo = () => {
    playPopSound(560);
    if (demoStage === 0) {
      setDemoStage(1);
    } else if (demoStage === 1) {
      if (addendVisibleCount < 7) {
        setAddendVisibleCount(7);
      } else {
        setDemoStage(2);
      }
    } else if (demoStage === 2) {
      setDemoStage(3);
    } else if (!showPractice) {
      setShowPractice(true);
    }
  };

  const handleResetDemo = () => {
    playPopSound(440);
    setDemoStage(0);
    setAddendVisibleCount(0);
  };

  const handleVerifyStep1 = () => {
    const c1 = parseInt(blank1Count.trim(), 10);
    if (c1 === problem.count && blank1Symbol === problem.symbol) {
      setBlankError('');
      setPracticeStep(2);
      playSuccessSound();
    } else {
      setBlankError('先数一数有几个相同的图形连加！');
      playErrorSound();
    }
  };

  const handleVerifyStep2 = () => {
    const c2 = parseInt(blank2Count.trim(), 10);
    if (c2 === problem.count && blank2Symbol === problem.symbol) {
      setBlankError('');
      setPracticeStep(3);
      playSuccessSound();
    } else {
      setBlankError('把“几个几连加”写成乘法算式！');
      playErrorSound();
    }
  };

  const handleVerifySquare = () => {
    const val = parseInt(squareAns.trim(), 10);
    if (val === problem.count) {
      setFinalState('correct');
      playSuccessSound();
    } else {
      setFinalState('wrong');
      playErrorSound();
    }
  };

  const handleNextRandom = () => {
    playPopSound(540);
    setProblemPhase('exiting');
    setTimeout(() => {
      setProblem((prev) => generateMultProblem(prev));
      setBlank1Count('');
      setBlank1Symbol('');
      setBlank2Count('');
      setBlank2Symbol('');
      setBlankError('');
      setPracticeStep(1);
      setSquareAns('');
      setFinalState('idle');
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

  const symbolChoices = [problem.symbol, ...SYMBOLS.filter((s) => s !== problem.symbol).slice(0, 2)];

  const nextButtonLabel =
    demoStage === 0
      ? '下一步：出现连加算式'
      : demoStage === 1
      ? addendVisibleCount < 7
        ? '显示完整算式'
        : '下一步：数一数有几个 8'
      : demoStage === 2
      ? '下一步：改写成乘法'
      : '开始练习';

  return (
    <div className="w-full h-full flex flex-col lg:flex-row gap-6 items-stretch justify-center p-4 lg:p-6">
      {/* Left: Click-Paced Concept & Progressive Derivation */}
      <div className="flex-1 max-w-2xl mx-auto w-full bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between gap-5">
        <div className="flex flex-col gap-5">
          {/* Core Concept Statement */}
          <div className="bg-amber-50/75 border border-amber-200/80 rounded-2xl px-5 py-4">
            <p className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed text-balance">
              乘法，是一种计算相同加数连加的算法
            </p>
          </div>

          {/* Click-paced Progressive Example */}
          {demoStage >= 1 && (
            <div className="flex flex-col items-center gap-4 py-5 px-3 rounded-2xl bg-slate-50/80 border border-slate-200/60 animate-envelope-in">
              {/* Step 1: 8+8+8+8+8+8 = 48 (slow left-to-right reveal) */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 min-h-[48px] text-2xl sm:text-3xl font-bold font-math text-slate-900">
                {Array.from({ length: 6 }).map((_, idx) => {
                  const visible = addendVisibleCount >= idx + 1;
                  return (
                    <span
                      key={idx}
                      className={`inline-flex items-center gap-1.5 transition-all duration-500 ${
                        visible ? 'opacity-100 translate-x-0 scale-100' : 'opacity-0 -translate-x-3 scale-90'
                      }`}
                    >
                      {idx > 0 && <span className="text-sky-600">+</span>}
                      <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 shadow-xs">
                        8
                      </span>
                    </span>
                  );
                })}
                <span
                  className={`inline-flex items-center gap-1.5 transition-all duration-500 ${
                    addendVisibleCount >= 7 ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-3'
                  }`}
                >
                  <span className="text-slate-500">=</span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                    48
                  </span>
                </span>
              </div>

              {/* Stage 2: Arrow 1 + 6个8连加 = 48 */}
              {demoStage >= 2 && (
                <>
                  <ArrowDown className="w-6 h-6 text-sky-600 animate-envelope-in" />
                  <div className="px-5 py-2.5 rounded-2xl bg-white border border-sky-200 shadow-xs text-xl sm:text-2xl font-bold text-slate-800 font-math animate-envelope-in">
                    <span className="text-sky-600">6</span> 个 <span className="text-amber-600">8</span> 连加 ={' '}
                    <span className="text-emerald-700">48</span>
                  </div>
                </>
              )}

              {/* Stage 3: Arrow 2 + 6 × 8 = 48 */}
              {demoStage >= 3 && (
                <>
                  <ArrowDown className="w-6 h-6 text-emerald-600 animate-envelope-in" />
                  <div className="px-6 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-2xl sm:text-3xl font-bold text-slate-900 font-math animate-envelope-in">
                    <span className="text-sky-600">6</span> × <span className="text-amber-600">8</span> ={' '}
                    <span className="text-emerald-700">48</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Teacher/Student Click Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {demoStage > 0 ? (
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              重新演示
            </button>
          ) : (
            <div />
          )}

          {!(demoStage >= 3 && showPractice) && (
            <button
              type="button"
              onClick={handleAdvanceDemo}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-bold hover:bg-sky-700 active:scale-95 transition-all cursor-pointer whitespace-nowrap shadow-xs"
            >
              {nextButtonLabel}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Progressive Step-by-Step Interactive Practice (shown on click) */}
      {showPractice && (
        <div
          className={`flex-[1.15] max-w-2xl mx-auto w-full bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between gap-5 animate-envelope-in ${phaseClass}`}
        >
          <div className="flex flex-col items-center gap-4 my-auto">
            {/* Expression: 🤍+🤍+🤍+🤍+🤍+🤍 */}
            <div className="w-full flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-2xl sm:text-3xl font-bold font-math">
              {Array.from({ length: problem.count }).map((_, i) => (
                <span key={i} className="inline-flex items-center gap-1.5">
                  {i > 0 && <span className="text-slate-400">+</span>}
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-slate-200 shadow-xs text-2xl">
                    {problem.symbol}
                  </span>
                </span>
              ))}
              <span className="text-slate-500 text-xl ml-1">= 连加</span>
            </div>

            <ArrowDown className="w-6 h-6 text-sky-600" />

            {/* Practice Step 1: [ ] 个 [ ] 连加 */}
            <div className="w-full flex flex-col items-center gap-2.5 px-4 py-3.5 rounded-2xl border-2 border-dashed border-slate-300 bg-white">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xl font-bold text-slate-800">
                <input
                  type="number"
                  inputMode="numeric"
                  disabled={practiceStep > 1}
                  value={blank1Count}
                  onChange={(e) => {
                    setBlank1Count(e.target.value);
                    setBlankError('');
                  }}
                  placeholder="?"
                  className="w-14 h-11 text-center font-math text-xl font-bold rounded-xl border-2 border-sky-300 focus:border-sky-600 focus:outline-none bg-sky-50/40 disabled:bg-emerald-50 disabled:border-emerald-300"
                />
                <span>个</span>
                <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border-2 border-sky-300 bg-sky-50/40 min-w-[56px] h-11 justify-center">
                  {blank1Symbol ? (
                    <span className="text-2xl">{blank1Symbol}</span>
                  ) : (
                    <span className="text-sm text-slate-400">选图形</span>
                  )}
                </div>
                <span>连加</span>
              </div>

              {practiceStep === 1 && (
                <>
                  <div className="flex items-center gap-2 flex-wrap justify-center">
                    {symbolChoices.map((sym) => (
                      <button
                        key={`b1-${sym}`}
                        type="button"
                        onClick={() => {
                          playPopSound(540);
                          setBlank1Symbol(sym);
                          setBlankError('');
                        }}
                        className={`w-10 h-10 rounded-xl border text-xl flex items-center justify-center transition-all cursor-pointer ${
                          blank1Symbol === sym
                            ? 'border-sky-600 bg-sky-50 scale-105 shadow-xs'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyStep1}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-4 h-4" />
                    确定这一步
                  </button>
                </>
              )}
            </div>

            {/* Practice Step 2: [ ] × [ ] (+ = symbol × ▪️ when step 3) */}
            {practiceStep >= 2 && (
              <>
                <ArrowDown className="w-6 h-6 text-emerald-600 animate-envelope-in" />

                <div className="w-full flex flex-col items-center gap-2.5 px-4 py-3.5 rounded-2xl border-2 border-dashed border-slate-300 bg-white animate-envelope-in">
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xl font-bold text-slate-800 font-math">
                    <input
                      type="number"
                      inputMode="numeric"
                      disabled={practiceStep > 2}
                      value={blank2Count}
                      onChange={(e) => {
                        setBlank2Count(e.target.value);
                        setBlankError('');
                      }}
                      placeholder="?"
                      className="w-14 h-11 text-center font-math text-xl font-bold rounded-xl border-2 border-emerald-300 focus:border-emerald-600 focus:outline-none bg-emerald-50/40 disabled:bg-emerald-50 disabled:border-emerald-300"
                    />
                    <span className="text-2xl">×</span>
                    <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border-2 border-emerald-300 bg-emerald-50/40 min-w-[56px] h-11 justify-center">
                      {blank2Symbol ? (
                        <span className="text-2xl">{blank2Symbol}</span>
                      ) : (
                        <span className="text-sm font-sans text-slate-400">选图形</span>
                      )}
                    </div>

                    {practiceStep >= 3 && (
                      <div className="inline-flex items-center gap-2 ml-1 animate-envelope-in">
                        <span className="text-2xl text-slate-600">=</span>
                        <span className="text-2xl">{problem.symbol}</span>
                        <span className="text-2xl">×</span>
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-sky-600 text-white text-base shadow-xs">
                          ▪
                        </span>
                      </div>
                    )}
                  </div>

                  {practiceStep === 2 && (
                    <>
                      <div className="flex items-center gap-2 flex-wrap justify-center">
                        {symbolChoices.map((sym) => (
                          <button
                            key={`b2-${sym}`}
                            type="button"
                            onClick={() => {
                              playPopSound(580);
                              setBlank2Symbol(sym);
                              setBlankError('');
                            }}
                            className={`w-10 h-10 rounded-xl border text-xl flex items-center justify-center transition-all cursor-pointer ${
                              blank2Symbol === sym
                                ? 'border-emerald-600 bg-emerald-50 scale-105 shadow-xs'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                          >
                            {sym}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleVerifyStep2}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-4 h-4" />
                        确定这一步
                      </button>
                    </>
                  )}
                </div>
              </>
            )}

            {blankError && (
              <span className="text-sm font-semibold text-rose-600">{blankError}</span>
            )}

            {/* Practice Step 3: 请问 ▪️ = ? */}
            {practiceStep >= 3 && (
              <div className="w-full flex flex-wrap items-center justify-center gap-3 px-4 py-3.5 rounded-2xl bg-sky-50 border border-sky-200 animate-envelope-in">
                <span className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                  请问
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-sky-600 text-white text-xs">
                    ▪
                  </span>
                  = ？
                </span>

                <input
                  type="number"
                  inputMode="numeric"
                  value={squareAns}
                  onChange={(e) => {
                    setSquareAns(e.target.value);
                    setFinalState('idle');
                  }}
                  className="w-16 h-10 text-center font-math text-lg font-bold rounded-xl border-2 border-sky-400 bg-white focus:outline-none"
                />

                <button
                  type="button"
                  onClick={handleVerifySquare}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-4 h-4" />
                  确定
                </button>

                {finalState === 'correct' && (
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700">
                    <Sparkles className="w-4 h-4" />
                    太棒了！
                  </span>
                )}
                {finalState === 'wrong' && (
                  <span className="text-sm font-semibold text-rose-600">再想想交换律！</span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleNextRandom}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 text-sm font-semibold hover:bg-sky-100 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              {finalState === 'correct' ? '下一题（随机同类题）' : '随机同类题'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
