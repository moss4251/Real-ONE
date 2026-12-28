import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, RotateCcw, BookOpen } from 'lucide-react';
import Page1Supermarket from './components/Page1Supermarket';
import Page2CurrencyIntro from './components/Page2CurrencyIntro';
import Page3CurrencyQuiz from './components/Page3CurrencyQuiz';
import Page4Explore from './components/Page4Explore';
import Page5ShopSim from './components/Page5ShopSim';
import { initAudio, playTurnSound } from './utils/audio';

/**
 * Master Courseware Application: 《买东西》人民币认识互动课件
 * - Page 1: 超市入口，淘气、笑笑与奇思出场，嘈杂声，提问与《买东西》课题出示
 * - Page 2: 认识人民币，4秒平移出示（1939.mp3），放大居中与3D翻转（turn.mp3）
 * - Page 3: 局部小区域视图测试（100元、50元、20元、10元、5元、5毛）及30元悖论挑战
 * - Page 4: 元角分换算（1元=10角，1角=10分）
 * - Page 5: 模拟购物与收银找零互动实践
 * - 翻页优先播放 turn.mp3 并呈现 2秒 平滑淡入淡出过渡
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

    // 1. turn.mp3 优先播放，无滞后
    if (soundEnabled) {
      playTurnSound();
    }

    // 2. 启动 2s 淡入淡出过渡效果 (1s fade out + 1s fade in)
    setIsFlipping(true);

    setTimeout(() => {
      setCurrentPage(targetPage);
      setTimeout(() => {
        setIsFlipping(false);
      }, 950);
    }, 1000);
  };

  const PAGES = [
    { num: 1, label: '一、情境导入' },
    { num: 2, label: '二、认识面额' },
    { num: 3, label: '三、巩固测试' },
    { num: 4, label: '四、元角分' },
    { num: 5, label: '五、购物收银' },
  ];

  return (
    <div className="w-full h-full min-h-[100dvh] bg-slate-950 text-slate-100 flex flex-col justify-between overflow-hidden select-none">
      {/* ================= PERSISTENT TOP NAVIGATION BAR ================= */}
      <header className="w-full shrink-0 px-3 py-2 bg-slate-950/85 backdrop-blur-md border-b border-slate-800 flex items-center justify-between z-40">
        {/* Page Tab Selectors */}
        <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto py-0.5">
          {PAGES.map((p) => {
            const isActive = currentPage === p.num;
            return (
              <button
                key={p.num}
                onClick={() => handlePageChange(p.num)}
                disabled={isFlipping}
                className={`px-3 py-1 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-md font-black scale-102'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Global Controls: Sound & Restart */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer shadow"
            title="音效开关"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
          </button>

          <button
            onClick={() => handlePageChange(1)}
            className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer shadow"
            title="重回首页"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ================= MAIN COURSEWARE STAGE (2s Cross-fade transition) ================= */}
      <main
        className={`flex-1 w-full h-full relative transition-all duration-1000 ease-in-out ${
          isFlipping ? 'opacity-0 scale-98 pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        {currentPage === 1 && (
          <Page1Supermarket
            onNextPage={() => handlePageChange(2)}
            soundEnabled={soundEnabled}
          />
        )}

        {currentPage === 2 && (
          <Page2CurrencyIntro
            onNextPage={() => handlePageChange(3)}
            onPrevPage={() => handlePageChange(1)}
            soundEnabled={soundEnabled}
          />
        )}

        {currentPage === 3 && (
          <Page3CurrencyQuiz
            onNextPage={() => handlePageChange(4)}
            onPrevPage={() => handlePageChange(2)}
            soundEnabled={soundEnabled}
          />
        )}

        {currentPage === 4 && (
          <Page4Explore
            onRestart={() => handlePageChange(1)}
            onPrevPage={() => handlePageChange(3)}
            onNextPage={() => handlePageChange(5)}
            soundEnabled={soundEnabled}
          />
        )}

        {currentPage === 5 && (
          <Page5ShopSim
            onPrevPage={() => handlePageChange(4)}
            soundEnabled={soundEnabled}
          />
        )}
      </main>

      {/* Cross-fade Flip Veil Indicator during 2s Page Transition */}
      {isFlipping && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm pointer-events-none flex items-center justify-center animate-in fade-in duration-300">
          <div className="flex items-center space-x-2 px-4 py-2 rounded-2xl bg-slate-900 border border-amber-400/60 text-amber-300 font-bold text-sm shadow-2xl">
            <BookOpen className="w-4 h-4 animate-spin" />
            <span>翻页中...</span>
          </div>
        </div>
      )}
    </div>
  );
}
