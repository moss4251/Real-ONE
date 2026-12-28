import React, { useState, useEffect } from 'react';
import { Volume2, Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';
import { startMarketAmbience, stopMarketAmbience, speakChinese, playFanfare } from '../utils/audio';

/**
 * Page 1: Supermarket Entrance & Lesson Topic Reveal
 * - Background: 超市.png
 * - Taoqi and Mother enter from the right side
 * - Supermarket bustling ambience sound
 * - Top-left question: "你知道他们在哪里？他们准备做什么呢？"
 * - Clicking Taoqi reveals the lesson topic: 《买东西》!
 * - Bottom-right: Next page button
 */
export default function Page1Supermarket({ onNextPage, soundEnabled = true }) {
  const [hasEntered, setHasEntered] = useState(false);
  const [topicRevealed, setTopicRevealed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Start character walking animation and supermarket ambience on load
  useEffect(() => {
    const enterTimer = setTimeout(() => {
      setHasEntered(true);
    }, 200);

    if (soundEnabled) {
      startMarketAmbience(0.18);
    }

    return () => {
      clearTimeout(enterTimer);
      stopMarketAmbience();
    };
  }, [soundEnabled]);

  // Click on question to read aloud
  const handleReadQuestion = () => {
    setIsSpeaking(true);
    speakChinese('你知道他们在哪里？他们准备做什么呢？');
    setTimeout(() => setIsSpeaking(false), 3000);
  };

  // Click on Taoqi to reveal the lesson topic 《买东西》
  const handleTaoqiClick = () => {
    if (topicRevealed) return;
    setTopicRevealed(true);
    if (soundEnabled) {
      playFanfare();
      speakChinese('买东西！我们要去超市买东西啦！');
    }
  };

  return (
    <div className="relative w-full h-full min-h-[100dvh] flex flex-col justify-between overflow-hidden select-none bg-slate-950">
      {/* ================= BACKGROUND: 超市.png ================= */}
      <div className="absolute inset-0 w-full h-full">
        <img
          src="./assets/超市.png"
          alt="超市"
          className="w-full h-full object-cover object-center filter brightness-95"
          draggable={false}
        />
        {/* Soft vignette overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/40 pointer-events-none" />
      </div>

      {/* ================= TOP-LEFT QUESTION ================= */}
      <div className="relative z-20 pt-4 px-4 sm:pt-6 sm:px-6">
        <div
          onClick={handleReadQuestion}
          className="inline-flex items-center space-x-2.5 px-4 py-2.5 rounded-2xl bg-slate-900/85 backdrop-blur-md border-2 border-amber-400/80 shadow-2xl cursor-pointer hover:scale-102 active:scale-98 transition-all group"
        >
          <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center shrink-0 shadow-md group-hover:rotate-12 transition-transform">
            <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-bounce text-rose-600' : ''}`} />
          </div>
          <span className="text-base sm:text-lg font-black text-amber-200 tracking-wide drop-shadow">
            你知道他们在哪里？他们准备做什么呢？
          </span>
        </div>
      </div>

      {/* ================= CENTER LESSON TOPIC BANNER (《买东西》) ================= */}
      <div className="relative z-30 flex-1 flex flex-col items-center justify-center pointer-events-none px-4">
        {topicRevealed ? (
          <div className="flex flex-col items-center animate-in zoom-in-75 duration-700 pointer-events-auto">
            {/* Celebration Burst Badge */}
            <div className="relative flex items-center justify-center">
              <div className="absolute -inset-6 bg-gradient-to-r from-amber-500 via-rose-500 to-amber-500 rounded-full blur-xl opacity-75 animate-pulse" />
              
              {/* Ribbon Banner */}
              <div className="relative px-8 py-4 sm:px-12 sm:py-5 bg-gradient-to-b from-amber-400 via-amber-300 to-yellow-500 border-4 border-amber-200 rounded-3xl shadow-2xl flex items-center space-x-3 transform -rotate-1 hover:rotate-0 transition-transform">
                <ShoppingBag className="w-8 h-8 sm:w-10 sm:h-10 text-rose-600 animate-bounce" />
                <span className="text-3xl sm:text-5xl font-black text-slate-900 tracking-widest drop-shadow-md">
                  买 东 西
                </span>
                <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-amber-800 animate-spin" />
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* ================= CHARACTERS (XIAOXIAO, QISI, TAOQI) ENTER FROM RIGHT ================= */}
      <div
        className={`relative z-20 w-full flex items-end justify-end pr-4 sm:pr-16 pb-4 sm:pb-8 transition-transform duration-1000 cubic-bezier(0.25, 1, 0.5, 1) ${
          hasEntered ? 'translate-x-0' : 'translate-x-[120%]'
        }`}
      >
        <div className="flex items-end space-x-2 sm:space-x-4">
          {/* Qisi (奇思) */}
          <div
            onClick={handleTaoqiClick}
            className={`relative flex flex-col items-center cursor-pointer group transition-transform ${
              topicRevealed ? 'animate-bounce' : 'hover:scale-105 active:scale-95'
            }`}
          >
            <img
              src="./assets/boy-2.png"
              alt="奇思"
              className="h-44 sm:h-56 w-auto object-contain filter drop-shadow-2xl select-none group-hover:brightness-110"
              draggable={false}
            />
          </div>

          {/* Xiaoxiao (笑笑) */}
          <div
            onClick={handleTaoqiClick}
            className={`relative flex flex-col items-center cursor-pointer group transition-transform ${
              topicRevealed ? 'animate-bounce' : 'hover:scale-105 active:scale-95'
            }`}
          >
            <img
              src="./assets/girl-stand.png"
              alt="笑笑"
              className="h-44 sm:h-56 w-auto object-contain filter drop-shadow-2xl select-none group-hover:brightness-110"
              draggable={false}
            />
          </div>

          {/* Taoqi (淘气 - Primary clickable) */}
          <div
            onClick={handleTaoqiClick}
            className={`relative flex flex-col items-center cursor-pointer group transition-transform ${
              topicRevealed ? 'animate-bounce' : 'hover:scale-105 active:scale-95'
            }`}
          >
            <img
              src="./assets/boy-stand.png"
              alt="淘气"
              className="h-44 sm:h-56 w-auto object-contain filter drop-shadow-2xl select-none group-hover:brightness-110"
              draggable={false}
            />
          </div>
        </div>
      </div>

      {/* ================= BOTTOM-RIGHT: NEXT PAGE BUTTON ================= */}
      <div className="relative z-30 pb-4 pr-4 sm:pb-6 sm:pr-6 flex justify-end">
        <button
          onClick={onNextPage}
          className="px-6 py-3 sm:px-8 sm:py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 active:scale-95 text-white font-black text-base sm:text-lg shadow-2xl shadow-amber-950/60 border-2 border-amber-200 flex items-center space-x-2 transition-all cursor-pointer group"
        >
          <span>下一页</span>
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}
