import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, FastForward, ArrowRight, Eye, Undo2 } from 'lucide-react';
import { CURRENCY_BILLS } from '../data/currencyData';
import RmbBill from './RmbBill';
import { playSlideSound, playTurnSound, speakChinese } from '../utils/audio';

const EASE_SOFT = [0.22, 1, 0.36, 1];

/**
 * Page 1 (原第2页): Renminbi Denominations Sequential Introduction & 3D Flip
 * Tuned for mobile landscape (667x375 - 932x430) & desktop with 7x2 zero-scroll grid.
 */
export default function Page2CurrencyIntro({ onNextPage, soundEnabled = true }) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [isSequencing, setIsSequencing] = useState(false);
  const sequenceTimerRef = useRef(null);

  const [zoomedBill, setZoomedBill] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleStartSequence = () => {
    if (soundEnabled) {
      speakChinese('你知道买东西需要用到什么吗？我们需要用到人民币！');
    }
    if (revealedCount >= CURRENCY_BILLS.length) return;

    setIsSequencing(true);
    setRevealedCount(1);
    if (soundEnabled) {
      playSlideSound();
    }
  };

  useEffect(() => {
    if (!isSequencing) return;

    if (revealedCount < CURRENCY_BILLS.length) {
      sequenceTimerRef.current = setTimeout(() => {
        setRevealedCount((prev) => {
          const next = prev + 1;
          if (soundEnabled) playSlideSound();
          if (next >= CURRENCY_BILLS.length) setIsSequencing(false);
          return next;
        });
      }, 4000);
    } else {
      setIsSequencing(false);
    }

    return () => {
      if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current);
    };
  }, [isSequencing, revealedCount, soundEnabled]);

  const handleShowAll = () => {
    if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current);
    setIsSequencing(false);
    setRevealedCount(CURRENCY_BILLS.length);
    if (soundEnabled) playSlideSound();
  };

  const handleBillClick = (bill) => {
    setZoomedBill(bill);
    setIsFlipped(false);
  };

  const handleFlipBill = () => {
    if (soundEnabled) playTurnSound();
    setIsFlipped((f) => !f);
  };

  const handleCloseZoom = () => {
    if (soundEnabled) playTurnSound();
    setZoomedBill(null);
    setIsFlipped(false);
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none bg-slate-900 text-slate-100">
      <div className="absolute inset-0 bg-radial from-slate-800 via-slate-900 to-slate-950 pointer-events-none" />

      {/* ================= COMPACT HEADER ================= */}
      <header className="relative z-20 pt-2 safe-px flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={handleStartSequence}
          className={`px-3 py-1.5 lg:px-4 lg:py-2 rounded-xl lg:rounded-2xl border-2 transition-all cursor-pointer flex items-center space-x-2 shadow-lg ${
            revealedCount === 0
              ? 'bg-amber-400 text-slate-900 border-white animate-pulse'
              : 'bg-slate-900/90 text-amber-300 border-amber-400/80 hover:bg-slate-800'
          }`}
        >
          <div className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-amber-500/20 text-current flex items-center justify-center shrink-0">
            <Volume2 className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
          </div>
          <span className="text-xs sm:text-sm lg:text-base font-black tracking-wide whitespace-nowrap">
            你知道买东西需要用到什么吗？
          </span>
        </button>

        <div className="flex items-center space-x-1.5 shrink-0">
          {revealedCount > 0 && revealedCount < CURRENCY_BILLS.length && (
            <>
              <div className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] lg:text-xs font-mono font-bold text-amber-300">
                {revealedCount} / {CURRENCY_BILLS.length}
              </div>
              <button
                onClick={handleShowAll}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] lg:text-xs font-bold border border-slate-700 flex items-center space-x-1 cursor-pointer active:scale-95"
              >
                <FastForward className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                <span>全部出示</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* ================= MAIN 7×2 ZERO-SCROLL LANDSCAPE GRID ================= */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-6xl mx-auto safe-px py-1.5 lg:py-3 flex flex-col justify-center">
        {revealedCount > 0 && (
          <div className="grid grid-cols-5 sm:grid-cols-7 gap-1.5 sm:gap-2 lg:gap-3 w-full items-center">
            {CURRENCY_BILLS.slice(0, revealedCount).map((bill) => (
              <div
                key={bill.id}
                onClick={() => handleBillClick(bill)}
                className="flex flex-col items-center group cursor-pointer"
                style={{
                  animation: 'slideInFromTopLeft 0.75s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
                }}
              >
                <div className="w-full transform group-hover:scale-105 group-hover:-translate-y-0.5 transition-all duration-300 shadow-lg rounded-lg lg:rounded-xl">
                  <RmbBill bill={bill} isFlipped={false} />
                </div>

                <div className="mt-1 flex items-center space-x-0.5 px-1.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[9px] sm:text-[10px] lg:text-[11px] font-bold text-slate-300 group-hover:text-amber-300 group-hover:border-amber-400/60 transition-colors whitespace-nowrap">
                  <span>{bill.displayLabel}</span>
                  <Eye className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-slate-500 group-hover:text-amber-400 hidden lg:inline" />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ================= COMPACT FOOTER ================= */}
      <footer className="relative z-20 safe-px safe-pb pt-1 flex items-center justify-end shrink-0">
        <button
          onClick={onNextPage}
          className="px-4 py-1.5 lg:px-7 lg:py-2.5 rounded-xl lg:rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white font-black text-xs sm:text-sm lg:text-base shadow-lg border border-amber-300 flex items-center space-x-1.5 active:scale-95 transition-all cursor-pointer"
        >
          <span>下一页</span>
          <ArrowRight className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
        </button>
      </footer>

      {/* ================= ENLARGED SPOTLIGHT MODAL (mobile-landscape safe) ================= */}
      <AnimatePresence>
        {zoomedBill && (
          <motion.div
            key="zoom-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_SOFT }}
            className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-between safe-px py-2.5 lg:py-6"
          >
            {/* Top label */}
            <div className="w-full max-w-3xl flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2">
                <span className="text-lg sm:text-xl lg:text-3xl font-black text-amber-300">
                  {zoomedBill.displayLabel}
                </span>
                <span className="text-[11px] lg:text-sm px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {zoomedBill.traditionalName}
                </span>
              </div>
              <div className="text-xs sm:text-sm lg:text-base font-bold text-amber-300">
                {isFlipped ? `背面：${zoomedBill.landmark}` : '正面'}
              </div>
            </div>

            {/* Centered Large Banknote/Coin constrained cleanly by viewport height */}
            <motion.div
              initial={{ scale: 0.72, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.78, opacity: 0, y: 12 }}
              transition={{ duration: 0.4, ease: EASE_SOFT }}
              className="flex-1 min-h-0 w-full flex items-center justify-center py-2"
            >
              <div
                onClick={handleFlipBill}
                className="cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-transform"
                style={{
                  width: zoomedBill.isCoin
                    ? 'min(52dvh, 260px)'
                    : 'min(76vw, calc(56dvh * 155 / 77), 540px)',
                  filter: 'drop-shadow(0 16px 26px rgba(0,0,0,0.65))',
                }}
              >
                <RmbBill bill={zoomedBill} isFlipped={isFlipped} />
              </div>
            </motion.div>

            {/* Bottom Return Button */}
            <div className="w-full max-w-3xl flex justify-end shrink-0">
              <button
                onClick={handleCloseZoom}
                className="px-4 py-1.5 lg:px-6 lg:py-2.5 rounded-xl lg:rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-amber-300 font-black text-xs sm:text-sm lg:text-base border-2 border-amber-400/80 shadow-xl flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                <span>返回</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes slideInFromTopLeft {
          0% {
            opacity: 0;
            transform: translate(-120px, -100px) scale(0.3) rotate(-14deg);
          }
          100% {
            opacity: 1;
            transform: translate(0, 0) scale(1) rotate(0deg);
          }
        }
      `}</style>
    </div>
  );
}
