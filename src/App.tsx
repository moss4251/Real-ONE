import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, Sparkles } from 'lucide-react';
import { CharacterBubble } from './components/CharacterBubble';
import { InteractiveArrayCanvas } from './components/InteractiveArrayCanvas';
import { QuizStage } from './components/QuizStage';
import {
  buildDroneNodes,
  buildTheaterConfig,
  buildTriangleConfig,
  DRONE_CANVAS_H,
  DRONE_CANVAS_W,
  DRONE_COMPLEMENT_IDS,
  DRONE_METHOD_GROUPS,
  type ArraySceneConfig,
} from './data/courseData';
import { playSoftTone, playTurnSound, preloadTurnSound, unlockAudio } from './utils/sound';

const PAGE_MAX_STEPS = [
  1, // Page 1 (idx 0): Step 0 question + dots, Step 1 concentric rects + caption
  3, // Page 2 (idx 1): Method 1 (4个9和4个3)
  3, // Page 3 (idx 2): Method 2 (8个6)
  4, // Page 4 (idx 3): Method 3 (4个4、2个10、2个6)
  4, // Page 5 (idx 4): Method 4 (看成7个9，补3个5)
  2, // Page 6 (idx 5): Summary (3 characters)
  4, // Page 7 (idx 6): Theater seats (43 seats)
  3, // Page 8 (idx 7): Triangle Go stones (33 stones)
  0, // Page 9 (idx 8): Random 5-question quiz
];

export default function App() {
  const [pageIdx, setPageIdx] = useState(0);
  const [exitingPageIdx, setExitingPageIdx] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [allProblemsSolved, setAllProblemsSolved] = useState(false);

  const fadeTimerRef = useRef<number | null>(null);

  // Unlock and preload ./assets/turn.mp3 immediately
  useEffect(() => {
    preloadTurnSound();
    const handleUnlock = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
    window.addEventListener('pointerdown', handleUnlock);
    window.addEventListener('keydown', handleUnlock);
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
  }, []);

  // Track completion of final textbook problem (Page 8 final step)
  useEffect(() => {
    if (pageIdx === 7 && step >= PAGE_MAX_STEPS[7]) {
      setAllProblemsSolved(true);
    }
  }, [pageIdx, step]);

  const navigateToPage = (targetIdx: number) => {
    if (targetIdx === pageIdx) return;
    if (targetIdx < 0 || targetIdx > 8) return;

    // 1. Play turn.mp3 immediately with zero lag
    playTurnSound();

    // 2. Manage 2s fade-out / fade-in transition
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
    }
    setExitingPageIdx(pageIdx);
    setPageIdx(targetIdx);
    setStep(0);

    fadeTimerRef.current = window.setTimeout(() => {
      setExitingPageIdx(null);
      fadeTimerRef.current = null;
    }, 2000);
  };

  const handleNextAction = () => {
    const maxStep = PAGE_MAX_STEPS[pageIdx];
    if (step < maxStep) {
      playSoftTone(580, 0.07);
      setStep((s) => s + 1);
      return;
    }
    if (pageIdx < 8) {
      navigateToPage(pageIdx + 1);
    }
  };

  const handlePrevAction = () => {
    if (step > 0) {
      playSoftTone(440, 0.06);
      setStep((s) => s - 1);
      return;
    }
    if (pageIdx > 0) {
      navigateToPage(pageIdx - 1);
    }
  };

  // Keyboard navigation (Right/Space = next step/page, Left = prev)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (pageIdx === 8) return; // Don't hijack typing inside QuizStage
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        handleNextAction();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Memoized scenes
  const droneNodes = useMemo(() => buildDroneNodes(), []);
  const theaterScene = useMemo(() => buildTheaterConfig(), []);
  const triangleScene = useMemo(() => buildTriangleConfig(), []);

  // Persistent Drone Scene config across Pages 1..5 (idx 0..4)
  const droneScene: ArraySceneConfig = useMemo(() => {
    const isIntro = pageIdx === 0;
    const methodNum = pageIdx >= 1 && pageIdx <= 4 ? pageIdx : 0;
    return {
      id: 'drone-persistent',
      width: DRONE_CANVAS_W,
      height: DRONE_CANVAS_H,
      dotRadius: 13.5,
      nodes: droneNodes,
      dotColor: '#15803D',
      concentricRects: isIntro,
      presetGroups: methodNum > 0 ? DRONE_METHOD_GROUPS[methodNum] : undefined,
      presetComplement:
        methodNum === 4
          ? {
              nodeIds: DRONE_COMPLEMENT_IDS,
              stepVisible: 1,
              groupBoxColor: '#DC2626',
            }
          : undefined,
    };
  }, [droneNodes, pageIdx]);

  const showPersistentDrone = pageIdx >= 0 && pageIdx <= 4;
  const maxStep = PAGE_MAX_STEPS[pageIdx];
  const isLastLessonStep = pageIdx === 7 && step >= maxStep;

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-slate-50 px-4 py-6 sm:px-8">
      {/* Main Interactive Stage */}
      <main className="relative w-full max-w-[1180px] flex-1 flex flex-col justify-center">
        <div className="relative min-h-[580px] w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10">
          {/* Exiting Page Layer (2s fade-out + sprint-left on text elements) */}
          {exitingPageIdx !== null && exitingPageIdx !== pageIdx && (
            <div
              key={`exit-${exitingPageIdx}`}
              className="pointer-events-none absolute inset-0 z-10 p-6 sm:p-10 animate-page-fade-out"
            >
              {exitingPageIdx <= 4 ? (
                <div className="h-full w-full lg:w-6/12 animate-sprint-exit-left">
                  <DroneLeftContent pageIdx={exitingPageIdx} step={PAGE_MAX_STEPS[exitingPageIdx]} />
                </div>
              ) : (
                <div className="h-full w-full animate-sprint-exit-left">
                  <StaticPageSnapshot
                    pageIdx={exitingPageIdx}
                    theaterScene={theaterScene}
                    triangleScene={triangleScene}
                  />
                </div>
              )}
            </div>
          )}

          {/* Active Page Content */}
          <div className="relative z-20 h-full w-full">
            {/* Pages 1-5: Persistent Grid keeping Right Drone Array mounted across 2s page turns */}
            {showPersistentDrone && (
              <div className="grid min-h-[490px] w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div
                  key={`drone-left-${pageIdx}`}
                  className="lg:col-span-6 animate-page-fade-in"
                >
                  <DroneLeftContent pageIdx={pageIdx} step={step} />
                </div>

                {/* Cross-Page Retained Drone Array (stays mounted across Pages 1..5, 2s slow-fast-slow translation/scale) */}
                <div className="flex flex-col items-center justify-center lg:col-span-6">
                  <div
                    className="w-full max-w-[490px]"
                    style={{
                      transform:
                        pageIdx === 0
                          ? 'translate3d(-24px, -10px, 0) scale(0.94)'
                          : 'translate3d(0px, 0px, 0) scale(1)',
                      transition: 'transform 2000ms cubic-bezier(0.42, 0, 0.58, 1)',
                    }}
                  >
                    <InteractiveArrayCanvas
                      scene={droneScene}
                      currentStep={step}
                      darkBackdrop={pageIdx === 0}
                      showPresetAnnotations={true}
                      resetSignal="drone-persistent"
                      className="aspect-[5/4] w-full"
                    />
                  </div>

                  {/* Page 1 Step 1 Caption under the Drone Box */}
                  {pageIdx === 0 && step >= 1 && (
                    <div className="mt-4 flex flex-col items-center gap-1.5 animate-step-pop">
                      <div className="h-4 w-0.5 bg-red-500" />
                      <div className="rounded-xl bg-sky-50 px-5 py-2.5 text-lg font-medium text-slate-900 border border-sky-100">
                        这个图案是由<span className="font-bold text-red-600">两个</span>
                        <span className="font-bold text-blue-600">长方形</span>组成的。
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Page 6: 3-Character Summary (Image 3) */}
            {pageIdx === 5 && (
              <div key="page-5" className="flex min-h-[490px] flex-col justify-center gap-7 py-2 animate-page-fade-in">
                {step >= 0 && (
                  <div className="self-end max-w-2xl">
                    <CharacterBubble character="old" align="right" animateType="envelope">
                      你还有不同的收获吗？和同桌交流一下。
                    </CharacterBubble>
                  </div>
                )}

                {step >= 1 && (
                  <div className="self-start max-w-2xl">
                    <CharacterBubble
                      character="girl-2"
                      align="left"
                      bubbleVariant="filled"
                      animateType="envelope"
                    >
                      把图案<span className="font-bold text-red-600">分成</span>若干相同部分，有助于解决问题。
                    </CharacterBubble>
                  </div>
                )}

                {step >= 2 && (
                  <div className="self-end max-w-2xl">
                    <CharacterBubble character="boy-2" align="right" animateType="envelope">
                      同一个问题，可以用<span className="font-bold text-red-600">多种</span>思路解决，要善于动脑思考。
                    </CharacterBubble>
                  </div>
                )}
              </div>
            )}

            {/* Page 7: Theater Seats Problem (Image 4) */}
            {pageIdx === 6 && (
              <div key="page-6" className="grid min-h-[490px] w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 animate-page-fade-in">
                <div className="flex flex-col gap-5 lg:col-span-6">
                  <h2 className="text-xl font-semibold leading-relaxed text-slate-900 sm:text-2xl">
                    3. 李老师带着二（3）班的同学们去剧场看演出，该班有41人，这个剧场的座位够吗？
                  </h2>

                  <div className="font-math flex flex-col gap-2.5 text-xl font-bold text-red-600 sm:text-2xl">
                    {step >= 1 && <div className="animate-step-pop">41＋1＝42（人）</div>}
                    {step >= 2 && (
                      <div className="animate-step-pop">
                        8×5＝40（个） <span className="font-sans text-lg font-medium">或</span> 5×8＝40（个）
                      </div>
                    )}
                    {step >= 3 && <div className="animate-step-pop">40＋3＝43（个）</div>}
                    {step >= 4 && (
                      <div className="flex flex-col gap-2 animate-step-pop">
                        <div>42＜43，所以座位够。</div>
                        <div>答：这个剧场的座位够。</div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-3 lg:col-span-6">
                  <div className="w-full max-w-[500px]">
                    <InteractiveArrayCanvas
                      scene={theaterScene}
                      currentStep={step}
                      resetSignal="theater"
                      className="aspect-[16/10] w-full"
                    />
                  </div>
                  <div className="text-sm font-semibold text-slate-700">剧场座位示意图</div>
                  {step >= 4 && (
                    <div className="text-base font-medium text-blue-700 animate-step-pop">
                      （方法不唯一）
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Page 8: Triangle Go Stones (Image 7) */}
            {pageIdx === 7 && (
              <div key="page-7" className="grid min-h-[490px] w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 animate-page-fade-in">
                <div className="flex flex-col gap-6 lg:col-span-5">
                  <h2 className="text-xl font-semibold leading-relaxed text-slate-900 sm:text-2xl">
                    她一共用了多少个棋子？
                  </h2>
                  <div className="font-math flex flex-col gap-3 text-xl font-bold text-red-600 sm:text-2xl">
                    {step >= 1 && (
                      <div className="flex flex-col gap-2 animate-step-pop">
                        <div>6×5＝30（个）</div>
                        <div>
                          <span className="font-sans text-lg font-medium">或</span> 5×6＝30（个）
                        </div>
                      </div>
                    )}
                    {step >= 2 && <div className="animate-step-pop">30＋3＝33（个）</div>}
                    {step >= 3 && (
                      <div className="mt-1 flex flex-col gap-3 animate-step-pop">
                        <div>答：她一共用了33个棋子。</div>
                        <div className="text-center text-base font-medium text-blue-700">
                          （方法不唯一）
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center lg:col-span-7">
                  <div className="w-full max-w-[490px]">
                    <InteractiveArrayCanvas
                      scene={triangleScene}
                      currentStep={step}
                      resetSignal="triangle"
                      className="aspect-[11/9] w-full"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Page 9: 5 Random Practice Questions */}
            {pageIdx === 8 && (
              <div key="page-8" className="min-h-[490px] w-full flex items-center animate-page-fade-in">
                <QuizStage onBackToLesson={() => navigateToPage(0)} />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Clean Bottom Action Bar (Only buttons & page index dots) */}
      {pageIdx !== 8 && (
        <footer className="mt-4 flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-4 px-2">
          {/* Page Quick Switcher */}
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => navigateToPage(idx)}
                className={`font-math h-9 w-9 rounded-lg text-sm font-semibold transition-colors ${
                  pageIdx === idx
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {idx + 1}
              </button>
            ))}

            {allProblemsSolved && (
              <button
                type="button"
                onClick={() => navigateToPage(8)}
                className="ml-2 flex h-9 items-center gap-1.5 rounded-lg bg-amber-500 px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-amber-600 whitespace-nowrap animate-step-pop"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>随机 5 题</span>
              </button>
            )}
          </div>

          {/* Step / Page Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={pageIdx === 0 && step === 0}
              onClick={handlePrevAction}
              className="flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{step > 0 ? '上一步' : '上一页'}</span>
            </button>

            <button
              type="button"
              onClick={handleNextAction}
              className={`flex h-11 items-center gap-1.5 rounded-xl px-6 text-sm font-semibold text-white shadow-xs transition-colors whitespace-nowrap ${
                isLastLessonStep
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-sky-600 hover:bg-sky-700'
              }`}
            >
              <span>
                {step < maxStep
                  ? '下一步'
                  : isLastLessonStep
                  ? '随机 5 题'
                  : '下一页'}
              </span>
              {step < maxStep ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}

// ==========================================
// Left Panel Content for Pages 1-5
// ==========================================
const DroneLeftContent: React.FC<{ pageIdx: number; step: number }> = ({ pageIdx, step }) => {
  // Page 1: Intro Question (Image 5)
  if (pageIdx === 0) {
    return (
      <div className="flex flex-col items-start justify-center gap-6">
        <CharacterBubble character="girl-stand" align="left" animateType="envelope">
          一个光点表示有一架无人机，排出这个图案需要多少架无人机？
        </CharacterBubble>
      </div>
    );
  }

  // Page 2: Method 1 (Image 6)
  if (pageIdx === 1) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-teal-100 border border-teal-500 text-base font-bold text-slate-900">
            1
          </span>
          <span className="text-xl font-bold text-blue-700 sm:text-2xl">
            把图案分成4个9和4个3。
          </span>
        </div>

        <div className="font-math ml-4 flex flex-col gap-3.5 text-2xl font-bold">
          {step >= 1 && (
            <div className="flex items-center gap-3 animate-step-pop">
              <span className="text-blue-700">4个9</span>
              <span className="text-red-500 text-lg">→</span>
              <span className="text-red-600">9×4＝36</span>
            </div>
          )}
          {step >= 2 && (
            <div className="flex items-center gap-3 animate-step-pop">
              <span className="text-blue-700">4个3</span>
              <span className="text-red-500 text-lg">→</span>
              <span className="text-red-600">3×4＝12</span>
            </div>
          )}
          {step >= 3 && (
            <>
              <div className="flex items-center gap-3 animate-step-pop">
                <span className="text-blue-700">4个9＋4个3</span>
                <span className="text-red-500 text-lg">→</span>
                <span className="text-red-600">36＋12＝48</span>
              </div>
              <div className="mt-2 font-sans text-xl font-semibold text-slate-900 animate-step-pop">
                排出这个图案需要<span className="font-math font-bold text-red-600">48</span>架无人机。
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // Page 3: Method 2 (Image 8)
  if (pageIdx === 2) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-teal-100 border border-teal-500 text-base font-bold text-slate-900">
            2
          </span>
          <span className="text-xl font-bold text-blue-700 sm:text-2xl">
            把图案分成8个6。
          </span>
        </div>

        <div className="font-math ml-4 flex flex-col gap-5 text-2xl font-bold">
          {step >= 2 && (
            <div className="flex items-center gap-3 animate-step-pop">
              <span className="text-blue-700">8个6</span>
              <span className="text-red-500 text-lg">→</span>
              <span className="text-red-600">6×8＝48</span>
            </div>
          )}
          {step >= 3 && (
            <div className="mt-2 font-sans text-xl font-semibold text-slate-900 animate-step-pop">
              排出这个图案需要<span className="font-math font-bold text-red-600">48</span>架无人机。
            </div>
          )}
        </div>
      </div>
    );
  }

  // Page 4: Method 3 (Image 2)
  if (pageIdx === 3) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-teal-100 border border-teal-500 text-base font-bold text-slate-900">
            3
          </span>
          <span className="text-xl font-bold leading-snug text-blue-700 sm:text-2xl">
            把图案分成4个4、2个10、2个6。
          </span>
        </div>

        <div className="font-math ml-4 flex flex-col gap-3 text-xl font-bold sm:text-2xl">
          {step >= 1 && (
            <div className="flex items-center gap-3 animate-step-pop">
              <span className="text-blue-700">4个4</span>
              <span className="text-red-500 text-lg">→</span>
              <span className="text-red-600">4×4＝16</span>
            </div>
          )}
          {step >= 2 && (
            <div className="flex items-center gap-3 animate-step-pop">
              <span className="text-blue-700">2个10</span>
              <span className="text-red-500 text-lg">→</span>
              <span className="text-red-600">10×2＝20</span>
            </div>
          )}
          {step >= 3 && (
            <div className="flex items-center gap-3 animate-step-pop">
              <span className="text-blue-700">2个6</span>
              <span className="text-red-500 text-lg">→</span>
              <span className="text-red-600">6×2＝12</span>
            </div>
          )}
          {step >= 4 && (
            <>
              <div className="flex flex-wrap items-center gap-2 pt-1 animate-step-pop">
                <span className="text-blue-700">4个4＋2个10＋2个6</span>
                <span className="text-red-500 text-lg">→</span>
                <span className="text-red-600">16＋20＋12＝48</span>
              </div>
              <div className="mt-1 font-sans text-xl font-semibold text-slate-900 animate-step-pop">
                排出这个图案需要<span className="font-math font-bold text-red-600">48</span>架无人机。
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // Page 5: Method 4 Complement (Image 1)
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-teal-100 border border-teal-500 text-base font-bold text-slate-900">
          4
        </span>
        <span className="text-xl font-bold text-blue-700 sm:text-2xl">
          把图案看成7个9。
        </span>
      </div>

      <div className="font-math ml-4 flex flex-col gap-3 text-xl font-bold sm:text-2xl">
        {step >= 2 && (
          <div className="flex items-center gap-3 animate-step-pop">
            <span className="text-blue-700">7个9</span>
            <span className="text-red-500 text-lg">→</span>
            <span className="text-red-600">9×7＝63</span>
          </div>
        )}
        {step >= 3 && (
          <div className="flex items-center gap-3 animate-step-pop">
            <span className="text-blue-700">3个5</span>
            <span className="text-red-500 text-lg">→</span>
            <span className="text-red-600">5×3＝15</span>
          </div>
        )}
        {step >= 4 && (
          <div className="flex items-center gap-3 animate-step-pop">
            <span className="text-blue-700">7个9－3个5</span>
            <span className="text-red-500 text-lg">→</span>
            <span className="text-red-600">63－15＝48</span>
          </div>
        )}
      </div>

      <div className="mt-2">
        <CharacterBubble character="boy-stand" align="left" animateType="envelope">
          把图案看成7个9，补了3个5的光点。
        </CharacterBubble>
      </div>
    </div>
  );
};

// Snapshot helper for smooth 2s exiting fade on Pages 6-8
const StaticPageSnapshot: React.FC<{
  pageIdx: number;
  theaterScene: ArraySceneConfig;
  triangleScene: ArraySceneConfig;
}> = ({ pageIdx, theaterScene, triangleScene }) => {
  if (pageIdx === 5) {
    return (
      <div className="flex h-full flex-col justify-center gap-7 py-2">
        <div className="self-end max-w-2xl">
          <CharacterBubble character="old" align="right" animateType="pop">
            你还有不同的收获吗？和同桌交流一下。
          </CharacterBubble>
        </div>
      </div>
    );
  }
  if (pageIdx === 6) {
    return (
      <div className="grid h-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 text-xl font-semibold text-slate-900">
          3. 李老师带着二（3）班的同学们去剧场看演出，该班有41人，这个剧场的座位够吗？
        </div>
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-[500px] aspect-[16/10] opacity-80">
            <InteractiveArrayCanvas scene={theaterScene} currentStep={4} />
          </div>
        </div>
      </div>
    );
  }
  if (pageIdx === 7) {
    return (
      <div className="grid h-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 font-math text-2xl font-bold text-red-600">
          答：她一共用了33个棋子。
        </div>
        <div className="lg:col-span-7 flex justify-center">
          <div className="w-full max-w-[490px] aspect-[11/9] opacity-80">
            <InteractiveArrayCanvas scene={triangleScene} currentStep={3} />
          </div>
        </div>
      </div>
    );
  }
  return null;
};
