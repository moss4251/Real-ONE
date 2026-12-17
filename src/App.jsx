import React, { useState, useEffect, useRef } from 'react';
import ParallaxScenery from './components/ParallaxScenery';
import RunnerCharacter from './components/RunnerCharacter';
import CharacterPresenter from './components/CharacterPresenter';
import QuizCard from './components/QuizCard';
import { generateQuestion } from './utils/multiplication';
import {
  initAudio,
  playTurnSound,
  playCorrectSound,
  playWrongSound,
  playSpeedUpFanfare,
  speakFormula,
} from './utils/audio';
import { Volume2, VolumeX, RotateCcw, Clock, Settings, Trophy, Flag, Zap } from 'lucide-react';

export default function App() {
  // Mode: 'test1' (纯乘法 1~9) or 'test2' (乘除混合)
  const [mode, setMode] = useState('test1');

  // Audio settings
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Time Limit Settings (总时间: 2分(120s), 3分(180s), 6分(360s), 10分(600s), 0为无限)
  const [totalTimeLimit, setTotalTimeLimit] = useState(120);
  const [singleTimeLimit, setSingleTimeLimit] = useState(8); // 5s, 8s, 12s, 0(∞)
  const [totalTimeLeft, setTotalTimeLeft] = useState(120);
  const [questionTimeLeft, setQuestionTimeLeft] = useState(8);
  const [showSettings, setShowSettings] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);

  // Flight & Cooldown State Machine
  // 变成飞机后最多只能保持30秒 (超人刷新30秒), 到时回退到汽车坐骑, 1分钟(60秒)冷却, 期间错题则同样变成步行
  const [isAirborne, setIsAirborne] = useState(false);
  const [flightTimeLeft, setFlightTimeLeft] = useState(0); // 30s max
  const [flightCooldown, setFlightCooldown] = useState(0); // 60s cooldown

  // Parachute Descent & Screen Shake states
  const [isParachuting, setIsParachuting] = useState(false);
  const [parachuteTarget, setParachuteTarget] = useState('run'); // 'car' or 'run'
  const [isScreenShaking, setIsScreenShaking] = useState(false);
  const parachuteTimerRef = useRef(null);
  const shakeTimerRef = useRef(null);

  // Score, Distance & Streak metrics
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [distance, setDistance] = useState(0); // Cumulative distance in meters
  const [feedbackState, setFeedbackState] = useState(null); // null | true | false

  // Current Question & Selection
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [feedbackVisible, setFeedbackVisible] = useState(false);

  // Page Flip Cross-fade Animation State (2s duration)
  const [isPageFlipping, setIsPageFlipping] = useState(false);

  const autoNextTimerRef = useRef(null);
  const lastTickTimeRef = useRef(Date.now());
  const handleAnswerRef = useRef(null);

  // Derive current vehicle type and speed (1, 4, 9, 16, 25, 45 m/s)
  let vehicleType = 'run';
  let currentSpeed = 1;

  if (isAirborne) {
    if (streak >= 30) {
      vehicleType = 'superman';
      currentSpeed = 45;
    } else {
      vehicleType = 'plane';
      currentSpeed = 25;
    }
  } else {
    if (streak >= 18) {
      vehicleType = 'car';
      currentSpeed = 16;
    } else if (streak >= 12) {
      vehicleType = 'scooter';
      currentSpeed = 9;
    } else if (streak >= 6) {
      vehicleType = 'bike';
      currentSpeed = 4;
    } else {
      vehicleType = 'run';
      currentSpeed = 1;
    }
  }

  // Refs for smooth interval loop without re-triggering timers
  const currentSpeedRef = useRef(currentSpeed);
  currentSpeedRef.current = currentSpeed;
  const isAirborneRef = useRef(isAirborne);
  isAirborneRef.current = isAirborne;
  const flightCooldownRef = useRef(flightCooldown);
  flightCooldownRef.current = flightCooldown;
  const isLockedRef = useRef(isLocked);
  isLockedRef.current = isLocked;
  const selectedOptionRef = useRef(selectedOption);
  selectedOptionRef.current = selectedOption;
  const isPageFlippingRef = useRef(isPageFlipping);
  isPageFlippingRef.current = isPageFlipping;
  const totalTimeLimitRef = useRef(totalTimeLimit);
  totalTimeLimitRef.current = totalTimeLimit;
  const singleTimeLimitRef = useRef(singleTimeLimit);
  singleTimeLimitRef.current = singleTimeLimit;

  // Initialize audio on first click/touch
  useEffect(() => {
    const handleFirstTouch = () => {
      initAudio();
      window.removeEventListener('click', handleFirstTouch);
      window.removeEventListener('touchstart', handleFirstTouch);
    };
    window.addEventListener('click', handleFirstTouch);
    window.addEventListener('touchstart', handleFirstTouch);
    return () => {
      window.removeEventListener('click', handleFirstTouch);
      window.removeEventListener('touchstart', handleFirstTouch);
    };
  }, []);

  // Initialize first question
  useEffect(() => {
    setCurrentQuestion(generateQuestion(mode));
  }, []);

  // Main Game Clock: updates timers and accumulates real-time distance
  useEffect(() => {
    if (isGameOver) return;

    lastTickTimeRef.current = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      const dt = (now - lastTickTimeRef.current) / 1000;
      lastTickTimeRef.current = now;

      // 1. Accumulate distance in real time: distance += speed * dt
      setDistance((prev) => prev + currentSpeedRef.current * dt);

      // 2. Flight time countdown (最多保持30秒)
      if (isAirborneRef.current) {
        setFlightTimeLeft((prev) => {
          const next = prev - dt;
          if (next <= 0) {
            // Time is up! Parachute glide transition down into car mount + 1-minute (60s) cooldown
            setIsAirborne(false);
            setFlightCooldown(60);
            setStreak((curStreak) => Math.min(curStreak, 23)); // Revert to car tier
            setIsParachuting(true);
            setParachuteTarget('car');
            if (parachuteTimerRef.current) clearTimeout(parachuteTimerRef.current);
            parachuteTimerRef.current = setTimeout(() => {
              setIsParachuting(false);
            }, 2000);
            return 0;
          }
          return next;
        });
      }

      // 3. Flight cooldown countdown (1分钟冷却)
      if (flightCooldownRef.current > 0) {
        setFlightCooldown((prev) => Math.max(0, prev - dt));
      }

      // 4. Decrement total time if limited
      if (totalTimeLimitRef.current > 0) {
        setTotalTimeLeft((prev) => {
          const next = prev - dt;
          if (next <= 0) {
            setIsGameOver(true);
            return 0;
          }
          return next;
        });
      }

      // 5. Decrement single question time if limited and not answering/locked
      if (
        singleTimeLimitRef.current > 0 &&
        !isLockedRef.current &&
        selectedOptionRef.current === null &&
        !isPageFlippingRef.current
      ) {
        setQuestionTimeLeft((prev) => {
          const next = prev - dt;
          if (next <= 0) {
            // Single question timed out -> auto judged as wrong!
            if (handleAnswerRef.current) {
              handleAnswerRef.current(false, null);
            }
            return 0;
          }
          return next;
        });
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isGameOver]);

  // Handle Mode Switch ("测试一" vs "测试二") with 2s cross-fade and instant turn.mp3
  const handleModeChange = (newMode) => {
    if (newMode === mode || isPageFlipping) return;

    if (soundEnabled) {
      playTurnSound();
    }

    setIsPageFlipping(true);

    setTimeout(() => {
      setMode(newMode);
      setFeedbackVisible(false);
      setIsLocked(false);
      setSelectedOption(null);
      setFeedbackState(null);
      setQuestionTimeLeft(singleTimeLimit);
      setCurrentQuestion(generateQuestion(newMode));
      setIsPageFlipping(false);
    }, 1000); // 1s out + 1s in = 2s total smooth transition
  };

  // Next Question
  const handleNextQuestion = () => {
    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
    setFeedbackVisible(false);
    setIsLocked(false);
    setSelectedOption(null);
    setFeedbackState(null);
    setQuestionTimeLeft(singleTimeLimit);
    setCurrentQuestion(generateQuestion(mode));
  };

  // Handle Answer Selection or Timeout
  const handleAnswer = (isCorrect, chosenVal) => {
    setIsLocked(true);
    setSelectedOption(chosenVal);
    setFeedbackState(isCorrect);
    setFeedbackVisible(true);

    // Speak formula chant regardless of correct/wrong
    if (soundEnabled && currentQuestion?.formula) {
      speakFormula(currentQuestion.formula);
    }

    if (isCorrect) {
      if (soundEnabled) playCorrectSound();

      const nextStreak = streak + 1;
      const nextTotal = totalCorrect + 1;
      setStreak(nextStreak);
      setMaxStreak((prev) => Math.max(prev, nextStreak));
      setTotalCorrect(nextTotal);

      // Check Flight transitions:
      // Case A: Entering plane (nextStreak >= 24) when not airborne and not on cooldown
      if (nextStreak >= 24 && !isAirborne && flightCooldown <= 0) {
        setIsAirborne(true);
        setFlightTimeLeft(30);
      }
      // Case B: In flight and reach Superman (nextStreak >= 30) -> refresh timer 30s
      else if (isAirborne && nextStreak === 30) {
        setFlightTimeLeft(30);
      }

      // Play speed-up fanfare on 6, 12, 18, 24, 30
      if (nextStreak % 6 === 0 && soundEnabled) {
        setTimeout(() => playSpeedUpFanfare(), 250);
      }
    } else {
      if (soundEnabled) playWrongSound();

      // Trigger 画面震动效果 (Screen Shake)
      setIsScreenShaking(true);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = setTimeout(() => {
        setIsScreenShaking(false);
      }, 480);

      // If was in flight, transition to parachute glide landing as walking ('run')
      if (isAirborne) {
        setIsParachuting(true);
        setParachuteTarget('run');
        if (parachuteTimerRef.current) clearTimeout(parachuteTimerRef.current);
        parachuteTimerRef.current = setTimeout(() => {
          setIsParachuting(false);
        }, 2000);
      }

      // "期间错题则同样变成步行" -> immediately exit flight, streak returns to 0 (run)
      setIsAirborne(false);
      setFlightTimeLeft(0);
      setStreak(0);
    }

    // Auto-advance after formula finishes reciting (~1.9s)
    autoNextTimerRef.current = setTimeout(() => {
      handleNextQuestion();
    }, 1900);
  };
  handleAnswerRef.current = handleAnswer;

  // Reset / Restart session
  const handleReset = () => {
    if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
    if (parachuteTimerRef.current) clearTimeout(parachuteTimerRef.current);
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setStreak(0);
    setMaxStreak(0);
    setTotalCorrect(0);
    setDistance(0);
    setIsAirborne(false);
    setIsParachuting(false);
    setIsScreenShaking(false);
    setFlightTimeLeft(0);
    setFlightCooldown(0);
    setTotalTimeLeft(totalTimeLimit);
    setQuestionTimeLeft(singleTimeLimit);
    setIsGameOver(false);
    setFeedbackVisible(false);
    setIsLocked(false);
    setSelectedOption(null);
    setFeedbackState(null);
    setCurrentQuestion(generateQuestion(mode));
  };

  // Format time as mm:ss
  const formatTime = (secs) => {
    if (totalTimeLimit === 0) return '∞';
    const s = Math.max(0, Math.ceil(secs));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  };

  // Total time presets: 2分(120s), 3分(180s), 6分(360s), 10分(600s), 0(∞)
  const TOTAL_TIME_OPTIONS = [
    { label: '2分', seconds: 120 },
    { label: '3分', seconds: 180 },
    { label: '6分', seconds: 360 },
    { label: '10分', seconds: 600 },
    { label: '∞', seconds: 0 },
  ];

  const SINGLE_TIME_OPTIONS = [
    { label: '5秒', seconds: 5 },
    { label: '8秒', seconds: 8 },
    { label: '12秒', seconds: 12 },
    { label: '∞', seconds: 0 },
  ];

  return (
    <div className="w-full h-full min-h-[100dvh] bg-slate-950 text-slate-100 flex flex-col items-center justify-between overflow-hidden select-none">
      <div
        className={`w-full max-w-md h-full min-h-[100dvh] flex flex-col justify-between bg-slate-900 shadow-2xl relative overflow-hidden transition-transform duration-75 ${
          isScreenShaking ? 'animate-screenShake' : ''
        }`}
      >
        {/* Error Screen Shake Flash Border */}
        {isScreenShaking && (
          <div className="absolute inset-0 border-4 border-rose-500/80 bg-rose-500/10 pointer-events-none z-50 animate-pulse" />
        )}
        
        {/* ================= TOP HEADER (MODE & LIVE METRICS) ================= */}
        <header className="w-full shrink-0 px-2.5 py-2 bg-slate-950/85 backdrop-blur-md border-b border-slate-800 flex items-center justify-between z-30">
          {/* Mode Switch Buttons: 测试一 | 测试二 */}
          <div className="flex items-center space-x-1 p-0.5 bg-slate-900 rounded-xl border border-slate-800">
            <button
              onClick={() => handleModeChange('test1')}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'test1'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              测试一
            </button>
            <button
              onClick={() => handleModeChange('test2')}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'test2'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              测试二
            </button>
          </div>

          {/* Metrics & Control Actions */}
          <div className="flex items-center space-x-1.5">
            {/* Total Time Remaining */}
            <div
              className={`flex items-center space-x-1 px-2 py-0.5 rounded-lg font-mono text-xs font-bold border ${
                totalTimeLimit > 0 && totalTimeLeft <= 10
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                  : 'bg-slate-800/80 text-sky-300 border-slate-700/60'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTime(totalTimeLeft)}</span>
            </div>

            {/* Live Distance (米) */}
            <div className="flex items-center space-x-1 px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/30 rounded-lg text-emerald-300 font-mono text-xs font-bold">
              <Flag className="w-3.5 h-3.5" />
              <span>{Math.floor(distance)}米</span>
            </div>

            {/* Streak Indicator */}
            <div className="flex items-center space-x-1 px-2 py-0.5 bg-amber-500/15 border border-amber-500/30 rounded-lg text-amber-300 font-mono text-xs font-bold">
              <span>🔥</span>
              <span>{streak}</span>
            </div>

            {/* Flight 30s Countdown or 60s Cooldown Badge in Header */}
            {isAirborne && flightTimeLeft > 0 && (
              <div className="flex items-center space-x-1 px-1.5 py-0.5 bg-rose-500/20 border border-rose-500/40 rounded-lg text-rose-300 font-mono text-xs font-bold animate-pulse">
                <span>{vehicleType === 'superman' ? '🦸' : '✈️'}</span>
                <span>{Math.ceil(flightTimeLeft)}s</span>
              </div>
            )}
            {!isAirborne && flightCooldown > 0 && (
              <div className="flex items-center space-x-1 px-1.5 py-0.5 bg-sky-500/15 border border-sky-500/30 rounded-lg text-sky-300 font-mono text-xs font-bold">
                <span>❄️</span>
                <span>{Math.ceil(flightCooldown)}s</span>
              </div>
            )}

            {/* Settings Trigger */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="w-7 h-7 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>

            {/* Sound Toggle Button */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="w-7 h-7 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-sky-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
              )}
            </button>

            {/* Reset Button */}
            <button
              onClick={handleReset}
              className="w-7 h-7 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* ================= TIME CONFIGURATION DRAWER ================= */}
        {showSettings && (
          <div className="w-full bg-slate-950/95 border-b border-slate-800 px-3 py-2.5 z-40 flex flex-col space-y-2 animate-in slide-in-from-top-3 duration-200">
            {/* Total Time Setting: 2分, 3分, 6分, 10分, ∞ */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1 text-xs font-bold text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                <span>总时间</span>
              </div>
              <div className="flex items-center space-x-1">
                {TOTAL_TIME_OPTIONS.map((opt) => (
                  <button
                    key={opt.seconds}
                    onClick={() => {
                      setTotalTimeLimit(opt.seconds);
                      setTotalTimeLeft(opt.seconds);
                    }}
                    className={`px-2 py-0.5 text-xs font-mono font-bold rounded border cursor-pointer ${
                      totalTimeLimit === opt.seconds
                        ? 'bg-sky-500 text-white border-sky-400'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Single Question Time Setting */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1 text-xs font-bold text-slate-400">
                <Zap className="w-3.5 h-3.5" />
                <span>单题时间</span>
              </div>
              <div className="flex items-center space-x-1">
                {SINGLE_TIME_OPTIONS.map((opt) => (
                  <button
                    key={opt.seconds}
                    onClick={() => {
                      setSingleTimeLimit(opt.seconds);
                      setQuestionTimeLeft(opt.seconds);
                    }}
                    className={`px-2 py-0.5 text-xs font-mono font-bold rounded border cursor-pointer ${
                      singleTimeLimit === opt.seconds
                        ? 'bg-sky-500 text-white border-sky-400'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= PERSISTENT TOP SEAMLESS RUNNER SCENE ("跨页保留") ================= */}
        <div className="relative w-full shrink-0">
          <ParallaxScenery
            totalCorrect={totalCorrect}
            isAirborne={isAirborne}
            isSuperman={isAirborne && vehicleType === 'superman'}
            currentSpeed={currentSpeed}
          />
          <RunnerCharacter
            vehicleType={vehicleType}
            currentSpeed={currentSpeed}
            flightTimeLeft={flightTimeLeft}
            flightCooldown={flightCooldown}
            isParachuting={isParachuting}
            parachuteTarget={parachuteTarget}
          />
        </div>

        {/* ================= QUIZ & CHARACTER PRESENTER WORKSPACE ================= */}
        <main
          className={`flex-1 flex flex-col justify-between py-2 transition-opacity duration-1000 ease-in-out ${
            isPageFlipping ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
          }`}
        >
          {/* Character Presenter with Vector Mascot and Formula Speech Bubble */}
          <CharacterPresenter
            question={currentQuestion}
            formula={currentQuestion?.formula}
            feedbackState={feedbackState}
            feedbackVisible={feedbackVisible}
            selectedOption={selectedOption}
            streak={streak}
          />

          {/* 4 Touch Option Buttons + Single-Question Countdown Bar */}
          <QuizCard
            question={currentQuestion}
            onAnswer={handleAnswer}
            isLocked={isLocked || isGameOver}
            selectedOption={selectedOption}
            onNext={handleNextQuestion}
            singleTimeLimit={singleTimeLimit}
            questionTimeLeft={questionTimeLeft}
          />
        </main>

        {/* ================= TIME'S UP FINISH MODAL (记录总距离) ================= */}
        {isGameOver && (
          <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-xs bg-slate-900 border-2 border-amber-400/60 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
              <Trophy className="w-16 h-16 text-yellow-400 animate-bounce mb-3" />
              
              {/* Recorded Total Distance */}
              <div className="text-3xl font-black font-mono text-emerald-400 mb-1">
                {Math.floor(distance)} 米
              </div>

              {/* Stats badges */}
              <div className="grid grid-cols-2 gap-2.5 w-full my-4">
                <div className="bg-slate-800/80 p-2.5 rounded-2xl border border-slate-700">
                  <div className="text-xl font-black font-mono text-sky-400">{totalCorrect}</div>
                  <div className="text-[11px] text-slate-400">答对</div>
                </div>
                <div className="bg-slate-800/80 p-2.5 rounded-2xl border border-slate-700">
                  <div className="text-xl font-black font-mono text-amber-400">{maxStreak}</div>
                  <div className="text-[11px] text-slate-400">最高连击</div>
                </div>
              </div>

              {/* Restart Button */}
              <button
                onClick={handleReset}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 active:scale-95 text-white font-bold text-lg flex items-center justify-center space-x-2 shadow-lg shadow-sky-900/40 transition-all cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                <span>重新开始</span>
              </button>
            </div>
          </div>
        )}

        {/* Keyframe Animation for Screen Shake */}
        <style>{`
          @keyframes screenShake {
            0% { transform: translate(0, 0) rotate(0deg); }
            12% { transform: translate(-8px, 4px) rotate(-1.5deg); }
            25% { transform: translate(7px, -4px) rotate(1.5deg); }
            37% { transform: translate(-7px, 3px) rotate(-1deg); }
            50% { transform: translate(6px, -2px) rotate(1deg); }
            62% { transform: translate(-4px, 2px) rotate(-0.5deg); }
            75% { transform: translate(3px, -1px) rotate(0.5deg); }
            87% { transform: translate(-1px, 1px) rotate(-0.2deg); }
            100% { transform: translate(0, 0) rotate(0deg); }
          }
          .animate-screenShake {
            animation: screenShake 0.45s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
          }
        `}</style>
      </div>
    </div>
  );
}
