import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, ArrowLeft, ArrowRight } from 'lucide-react';
import { CURRENCY_BILLS } from '../data/currencyData';
import RmbBill from './RmbBill';
import { playTapSound, speakChinese } from '../utils/audio';

const SPRING_ITEM = { type: 'spring', stiffness: 320, damping: 24 };

/**
 * Reusable crisp SVG curly brace tying 1 unit (left) to 10 sub-units (right)
 */
function CurlyBrace({ active }) {
  return (
    <svg
      viewBox="0 0 28 140"
      className={`hidden md:block w-6 h-32 shrink-0 transition-colors duration-500 ${
        active ? 'text-emerald-400' : 'text-slate-700'
      }`}
      fill="none"
    >
      <path
        d="M24 6 C14 6 12 16 12 30 L12 56 C12 64 8 70 2 70 C8 70 12 76 12 84 L12 110 C12 124 14 134 24 134"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Page 4: Crystal-clear Yuan-Jiao-Fen conversion split vertically into 2 equal zones.
 * - Top zone: 1元 (large) = 10 × 1角 (all 10 visible at once in a numbered 5×2 grid, no scrolling)
 * - Bottom zone: 1角 (medium) = 10 × 1分 (all 10 coins visible at once in a numbered 5×2 grid, no scrolling)
 */
export default function Page4Explore({ onRestart, onPrevPage, onNextPage, soundEnabled = true }) {
  const [unlockedJiao, setUnlockedJiao] = useState(false);
  const [unlockedFen, setUnlockedFen] = useState(false);

  const oneYuanBill = CURRENCY_BILLS.find((b) => b.id === 'rmb-1');
  const oneJiaoBill = CURRENCY_BILLS.find((b) => b.id === 'rmb-0.1');
  const oneFenCoin = CURRENCY_BILLS.find((b) => b.id === 'rmb-coin-0.01');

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

  return (
    <div className="relative w-full h-[calc(100dvh-52px)] min-h-[560px] flex flex-col justify-between overflow-hidden select-none bg-slate-900 text-slate-100">
      <div className="absolute inset-0 bg-radial from-slate-800 via-slate-900 to-slate-950 pointer-events-none" />

      {/* ================= HEADER ================= */}
      <header className="relative z-20 pt-3 px-4 sm:px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center font-black shadow">
            4
          </div>
          <div className="text-base sm:text-lg font-black text-amber-300 tracking-wide">
            元角分换算
          </div>
        </div>

        <button
          onClick={() => {
            setUnlockedJiao(false);
            setUnlockedFen(false);
            if (soundEnabled) playTapSound(520);
          }}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center space-x-1.5 cursor-pointer active:scale-95 transition-transform"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>重置</span>
        </button>
      </header>

      {/* ================= MAIN TWO-ROW WORKSPACE ================= */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-2 flex flex-col justify-center gap-3 sm:gap-4 min-h-0">
        {/* ================= TOP ROW: 1元 = 10角 ================= */}
        <section className="flex-1 min-h-0 bg-slate-800/75 border-2 border-slate-700/90 rounded-3xl px-4 py-3 sm:px-6 sm:py-4 shadow-xl grid grid-cols-1 md:grid-cols-[auto_auto_auto_1fr] items-center gap-3 sm:gap-4">
          {/* Left: Large 1元 */}
          <div className="flex flex-col items-center justify-center">
            <div className="w-48 sm:w-56 md:w-52 lg:w-60 shadow-2xl rounded-xl overflow-hidden ring-2 ring-amber-400/50">
              <RmbBill bill={oneYuanBill} isFlipped={false} />
            </div>
            <div className="mt-1.5 px-3 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/50 text-amber-300 font-black font-mono text-sm">
              1元
            </div>
          </div>

          {/* Equation Trigger Button */}
          <div className="flex justify-center">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleJiaoClick}
              className={`px-4 py-2.5 rounded-2xl border-2 font-black text-base sm:text-lg shadow-xl cursor-pointer flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                unlockedJiao
                  ? 'bg-emerald-600 border-emerald-300 text-white'
                  : 'bg-amber-400 hover:bg-amber-300 border-amber-100 text-slate-900'
              }`}
            >
              <span className="font-mono">1元 =</span>
              <motion.span
                key={unlockedJiao ? '10' : 'q'}
                initial={{ rotateX: -90, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ duration: 0.35 }}
                className="inline-flex w-9 h-9 rounded-xl bg-white text-slate-900 items-center justify-center font-mono text-xl shadow-inner"
              >
                {unlockedJiao ? '10' : '?'}
              </motion.span>
              <span>角</span>
            </motion.button>
          </div>

          {/* Curly Brace tying left to 10 items */}
          <CurlyBrace active={unlockedJiao} />

          {/* Right: ALL 10 × 1角 bills visible at once in a clean numbered 5×2 grid */}
          <div className="w-full h-full min-h-[130px] rounded-2xl bg-slate-900/75 border border-slate-700/80 p-2.5 sm:p-3 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {unlockedJiao ? (
                <motion.div
                  key="jiao-grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full grid grid-cols-5 gap-1.5 sm:gap-2"
                >
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.5, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ delay: idx * 0.07, ...SPRING_ITEM }}
                      className="relative flex flex-col items-center"
                    >
                      <span className="absolute -top-1.5 -left-1 z-10 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-500 text-white font-mono font-black text-[10px] sm:text-[11px] flex items-center justify-center shadow border border-white/80">
                        {idx + 1}
                      </span>
                      <div className="w-full shadow-md rounded-md overflow-hidden border border-white/15">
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
                  className="w-full grid grid-cols-5 gap-1.5 sm:gap-2 opacity-25"
                >
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="w-full rounded-md border-2 border-dashed border-slate-500 flex items-center justify-center font-mono text-xs text-slate-400"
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

        {/* ================= BOTTOM ROW: 1角 = 10分 ================= */}
        <section className="flex-1 min-h-0 bg-slate-800/75 border-2 border-slate-700/90 rounded-3xl px-4 py-3 sm:px-6 sm:py-4 shadow-xl grid grid-cols-1 md:grid-cols-[auto_auto_auto_1fr] items-center gap-3 sm:gap-4">
          {/* Left: Medium 1角 (visibly smaller than 1元 above) */}
          <div className="flex flex-col items-center justify-center">
            <div className="w-36 sm:w-44 md:w-40 lg:w-48 shadow-2xl rounded-xl overflow-hidden ring-2 ring-amber-400/50">
              <RmbBill bill={oneJiaoBill} isFlipped={false} />
            </div>
            <div className="mt-1.5 px-3 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/50 text-amber-300 font-black font-mono text-sm">
              1角
            </div>
          </div>

          {/* Equation Trigger Button */}
          <div className="flex justify-center">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleFenClick}
              className={`px-4 py-2.5 rounded-2xl border-2 font-black text-base sm:text-lg shadow-xl cursor-pointer flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                unlockedFen
                  ? 'bg-emerald-600 border-emerald-300 text-white'
                  : 'bg-amber-400 hover:bg-amber-300 border-amber-100 text-slate-900'
              }`}
            >
              <span className="font-mono">1角 =</span>
              <motion.span
                key={unlockedFen ? '10' : 'q'}
                initial={{ rotateX: -90, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ duration: 0.35 }}
                className="inline-flex w-9 h-9 rounded-xl bg-white text-slate-900 items-center justify-center font-mono text-xl shadow-inner"
              >
                {unlockedFen ? '10' : '?'}
              </motion.span>
              <span>分</span>
            </motion.button>
          </div>

          {/* Curly Brace tying left to 10 items */}
          <CurlyBrace active={unlockedFen} />

          {/* Right: ALL 10 × 1分 coins visible at once in a clean numbered 5×2 grid */}
          <div className="w-full h-full min-h-[130px] rounded-2xl bg-slate-900/75 border border-slate-700/80 p-2.5 sm:p-3 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {unlockedFen ? (
                <motion.div
                  key="fen-grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full grid grid-cols-5 gap-2 sm:gap-3 place-items-center"
                >
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.4, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ delay: idx * 0.07, ...SPRING_ITEM }}
                      className="relative flex flex-col items-center"
                    >
                      <span className="absolute -top-1 -left-1.5 z-10 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-500 text-white font-mono font-black text-[10px] sm:text-[11px] flex items-center justify-center shadow border border-white/80">
                        {idx + 1}
                      </span>
                      <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-slate-800 border border-slate-600/80 p-1 shadow-lg flex items-center justify-center">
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
                  className="w-full grid grid-cols-5 gap-2 sm:gap-3 place-items-center opacity-25"
                >
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 border-dashed border-slate-500 flex items-center justify-center font-mono text-xs text-slate-400"
                    >
                      {idx + 1}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* ================= BOTTOM BAR ================= */}
      <footer className="relative z-20 pb-3 px-4 sm:pb-4 sm:px-6 flex items-center justify-between shrink-0">
        <button
          onClick={onPrevPage}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold border border-slate-700 flex items-center space-x-1.5 cursor-pointer active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>上一页</span>
        </button>

        <button
          onClick={onNextPage}
          className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white font-black text-sm shadow-xl flex items-center space-x-1.5 active:scale-95 cursor-pointer transition-transform"
        >
          <span>下一页</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
}
