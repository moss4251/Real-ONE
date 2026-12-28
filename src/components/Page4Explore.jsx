import React, { useState } from 'react';
import { RotateCcw, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { CURRENCY_BILLS } from '../data/currencyData';
import RmbBill from './RmbBill';
import { playSlideSound, speakChinese } from '../utils/audio';

/**
 * Page 4: 元角分换算上下两部分独立展示
 * - 上半部分：一元 = 10角（左边大1元，右边10张一角纸币）
 * - 下半部分：一角 = 10分（左边一角纸币，右边10个一分硬币）
 */
export default function Page4Explore({ onRestart, onPrevPage, onNextPage, soundEnabled = true }) {
  const [unlockedJiao, setUnlockedJiao] = useState(false);
  const [unlockedFen, setUnlockedFen] = useState(false);

  const oneYuanBill = CURRENCY_BILLS.find((b) => b.id === 'rmb-1');
  const oneJiaoBill = CURRENCY_BILLS.find((b) => b.id === 'rmb-0.1');
  const oneFenCoin = CURRENCY_BILLS.find((b) => b.id === 'rmb-coin-0.01');

  const handleJiaoClick = () => {
    if (!unlockedJiao) {
      setUnlockedJiao(true);
      if (soundEnabled) {
        playSlideSound();
        speakChinese('1元等于10角！');
      }
    }
  };

  const handleFenClick = () => {
    if (!unlockedFen) {
      setUnlockedFen(true);
      if (soundEnabled) {
        playSlideSound();
        speakChinese('1角等于10分！');
      }
    }
  };

  return (
    <div className="relative w-full h-full min-h-[100dvh] flex flex-col justify-between overflow-hidden select-none bg-slate-900 text-slate-100">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-radial from-slate-800 via-slate-900 to-slate-950 pointer-events-none" />

      {/* ================= HEADER ================= */}
      <header className="relative z-20 pt-3 px-3 sm:pt-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center font-black shadow">
            4
          </div>
          <div className="text-sm sm:text-base font-black text-amber-300">
            元角分换算
          </div>
        </div>

        <button
          onClick={onRestart}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-slate-700 flex items-center space-x-1 cursor-pointer active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>重新开始</span>
        </button>
      </header>

      {/* ================= MAIN SPLIT WORKSPACE ================= */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 py-3 flex flex-col justify-around gap-4">
        
        {/* ================= TOP SECTION: 1元 = 10角 ================= */}
        <div className="w-full bg-slate-800/80 border-2 border-slate-700 p-4 sm:p-5 rounded-3xl shadow-xl flex flex-col sm:flex-row items-center justify-around gap-4">
          {/* Left: 1元 */}
          <div className="flex flex-col items-center">
            <div className="text-xs font-bold text-amber-400 mb-1">基准面额</div>
            <div className="w-48 sm:w-56 shadow-2xl rounded-xl overflow-hidden transform hover:scale-105 transition-transform">
              <RmbBill bill={oneYuanBill} isFlipped={false} />
            </div>
          </div>

          {/* Center conversion trigger */}
          <div className="flex flex-col items-center">
            <button
              onClick={handleJiaoClick}
              className={`px-5 py-3 rounded-2xl border-2 font-black text-base sm:text-lg shadow-xl transition-all cursor-pointer flex items-center space-x-2 ${
                unlockedJiao
                  ? 'bg-emerald-600 border-emerald-400 text-white'
                  : 'bg-amber-400 hover:bg-amber-300 border-amber-200 text-slate-900 animate-bounce'
              }`}
            >
              <span>1元 = (</span>
              <span className="w-9 h-9 rounded-xl bg-white text-slate-900 flex items-center justify-center font-mono text-xl">
                {unlockedJiao ? '10' : '?'}
              </span>
              <span>) 角</span>
            </button>
            <div className="text-[11px] text-slate-400 mt-1">点击换算</div>
          </div>

          {/* Right: 10张一角纸币 (unlocked) */}
          <div className="flex flex-col items-center">
            <div className="text-xs font-bold text-amber-400 mb-1">10张一角纸币</div>
            {unlockedJiao ? (
              <div className="w-44 max-h-36 overflow-y-auto space-y-1.5 p-2 bg-slate-900/90 rounded-2xl border border-slate-800 animate-in zoom-in-75 duration-500">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <div key={idx} className="w-full transform scale-95 shadow rounded-md overflow-hidden">
                    <RmbBill bill={oneJiaoBill} isFlipped={false} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="w-44 h-28 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/40 flex items-center justify-center text-slate-500 text-xs font-bold">
                点击左侧换算显示
              </div>
            )}
          </div>
        </div>

        {/* ================= BOTTOM SECTION: 1角 = 10分 ================= */}
        <div className="w-full bg-slate-800/80 border-2 border-slate-700 p-4 sm:p-5 rounded-3xl shadow-xl flex flex-col sm:flex-row items-center justify-around gap-4">
          {/* Left: 1角纸币 */}
          <div className="flex flex-col items-center">
            <div className="text-xs font-bold text-amber-400 mb-1">基准角币</div>
            <div className="w-48 sm:w-56 shadow-2xl rounded-xl overflow-hidden transform hover:scale-105 transition-transform">
              <RmbBill bill={oneJiaoBill} isFlipped={false} />
            </div>
          </div>

          {/* Center conversion trigger */}
          <div className="flex flex-col items-center">
            <button
              onClick={handleFenClick}
              className={`px-5 py-3 rounded-2xl border-2 font-black text-base sm:text-lg shadow-xl transition-all cursor-pointer flex items-center space-x-2 ${
                unlockedFen
                  ? 'bg-emerald-600 border-emerald-400 text-white'
                  : 'bg-amber-400 hover:bg-amber-300 border-amber-200 text-slate-900 animate-bounce'
              }`}
            >
              <span>1角 = (</span>
              <span className="w-9 h-9 rounded-xl bg-white text-slate-900 flex items-center justify-center font-mono text-xl">
                {unlockedFen ? '10' : '?'}
              </span>
              <span>) 分</span>
            </button>
            <div className="text-[11px] text-slate-400 mt-1">点击换算</div>
          </div>

          {/* Right: 10个一分硬币 (unlocked) */}
          <div className="flex flex-col items-center">
            <div className="text-xs font-bold text-amber-400 mb-1">10个一分硬币</div>
            {unlockedFen ? (
              <div className="w-48 max-h-36 overflow-y-auto p-2 bg-slate-900/90 rounded-2xl border border-slate-800 grid grid-cols-2 gap-2 animate-in zoom-in-75 duration-500">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <div key={idx} className="h-12 shadow rounded-full overflow-hidden border border-slate-700 bg-slate-800 p-0.5 flex items-center justify-center">
                    <img src={oneFenCoin.frontImg} alt="1分" className="w-full h-full object-contain" draggable={false} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="w-48 h-28 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/40 flex items-center justify-center text-slate-500 text-xs font-bold">
                点击左侧换算显示
              </div>
            )}
          </div>
        </div>

      </main>

      {/* ================= BOTTOM BAR ================= */}
      <footer className="relative z-20 pb-3 px-3 sm:pb-5 sm:px-6 flex items-center justify-between">
        <button
          onClick={onPrevPage}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold border border-slate-700 flex items-center space-x-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>上一页</span>
        </button>

        <button
          onClick={onNextPage}
          className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white font-black text-sm shadow-xl flex items-center space-x-1.5 active:scale-95 cursor-pointer"
        >
          <span>下一页</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
}
