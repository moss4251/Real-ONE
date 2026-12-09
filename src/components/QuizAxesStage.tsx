import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { AxisId, buildQuiz2Questions } from '../data/quizShapes';
import { SymmetryGridCanvas } from './SymmetryGridCanvas';
import boy2Img from '../../assets/boy-2.png';
import girl2Img from '../../assets/girl-2.png';
import oldManImg from '../../assets/old.png';

interface QuizAxesStageProps {
  onRestart: () => void;
}

type AxisFeedback =
  | { status: 'idle' }
  | { status: 'correct' }
  | { status: 'wrong'; message: string };

export const QuizAxesStage: React.FC<QuizAxesStageProps> = ({ onRestart }) => {
  const questions = useMemo(() => buildQuiz2Questions(), []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAxes, setSelectedAxes] = useState<AxisId[]>([]);
  const [activeFoldAxis, setActiveFoldAxis] = useState<AxisId | null>(null);
  const [isFolded, setIsFolded] = useState(false);
  const [feedback, setFeedback] = useState<AxisFeedback>({ status: 'idle' });
  const [completedAll, setCompletedAll] = useState(false);

  const foldStartTimerRef = useRef<number | null>(null);
  const unfoldTimerRef = useRef<number | null>(null);

  const currentQuestion = questions[currentIndex];

  const clearTimers = () => {
    if (foldStartTimerRef.current !== null) {
      window.clearTimeout(foldStartTimerRef.current);
      foldStartTimerRef.current = null;
    }
    if (unfoldTimerRef.current !== null) {
      window.clearTimeout(unfoldTimerRef.current);
      unfoldTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleAxisClick = (axis: AxisId) => {
    if (feedback.status === 'correct') return;

    clearTimers();

    const alreadySelected = selectedAxes.includes(axis);
    if (alreadySelected) {
      setSelectedAxes((prev) => prev.filter((item) => item !== axis));
      setIsFolded(false);
    } else {
      setSelectedAxes((prev) => [...prev, axis]);
      // Fold cleanly over along this axis so user sees if halves overlap, then auto-unfold so user can find ALL axes
      setIsFolded(false);
      setActiveFoldAxis(axis);
      foldStartTimerRef.current = window.setTimeout(() => {
        setIsFolded(true);
        unfoldTimerRef.current = window.setTimeout(() => {
          setIsFolded(false);
        }, 1250);
      }, 30);
    }

    if (feedback.status === 'wrong') {
      setFeedback({ status: 'idle' });
    }
  };

  const handleUnfoldNow = () => {
    clearTimers();
    setIsFolded(false);
  };

  const handleConfirm = () => {
    if (feedback.status === 'correct') return;

    if (selectedAxes.length === 0) {
      setFeedback({ status: 'wrong', message: '请找出所有对称轴' });
      return;
    }

    const expectedSet = new Set(currentQuestion.axes);
    const hasInvalidAxis = selectedAxes.some((axis) => !expectedSet.has(axis));

    if (hasInvalidAxis) {
      setFeedback({ status: 'wrong', message: '有折痕对折后不能完全重合，再试试' });
      return;
    }

    if (selectedAxes.length < currentQuestion.axes.length) {
      setFeedback({ status: 'wrong', message: '还有对称轴没有找全，继续找找看' });
      return;
    }

    clearTimers();
    setIsFolded(false);
    setActiveFoldAxis(null);
    setFeedback({ status: 'correct' });
  };

  const handleNext = () => {
    clearTimers();
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAxes([]);
      setActiveFoldAxis(null);
      setIsFolded(false);
      setFeedback({ status: 'idle' });
    } else {
      setCompletedAll(true);
    }
  };

  if (completedAll) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center gap-8 px-6 py-8">
        <img
          src={oldManImg}
          alt=""
          className="h-52 w-auto object-contain drop-shadow-md"
        />
        <button
          type="button"
          onClick={onRestart}
          className="cursor-pointer whitespace-nowrap rounded-xl bg-amber-600 px-8 py-3.5 text-xl font-semibold text-white shadow-md transition-all duration-150 hover:bg-amber-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          再来一次
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-6 py-6">
      {/* Top Prompt + Numeric Counter */}
      <div className="flex flex-col items-center gap-1 pt-2">
        <span className="text-sm font-semibold tracking-wider text-stone-500 tabular-nums">
          {currentIndex + 1} / {questions.length}
        </span>
        <h2 className="text-center text-2xl font-bold tracking-wide text-stone-800 sm:text-3xl">
          找出对称轴
        </h2>
      </div>

      {/* Interactive 米字格 Canvas */}
      <div className="relative flex flex-1 w-full max-w-4xl items-center justify-center">
        <SymmetryGridCanvas
          shape={currentQuestion}
          activeFoldAxis={activeFoldAxis}
          isFolded={isFolded}
          selectedAxes={selectedAxes}
          revealedAxes={feedback.status === 'correct' ? currentQuestion.axes : []}
          showInfiniteAxes={
            feedback.status === 'correct' && Boolean(currentQuestion.isCircle)
          }
          onAxisClick={handleAxisClick}
          onCanvasClickWhenFolded={handleUnfoldNow}
        />

        {/* Character presence */}
        <div className="pointer-events-none absolute bottom-2 left-4 hidden items-end md:flex">
          <img
            src={currentIndex % 2 === 0 ? girl2Img : boy2Img}
            alt=""
            className="h-36 w-auto object-contain drop-shadow-md"
          />
        </div>
      </div>

      {/* Bottom Controls & Feedback */}
      <div className="flex min-h-[112px] flex-col items-center justify-center gap-3">
        {feedback.status !== 'correct' ? (
          <>
            <button
              type="button"
              onClick={handleConfirm}
              className="cursor-pointer whitespace-nowrap rounded-xl bg-amber-600 px-8 py-3 text-lg font-semibold text-white shadow-md transition-all duration-150 hover:bg-amber-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              确认
            </button>
            {feedback.status === 'wrong' && (
              <div className="flex items-center gap-1.5 text-base font-semibold text-rose-700">
                <XCircle className="h-5 w-5" />
                <span>{feedback.message}</span>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <div className="flex items-center gap-2 text-xl font-bold text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
              <span>
                {currentQuestion.isCircle ? '无数条对称轴' : '回答正确'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNext}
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
