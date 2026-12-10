import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Eraser,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { playErrorSound, playPopSound, playSuccessSound } from '../utils/audio';

type PieceId = 'caocao' | 'guanyu' | 'zhaoyun' | 'zhangfei' | 'bing1' | 'bing2';

interface Piece {
  id: PieceId;
  name: string;
  w: number;
  h: number;
  x: number; // 0..3
  y: number; // 0..4 (or >4 when exiting)
  theme: 'caocao' | 'guanyu' | 'zhaoyun' | 'zhangfei' | 'bing';
}

interface LevelConfig {
  id: number;
  pieces: Piece[];
}

// Level 1 matches the exact screenshot layout:
// 曹操 (1x2) at (3,0), 赵云 (1x2) at (1,3), 兵 (1x1) at (2,3), 关羽 (2x1) at (2,4), Exit below col 2
const LEVELS: LevelConfig[] = [
  {
    id: 1,
    pieces: [
      { id: 'caocao', name: '曹操', w: 1, h: 2, x: 3, y: 0, theme: 'caocao' },
      { id: 'zhaoyun', name: '赵云', w: 1, h: 2, x: 1, y: 3, theme: 'zhaoyun' },
      { id: 'bing1', name: '兵', w: 1, h: 1, x: 2, y: 3, theme: 'bing' },
      { id: 'guanyu', name: '关羽', w: 2, h: 1, x: 2, y: 4, theme: 'guanyu' },
    ],
  },
  {
    id: 2,
    pieces: [
      { id: 'caocao', name: '曹操', w: 1, h: 2, x: 1, y: 0, theme: 'caocao' },
      { id: 'guanyu', name: '关羽', w: 2, h: 1, x: 0, y: 2, theme: 'guanyu' },
      { id: 'zhaoyun', name: '赵云', w: 1, h: 2, x: 2, y: 2, theme: 'zhaoyun' },
      { id: 'bing1', name: '兵甲', w: 1, h: 1, x: 2, y: 4, theme: 'bing' },
      { id: 'bing2', name: '兵乙', w: 1, h: 1, x: 3, y: 3, theme: 'bing' },
    ],
  },
  {
    id: 3,
    pieces: [
      { id: 'caocao', name: '曹操', w: 1, h: 2, x: 0, y: 0, theme: 'caocao' },
      { id: 'zhangfei', name: '张飞', w: 1, h: 2, x: 1, y: 1, theme: 'zhangfei' },
      { id: 'zhaoyun', name: '赵云', w: 1, h: 2, x: 3, y: 2, theme: 'zhaoyun' },
      { id: 'bing1', name: '兵', w: 1, h: 1, x: 2, y: 3, theme: 'bing' },
      { id: 'guanyu', name: '关羽', w: 2, h: 1, x: 1, y: 4, theme: 'guanyu' },
    ],
  },
];

type Direction = 'up' | 'down' | 'left' | 'right';

interface MoveSegment {
  dir: Direction;
  steps: number;
}

interface NarrationStep {
  pieceId: PieceId;
  pieceName: string;
  segments: MoveSegment[];
}

const DIR_LABEL: Record<Direction, string> = {
  up: '向上',
  down: '向下',
  left: '向左',
  right: '向右',
};

// Illustrated SVG portraits matching Three Kingdoms textbook style
const CharacterPortrait: React.FC<{ theme: Piece['theme']; name: string; w: number; h: number }> = ({
  theme,
  name,
  w,
  h,
}) => {
  if (theme === 'caocao') {
    return (
      <div className="w-full h-full bg-[#365359] flex flex-col justify-between relative overflow-hidden select-none">
        <svg viewBox="0 0 80 140" className="w-full h-full">
          <rect width="80" height="140" fill="#3B5B61" />
          {/* Crown */}
          <path d="M26 24 L54 24 L50 12 L30 12 Z" fill="#1D4ED8" stroke="#0F172A" strokeWidth="2" />
          <rect x="35" y="6" width="10" height="8" rx="2" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.5" />
          {/* Hair & Face */}
          <path d="M22 30 Q40 18 58 30 L58 76 Q40 94 22 76 Z" fill="#FDE2C8" stroke="#0F172A" strokeWidth="2" />
          <path d="M20 26 Q40 16 60 26 L56 42 Q40 34 24 42 Z" fill="#1E293B" />
          {/* Beard & Eyes */}
          <path d="M28 46 L36 48 M52 46 L44 48" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="52" r="2.2" fill="#0F172A" />
          <circle cx="48" cy="52" r="2.2" fill="#0F172A" />
          <path d="M24 68 Q40 98 56 68 L48 94 L40 100 L32 94 Z" fill="#1E293B" />
          {/* Blue Robe */}
          <path d="M6 140 L16 96 L40 106 L64 96 L74 140 Z" fill="#2563EB" stroke="#0F172A" strokeWidth="2" />
          <path d="M28 100 L40 124 L52 100" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
        </svg>
        <span className="absolute right-1.5 top-2.5 text-[15px] font-bold text-amber-100 leading-tight writing-vertical-rl drop-shadow">
          {name}
        </span>
      </div>
    );
  }

  if (theme === 'zhaoyun') {
    return (
      <div className="w-full h-full bg-[#E9F18A] flex flex-col justify-between relative overflow-hidden select-none">
        <svg viewBox="0 0 80 140" className="w-full h-full">
          <rect width="80" height="140" fill="#E9F18A" />
          {/* White plume */}
          <path d="M44 10 Q72 14 70 68 Q62 56 54 44 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          {/* Helmet */}
          <path d="M20 44 Q40 14 60 44 Z" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2" />
          <circle cx="40" cy="24" r="5" fill="#94A3B8" stroke="#0F172A" strokeWidth="1.5" />
          {/* Face */}
          <path d="M24 44 L56 44 L54 74 Q40 88 26 74 Z" fill="#FDE2C8" stroke="#0F172A" strokeWidth="2" />
          <circle cx="33" cy="56" r="2" fill="#0F172A" />
          <circle cx="47" cy="56" r="2" fill="#0F172A" />
          <path d="M35 68 Q40 71 45 68" stroke="#9A3412" strokeWidth="1.8" fill="none" />
          {/* Silver Armor */}
          <path d="M10 112 L22 86 L58 86 L70 112 Z" fill="#94A3B8" stroke="#0F172A" strokeWidth="2" />
          <rect x="6" y="110" width="68" height="30" fill="#E9F18A" />
        </svg>
        <span className="absolute inset-x-0 bottom-1 text-center text-[15px] font-bold text-slate-900 tracking-wider">
          {name}
        </span>
      </div>
    );
  }

  if (theme === 'zhangfei') {
    return (
      <div className="w-full h-full bg-[#FED7AA] flex flex-col justify-between relative overflow-hidden select-none">
        <svg viewBox="0 0 80 140" className="w-full h-full">
          <rect width="80" height="140" fill="#FED7AA" />
          <path d="M20 36 Q40 14 60 36 Z" fill="#334155" stroke="#0F172A" strokeWidth="2" />
          <path d="M22 36 L58 36 L56 76 Q40 90 24 76 Z" fill="#FDBA74" stroke="#0F172A" strokeWidth="2" />
          <circle cx="33" cy="52" r="2.5" fill="#0F172A" />
          <circle cx="47" cy="52" r="2.5" fill="#0F172A" />
          <path d="M22 66 Q40 98 58 66 L52 94 L28 94 Z" fill="#1E293B" />
          <path d="M10 114 L20 88 L60 88 L70 114 Z" fill="#7C2D12" stroke="#0F172A" strokeWidth="2" />
        </svg>
        <span className="absolute inset-x-0 bottom-1 text-center text-[15px] font-bold text-slate-900">
          {name}
        </span>
      </div>
    );
  }

  if (theme === 'guanyu') {
    return (
      <div className="w-full h-full bg-[#E9F18A] flex items-center relative overflow-hidden select-none">
        <svg viewBox="0 0 160 80" className="w-full h-full">
          <rect width="160" height="80" fill="#4B74B8" />
          <rect x="108" y="0" width="52" height="80" fill="#E9F18A" />
          {/* Green Cap */}
          <path d="M36 22 Q58 6 80 22 L76 32 L40 32 Z" fill="#22C55E" stroke="#0F172A" strokeWidth="2" />
          <circle cx="58" cy="18" r="4" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
          {/* Reddish Face & Long Beard */}
          <path d="M40 30 L76 30 L74 56 Q58 66 42 56 Z" fill="#FDBA74" stroke="#0F172A" strokeWidth="2" />
          <path d="M46 40 L53 42 M70 40 L63 42" stroke="#0F172A" strokeWidth="2" />
          <circle cx="50" cy="45" r="2" fill="#0F172A" />
          <circle cx="66" cy="45" r="2" fill="#0F172A" />
          <path d="M44 54 Q58 80 72 54 L66 78 L50 78 Z" fill="#1E293B" />
          {/* Green Armor */}
          <path d="M22 80 L34 62 L82 62 L94 80 Z" fill="#16A34A" stroke="#0F172A" strokeWidth="2" />
        </svg>
        <span className="absolute right-3 inset-y-0 flex items-center text-[16px] font-bold text-slate-900 writing-vertical-rl">
          {name}
        </span>
      </div>
    );
  }

  // Soldier (兵 1x1)
  return (
    <div
      className="w-full h-full bg-[#7CC0EB] flex items-center justify-between relative overflow-hidden select-none"
      style={{ aspectRatio: `${w}/${h}` }}
    >
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <rect width="80" height="80" fill="#7CC0EB" />
        <path d="M16 42 Q38 14 58 42 Z" fill="#B91C1C" stroke="#0F172A" strokeWidth="2" />
        <path d="M20 42 L54 42 L52 64 Q37 74 22 64 Z" fill="#FDE2C8" stroke="#0F172A" strokeWidth="2" />
        <circle cx="31" cy="52" r="2" fill="#0F172A" />
        <circle cx="43" cy="52" r="2" fill="#0F172A" />
        <path d="M12 80 L22 66 L52 66 L62 80 Z" fill="#9333EA" stroke="#0F172A" strokeWidth="2" />
      </svg>
      <span className="absolute right-1.5 top-2 text-[14px] font-bold text-slate-900">{name}</span>
    </div>
  );
};

// Scratchable Mask Canvas Component
const ScratchMaskCard: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  const initMask = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setRevealed(false);
    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#CBD5E1');
    grad.addColorStop(0.5, '#94A3B8');
    grad.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle frosted pattern
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let x = 18; x < canvas.width; x += 36) {
      for (let y = 18; y < canvas.height; y += 36) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 18px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('用手指或鼠标刮开蒙版查看答案', canvas.width / 2, canvas.height / 2);
  }, []);

  useEffect(() => {
    initMask();
  }, [initMask]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    // Sample cleared percentage
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentCount = 0;
    const step = 16;
    for (let i = 3; i < imgData.length; i += 4 * step) {
      if (imgData[i] < 40) transparentCount++;
    }
    const totalSamples = Math.floor(imgData.length / (4 * step));
    if (transparentCount / totalSamples > 0.5 && !revealed) {
      setRevealed(true);
      playSuccessSound();
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="relative w-full h-40 rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 overflow-hidden select-none">
        {/* Underlying Content */}
        <div className="w-full h-full p-4 flex flex-wrap items-center justify-center gap-3">
          {[
            { label: '拨算珠', color: 'bg-white border-amber-200 text-amber-800' },
            { label: '推拉窗户', color: 'bg-white border-sky-200 text-sky-800' },
            { label: '缆车运行', color: 'bg-white border-emerald-200 text-emerald-800' },
            { label: '电梯升降', color: 'bg-white border-indigo-200 text-indigo-800' },
            { label: '推拉抽屉', color: 'bg-white border-rose-200 text-rose-800' },
          ].map((item) => (
            <div
              key={item.label}
              className={`px-3.5 py-2 rounded-xl border font-bold text-base shadow-xs ${item.color}`}
            >
              {item.label}
            </div>
          ))}
        </div>

        {/* Scratchable Mask Canvas */}
        <canvas
          ref={canvasRef}
          width={520}
          height={160}
          onPointerDown={(e) => {
            isDrawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (isDrawingRef.current) {
              scratchAt(e.clientX, e.clientY);
            }
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
          }}
          className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            playPopSound(460);
            initMask();
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
        >
          <Eraser className="w-3.5 h-3.5" />
          恢复蒙版
        </button>
      </div>
    </div>
  );
};

export const Page3Huarong: React.FC = () => {
  // Guided stages: 'story' -> 'playing' -> 'summary'
  const [stage, setStage] = useState<'story' | 'playing' | 'summary'>('story');
  const [storyRevealStep, setStoryRevealStep] = useState<number>(1); // 1: story text, 2: board appears, 3: rules + button

  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [pieces, setPieces] = useState<Piece[]>(() => LEVELS[0].pieces.map((p) => ({ ...p })));
  const [selectedId, setSelectedId] = useState<PieceId | null>(null);
  const [steps, setSteps] = useState<NarrationStep[]>([]);
  const [blockedMsg, setBlockedMsg] = useState<string>('');
  const [won, setWon] = useState<boolean>(false);
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'exiting' | 'entering'>('idle');

  const logEndRef = useRef<HTMLDivElement | null>(null);

  // Staged entrance: background story -> board -> rules & button
  useEffect(() => {
    setStoryRevealStep(1);
    const t1 = window.setTimeout(() => setStoryRevealStep(2), 550);
    const t2 = window.setTimeout(() => setStoryRevealStep(3), 1100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [steps]);

  const loadLevel = (idx: number, animate = false) => {
    const apply = () => {
      setLevelIdx(idx);
      setPieces(LEVELS[idx].pieces.map((p) => ({ ...p })));
      setSelectedId(null);
      setSteps([]);
      setBlockedMsg('');
      setWon(false);
    };
    if (animate) {
      setTransitionPhase('exiting');
      setTimeout(() => {
        apply();
        setTransitionPhase('entering');
        setTimeout(() => setTransitionPhase('idle'), 450);
      }, 420);
    } else {
      apply();
    }
  };

  const handleSelectPiece = (piece: Piece) => {
    if (stage !== 'playing' || won) return;
    playPopSound(560);
    setBlockedMsg('');
    setSelectedId(piece.id);

    setSteps((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.pieceId === piece.id) {
        return prev; // Still operating on same character
      }
      return [
        ...prev,
        {
          pieceId: piece.id,
          pieceName: piece.name,
          segments: [],
        },
      ];
    });
  };

  const canMoveTo = (piece: Piece, nx: number, ny: number, allPieces: Piece[]): boolean => {
    // Special exit condition for Cao Cao: at col 2, row 3 (x=2, y=3), moving down exits!
    if (piece.id === 'caocao' && piece.x === 2 && piece.y === 3 && nx === 2 && ny === 4) {
      return true;
    }
    if (nx < 0 || ny < 0 || nx + piece.w > 4 || ny + piece.h > 5) {
      return false;
    }
    for (const other of allPieces) {
      if (other.id === piece.id) continue;
      const overlapX = nx < other.x + other.w && nx + piece.w > other.x;
      const overlapY = ny < other.y + other.h && ny + piece.h > other.y;
      if (overlapX && overlapY) return false;
    }
    return true;
  };

  const handleMove = useCallback(
    (dir: Direction) => {
      if (stage !== 'playing' || won) return;
      if (!selectedId) {
        setBlockedMsg('请先点击一个人物再按方向键！');
        playErrorSound();
        return;
      }

      const target = pieces.find((p) => p.id === selectedId);
      if (!target) return;

      const dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
      const dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
      const nx = target.x + dx;
      const ny = target.y + dy;

      if (!canMoveTo(target, nx, ny, pieces)) {
        setBlockedMsg('前方有阻挡，不能往这个方向走！');
        playErrorSound();
        return;
      }

      setBlockedMsg('');
      const isEscaping = target.id === 'caocao' && target.x === 2 && target.y === 3 && dir === 'down';

      setPieces((prev) =>
        prev.map((p) =>
          p.id === target.id
            ? {
                ...p,
                x: nx,
                y: isEscaping ? 4.3 : ny,
              }
            : p
        )
      );

      setSteps((prev) => {
        const next = [...prev];
        let last = next[next.length - 1];
        if (!last || last.pieceId !== target.id) {
          last = { pieceId: target.id, pieceName: target.name, segments: [] };
          next.push(last);
        } else {
          last = { ...last, segments: [...last.segments] };
          next[next.length - 1] = last;
        }
        const prevSeg = last.segments[last.segments.length - 1];
        if (prevSeg && prevSeg.dir === dir) {
          last.segments[last.segments.length - 1] = {
            ...prevSeg,
            steps: prevSeg.steps + 1,
          };
        } else {
          last.segments.push({ dir, steps: 1 });
        }
        return next;
      });

      if (isEscaping) {
        setWon(true);
        playSuccessSound();
      } else {
        playPopSound(620);
      }
    },
    [pieces, selectedId, stage, won]
  );

  // Support keyboard arrows when playing
  useEffect(() => {
    if (stage !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleMove('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleMove('down');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleMove('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleMove('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMove, stage]);

  const cellSize = 60; // 4*60 = 240px board width, 5*60 = 300px board height
  const phaseClass =
    transitionPhase === 'exiting'
      ? 'animate-dash-exit-left'
      : transitionPhase === 'entering'
      ? 'animate-slide-in-right'
      : '';

  return (
    <div className="w-full h-full flex flex-col lg:flex-row items-stretch justify-between gap-4 p-4 lg:p-6 relative">
      {/* LEFT HALF: Puzzle Board + Blue 4-Way D-Pad */}
      <div
        className={`flex-1 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 flex flex-col sm:flex-row items-center justify-center gap-6 transition-all duration-500 ${
          storyRevealStep >= 2 ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        } ${phaseClass}`}
      >
        {/* Board Container matching Screenshot (#CBE6A1 castle board with 5 battlements & bottom Exit) */}
        <div className="relative flex flex-col items-center shrink-0">
          {/* Top 5 Battlements */}
          <div className="flex items-end justify-between w-[276px] px-1 -mb-1">
            {[0, 1, 2, 3, 4].map((b) => (
              <div key={b} className="w-9 h-5 rounded-t-full bg-[#CBE6A1]" />
            ))}
          </div>

          {/* Outer Light-Green Board */}
          <div className="bg-[#CBE6A1] px-4 pt-4 pb-10 rounded-b-2xl rounded-t-sm shadow-sm relative">
            {/* 4x5 Grid */}
            <div
              className="relative bg-white border border-slate-800"
              style={{ width: cellSize * 4, height: cellSize * 5 }}
            >
              {/* Grid Lines */}
              {Array.from({ length: 20 }).map((_, idx) => (
                <div
                  key={idx}
                  className="absolute border border-slate-300/90 pointer-events-none"
                  style={{
                    left: (idx % 4) * cellSize,
                    top: Math.floor(idx / 4) * cellSize,
                    width: cellSize,
                    height: cellSize,
                  }}
                />
              ))}

              {/* Exit Chute ("出口") directly below Col 2 */}
              <div
                className="absolute bg-white border-x border-b border-slate-800 flex flex-col items-center justify-center text-slate-900 font-bold text-lg tracking-widest pointer-events-none"
                style={{
                  left: 2 * cellSize,
                  top: 5 * cellSize,
                  width: cellSize,
                  height: 76,
                }}
              >
                <span>出</span>
                <span>口</span>
              </div>

              {/* Pieces */}
              {pieces.map((piece) => {
                const isSelected = selectedId === piece.id;
                return (
                  <button
                    key={piece.id}
                    type="button"
                    onClick={() => handleSelectPiece(piece)}
                    disabled={stage !== 'playing' || won}
                    style={{
                      width: piece.w * cellSize,
                      height: piece.h * cellSize,
                      transform: `translate(${piece.x * cellSize}px, ${piece.y * cellSize}px)`,
                      transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className={`absolute top-0 left-0 border border-slate-900 overflow-hidden cursor-pointer focus:outline-none ${
                      isSelected
                        ? 'z-20 ring-4 ring-sky-500 shadow-lg'
                        : 'z-10 hover:brightness-105'
                    }`}
                  >
                    <CharacterPortrait
                      theme={piece.theme}
                      name={piece.name}
                      w={piece.w}
                      h={piece.h}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Blue 4-Way D-Pad (shown after "规则清楚了") */}
        {stage === 'playing' && (
          <div className="flex flex-col items-center gap-4 animate-envelope-in">
            <div className="grid grid-cols-3 gap-2 p-3 rounded-3xl bg-sky-50 border border-sky-200 shadow-xs">
              <div />
              <button
                type="button"
                onClick={() => handleMove('up')}
                className="w-14 h-14 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-sm hover:bg-sky-700 active:scale-90 transition-all cursor-pointer"
                aria-label="向上"
              >
                <ArrowUp className="w-7 h-7" />
              </button>
              <div />

              <button
                type="button"
                onClick={() => handleMove('left')}
                className="w-14 h-14 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-sm hover:bg-sky-700 active:scale-90 transition-all cursor-pointer"
                aria-label="向左"
              >
                <ArrowLeft className="w-7 h-7" />
              </button>
              <div className="w-14 h-14 rounded-2xl bg-sky-100 border border-sky-300 flex items-center justify-center text-xs font-bold text-sky-900 text-center px-1">
                {selectedId ? pieces.find((p) => p.id === selectedId)?.name : '选人物'}
              </div>
              <button
                type="button"
                onClick={() => handleMove('right')}
                className="w-14 h-14 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-sm hover:bg-sky-700 active:scale-90 transition-all cursor-pointer"
                aria-label="向右"
              >
                <ArrowRight className="w-7 h-7" />
              </button>

              <div />
              <button
                type="button"
                onClick={() => handleMove('down')}
                className="w-14 h-14 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-sm hover:bg-sky-700 active:scale-90 transition-all cursor-pointer"
                aria-label="向下"
              >
                <ArrowDown className="w-7 h-7" />
              </button>
              <div />
            </div>

            {blockedMsg && (
              <p className="text-xs font-semibold text-rose-600 text-center max-w-[180px]">
                {blockedMsg}
              </p>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playPopSound(420);
                  loadLevel(levelIdx, false);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重置本关
              </button>
              <button
                type="button"
                onClick={() => {
                  playPopSound(540);
                  loadLevel((levelIdx + 1) % LEVELS.length, true);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 text-xs font-semibold hover:bg-sky-100 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                同类型题
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MIDDLE: Translucent Bubble Bridge (中间有一条半透明的泡泡框) */}
      <div className="hidden lg:flex flex-col items-center justify-center w-10 shrink-0 relative">
        <div className="w-6 h-[86%] rounded-full bg-white/55 backdrop-blur-md border border-sky-200/80 shadow-sm flex flex-col items-center justify-around py-6">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-300/60" />
          <span className="w-3.5 h-3.5 rounded-full bg-sky-200/70" />
          <span className="w-2 h-2 rounded-full bg-sky-300/50" />
          <span className="w-3 h-3 rounded-full bg-sky-200/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-sky-300/60" />
        </div>
      </div>

      {/* RIGHT HALF: Background Story -> Rules -> Live Step-by-Step Narration -> Summary */}
      <div className="flex-1 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between gap-4 overflow-hidden">
        {stage === 'story' && (
          <div className="flex flex-col justify-between h-full gap-5">
            <div className="flex flex-col gap-4">
              {/* Background Story */}
              <div className="p-5 rounded-2xl bg-amber-50/75 border border-amber-200/80 animate-slide-in-right">
                <p className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
                  华容道游戏取自著名的三国故事。曹操被打败，逃到华容道，遇上伏兵。关羽为了报答曹操对他的恩情，放走了曹操。
                </p>
              </div>

              {/* Rules */}
              {storyRevealStep >= 3 && (
                <div className="flex flex-col gap-3 animate-envelope-in">
                  <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-200/80 text-slate-900 text-base font-medium leading-relaxed">
                    <span className="font-bold text-sky-800">规则一：</span>
                    每个人物只能横着走或者竖着走，（这是平移）。
                  </div>
                  <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 text-slate-900 text-base font-medium leading-relaxed">
                    <span className="font-bold text-emerald-800">规则二：</span>
                    要让曹操能够逃出去就是胜利。
                  </div>
                </div>
              )}
            </div>

            {storyRevealStep >= 3 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    playPopSound(600);
                    setStage('playing');
                  }}
                  className="px-6 py-3 rounded-2xl bg-sky-600 text-white text-base font-bold hover:bg-sky-700 active:scale-95 transition-all cursor-pointer shadow-sm whitespace-nowrap"
                >
                  规则清楚了
                </button>
              </div>
            )}
          </div>
        )}

        {stage === 'playing' && (
          <div className="flex flex-col justify-between h-full gap-4">
            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2.5 max-h-[360px]">
              {steps.length === 0 ? (
                <div className="my-auto text-center text-slate-500 text-base font-medium py-8">
                  先点击左侧棋盘中的一个人物，再用蓝色四向键移动
                </div>
              ) : (
                steps.map((step, idx) => {
                  const text =
                    step.segments.length === 0
                      ? `第 ${idx + 1} 步：选中了【${step.pieceName}】`
                      : `第 ${idx + 1} 步：${step.pieceName}${step.segments
                          .map((seg) => `${DIR_LABEL[seg.dir]}移动 ${seg.steps} 格`)
                          .join('，再')}${idx < steps.length - 1 || won ? '。' : ''}`;
                  return (
                    <div
                      key={`${idx}-${step.pieceId}`}
                      className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-slate-800 text-base font-medium leading-relaxed animate-slide-in-right"
                    >
                      {text}
                    </div>
                  );
                })
              )}
              <div ref={logEndRef} />
            </div>

            {/* Win Banner & Controls */}
            {won ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3 animate-envelope-in">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                  <Sparkles className="w-5 h-5" />
                  曹操成功逃出华容道！
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playPopSound(560);
                      loadLevel((levelIdx + 1) % LEVELS.length, true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-sm font-semibold hover:bg-emerald-100 cursor-pointer whitespace-nowrap"
                  >
                    下一关（同类型题）
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playPopSound(620);
                      setStage('summary');
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                  >
                    总结发现
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    playPopSound(540);
                    setStage('summary');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                >
                  进入总结
                </button>
              </div>
            )}
          </div>
        )}

        {stage === 'summary' && (
          <div className="flex flex-col justify-between h-full gap-4 animate-envelope-in">
            <div className="flex flex-col gap-3">
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200/80 text-slate-900 text-sm sm:text-base font-medium leading-relaxed">
                <span className="font-bold text-sky-800">一、</span>
                这些角色的移动都是沿直线运动的，这是一种平移现象（平移时图形的大小、形状和自身方向没有变化，只是位置发生了变化。）
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-slate-900 text-sm sm:text-base font-medium leading-relaxed">
                <span className="font-bold text-amber-800">二、</span>
                分步表达能更好说明我所做的操作。
              </div>

              <div className="pt-1 flex flex-col gap-2">
                <p className="text-base font-bold text-slate-900">生活中有哪些平移现象呢？</p>
                <ScratchMaskCard />
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  playPopSound(520);
                  setStage('playing');
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                返回棋盘
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
