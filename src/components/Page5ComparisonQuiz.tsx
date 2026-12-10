import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Pause, Play, RefreshCw, RotateCw, Sparkles, X } from 'lucide-react';
import { playErrorSound, playPopSound, playSuccessSound } from '../utils/audio';

type MotionAnswer = 'translation' | 'rotation';

interface LifeQuestion {
  id: string;
  title: string;
  answer: MotionAnswer;
  explain: string;
  scene:
    | 'window'
    | 'fan'
    | 'elevator'
    | 'ferris'
    | 'cablecar'
    | 'clock'
    | 'abacus'
    | 'wheel'
    | 'flag'
    | 'windmill'
    | 'drawer'
    | 'cap';
}

const QUESTION_POOL: LifeQuestion[] = [
  { id: 'q1', title: '推拉窗户', answer: 'translation', explain: '窗户沿窗框直线滑动，大小、形状和方向都不变，是平移。', scene: 'window' },
  { id: 'q2', title: '电风扇叶片转动', answer: 'rotation', explain: '扇叶绕着中心轴做圆周运动，方向不断改变，是旋转。', scene: 'fan' },
  { id: 'q3', title: '电梯上下运行', answer: 'translation', explain: '电梯沿垂直轨道直线上下运动，自身方向不变，是平移。', scene: 'elevator' },
  { id: 'q4', title: '摩天轮转动', answer: 'rotation', explain: '摩天轮绕着中心轴做圆周运动，是旋转。', scene: 'ferris' },
  { id: 'q5', title: '缆车沿笔直索道运行', answer: 'translation', explain: '缆车沿直线索道前进，方向没有转动，是平移。', scene: 'cablecar' },
  { id: 'q6', title: '钟表指针走动', answer: 'rotation', explain: '时针、分针绕着表盘中心点转动，是旋转。', scene: 'clock' },
  { id: 'q7', title: '拨动算盘珠子', answer: 'translation', explain: '算珠沿着细杆直线上下滑动，自身方向不变，是平移。', scene: 'abacus' },
  { id: 'q8', title: '转动汽车方向盘', answer: 'rotation', explain: '方向盘绕着中心轴转动，方向改变，是旋转。', scene: 'wheel' },
  { id: 'q9', title: '升旗时国旗缓缓升起', answer: 'translation', explain: '国旗沿着笔直的旗杆向上直线运动，是平移。', scene: 'flag' },
  { id: 'q10', title: '风车迎风转动', answer: 'rotation', explain: '风车叶片绕中心点做圆周运动，是旋转。', scene: 'windmill' },
  { id: 'q11', title: '拉开书桌抽屉', answer: 'translation', explain: '抽屉沿着滑轨直线拉出或推入，方向不变，是平移。', scene: 'drawer' },
  { id: 'q12', title: '拧开矿泉水瓶盖', answer: 'rotation', explain: '瓶盖绕着瓶口中心轴转动，是旋转。', scene: 'cap' },
];

function pickRandomQuizSet(count = 6): LifeQuestion[] {
  const copy = [...QUESTION_POOL];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

// Animated SVG scene for each life phenomenon
const LifeSceneGraphic: React.FC<{ scene: LifeQuestion['scene']; phase: number }> = ({ scene, phase }) => {
  const osc = (Math.sin(phase * 2.2) + 1) / 2; // 0..1 smooth back and forth
  const rotDeg = (phase * 110) % 360;

  switch (scene) {
    case 'window':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <rect x="16" y="14" width="148" height="92" rx="6" fill="#E2E8F0" stroke="#475569" strokeWidth="3" />
          <rect x="24" y="22" width="64" height="76" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          <g transform={`translate(${-osc * 38}, 0)`}>
            <rect x="92" y="22" width="64" height="76" fill="#7DD3FC" fillOpacity="0.85" stroke="#0369A1" strokeWidth="2.5" />
            <rect x="98" y="54" width="4" height="14" rx="2" fill="#0F172A" />
          </g>
          <path d="M135 60 L105 60" stroke="#0369A1" strokeWidth="2.5" strokeDasharray="4 3" />
        </svg>
      );
    case 'fan':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <rect x="78" y="88" width="24" height="18" rx="4" fill="#64748B" />
          <rect x="58" y="104" width="64" height="8" rx="4" fill="#334155" />
          <circle cx="90" cy="54" r="42" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="5 4" />
          <g transform={`rotate(${rotDeg}, 90, 54)`}>
            {[0, 120, 240].map((a) => (
              <ellipse key={a} cx="90" cy="30" rx="10" ry="22" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" transform={`rotate(${a}, 90, 54)`} />
            ))}
            <circle cx="90" cy="54" r="8" fill="#0F172A" />
          </g>
        </svg>
      );
    case 'elevator':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <rect x="58" y="8" width="64" height="104" rx="6" fill="#F1F5F9" stroke="#475569" strokeWidth="2.5" />
          <line x1="90" y1="8" x2="90" y2="112" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 4" />
          <g transform={`translate(0, ${osc * 48})`}>
            <rect x="66" y="16" width="48" height="44" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
            <line x1="90" y1="16" x2="90" y2="60" stroke="#B45309" strokeWidth="1.5" />
          </g>
        </svg>
      );
    case 'ferris':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <path d="M90 54 L66 112 M90 54 L114 112" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <g transform={`rotate(${rotDeg * 0.55}, 90, 54)`}>
            <circle cx="90" cy="54" r="38" fill="none" stroke="#EC4899" strokeWidth="3" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <g key={a} transform={`rotate(${a}, 90, 54)`}>
                <line x1="90" y1="54" x2="90" y2="16" stroke="#F472B6" strokeWidth="2" />
                <circle cx="90" cy="16" r="6" fill="#FBCFE8" stroke="#DB2777" strokeWidth="2" />
              </g>
            ))}
          </g>
          <circle cx="90" cy="54" r="6" fill="#0F172A" />
        </svg>
      );
    case 'cablecar':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <line x1="12" y1="22" x2="168" y2="54" stroke="#334155" strokeWidth="3" />
          <g transform={`translate(${osc * 92}, ${osc * 19})`}>
            <line x1="42" y1="28" x2="42" y2="48" stroke="#475569" strokeWidth="2.5" />
            <rect x="22" y="48" width="40" height="28" rx="6" fill="#34D399" stroke="#059669" strokeWidth="2.5" />
            <rect x="28" y="54" width="12" height="10" rx="2" fill="#ECFDF5" />
            <rect x="44" y="54" width="12" height="10" rx="2" fill="#ECFDF5" />
          </g>
        </svg>
      );
    case 'clock':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <circle cx="90" cy="60" r="44" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
          {[0, 90, 180, 270].map((a) => (
            <line key={a} x1="90" y1="22" x2="90" y2="28" stroke="#64748B" strokeWidth="2.5" transform={`rotate(${a}, 90, 60)`} />
          ))}
          <line x1="90" y1="60" x2="90" y2="34" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" transform={`rotate(${rotDeg}, 90, 60)`} />
          <line x1="90" y1="60" x2="90" y2="42" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" transform={`rotate(${rotDeg * 0.15}, 90, 60)`} />
          <circle cx="90" cy="60" r="4.5" fill="#DC2626" />
        </svg>
      );
    case 'abacus':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <rect x="26" y="16" width="128" height="88" rx="6" fill="none" stroke="#92400E" strokeWidth="5" />
          <line x1="26" y1="46" x2="154" y2="46" stroke="#92400E" strokeWidth="4" />
          {[56, 90, 124].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1="18" x2={x} y2="102" stroke="#B45309" strokeWidth="2.5" />
              <ellipse cx={x} cy={idx === 1 ? 82 - osc * 22 : 84} rx="12" ry="7" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
            </g>
          ))}
        </svg>
      );
    case 'wheel':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <g transform={`rotate(${Math.sin(phase * 1.8) * 65}, 90, 60)`}>
            <circle cx="90" cy="60" r="40" fill="none" stroke="#1E293B" strokeWidth="8" />
            <line x1="54" y1="60" x2="126" y2="60" stroke="#475569" strokeWidth="6" />
            <line x1="90" y1="60" x2="90" y2="96" stroke="#475569" strokeWidth="6" />
            <circle cx="90" cy="60" r="11" fill="#334155" />
            <circle cx="90" cy="20" r="4" fill="#EF4444" />
          </g>
        </svg>
      );
    case 'flag':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <rect x="44" y="14" width="5" height="96" rx="2.5" fill="#64748B" />
          <circle cx="46.5" cy="12" r="5" fill="#F59E0B" />
          <g transform={`translate(0, ${(1 - osc) * 44})`}>
            <rect x="49" y="20" width="56" height="34" rx="2" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
            <polygon points="61,29 63,35 69,35 64,39 66,45 61,41 56,45 58,39 53,35 59,35" fill="#FACC15" />
          </g>
        </svg>
      );
    case 'windmill':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <rect x="86" y="54" width="8" height="58" rx="3" fill="#92400E" />
          <g transform={`rotate(${rotDeg}, 90, 54)`}>
            {[0, 90, 180, 270].map((a, i) => (
              <path
                key={a}
                d="M90 54 L90 14 L108 32 Z"
                fill={['#F43F5E', '#0EA5E9', '#10B981', '#F59E0B'][i]}
                stroke="#0F172A"
                strokeWidth="1.5"
                transform={`rotate(${a}, 90, 54)`}
              />
            ))}
            <circle cx="90" cy="54" r="5" fill="#0F172A" />
          </g>
        </svg>
      );
    case 'drawer':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <rect x="34" y="24" width="112" height="72" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <g transform={`translate(${osc * 28}, ${osc * 8})`}>
            <rect x="42" y="34" width="96" height="44" rx="4" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
            <circle cx="90" cy="56" r="5" fill="#78350F" />
          </g>
        </svg>
      );
    case 'cap':
      return (
        <svg viewBox="0 0 180 120" className="w-48 h-32">
          <rect x="64" y="56" width="52" height="52" rx="10" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
          <rect x="74" y="42" width="32" height="16" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          <g transform={`rotate(${Math.sin(phase * 2) * 38}, 90, 34)`}>
            <rect x="68" y="22" width="44" height="20" rx="4" fill="#0284C7" stroke="#0F172A" strokeWidth="2" />
            <line x1="90" y1="22" x2="90" y2="42" stroke="#BAE6FD" strokeWidth="2.5" />
          </g>
        </svg>
      );
  }
};

export const Page5ComparisonQuiz: React.FC = () => {
  const [viewMode, setViewMode] = useState<'compare' | 'quiz'>('compare');
  const [animRunning, setAnimRunning] = useState<boolean>(true);
  const [phase, setPhase] = useState<number>(0);

  // Quiz state
  const [questions, setQuestions] = useState<LifeQuestion[]>(() => pickRandomQuizSet(6));
  const [qIndex, setQIndex] = useState<number>(0);
  const [selectedAns, setSelectedAns] = useState<MotionAnswer | null>(null);
  const [score, setScore] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);
  const [cardPhase, setCardPhase] = useState<'idle' | 'exiting' | 'entering'>('idle');

  useEffect(() => {
    if (!animRunning) return;
    let raf: number;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => p + dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [animRunning]);

  // Split animation values
  const translationProgress = (Math.sin(phase * 1.6) + 1) / 2; // 0..1 back & forth along straight line
  const translationX = translationProgress * 145;
  const rotationDeg = (phase * 85) % 360;

  const currentQ = questions[qIndex];

  const handleAnswer = (choice: MotionAnswer) => {
    if (selectedAns !== null) return;
    setSelectedAns(choice);
    if (choice === currentQ.answer) {
      setScore((s) => s + 1);
      playSuccessSound();
    } else {
      playErrorSound();
    }
  };

  const handleNextQuestion = () => {
    playPopSound(540);
    setCardPhase('exiting');
    setTimeout(() => {
      if (qIndex + 1 >= questions.length) {
        setQuizFinished(true);
      } else {
        setQIndex((i) => i + 1);
        setSelectedAns(null);
      }
      setCardPhase('entering');
      setTimeout(() => setCardPhase('idle'), 450);
    }, 400);
  };

  const handleRestartQuiz = () => {
    playPopSound(580);
    setCardPhase('exiting');
    setTimeout(() => {
      setQuestions(pickRandomQuizSet(6));
      setQIndex(0);
      setSelectedAns(null);
      setScore(0);
      setQuizFinished(false);
      setCardPhase('entering');
      setTimeout(() => setCardPhase('idle'), 450);
    }, 400);
  };

  const cardAnimClass =
    cardPhase === 'exiting'
      ? 'animate-dash-exit-left'
      : cardPhase === 'entering'
      ? 'animate-slide-in-right'
      : '';

  return (
    <div className="w-full h-full flex flex-col gap-5 p-4 lg:p-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              playPopSound(540);
              setViewMode('compare');
            }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              viewMode === 'compare'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            平移与旋转对比
          </button>
          <button
            type="button"
            onClick={() => {
              playPopSound(580);
              setViewMode('quiz');
            }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              viewMode === 'quiz'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            生活常识判断练习
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            playPopSound(480);
            setAnimRunning((r) => !r);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
        >
          {animRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {animRunning ? '暂停动画' : '播放动画'}
        </button>
      </div>

      {viewMode === 'compare' ? (
        /* Split Left & Right Comparison */
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* LEFT SCREEN: 平移 */}
          <div className="bg-white rounded-3xl border border-sky-200 shadow-sm p-6 flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-sky-700">平移</span>
              <ArrowRight className="w-6 h-6 text-sky-500" />
            </div>

            {/* Translation Animation Canvas */}
            <div className="flex-1 min-h-[210px] rounded-2xl bg-sky-50/60 border border-sky-100 flex items-center justify-center p-4">
              <svg viewBox="0 0 280 140" className="w-full max-w-[340px] h-44">
                {/* Grid guide */}
                <line x1="28" y1="88" x2="252" y2="88" stroke="#7DD3FC" strokeWidth="3" strokeDasharray="6 4" />
                <polygon points="256,88 246,82 246,94" fill="#0284C7" />

                {/* Ghost origin marker */}
                <g opacity="0.28">
                  <path d="M40 84 L92 84 L80 62 L52 62 Z" fill="#0284C7" />
                  <rect x="64" y="34" width="4" height="28" fill="#0284C7" />
                  <polygon points="68,36 90,46 68,56" fill="#0284C7" />
                </g>

                {/* Moving object along straight line — orientation stays identical */}
                <g transform={`translate(${translationX}, 0)`}>
                  <path d="M40 84 L92 84 L80 62 L52 62 Z" fill="#0284C7" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
                  <rect x="64" y="34" width="4" height="28" fill="#0F172A" />
                  <polygon points="68,36 90,46 68,56" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />
                </g>
              </svg>
            </div>

            {/* Characteristics */}
            <div className="flex flex-col gap-2.5 text-base font-semibold text-slate-800">
              <div className="px-4 py-2.5 rounded-xl bg-sky-50/80 border border-sky-100">
                运动方式：沿直线运动
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-sky-50/80 border border-sky-100">
                不变的量：形状、大小、<span className="text-sky-700 font-bold">自身方向不变</span>
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-sky-50/80 border border-sky-100">
                变化的量：<span className="text-sky-700 font-bold">位置发生变化</span>
              </div>
            </div>
          </div>

          {/* RIGHT SCREEN: 旋转 */}
          <div className="bg-white rounded-3xl border border-amber-200 shadow-sm p-6 flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-amber-700">旋转</span>
              <RotateCw className="w-6 h-6 text-amber-500" />
            </div>

            {/* Rotation Animation Canvas */}
            <div className="flex-1 min-h-[210px] rounded-2xl bg-amber-50/60 border border-amber-100 flex items-center justify-center p-4">
              <svg viewBox="0 0 280 140" className="w-full max-w-[340px] h-44">
                {/* Circular orbit guide */}
                <circle cx="140" cy="70" r="48" fill="none" stroke="#FCD34D" strokeWidth="2.5" strokeDasharray="6 4" />
                {/* Axis/Point */}
                <circle cx="140" cy="70" r="5" fill="#0F172A" />

                {/* Revolving Pinwheel / Flag */}
                <g transform={`rotate(${rotationDeg}, 140, 70)`}>
                  {[0, 90, 180, 270].map((a, idx) => (
                    <path
                      key={a}
                      d="M140 70 L140 24 L162 44 Z"
                      fill={['#F59E0B', '#EF4444', '#0EA5E9', '#10B981'][idx]}
                      stroke="#0F172A"
                      strokeWidth="2"
                      strokeLinejoin="round"
                      transform={`rotate(${a}, 140, 70)`}
                    />
                  ))}
                  <circle cx="140" cy="70" r="6" fill="#0F172A" />
                </g>
              </svg>
            </div>

            {/* Characteristics */}
            <div className="flex flex-col gap-2.5 text-base font-semibold text-slate-800">
              <div className="px-4 py-2.5 rounded-xl bg-amber-50/80 border border-amber-100">
                运动方式：绕着一个轴或一个点进行圆周运动
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-amber-50/80 border border-amber-100">
                不变的量：形状、大小不变
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-amber-50/80 border border-amber-100">
                变化的量：<span className="text-amber-700 font-bold">位置和自身方向都发生改变</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Everyday Life Translation vs Rotation Quiz */
        <div className="flex-1 flex items-center justify-center">
          {!quizFinished ? (
            <div
              className={`w-full max-w-2xl bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 flex flex-col items-center gap-6 ${cardAnimClass}`}
            >
              <div className="w-full flex items-center justify-between text-sm font-bold font-math text-slate-500">
                <span>
                  第 {qIndex + 1} / {questions.length} 题
                </span>
                <span>答对 {score} 题</span>
              </div>

              <div className="w-full py-5 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col items-center gap-3">
                <LifeSceneGraphic scene={currentQ.scene} phase={phase} />
                <p className="text-2xl font-bold text-slate-900">{currentQ.title}</p>
              </div>

              {/* Choice Buttons */}
              <div className="w-full grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleAnswer('translation')}
                  disabled={selectedAns !== null}
                  className={`py-4 px-6 rounded-2xl border-2 text-lg font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    selectedAns === null
                      ? 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100 active:scale-95'
                      : currentQ.answer === 'translation'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : selectedAns === 'translation'
                      ? 'border-rose-400 bg-rose-50 text-rose-700'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  <ArrowRight className="w-5 h-5" />
                  平移
                </button>

                <button
                  type="button"
                  onClick={() => handleAnswer('rotation')}
                  disabled={selectedAns !== null}
                  className={`py-4 px-6 rounded-2xl border-2 text-lg font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    selectedAns === null
                      ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 active:scale-95'
                      : currentQ.answer === 'rotation'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : selectedAns === 'rotation'
                      ? 'border-rose-400 bg-rose-50 text-rose-700'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  <RotateCw className="w-5 h-5" />
                  旋转
                </button>
              </div>

              {/* Feedback & Next */}
              {selectedAns !== null && (
                <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 animate-envelope-in">
                  <div className="flex items-center gap-2 text-sm sm:text-base font-semibold">
                    {selectedAns === currentQ.answer ? (
                      <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <X className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                    <span className={selectedAns === currentQ.answer ? 'text-emerald-800' : 'text-rose-700'}>
                      {currentQ.explain}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {qIndex + 1 >= questions.length ? '查看成绩' : '下一题'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              className={`w-full max-w-lg bg-white rounded-3xl border border-slate-200/90 shadow-sm p-8 flex flex-col items-center gap-5 text-center animate-envelope-in ${cardAnimClass}`}
            >
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Sparkles className="w-8 h-8" />
              </div>
              <p className="text-2xl font-bold text-slate-900 font-math">
                答对 {score} / {questions.length} 题
              </p>
              <button
                type="button"
                onClick={handleRestartQuiz}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-600 text-white text-base font-bold hover:bg-sky-700 active:scale-95 transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                再来一组随机题
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
