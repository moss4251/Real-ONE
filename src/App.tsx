import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { Page1Scales } from './components/Page1Scales';
import { Page2Multiplication } from './components/Page2Multiplication';
import { Page3Huarong } from './components/Page3Huarong';
import { Page4SpinningTop } from './components/Page4SpinningTop';
import { Page5ComparisonQuiz } from './components/Page5ComparisonQuiz';
import { getMuted, playTurnSound, preloadTurnAudio, setMuted } from './utils/audio';

type PageNum = 1 | 2 | 3 | 4 | 5;

// Cross-page preserved character guides positioned gently at bottom corners (pointer-events-none)
interface CharacterPose {
  leftX: string;
  leftScale: number;
  leftSrc: string;
  rightX: string;
  rightScale: number;
  rightSrc: string;
}

const PAGE_CHARACTERS: Record<PageNum, CharacterPose> = {
  1: {
    leftX: '16px',
    leftScale: 1,
    leftSrc: './assets/girl-stand.png', // 笑笑
    rightX: 'calc(100% - 92px)',
    rightScale: 1,
    rightSrc: './assets/boy-stand.png', // 淘气
  },
  2: {
    leftX: '24px',
    leftScale: 0.96,
    leftSrc: './assets/boy-2.png', // 奇思
    rightX: 'calc(100% - 96px)',
    rightScale: 0.96,
    rightSrc: './assets/girl-2.png', // 妙想
  },
  3: {
    leftX: '16px',
    leftScale: 1.06,
    leftSrc: './assets/old.png', // 智慧老人
    rightX: 'calc(100% - 88px)',
    rightScale: 0.92,
    rightSrc: './assets/boy-stand.png', // 淘气
  },
  4: {
    leftX: '20px',
    leftScale: 0.95,
    leftSrc: './assets/girl-stand.png', // 笑笑
    rightX: 'calc(100% - 92px)',
    rightScale: 1.04,
    rightSrc: './assets/old.png', // 智慧老人
  },
  5: {
    leftX: '20px',
    leftScale: 1.02,
    leftSrc: './assets/old.png', // 智慧老人
    rightX: 'calc(100% - 94px)',
    rightScale: 0.98,
    rightSrc: './assets/girl-2.png', // 妙想
  },
};

const PAGE_BUTTONS: { num: PageNum; label: string }[] = [
  { num: 1, label: '1 · 天平代换' },
  { num: 2, label: '2 · 乘法的意义' },
  { num: 3, label: '3 · 华容道' },
  { num: 4, label: '4 · 陀螺旋转' },
  { num: 5, label: '5 · 平移与旋转' },
];

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageNum>(1);
  const [exitingPage, setExitingPage] = useState<PageNum | null>(null);
  const [muted, setMutedState] = useState<boolean>(getMuted());
  const exitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    preloadTurnAudio();
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const goToPage = (next: PageNum) => {
    if (next === currentPage) return;
    // Play turn.mp3 immediately with zero lag
    playTurnSound();
    if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    setExitingPage(currentPage);
    setCurrentPage(next);
    exitTimerRef.current = window.setTimeout(() => {
      setExitingPage(null);
    }, 2000);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
  };

  const renderPageContent = (page: PageNum) => {
    switch (page) {
      case 1:
        return <Page1Scales />;
      case 2:
        return <Page2Multiplication />;
      case 3:
        return <Page3Huarong />;
      case 4:
        return <Page4SpinningTop />;
      case 5:
        return <Page5ComparisonQuiz />;
    }
  };

  const charPose = PAGE_CHARACTERS[currentPage];

  return (
    <div className="min-h-screen w-full bg-[#F7F8F5] text-slate-900 flex flex-col">
      {/* Minimal Single-Row Top Bar (Controls Only) */}
      <header className="w-full px-4 sm:px-8 py-3 bg-white/90 backdrop-blur-sm border-b border-slate-200/80 flex items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {PAGE_BUTTONS.map((btn) => (
            <button
              key={btn.num}
              type="button"
              onClick={() => goToPage(btn.num)}
              className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                currentPage === btn.num
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => goToPage((currentPage - 1) as PageNum)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            上一页
          </button>

          <button
            type="button"
            disabled={currentPage === 5}
            onClick={() => goToPage((currentPage + 1) as PageNum)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 disabled:opacity-40 disabled:pointer-events-none cursor-pointer whitespace-nowrap"
          >
            下一页
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
            aria-label={muted ? '开启声音' : '静音'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Stage with 2s Crossfade Page Transitions */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto relative flex flex-col">
        {exitingPage !== null && (
          <div
            key={`exit-${exitingPage}`}
            className="absolute inset-0 pointer-events-none animate-page-exit z-10"
          >
            {renderPageContent(exitingPage)}
          </div>
        )}

        <div
          key={`page-${currentPage}`}
          className="flex-1 flex flex-col relative z-20 animate-page-enter"
        >
          {renderPageContent(currentPage)}
        </div>

        {/* Cross-page preserved character guides (slow-fast-slow easing, no text clutter) */}
        <div className="pointer-events-none fixed bottom-2 inset-x-0 z-30 hidden xl:block h-24">
          <img
            src={charPose.leftSrc}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute bottom-0 w-[72px] h-auto object-contain drop-shadow-sm opacity-90"
            style={{
              left: charPose.leftX,
              transform: `scale(${charPose.leftScale})`,
              transition:
                'left 1.6s cubic-bezier(0.45, 0, 0.55, 1), transform 1.6s cubic-bezier(0.45, 0, 0.55, 1)',
            }}
          />
          <img
            src={charPose.rightSrc}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute bottom-0 w-[72px] h-auto object-contain drop-shadow-sm opacity-90"
            style={{
              left: charPose.rightX,
              transform: `scale(${charPose.rightScale})`,
              transition:
                'left 1.6s cubic-bezier(0.45, 0, 0.55, 1), transform 1.6s cubic-bezier(0.45, 0, 0.55, 1)',
            }}
          />
        </div>
      </main>
    </div>
  );
}
