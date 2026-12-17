import React from 'react';
import { Volume2 } from 'lucide-react';
import { speakFormula } from '../utils/audio';

/**
 * FormulaFeedback displays the multiplication chant and combo feedback
 * Note: Strictly adheres to "除了按钮上的文字和必要的交互反馈外，不存在任何一个汉字或多余的英文单词"
 */
export default function FormulaFeedback({
  formula,
  isCorrect,
  streak,
  visible,
}) {
  if (!visible || !formula) return null;

  return (
    <div className="w-full flex flex-col items-center justify-center my-2 transition-all duration-300 transform scale-100 animate-in fade-in zoom-in-95">
      {/* Formula Chant Card */}
      <div
        onClick={() => speakFormula(formula)}
        className={`flex items-center space-x-3 px-6 py-3 rounded-2xl shadow-lg border cursor-pointer active:scale-95 transition-all ${
          isCorrect
            ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200 shadow-emerald-900/30'
            : 'bg-rose-950/80 border-rose-500/50 text-rose-200 shadow-rose-900/30'
        }`}
      >
        <Volume2 className="w-6 h-6 shrink-0 animate-pulse" />
        <span className="text-2xl font-bold tracking-widest">{formula}</span>
        {isCorrect && streak > 1 && (
          <span className="text-sm font-black px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
            🔥 {streak}
          </span>
        )}
      </div>
    </div>
  );
}
