import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Play, Pause, FastForward, RotateCcw, ArrowRight, ArrowLeft, Eye, Undo2 } from 'lucide-react';
import { CURRENCY_BILLS } from '../data/currencyData';
import RmbBill from './RmbBill';
import { playSlideSound, playTurnSound, speakChinese } from '../utils/audio';

/**
 * Page 2: Renminbi Denominations Sequential Introduction & Interactive 3D Zoom Flip
 * - Top-left question: "你知道买东西需要用到什么吗？"
 * - Clicking starts sequential translation of RMB from largest to smallest (100 -> 50 -> 20 -> 10 -> 5 -> 1 -> 5角 -> 1角)
 * - Each note slides from top-left onto screen, playing 1939.mp3, taking 4s per note.
 * - Clicking any bill zooms & centers it, blurring the background.
 * - Clicking zoomed bill flips to back (turn.mp3).
 * - Bottom-right "返回" button returns to the tiled spread.
 * - Bottom-right "下一页" advances to Page 3.
 */
export default function Page2CurrencyIntro({ onNextPage, onPrevPage, soundEnabled = true }) {
  // Number of bills currently revealed and slid onto the screen (0 to 8)
  const [revealedCount, setRevealedCount] = useState(0);
  const [isSequencing, setIsSequencing] = useState(false);
  const sequenceTimerRef = useRef(null);

  // Zoomed Bill State (null or bill object)
  const [zoomedBill, setZoomedBill] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);

  // Start sequence when clicking the top-left question
  const handleStartSequence = () => {
    if (soundEnabled) {
      speakChinese('你知道买东西需要用到什么吗？我们需要用到人民币！');
    }

    if (revealedCount >= CURRENCY_BILLS.length) return;

    setIsSequencing(true);
    // Slide first bill immediately with 1939.mp3
    setRevealedCount(1);
    if (soundEnabled) {
      playSlideSound();
    }
  };

  // 4-second interval for subsequent bills
  useEffect(() => {
    if (!isSequencing) return;

    if (revealedCount < CURRENCY_BILLS.length) {
      sequenceTimerRef.current = setTimeout(() => {
        setRevealedCount((prev) => {
          const next = prev + 1;
          if (soundEnabled) {
            playSlideSound();
          }
          if (next >= CURRENCY_BILLS.length) {
            setIsSequencing(false);
          }
          return next;
        });
      }, 4000); // exactly 4 seconds per bill
    } else {
      setIsSequencing(false);
    }

    return () => {
      if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current);
    };
  }, [isSequencing, revealedCount, soundEnabled]);

  // Fast-forward / Reveal All
  const handleShowAll = () => {
    if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current);
    setIsSequencing(false);
    setRevealedCount(CURRENCY_BILLS.length);
    if (soundEnabled) playSlideSound();
  };

  // Open Zoom View on any bill
  const handleBillClick = (bill) => {
    setZoomedBill(bill);
    setIsFlipped(false); // default front face up
  };

  // Flip zoomed bill between front and back
  const handleFlipBill = () => {
    if (soundEnabled) {
      playTurnSound();
    }
    setIsFlipped(!isFlipped);
  };

  // Close Zoom View and return to grid
  const handleCloseZoom = () => {
    if (soundEnabled) {
      playTurnSound();
    }
    setZoomedBill(null);
    setIsFlipped(false);
  };

  return (
    <div className="relative w-full h-full min-h-[100dvh] flex flex-col justify-between overflow-hidden select-none bg-slate-900 text-slate-100">
      {/* Background Subtle Gradient & Classroom Grid */}
      <div className="absolute inset-0 bg-radial from-slate-850 via-slate-900 to-slate-950 pointer-events-none" />

      {/* ================= TOP HEADER (QUESTION & CONTROLS) ================= */}
      <header className="relative z-20 pt-3 px-3 sm:pt-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
        {/* Top-Left Clickable Question: “你知道买东西需要用到什么吗？” */}
        <div
          onClick={handleStartSequence}
          className={`px-4 py-2 sm:py-2.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center space-x-2.5 shadow-xl ${
            revealedCount === 0
              ? 'bg-amber-400 text-slate-900 border-white animate-bounce'
              : 'bg-slate-900/90 text-amber-300 border-amber-400/80 hover:bg-slate-800'
          }`}
        >
          <div className="w-7 h-7 rounded-full bg-amber-500/20 text-current flex items-center justify-center shrink-0">
            <Volume2 className="w-4 h-4" />
          </div>
          <span className="text-sm sm:text-base font-black tracking-wide">
            你知道买东西需要用到什么吗？
          </span>
        </div>

        {/* Sequencing Progress Indicator & Speed Controls */}
        <div className="flex items-center space-x-2">
          {revealedCount > 0 && revealedCount < CURRENCY_BILLS.length && (
            <div className="px-3 py-1 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-amber-300 flex items-center space-x-1.5">
              <span>{revealedCount} / {CURRENCY_BILLS.length}</span>
            </div>
          )}

          {/* Skip / Show All Button */}
          {revealedCount > 0 && revealedCount < CURRENCY_BILLS.length && (
            <button
              onClick={handleShowAll}
              className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 flex items-center space-x-1 cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>全部出示</span>
            </button>
          )}
        </div>
      </header>

      {/* ================= MAIN WORKSPACE: TILED SPREAD OF RMB NOTES ================= */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-3 flex flex-col justify-center">
        {revealedCount === 0 ? null : (
          /* 7-column responsive grid of revealed banknotes and coins */
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-2.5 sm:gap-3 w-full">
            {CURRENCY_BILLS.slice(0, revealedCount).map((bill) => (
              <div
                key={bill.id}
                onClick={() => handleBillClick(bill)}
                className="flex flex-col items-center group cursor-pointer"
                style={{
                  animation: 'slideInFromTopLeft 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
                }}
              >
                {/* Banknote card */}
                <div className="w-full transform group-hover:scale-105 group-hover:-translate-y-1 transition-all duration-300 shadow-xl rounded-xl">
                  <RmbBill bill={bill} isFlipped={false} />
                </div>

                {/* Subtitle Badge */}
                <div className="mt-1 flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 group-hover:text-amber-300 group-hover:border-amber-400/60 transition-colors">
                  <span>{bill.displayLabel}</span>
                  <Eye className="w-3 h-3 text-slate-500 group-hover:text-amber-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ================= BOTTOM BAR (NAVIGATION & RETURN) ================= */}
      <footer className="relative z-20 pb-3 px-3 sm:pb-5 sm:px-6 flex items-center justify-between">
        {/* Previous Page */}
        <button
          onClick={onPrevPage}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold border border-slate-700 flex items-center space-x-1.5 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>上一页</span>
        </button>

        {/* Next Page */}
        <button
          onClick={onNextPage}
          className="px-6 py-2.5 sm:px-8 sm:py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white font-black text-sm sm:text-base shadow-xl border border-amber-300 flex items-center space-x-1.5 active:scale-95 transition-all cursor-pointer"
        >
          <span>下一页</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>

      {/* ================= ENLARGED SPOTLIGHT MODAL (放大并居中，其余模糊化) ================= */}
      {zoomedBill && (
        <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-8 animate-in fade-in duration-300">
          {/* Top Info Bar */}
          <div className="w-full max-w-xl flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              <span className="text-2xl sm:text-3xl font-black text-amber-300">
                {zoomedBill.displayLabel}
              </span>
              <span className="text-sm px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {zoomedBill.traditionalName}
              </span>
            </div>
          </div>

          {/* Centered Large Banknote with Envelope Zoom and 3D Flip */}
          <div className="w-full max-w-xl flex flex-col items-center justify-center my-auto animate-in zoom-in-75 duration-500">
            <div
              onClick={handleFlipBill}
              className="w-full max-w-md sm:max-w-lg cursor-pointer transform hover:scale-102 transition-transform shadow-2xl"
              style={{
                filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.65))',
              }}
            >
              <RmbBill bill={zoomedBill} isFlipped={isFlipped} />
            </div>

            {/* Side Indicator */}
            <div className="mt-3 text-center">
              <div className="text-sm sm:text-base font-bold text-amber-300">
                {isFlipped ? `背面：${zoomedBill.landmark}` : `正面`}
              </div>
            </div>
          </div>

          {/* Bottom Return Button (右下角返回则会到面额平铺的页面中) */}
          <div className="w-full max-w-xl flex justify-end pb-2">
            <button
              onClick={handleCloseZoom}
              className="px-6 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-amber-300 font-black text-sm sm:text-base border-2 border-amber-400/80 shadow-2xl flex items-center space-x-2 transition-all cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
              <span>返回</span>
            </button>
          </div>
        </div>
      )}

      {/* Custom Keyframes for Top-Left Slide-In */}
      <style>{`
        @keyframes slideInFromTopLeft {
          0% {
            opacity: 0;
            transform: translate(-140px, -140px) scale(0.3) rotate(-18deg);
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
