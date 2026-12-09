import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { AxisId, buildQuiz1Questions } from '../data/quizShapes';
import { SymmetryGridCanvas } from './SymmetryGridCanvas';
import boyStandImg from '../../assets/boy-stand.png';
import girlStandImg from '../../assets/girl-stand.png';

interface QuizJudgeStageProps {
  onComplete: () => void;
}

export const QuizJudgeStage: React.FC<QuizJudgeStageProps> = ({ onComplete }) => {
  const questions = useMemo(() => buildQuiz1Questions(), []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeFoldAxis, setActiveFoldAxis] = useState<AxisId | null>(null);
  const [isFolded, setIsFolded] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const foldTimerRef = useRef<number | null>(null);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    return () => {
      if (foldTimerRef.current !== null) {
        window.clearTimeout(foldTimerRef.current);
      }
    };
  }, []);

  const triggerFoldAlong = (axis: AxisId) => {
    if (foldTimerRef.current !== null) {
      window.clearTimeout(foldTimerRef.current);
    }

    if (activeFoldAxis === axis) {
      setIsFolded((prev) => !prev);
      return;
    }

    // Start unfolded on the new axis frame, then animate 0 -> -180deg cleanly
    setIsFolded(false);
    setActiveFoldAxis(axis);
    foldTimerRef.current = window.setTimeout(() => {
      setIsFolded(true);
    }, 30);
  };

  const handleUnfold = () => {
    if (foldTimerRef.current !== null) {
      window.clearTimeout(foldTimerRef.current);
    }
    setIsFolded(false);
  };

  const handleAnswer = (choiceSymmetric: boolean) => {
    if (feedback === 'correct') return;

    if (choiceSymmetric === currentQuestion.isSymmetric) {
      setFeedback('correct');
      if (currentQuestion.isSymmetric && currentQuestion.axes.length > 0) {
        const targetAxis = currentQuestion.axes[0];
        if (activeFoldAxis !== targetAxis || !isFolded) {
          setIsFolded(false);
          setActiveFoldAxis(targetAxis);
          foldTimerRef.current = window.setTimeout(() => {
            setIsFolded(true);
          }, 30);
        }
      }
    } else {
      setFeedback('wrong');
    }
  };

  const handleNextQuestion = () => {
    if (foldTimerRef.current !== null) {
      window.clearTimeout(foldTimerRef.current);
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setActiveFoldAxis(null);
      setIsFolded(false);
      setFeedback('idle');
    } else {
      onComplete();
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-6 py-6">
      {/* Top Question Prompt + Numeric Counter */}
      <div className="flex flex-col items-center gap-1 pt-2">
        <span className="text-sm font-semibold tracking-wider text-stone-500 tabular-nums">
          {currentIndex + 1} / {questions.length}
        </span>
        <h2 className="text-center text-2xl font-bold tracking-wide text-stone-800 sm:text-3xl">
          判断以下图形是不是轴对称图形
        </h2>
      </div>

      {/* Interactive 米字格 Canvas */}
      <div className="relative flex flex-1 w-full max-w-4xl items-center justify-center">
        <SymmetryGridCanvas
          shape={currentQuestion}
          activeFoldAxis={activeFoldAxis}
          isFolded={isFolded}
          revealedAxes={
            feedback === 'correct' && currentQuestion.isSymmetric
              ? currentQuestion.axes
              : []
          }
          onAxisClick={triggerFoldAlong}
          onCanvasClickWhenFolded={handleUnfold}
        />

        {/* Character reaction */}
        <div className="pointer-events-none absolute bottom-2 left-4 hidden items-end md:flex">
          <img
            src={currentIndex % 2 === 0 ? boyStandImg : girlStandImg}
            alt=""
            className="h-36 w-auto object-contain drop-shadow-md"
          />
        </div>
      </div>

      {/* Bottom Controls & Feedback */}
      <div className="flex min-h-[112px] flex-col items-center justify-center gap-3">
        {feedback !== 'correct' ? (
          <>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => handleAnswer(true)}
                className="cursor-pointer whitespace-nowrap rounded-xl bg-amber-600 px-6 py-3 text-lg font-semibold text-white shadow-md transition-all duration-150 hover:bg-amber-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                是轴对称图形
              </button>
              <button
                type="button"
                onClick={() => handleAnswer(false)}
                className="cursor-pointer whitespace-nowrap rounded-xl bg-stone-700 px-6 py-3 text-lg font-semibold text-white shadow-md transition-all duration-150 hover:bg-stone-800 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-700"
              >
                不是轴对称图形
              </button>
            </div>

            {feedback === 'wrong' && (
              <div className="flex items-center gap-1.5 text-base font-semibold text-rose-700">
                <XCircle className="h-5 w-5" />
                <span>再试一次</span>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <div className="flex items-center gap-2 text-xl font-bold text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
              <span>回答正确</span>
            </div>
            <button
              type="button"
              onClick={handleNextQuestion}
              className="cursor-pointer whitespace-nowrap rounded-xl bg-amber-600 px-8 py-3 text-lg font-semibold text-white shadow-md transition-all duration-150 hover:bg-amber-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              下一步
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
