import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, ArrowLeft, ArrowRight, Check, X, Shuffle } from 'lucide-react';
import { CURRENCY_BILLS } from '../data/currencyData';
import RmbBill from './RmbBill';
import { playCorrectSound, playFanfare, playTapSound, playWrongSound, speakChinese } from '../utils/audio';

const SPRING_ITEM = { type: 'spring', stiffness: 320, damping: 24 };

// Structured Yuan-Jiao-Fen conversion practice pool (covers all directions)
const CONVERSION_DRILLS = [
  { id: 'd1', prompt: '2元 = ( ? ) 角', options: ['20', '2', '200'], answer: '20', unit: '角', preview: [{ id: 'rmb-1', n: 2 }], solved: '2元 = 20角' },
  { id: 'd2', prompt: '30角 = ( ? ) 元', options: ['3', '30', '13'], answer: '3', unit: '元', preview: [{ id: 'rmb-1', n: 3 }], solved: '30角 = 3元' },
  { id: 'd3', prompt: '1元5角 = ( ? ) 角', options: ['15', '6', '105'], answer: '15', unit: '角', preview: [{ id: 'rmb-1', n: 1 }, { id: 'rmb-0.5', n: 1 }], solved: '1元5角 = 15角' },
  { id: 'd4', prompt: '4角 = ( ? ) 分', options: ['40', '4', '400'], answer: '40', unit: '分', preview: [{ id: 'rmb-0.1', n: 4 }], solved: '4角 = 40分' },
  { id: 'd5', prompt: '50分 = ( ? ) 角', options: ['5', '50', '15'], answer: '5', unit: '角', preview: [{ id: 'rmb-0.5', n: 1 }], solved: '50分 = 5角' },
  { id: 'd6', prompt: '1元 = ( ? ) 分', options: ['100', '10', '1000'], answer: '100', unit: '分', preview: [{ id: 'rmb-1', n: 1 }], solved: '1元 = 100分' },
  { id: 'd7', prompt: '2角5分 = ( ? ) 分', options: ['25', '7', '205'], answer: '25', unit: '分', preview: [{ id: 'rmb-0.1', n: 2 }, { id: 'rmb-coin-0.05', n: 1 }], solved: '2角5分 = 25分' },
  { id: 'd8', prompt: '25角 = ( ? )', options: ['2元5角', '25元', '2元5分'], answer: '2元5角', unit: '', preview: [{ id: 'rmb-1', n: 2 }, { id: 'rmb-0.5', n: 1 }], solved: '25角 = 2元5角' },
  { id: 'd9', prompt: '5元 = ( ? ) 角', options: ['50', '5', '500'], answer: '50', unit: '角', preview: [{ id: 'rmb-5', n: 1 }], solved: '5元 = 50角' },
  { id: 'd10', prompt: '36分 = ( ? )', options: ['3角6分', '3元6角', '6角3分'], answer: '3角6分', unit: '', preview: [{ id: 'rmb-0.1', n: 3 }, { id: 'rmb-coin-0.05', n: 1 }, { id: 'rmb-coin-0.01', n: 1 }], solved: '36分 = 3角6分' },
];

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function CurlyBrace({ active }) {
  return (
    <svg
      viewBox="0 0 24 100"
      className={`w-4 h-16 sm:w-5 sm:h-20 lg:w-6 lg:h-28 shrink-0 transition-colors duration-500 ${
        active ? 'text-emerald-400' : 'text-slate-700'
      }`}
      fill="none"
    >
      <path
        d="M21 5 C12 5 11 13 11 24 L11 39 C11 45 7 50 2 50 C7 50 11 55 11 61 L11 76 C11 87 12 95 21 95"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Page 2 (原第4页): 元角分之间的换算
 * Mode 1 (演示): Two-row visual conversion (1元=10角, 1角=10分, 1元=10角=100分 badge), zero scroll on mobile landscape.
 * Mode 2 (练习): Randomized bidirectional 元↔角↔分 interactive conversion drills.
 */
export default function Page4Explore({ onPrevPage, onNextPage, soundEnabled = true }) {
  const [mode, setMode] = useState('demo'); // 'demo' | 'drill'
  const [unlockedJiao, setUnlockedJiao] = useState(false);
  const [unlockedFen, setUnlockedFen] = useState(false);

  // Drill state
  const [deck, setDeck] = useState(() =>
    shuffle(CONVERSION_DRILLS).map((d) => ({ ...d, options: shuffle(d.options) }))
  );
  const [drillIdx, setDrillIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState(null);
  const [drillCorrect, setDrillCorrect] = useState(false);

  const billMap = Object.fromEntries(CURRENCY_BILLS.map((b) => [b.id, b]));
  const oneYuanBill = billMap['rmb-1'];
  const oneJiaoBill = billMap['rmb-0.1'];
  const oneFenCoin = billMap['rmb-coin-0.01'];

  const currentDrill = deck[drillIdx];

  const handleJiaoClick = () => {
    const next = !unlockedJiao;
    setUnlockedJiao(next);
    if (soundEnabled) {
      playTapSound(next ? 700 : 480);
      if (next) speakChinese('1元等于10角');
    }
  };

  const handleFenClick = () => {
    const next = !unlockedFen;
    setUnlockedFen(next);
    if (soundEnabled) {
      playTapSound(next ? 760 : 480);
      if (next) speakChinese('1角等于10分');
    }
  };

  const handlePickOption = (opt) => {
    if (drillCorrect) return;
    setPickedOpt(opt);
    if (opt === currentDrill.answer) {
      setDrillCorrect(true);
      if (soundEnabled) {
        if (drillIdx === deck.length - 1) playFanfare();
        else playCorrectSound();
        speakChinese(currentDrill.solved);
      }
    } else {
      if (soundEnabled) playWrongSound();
      setTimeout(() => setPickedOpt(null), 450);
    }
  };

  const handleNextDrill = () => {
    if (drillIdx < deck.length - 1) {
      setDrillIdx((i) => i + 1);
    } else {
      setDeck(shuffle(CONVERSION_DRILLS).map((d) => ({ ...d, options: shuffle(d.options) })));
      setDrillIdx(0);
    }
    setPickedOpt(null);
    setDrillCorrect(false);
    if (soundEnabled) playTapSound(560);
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none bg-slate-900 text-slate-100">
      <div className="absolute inset-0 bg-radial from-slate-800 via-slate-900 to-slate-950 pointer-events-none" />

      {/* ================= COMPACT HEADER WITH MODE TOGGLE ================= */}
      <header className="relative z-20 pt-2 safe-px flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center space-x-2">
          <div className="flex items-center bg-slate-950/80 border border-slate-700 rounded-xl p-0.5">
            <button
              onClick={() => {
                setMode('demo');
                if (soundEnabled) playTapSound(540);
              }}
              className={`px-3 py-1 rounded-lg text-xs lg:text-sm font-black transition-all cursor-pointer ${
                mode === 'demo' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              演示
            </button>
            <button
              onClick={() => {
                setMode('drill');
                if (soundEnabled) playTapSound(640);
              }}
              className={`px-3 py-1 rounded-lg text-xs lg:text-sm font-black transition-all cursor-pointer ${
                mode === 'drill' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              换算练习
            </button>
          </div>

          {mode === 'demo' && unlockedJiao && unlockedFen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 font-mono font-black text-[11px] lg:text-sm whitespace-nowrap"
            >
              1元 = 10角 = 100分
            </motion.div>
          )}
        </div>

        {mode === 'demo' ? (
          <button
            onClick={() => {
              setUnlockedJiao(false);
              setUnlockedFen(false);
              if (soundEnabled) playTapSound(500);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center space-x-1 cursor-pointer active:scale-95"
          >
            <RotateCcw className="w-3 h-3" />
            <span>重置</span>
          </button>
        ) : (
          <div className="flex items-center space-x-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 font-mono text-xs font-bold text-amber-300">
              {drillIdx + 1} / {deck.length}
            </span>
            <button
              onClick={() => {
                setDeck(shuffle(CONVERSION_DRILLS).map((d) => ({ ...d, options: shuffle(d.options) })));
                setDrillIdx(0);
                setPickedOpt(null);
                setDrillCorrect(false);
                if (soundEnabled) playTapSound(520);
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer active:scale-95"
              title="重新打乱"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </header>

      {/* ================= MAIN WORKSPACE ================= */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-6xl mx-auto safe-px py-1.5 lg:py-3 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {mode === 'demo' ? (
            <motion.div
              key="mode-demo"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="w-full h-full flex flex-col justify-center gap-2 lg:gap-4 min-h-0"
            >
              {/* TOP ROW: 1元 = 10角 */}
              <section className="flex-1 min-h-0 bg-slate-800/75 border-2 border-slate-700/90 rounded-2xl lg:rounded-3xl px-2.5 py-1.5 sm:px-4 sm:py-2 lg:px-6 lg:py-3 shadow-lg flex items-center gap-2 sm:gap-3 lg:gap-4">
                {/* Left: Large 1元 */}
                <div className="flex flex-col items-center justify-center shrink-0">
                  <div className="w-[96px] sm:w-[126px] lg:w-[200px] shadow-xl rounded-lg overflow-hidden ring-2 ring-amber-400/50">
                    <RmbBill bill={oneYuanBill} isFlipped={false} />
                  </div>
                  <div className="mt-0.5 lg:mt-1.5 px-2 py-0.2 rounded-full bg-amber-400/15 border border-amber-400/50 text-amber-300 font-black font-mono text-[10px] lg:text-sm">
                    1元
                  </div>
                </div>

                {/* Equation button */}
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={handleJiaoClick}
                  className={`shrink-0 px-2.5 py-1.5 sm:px-3 sm:py-2 lg:px-4 lg:py-2.5 rounded-xl lg:rounded-2xl border-2 font-black text-xs sm:text-sm lg:text-lg shadow-lg cursor-pointer flex items-center space-x-1 transition-colors whitespace-nowrap ${
                    unlockedJiao
                      ? 'bg-emerald-600 border-emerald-300 text-white'
                      : 'bg-amber-400 hover:bg-amber-300 border-amber-100 text-slate-900'
                  }`}
                >
                  <span className="font-mono">1元=</span>
                  <motion.span
                    key={unlockedJiao ? '10' : 'q'}
                    initial={{ rotateX: -90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    className="inline-flex w-6 h-6 sm:w-7 sm:h-7 lg:w-9 lg:h-9 rounded-lg lg:rounded-xl bg-white text-slate-900 items-center justify-center font-mono text-sm sm:text-base lg:text-xl shadow-inner"
                  >
                    {unlockedJiao ? '10' : '?'}
                  </motion.span>
                  <span>角</span>
                </motion.button>

                <CurlyBrace active={unlockedJiao} />

                {/* Right: 5×2 numbered grid of ALL 10 × 1角 notes */}
                <div className="flex-1 min-w-0 h-full max-h-[120px] sm:max-h-[135px] lg:max-h-none rounded-xl lg:rounded-2xl bg-slate-900/75 border border-slate-700/80 p-1.5 sm:p-2 lg:p-3 flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {unlockedJiao ? (
                      <motion.div
                        key="jiao-grid"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="w-full max-w-[440px] lg:max-w-[540px] grid grid-cols-5 gap-1 sm:gap-1.5 lg:gap-2"
                      >
                        {Array.from({ length: 10 }).map((_, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.5, y: 6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ delay: idx * 0.06, ...SPRING_ITEM }}
                            className="relative"
                          >
                            <span className="absolute -top-1 -left-1 z-10 w-3.5 h-3.5 lg:w-5 lg:h-5 rounded-full bg-emerald-500 text-white font-mono font-black text-[8px] lg:text-[10px] flex items-center justify-center shadow border border-white/80">
                              {idx + 1}
                            </span>
                            <div className="w-full shadow rounded overflow-hidden border border-white/15">
                              <RmbBill bill={oneJiaoBill} isFlipped={false} />
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="jiao-empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="w-full max-w-[440px] lg:max-w-[540px] grid grid-cols-5 gap-1 sm:gap-1.5 lg:gap-2 opacity-25"
                      >
                        {Array.from({ length: 10 }).map((_, idx) => (
                          <div
                            key={idx}
                            className="w-full rounded border border-dashed border-slate-500 flex items-center justify-center font-mono text-[9px] lg:text-xs text-slate-400"
                            style={{ aspectRatio: '155/77' }}
                          >
                            {idx + 1}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </section>

              {/* BOTTOM ROW: 1角 = 10分 */}
              <section className="flex-1 min-h-0 bg-slate-800/75 border-2 border-slate-700/90 rounded-2xl lg:rounded-3xl px-2.5 py-1.5 sm:px-4 sm:py-2 lg:px-6 lg:py-3 shadow-lg flex items-center gap-2 sm:gap-3 lg:gap-4">
                {/* Left: Medium 1角 (visibly smaller than 1元 above) */}
                <div className="flex flex-col items-center justify-center shrink-0 w-[96px] sm:w-[126px] lg:w-[200px]">
                  <div className="w-[74px] sm:w-[96px] lg:w-[152px] shadow-xl rounded-lg overflow-hidden ring-2 ring-amber-400/50">
                    <RmbBill bill={oneJiaoBill} isFlipped={false} />
                  </div>
                  <div className="mt-0.5 lg:mt-1.5 px-2 py-0.2 rounded-full bg-amber-400/15 border border-amber-400/50 text-amber-300 font-black font-mono text-[10px] lg:text-sm">
                    1角
                  </div>
                </div>

                {/* Equation button */}
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={handleFenClick}
                  className={`shrink-0 px-2.5 py-1.5 sm:px-3 sm:py-2 lg:px-4 lg:py-2.5 rounded-xl lg:rounded-2xl border-2 font-black text-xs sm:text-sm lg:text-lg shadow-lg cursor-pointer flex items-center space-x-1 transition-colors whitespace-nowrap ${
                    unlockedFen
                      ? 'bg-emerald-600 border-emerald-300 text-white'
                      : 'bg-amber-400 hover:bg-amber-300 border-amber-100 text-slate-900'
                  }`}
                >
                  <span className="font-mono">1角=</span>
                  <motion.span
                    key={unlockedFen ? '10' : 'q'}
                    initial={{ rotateX: -90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    className="inline-flex w-6 h-6 sm:w-7 sm:h-7 lg:w-9 lg:h-9 rounded-lg lg:rounded-xl bg-white text-slate-900 items-center justify-center font-mono text-sm sm:text-base lg:text-xl shadow-inner"
                  >
                    {unlockedFen ? '10' : '?'}
                  </motion.span>
                  <span>分</span>
                </motion.button>

                <CurlyBrace active={unlockedFen} />

                {/* Right: 5×2 numbered grid of ALL 10 × 1分 coins */}
                <div className="flex-1 min-w-0 h-full max-h-[120px] sm:max-h-[135px] lg:max-h-none rounded-xl lg:rounded-2xl bg-slate-900/75 border border-slate-700/80 p-1.5 sm:p-2 lg:p-3 flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {unlockedFen ? (
                      <motion.div
                        key="fen-grid"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="w-full max-w-[380px] lg:max-w-[500px] grid grid-cols-5 gap-1.5 sm:gap-2 lg:gap-3 place-items-center"
                      >
                        {Array.from({ length: 10 }).map((_, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.4, y: 6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ delay: idx * 0.06, ...SPRING_ITEM }}
                            className="relative"
                          >
                            <span className="absolute -top-1 -left-1 z-10 w-3.5 h-3.5 lg:w-5 lg:h-5 rounded-full bg-emerald-500 text-white font-mono font-black text-[8px] lg:text-[10px] flex items-center justify-center shadow border border-white/80">
                              {idx + 1}
                            </span>
                            <div className="w-8 h-8 sm:w-9 sm:h-9 lg:w-14 lg:h-14 rounded-full bg-slate-800 border border-slate-600/80 p-0.5 lg:p-1 shadow-md flex items-center justify-center">
                              <img
                                src={oneFenCoin.frontImg}
                                alt="1分"
                                className="w-full h-full object-contain"
                                draggable={false}
                              />
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="fen-empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="w-full max-w-[380px] lg:max-w-[500px] grid grid-cols-5 gap-1.5 sm:gap-2 lg:gap-3 place-items-center opacity-25"
                      >
                        {Array.from({ length: 10 }).map((_, idx) => (
                          <div
                            key={idx}
                            className="w-8 h-8 sm:w-9 sm:h-9 lg:w-14 lg:h-14 rounded-full border border-dashed border-slate-500 flex items-center justify-center font-mono text-[9px] lg:text-xs text-slate-400"
                          >
                            {idx + 1}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </section>
            </motion.div>
          ) : (
            /* ================= MODE 2: INTERACTIVE 元↔角↔分 DRILLS ================= */
            <motion.div
              key={`drill-${currentDrill.id}-${drillIdx}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-4xl mx-auto bg-slate-800/80 border-2 border-slate-700 rounded-2xl lg:rounded-3xl p-4 sm:p-5 lg:p-8 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 lg:gap-8"
            >
              {/* Left: Visual Money Preview + Equation */}
              <div className="flex-1 flex flex-col items-center justify-center gap-3">
                <div className="flex items-center justify-center flex-wrap gap-2">
                  {currentDrill.preview.flatMap((group) =>
                    Array.from({ length: group.n }).map((_, i) => {
                      const b = billMap[group.id];
                      return b?.isCoin ? (
                        <div
                          key={`${group.id}-${i}`}
                          className="w-10 h-10 sm:w-12 sm:h-12 lg:w-16 lg:h-16 rounded-full bg-slate-900 border border-slate-600 p-1 shadow"
                        >
                          <img src={b.frontImg} alt={b.displayLabel} className="w-full h-full object-contain" draggable={false} />
                        </div>
                      ) : (
                        <div
                          key={`${group.id}-${i}`}
                          className="w-20 sm:w-24 lg:w-32 shadow-lg rounded-lg overflow-hidden"
                        >
                          <RmbBill bill={b} isFlipped={false} />
                        </div>
                      );
                    })
                  )}
                </div>

                <div
                  className={`px-5 py-2 lg:px-7 lg:py-3 rounded-2xl border-2 font-mono font-black text-xl sm:text-2xl lg:text-4xl shadow-inner transition-colors ${
                    drillCorrect
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-slate-900 border-amber-400/70 text-amber-200'
                  }`}
                >
                  {drillCorrect ? currentDrill.solved : currentDrill.prompt}
                </div>
              </div>

              {/* Right: 3 Tactile Answer Choices + Next */}
              <div className="w-full sm:w-52 lg:w-64 flex flex-col gap-2.5 shrink-0">
                {currentDrill.options.map((opt) => {
                  const isPicked = pickedOpt === opt;
                  const isAnswer = opt === currentDrill.answer;
                  let cls = 'bg-slate-900 border-slate-600 text-slate-100 hover:border-amber-400';
                  if (drillCorrect && isAnswer) {
                    cls = 'bg-emerald-600 border-emerald-300 text-white shadow-lg';
                  } else if (isPicked && !isAnswer) {
                    cls = 'bg-rose-600 border-rose-300 text-white animate-shake';
                  }
                  return (
                    <motion.button
                      key={opt}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handlePickOption(opt)}
                      className={`w-full py-2.5 lg:py-3.5 px-4 rounded-xl lg:rounded-2xl border-2 font-mono font-black text-lg lg:text-2xl flex items-center justify-between cursor-pointer transition-colors ${cls}`}
                    >
                      <span>{opt}{currentDrill.unit}</span>
                      {drillCorrect && isAnswer && <Check className="w-5 h-5" />}
                      {isPicked && !isAnswer && <X className="w-5 h-5" />}
                    </motion.button>
                  );
                })}

                {drillCorrect && (
                  <motion.button
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleNextDrill}
                    className="mt-1 w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm lg:text-base flex items-center justify-center space-x-1.5 cursor-pointer shadow-lg"
                  >
                    <span>下一题</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ================= COMPACT FOOTER ================= */}
      <footer className="relative z-20 safe-px safe-pb pt-1 flex items-center justify-between shrink-0">
        <button
          onClick={onPrevPage}
          className="px-3.5 py-1.5 lg:px-5 lg:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-bold border border-slate-700 flex items-center space-x-1.5 cursor-pointer active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
          <span>上一页</span>
        </button>

        <button
          onClick={onNextPage}
          className="px-4 py-1.5 lg:px-7 lg:py-2.5 rounded-xl lg:rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white font-black text-xs sm:text-sm lg:text-base shadow-lg border border-amber-300 flex items-center space-x-1.5 active:scale-95 cursor-pointer transition-transform"
        >
          <span>下一页</span>
          <ArrowRight className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
        </button>
      </footer>
    </div>
  );
}
