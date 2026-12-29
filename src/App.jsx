import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, RotateCcw, BookOpen } from 'lucide-react';
import Page2CurrencyIntro from './components/Page2CurrencyIntro';
import Page4Explore from './components/Page4Explore';
import Page5ShopSim from './components/Page5ShopSim';
import { initAudio, playTurnSound } from './utils/audio';

/**
 * Mobile-Landscape Courseware Shell (3 focused pages):
 * - Page 1 (原第2页): 认识人民币面额（平移出示、放大居中与正反翻转）
 * - Page 2 (原第4页): 元角分之间的换算（演示 + 互换练习）
 * - Page 3 (原第5页): 模拟购物与收银找零
 */
export default function App() {
  const [currentPage, setCurrentPage] = useState(1);
  const [isFlipping, setIsFlipping] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Initialize audio context on first user interaction
  useEffect(() => {
    const handleFirstGesture = () => {
      initAudio();
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
    };
    window.addEventListener('click', handleFirstGesture);
    window.addEventListener('touchstart', handleFirstGesture);
    return () => {
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
    };
  }, []);

  // Handle Page Flip with Priority turn.mp3 and 2s Cross-fade
  const handlePageChange = (targetPage) => {
    if (targetPage === currentPage || isFlipping) return;

    if (soundEnabled) {
      playTurnSound();
    }

    setIsFlipping(true);

    setTimeout(() => {
      setCurrentPage(targetPage);
      setTimeout(() => {
        setIsFlipping(false);
      }, 950);
    }, 1000);
  };

  const PAGES = [
    { num: 1, label: '一、认识面额' },
    { num: 2, label: '二、元角分换算' },
    { num: 3, label: '三、购物收银' },
  ];

  return (
    <div className="w-full h-[100dvh] bg-slate-950 text-slate-100 flex flex-col overflow-hidden select-none">
      {/* ================= COMPACT MOBILE-LANDSCAPE TOP NAV ================= */}
      <header className="w-full h-10 lg:h-12 shrink-0 safe-px bg-slate-950/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between z-40">
        <nav className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto">
          {PAGES.map((p) => {
            const isActive = currentPage === p.num;
            return (
              <button
                key={p.num}
                onClick={() => handlePageChange(p.num)}
                disabled={isFlipping}
                className={`px-2.5 sm:px-3.5 py-1 text-xs lg:text-sm font-bold rounded-lg lg:rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-sm font-black'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center space-x-1.5 shrink-0">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg lg:rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            title="音效开关"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-amber-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-slate-500" />
            )}
          </button>

          <button
            onClick={() => handlePageChange(1)}
            className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg lg:rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            title="首页"
          >
            <RotateCcw className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
          </button>
        </div>
      </header>

      {/* ================= MAIN STAGE (exact remaining height, 2s cross-fade) ================= */}
      <main
        className={`flex-1 min-h-0 w-full relative overflow-hidden transition-all duration-1000 ease-in-out ${
          isFlipping ? 'opacity-0 scale-[0.985] pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        {currentPage === 1 && (
          <Page2CurrencyIntro
            onNextPage={() => handlePageChange(2)}
            soundEnabled={soundEnabled}
          />
        )}

        {currentPage === 2 && (
          <Page4Explore
            onPrevPage={() => handlePageChange(1)}
            onNextPage={() => handlePageChange(3)}
            soundEnabled={soundEnabled}
          />
        )}

        {currentPage === 3 && (
          <Page5ShopSim
            onPrevPage={() => handlePageChange(2)}
            soundEnabled={soundEnabled}
          />
        )}
      </main>

      {/* Cross-fade Flip Veil during 2s Page Transition */}
      {isFlipping && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm pointer-events-none flex items-center justify-center">
          <div className="flex items-center space-x-2 px-4 py-2 rounded-2xl bg-slate-900 border border-amber-400/60 text-amber-300 font-bold text-sm shadow-2xl">
            <BookOpen className="w-4 h-4 animate-spin" />
            <span>翻页中...</span>
          </div>
        </div>
      )}
    </div>
  );
}
