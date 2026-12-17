import React from 'react';
import { Volume2 } from 'lucide-react';
import { speakFormula } from '../utils/audio';

/**
 * CharacterPresenter displays an expressive animated SVG mascot companion
 * alongside the question blackboard and speaks the multiplication chant.
 */
export default function CharacterPresenter({
  question,
  formula,
  feedbackState,
  feedbackVisible,
  selectedOption,
  streak,
}) {
  const isCorrect = feedbackState === true;
  const isWrong = feedbackState === false;

  return (
    <div className="w-full flex items-center justify-between px-3 py-1.5 relative">
      {/* ================= LEFT: EXPRESSIVE ANIMATED SVG MASCOT ================= */}
      <div className="relative shrink-0 flex flex-col items-center">
        {/* Joyful SVG Star Bursts when Correct */}
        {isCorrect && (
          <svg
            viewBox="0 0 120 120"
            className="absolute -inset-3 w-30 h-30 pointer-events-none z-20"
            style={{ animation: 'starCheer 0.7s ease-out forwards' }}
          >
            <polygon points="20,25 23,32 30,32 24,36 26,43 20,39 14,43 16,36 10,32 17,32" fill="#facc15" />
            <polygon points="98,20 100,26 106,26 101,30 103,36 98,32 93,36 95,30 90,26 96,26" fill="#38bdf8" />
            <circle cx="60" cy="10" r="3" fill="#4ade80" />
          </svg>
        )}

        <div
          className={`relative z-10 transition-transform duration-300 origin-bottom ${
            isCorrect
              ? 'animate-characterJump'
              : isWrong
              ? 'animate-characterNod'
              : 'animate-characterBreathe'
          }`}
        >
          <svg viewBox="0 0 110 115" className="w-26 h-28 sm:w-28 sm:h-32 select-none pointer-events-none drop-shadow-lg overflow-visible">
            {/* LEFT ARM (Waving / Cheering) */}
            <g
              style={{
                transformOrigin: '34px 66px',
                animation: isCorrect
                  ? 'armCheerLeft 0.35s ease-in-out infinite alternate'
                  : 'armIdleWave 2.2s ease-in-out infinite alternate',
              }}
            >
              <line x1="34" y1="66" x2="17" y2="54" stroke="#0284c7" strokeWidth="8" strokeLinecap="round" />
              <circle cx="15" cy="52" r="4.5" fill="#fcd34d" />
            </g>

            {/* RIGHT ARM */}
            <g
              style={{
                transformOrigin: '76px 66px',
                animation: isCorrect
                  ? 'armCheerRight 0.35s ease-in-out infinite alternate'
                  : 'armIdleRight 2.2s ease-in-out infinite alternate',
              }}
            >
              <line x1="76" y1="66" x2="93" y2="55" stroke="#0284c7" strokeWidth="8" strokeLinecap="round" />
              <circle cx="95" cy="53" r="4.5" fill="#fcd34d" />
            </g>

            {/* BODY / HOODIE */}
            <path d="M34,60 Q55,50 76,60 L82,98 Q55,103 28,98 Z" fill="#0284c7" />
            <path d="M40,65 Q55,58 70,65 L74,98 Q55,101 36,98 Z" fill="#38bdf8" />
            {/* Chest Star Badge */}
            <polygon points="55,70 57,75 62,75 58,78 59,83 55,80 51,83 52,78 48,75 53,75" fill="#fde047" />

            {/* HEAD */}
            <g style={{ transformOrigin: '55px 55px', animation: 'headTilt 3s ease-in-out infinite alternate' }}>
              <circle cx="55" cy="38" r="20" fill="#fcd34d" />
              {/* Cap / Hair */}
              <path d="M35,34 Q55,12 75,34 Q67,22 55,23 Q43,22 35,34 Z" fill="#b45309" />
              <path d="M37,26 Q55,15 73,26" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />

              {/* EYES: Happy crescents when correct, natural blink otherwise */}
              {isCorrect ? (
                <>
                  <path d="M43,37 Q47,31 51,37" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M59,37 Q63,31 67,37" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
                </>
              ) : (
                <g style={{ transformOrigin: '55px 36px', animation: 'eyeBlink 4s infinite' }}>
                  <circle cx="47" cy="36" r="2.8" fill="#1e293b" />
                  <circle cx="63" cy="36" r="2.8" fill="#1e293b" />
                  <circle cx="48" cy="35" r="0.9" fill="#ffffff" />
                  <circle cx="64" cy="35" r="0.9" fill="#ffffff" />
                </g>
              )}

              {/* Cheeks */}
              <circle cx="42" cy="43" r="3.5" fill="#fb7185" opacity="0.6" />
              <circle cx="68" cy="43" r="3.5" fill="#fb7185" opacity="0.6" />

              {/* Mouth */}
              {isCorrect ? (
                <path d="M48,44 Q55,53 62,44 Z" fill="#e11d48" />
              ) : isWrong ? (
                <path d="M49,47 Q55,44 61,47" fill="none" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
              ) : (
                <path d="M49,44 Q55,50 61,44" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
              )}
            </g>
          </svg>
        </div>

        <div className="w-16 h-2.5 bg-black/40 rounded-full blur-[1px] mt-1" />
      </div>

      {/* ================= RIGHT: QUESTION & SPEECH BUBBLE ================= */}
      <div className="flex-1 ml-3 flex flex-col justify-center relative">
        <div className="w-full bg-slate-900/90 border-2 border-slate-700/80 rounded-2xl p-3 shadow-xl backdrop-blur-md flex flex-col items-center justify-center transition-all duration-300">
          {question && (
            <div className="text-3xl sm:text-4xl font-black font-mono tracking-wider text-white flex items-center justify-center space-x-1">
              <span>{question.num1}</span>
              <span className="text-sky-400">{question.op}</span>
              <span>{question.num2}</span>
              <span>=</span>
              {selectedOption !== null ? (
                <span
                  className={`font-black ml-1 ${
                    selectedOption === question.answer
                      ? 'text-emerald-400 scale-110 transition-transform'
                      : 'text-rose-400'
                  }`}
                >
                  {question.answer}
                </span>
              ) : (
                <span className="text-amber-400 animate-pulse ml-1">?</span>
              )}
            </div>
          )}
        </div>

        {/* Formula Speech Bubble */}
        {feedbackVisible && formula && (
          <div
            onClick={() => speakFormula(formula)}
            className={`mt-2 flex items-center justify-between px-3.5 py-2 rounded-xl border shadow-lg cursor-pointer active:scale-95 transition-all duration-300 ${
              isCorrect
                ? 'bg-emerald-950/90 border-emerald-500/70 text-emerald-200 shadow-emerald-950/50'
                : 'bg-rose-950/90 border-rose-500/70 text-rose-200 shadow-rose-950/50'
            }`}
            style={{
              animation: 'envelopeZoomIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
            }}
          >
            <div className="flex items-center space-x-2">
              <Volume2 className="w-5 h-5 shrink-0 animate-pulse text-sky-400" />
              <span className="text-lg sm:text-xl font-bold tracking-wider">{formula}</span>
            </div>
            {isCorrect && streak > 1 && (
              <span className="text-xs font-black px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-300 border border-amber-400/50 ml-1">
                🔥 {streak}
              </span>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes characterBreathe {
          0%, 100% { transform: translateY(0) scaleY(1); }
          50% { transform: translateY(-4px) scaleY(1.02); }
        }
        @keyframes characterJump {
          0% { transform: translateY(0) scale(1); }
          30% { transform: translateY(-16px) scale(1.06) rotate(3deg); }
          60% { transform: translateY(-8px) scale(1.03) rotate(-3deg); }
          100% { transform: translateY(0) scale(1); }
        }
        @keyframes characterNod {
          0%, 100% { transform: translateY(0) rotate(0); }
          25% { transform: translateY(2px) rotate(-4deg); }
          75% { transform: translateY(4px) rotate(4deg); }
        }
        @keyframes eyeBlink {
          0%, 92%, 100% { transform: scaleY(1); }
          96% { transform: scaleY(0.1); }
        }
        @keyframes headTilt {
          0% { transform: rotate(-2deg); }
          100% { transform: rotate(2deg); }
        }
        @keyframes armIdleWave {
          0% { transform: rotate(-8deg); }
          100% { transform: rotate(12deg); }
        }
        @keyframes armIdleRight {
          0% { transform: rotate(6deg); }
          100% { transform: rotate(-8deg); }
        }
        @keyframes armCheerLeft {
          0% { transform: rotate(-10deg); }
          100% { transform: rotate(35deg); }
        }
        @keyframes armCheerRight {
          0% { transform: rotate(10deg); }
          100% { transform: rotate(-35deg); }
        }
        @keyframes starCheer {
          0% { transform: scale(0.5); opacity: 1; }
          100% { transform: scale(1.25) translateY(-10px); opacity: 0; }
        }
        @keyframes envelopeZoomIn {
          0% {
            opacity: 0;
            transform: scale(0.65) translateY(12px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-characterBreathe {
          animation: characterBreathe 2.6s ease-in-out infinite;
        }
        .animate-characterJump {
          animation: characterJump 0.6s ease-out;
        }
        .animate-characterNod {
          animation: characterNod 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
