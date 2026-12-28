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

  // Handle Option Click
  const handleSelectOption = (option) => {
    if (isAnswered && isCorrect) return; // already solved

    setSelectedOption(option);
    const correct = option === currentQ.correctAnswer;
    setIsCorrect(correct);
    setIsAnswered(true);

    if (correct) {
      if (soundEnabled) {
        if (currentQ.isParadoxQuestion) {
          playFanfare();
        } else {
          playCorrectSound();
        }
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

  // Next Question
  const handleNext = () => {
    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setIsCorrect(false);
      setRevealFullBill(false);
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
          <div className="w-full flex flex-col items-center animate-in zoom-in-90 duration-300">
            {/* Banknote Visual (Cropped vs Revealed Full) */}
            <div className="relative my-2">
              {revealFullBill ? (
                /* Full Bill Revealed upon correct answer */
                <div className="w-64 sm:w-80 transition-all duration-700 animate-in zoom-in-75 shadow-2xl">
                  <RmbBill bill={targetBill} isFlipped={false} />
                  <div className="mt-2 text-center text-xs font-bold text-emerald-400 flex items-center justify-center space-x-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>正确！这是完整的 {targetBill.displayLabel}</span>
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

        {/* ---------------- QUESTION 7: 30-YUAN PARADOX PUZZLE ---------------- */}
        {currentQ.isParadoxQuestion && (
          <div className="w-full flex flex-col items-center animate-in zoom-in-90 duration-400">
            {/* Scenario Story Card */}
            <div className="w-full bg-gradient-to-br from-amber-500/10 via-slate-800 to-slate-850 border-2 border-amber-400/80 rounded-3xl p-5 shadow-2xl mb-4 relative overflow-hidden">
              <div className="flex items-start space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0 border border-amber-400/40 shadow">
                  <Dog className="w-7 h-7 text-amber-300" />
                </div>
                <div>
                  <div className="text-xs font-bold text-amber-400 mb-1 flex items-center space-x-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>趣味思维挑战题</span>
                  </div>
                  <div className="text-base sm:text-xl font-black text-white leading-relaxed">
                    “小明买了一个<span className="text-amber-300 underline font-mono">23元</span>的玩具小狗，付给收银员一张<span className="text-rose-400 underline font-mono font-black text-xl">30元</span>的纸币，找零<span className="text-emerald-400 underline font-mono">7元</span>。”
                  </div>
                </div>
              </div>
            </div>

            {/* Multiple Choice Options for the Paradox */}
            <div className="flex flex-col space-y-2.5 w-full max-w-lg">
              {currentQ.options.map((opt) => {
                const isSelected = selectedOption === opt;
                let btnStyle = 'bg-slate-800 text-slate-200 border-slate-700 hover:border-amber-400';

                if (isSelected) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-600 text-white border-emerald-400 shadow-xl';
                  } else {
                    btnStyle = 'bg-rose-600 text-white border-rose-400';
                  }
                }

                return (
                  <button
                    key={opt}
                    onClick={() => handleSelectOption(opt)}
                    className={`py-3.5 px-4 rounded-2xl border-2 font-black text-left text-sm sm:text-base shadow-md transition-all active:scale-98 flex items-center justify-between cursor-pointer ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {isSelected && isCorrect && <CheckCircle2 className="w-5 h-5 text-white shrink-0 ml-2" />}
                    {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-white shrink-0 ml-2" />}
                  </button>
                );
              })}
            </div>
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
