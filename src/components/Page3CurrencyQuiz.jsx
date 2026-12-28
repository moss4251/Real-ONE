import React, { useState } from 'react';
import { Volume2, CheckCircle2, XCircle, ArrowRight, ArrowLeft, Trophy, Sparkles, Dog, AlertCircle } from 'lucide-react';
import { QUIZ_QUESTIONS, CURRENCY_BILLS } from '../data/currencyData';
import RmbBill from './RmbBill';
import { playCorrectSound, playWrongSound, playFanfare, speakChinese } from '../utils/audio';

/**
 * Page 3: Currency Cropped View Test & 30-Yuan Paradox Challenge
 * - Questions 1-6: Cropped macro views of 100元, 50元, 20元, 10元, 5元, 5毛
 *   Question: "你知道这是什么吗？"
 * - Question 7: "小明买了一个23元的玩具小狗，付给收银员一张30元的纸币，找零7元。"
 *   Question: "找出这句话的问题"
 */
export default function Page3CurrencyQuiz({ onNextPage, onPrevPage, soundEnabled = true }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [revealFullBill, setRevealFullBill] = useState(false);
  const [paradoxWrongKey, setParadoxWrongKey] = useState(null);

  const currentQ = QUIZ_QUESTIONS[currentIdx];
  const targetBill = currentQ.targetBillId
    ? CURRENCY_BILLS.find((b) => b.id === currentQ.targetBillId)
    : null;

  // Read current question prompt aloud
  const handleReadQuestion = () => {
    if (currentQ.isParadoxQuestion) {
      speakChinese(`${currentQ.scenarioText}。${currentQ.question}`);
    } else {
      speakChinese(currentQ.question);
    }
  };

  // Handle Option Click (Q1-Q6)
  const handleSelectOption = (option) => {
    if (isAnswered && isCorrect) return; // already solved

    setSelectedOption(option);
    const correct = option === currentQ.correctAnswer;
    setIsCorrect(correct);
    setIsAnswered(true);

    if (correct) {
      if (soundEnabled) {
        playCorrectSound();
        speakChinese(currentQ.formula);
      }
      setRevealFullBill(true);
    } else {
      if (soundEnabled) {
        playWrongSound();
        speakChinese('再仔细看一看，想一想哦！');
      }
    }
  };

  // Handle inline phrase click for Q7 paradox (no 3 options)
  const handleParadoxPick = (key) => {
    if (isCorrect) return;
    if (key === '30') {
      setIsCorrect(true);
      setIsAnswered(true);
      setParadoxWrongKey(null);
      if (soundEnabled) {
        playFanfare();
        speakChinese(currentQ.formula);
      }
    } else {
      setParadoxWrongKey(key);
      if (soundEnabled) {
        playWrongSound();
      }
      setTimeout(() => setParadoxWrongKey(null), 500);
    }
  };

  // Next Question
  const handleNext = () => {
    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setIsCorrect(false);
      setRevealFullBill(false);
      setParadoxWrongKey(null);
    } else {
      onNextPage();
    }
  };

  return (
    <div className="relative w-full h-full min-h-[100dvh] flex flex-col justify-between overflow-hidden select-none bg-slate-900 text-slate-100">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-radial from-slate-800 via-slate-900 to-slate-950 pointer-events-none" />

      {/* ================= TOP HEADER (QUIZ PROGRESS & QUESTION) ================= */}
      <header className="relative z-20 pt-3 px-3 sm:pt-4 sm:px-6 flex flex-col space-y-2">
        {/* Progress Dots */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            {QUIZ_QUESTIONS.map((q, idx) => (
              <div
                key={q.id}
                className={`h-2 rounded-full transition-all ${
                  idx === currentIdx
                    ? 'w-7 bg-amber-400'
                    : idx < currentIdx
                    ? 'w-3 bg-emerald-500'
                    : 'w-2 bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="px-3 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-amber-300">
            第 {currentIdx + 1} / {QUIZ_QUESTIONS.length} 题
          </div>
        </div>

        {/* Prompt Card */}
        <div
          onClick={handleReadQuestion}
          className="self-start inline-flex items-center space-x-2 px-4 py-2 rounded-2xl bg-slate-800/90 border border-amber-400/80 shadow-lg cursor-pointer hover:bg-slate-800 active:scale-98 transition-all"
        >
          <Volume2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-base sm:text-lg font-black text-amber-200">
            {currentQ.question}
          </span>
        </div>
      </header>

      {/* ================= MAIN QUESTION WORKSPACE ================= */}
      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-4 py-2 flex flex-col items-center justify-center">
        {/* ---------------- QUESTION 1~6: CROPPED DETAIL VIEW ---------------- */}
        {!currentQ.isParadoxQuestion && targetBill && (
          <div className="w-full flex flex-col items-center">
            {/* Banknote Visual (Cropped vs Revealed Full) */}
            <div className="relative my-2">
              {revealFullBill ? (
                /* Full Bill Revealed upon correct answer */
                <div className="w-64 sm:w-80 transition-all duration-700 shadow-2xl">
                  <RmbBill bill={targetBill} isFlipped={false} />
                  <div className="mt-2 text-center text-xs font-bold text-emerald-400 flex items-center justify-center space-x-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{targetBill.displayLabel}</span>
                  </div>
                </div>
              ) : (
                /* Macro Cropped Detail View */
                <RmbBill bill={targetBill} isCropped={true} />
              )}
            </div>

            {/* Multiple Choice Options */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-md mt-4">
              {currentQ.options.map((opt) => {
                const isSelected = selectedOption === opt;
                let btnStyle = 'bg-slate-800 text-slate-200 border-slate-700 hover:border-amber-400';

                if (isSelected) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-600 text-white border-emerald-400 scale-105 shadow-emerald-950/60 shadow-lg';
                  } else {
                    btnStyle = 'bg-rose-600 text-white border-rose-400 animate-shake';
                  }
                }

                return (
                  <button
                    key={opt}
                    onClick={() => handleSelectOption(opt)}
                    className={`py-3 px-2 rounded-2xl border-2 font-black text-base sm:text-lg shadow-md transition-all active:scale-95 cursor-pointer ${btnStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------------- QUESTION 7: 30-YUAN PARADOX (NO OPTIONS) ---------------- */}
        {currentQ.isParadoxQuestion && (
          <div className="w-full flex flex-col items-center">
            {/* Scenario Story Card with directly clickable key phrases */}
            <div className="w-full bg-gradient-to-br from-amber-500/10 via-slate-800 to-slate-850 border-2 border-amber-400/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0 border border-amber-400/40 shadow">
                  <Dog className="w-8 h-8 text-amber-300" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-white leading-loose text-center sm:text-left">
                  “小明买了一个
                  <button
                    type="button"
                    onClick={() => handleParadoxPick('23')}
                    className={`mx-1 px-2 py-0.5 rounded-xl font-mono transition-all cursor-pointer border-b-2 ${
                      paradoxWrongKey === '23'
                        ? 'bg-rose-500/30 border-rose-400 text-rose-200 animate-shake'
                        : 'text-amber-300 border-amber-400/60 hover:bg-amber-400/15'
                    }`}
                  >
                    23元
                  </button>
                  的玩具小狗，付给收银员一张
                  <button
                    type="button"
                    onClick={() => handleParadoxPick('30')}
                    className={`mx-1 px-2 py-0.5 rounded-xl font-mono transition-all cursor-pointer border-b-2 ${
                      isCorrect
                        ? 'bg-rose-600 border-rose-300 text-white line-through decoration-2 shadow-lg ring-4 ring-rose-400/40 scale-105'
                        : 'text-amber-300 border-amber-400/60 hover:bg-amber-400/15'
                    }`}
                  >
                    30元
                  </button>
                  的纸币，找零
                  <button
                    type="button"
                    onClick={() => handleParadoxPick('7')}
                    className={`mx-1 px-2 py-0.5 rounded-xl font-mono transition-all cursor-pointer border-b-2 ${
                      paradoxWrongKey === '7'
                        ? 'bg-rose-500/30 border-rose-400 text-rose-200 animate-shake'
                        : 'text-amber-300 border-amber-400/60 hover:bg-amber-400/15'
                    }`}
                  >
                    7元
                  </button>
                  。”
                </div>
              </div>
            </div>

            {isCorrect && (
              <div className="mt-6 px-6 py-3 rounded-2xl bg-emerald-600 border-2 border-emerald-300 text-white font-black text-lg sm:text-xl shadow-xl flex items-center space-x-2.5">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <span>没有30元的纸币</span>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ================= BOTTOM BAR (NAVIGATION) ================= */}
      <footer className="relative z-20 pb-3 px-3 sm:pb-5 sm:px-6 flex items-center justify-between">
        {/* Previous Question / Page */}
        <button
          onClick={() => {
            if (currentIdx > 0) {
              setCurrentIdx((prev) => prev - 1);
              setSelectedOption(null);
              setIsAnswered(false);
              setIsCorrect(false);
              setRevealFullBill(false);
              setParadoxWrongKey(null);
            } else {
              onPrevPage();
            }
          }}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold border border-slate-700 flex items-center space-x-1.5 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{currentIdx === 0 ? '上一页' : '上一题'}</span>
        </button>

        {/* Next Question / Next Page */}
        <button
          onClick={handleNext}
          disabled={!isCorrect}
          className={`px-6 py-2.5 sm:px-8 sm:py-3 rounded-2xl font-black text-sm sm:text-base shadow-xl flex items-center space-x-1.5 transition-all cursor-pointer ${
            isCorrect
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white border border-emerald-300 active:scale-95 animate-pulse'
              : 'bg-slate-800 text-slate-500 border border-slate-700 opacity-60 cursor-not-allowed'
          }`}
        >
          <span>{currentIdx === QUIZ_QUESTIONS.length - 1 ? '完成测试 / 下一页' : '下一题'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
}
