import React from 'react';
import { ArrowRight, Check, X } from 'lucide-react';

/**
 * QuizCard handles the 4 touch option buttons, single-question timer bar, and next action
 */
export default function QuizCard({
  question,
  onAnswer,
  isLocked,
  selectedOption,
  onNext,
  singleTimeLimit = 0,
  questionTimeLeft = 0,
}) {
  const handleSelect = (option) => {
    if (isLocked || selectedOption !== null) return;
    const isCorrect = option === question?.answer;
    onAnswer(isCorrect, option);
  };

  if (!question) return null;

  // Single question countdown percentage
  const timeProgress =
    singleTimeLimit > 0 ? Math.max(0, (questionTimeLeft / singleTimeLimit) * 100) : 100;
  const isUrgent = singleTimeLimit > 0 && questionTimeLeft <= 2.5;

  return (
    <div className="w-full flex flex-col justify-between px-3 py-1">
      {/* Single Question Countdown Bar */}
      {singleTimeLimit > 0 && selectedOption === null && !isLocked && (
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden my-1">
          <div
            className={`h-full rounded-full transition-all duration-100 ease-linear ${
              isUrgent ? 'bg-rose-500 animate-pulse' : timeProgress > 45 ? 'bg-sky-400' : 'bg-amber-400'
            }`}
            style={{ width: `${timeProgress}%` }}
          />
        </div>
      )}

      {/* 4 Large Touch Option Buttons (2x2 Grid) */}
      <div className="grid grid-cols-2 gap-2.5 my-2">
        {question.options.map((option, idx) => {
          const isSelected = selectedOption === option;
          const isCorrectAnswer = option === question.answer;

          let btnStyle =
            'bg-slate-800/90 hover:bg-slate-700 text-slate-100 border-slate-700/80 shadow-md active:scale-95';

          if (selectedOption !== null) {
            if (isCorrectAnswer) {
              btnStyle =
                'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-900/40 ring-2 ring-emerald-400/50 scale-[1.02]';
            } else if (isSelected) {
              btnStyle =
                'bg-rose-600 border-rose-400 text-white shadow-lg shadow-rose-900/40 animate-shake';
            } else {
              btnStyle = 'bg-slate-900/40 text-slate-500 border-transparent opacity-40';
            }
          }

          return (
            <button
              key={`${question.id}-${idx}-${option}`}
              onClick={() => handleSelect(option)}
              disabled={isLocked || selectedOption !== null}
              className={`h-14 sm:h-16 rounded-2xl border-2 flex items-center justify-center font-mono text-2xl sm:text-3xl font-bold transition-all duration-150 cursor-pointer ${btnStyle}`}
            >
              <span>{option}</span>
              {selectedOption !== null && isCorrectAnswer && (
                <Check className="w-5 h-5 ml-2 text-white shrink-0" />
              )}
              {selectedOption !== null && isSelected && !isCorrectAnswer && (
                <X className="w-5 h-5 ml-2 text-white shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Manual Next Question Button */}
      <div className="h-12 flex items-center justify-center mt-1">
        {selectedOption !== null ? (
          <button
            onClick={onNext}
            className="w-full h-11 rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-95 text-white font-bold text-base flex items-center justify-center space-x-2 shadow-lg shadow-sky-900/40 transition-all cursor-pointer"
          >
            <span>下一题</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <div className="w-full h-1" />
        )}
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-6px); }
          40%, 80% { transform: translateX(6px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </div>
  );
}
