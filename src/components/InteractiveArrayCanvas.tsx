import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lasso, PlusCircle, RotateCcw, Undo2 } from 'lucide-react';
import type { ArrayNode, ArraySceneConfig } from '../data/courseData';
import {
  alignPolygonToTarget,
  buildShrunkContourPoints,
  getPolygonTopRight,
  isPointCapturedByLasso,
  pointsToSvgPath,
  resampleClosedPolygon,
  type Point2D,
} from '../utils/geometry';
import { playSoftTone } from '../utils/sound';

export type CanvasTool = 'none' | 'lasso' | 'addDot';

interface UserLassoGroup {
  id: string;
  color: string;
  count: number;
  nodeIds: string[];
  targetPts: Point2D[];
  currentPts: Point2D[]; // animated from raw lasso -> shrunk contour
  isAnimating: boolean;
}

interface CustomFreeDot {
  id: string;
  x: number;
  y: number;
}

interface InteractiveArrayCanvasProps {
  scene: ArraySceneConfig;
  currentStep?: number;
  darkBackdrop?: boolean;
  showPresetAnnotations?: boolean;
  resetSignal?: string | number;
  className?: string;
}

const LASSO_COLORS = ['#2563EB', '#9333EA', '#E11D48', '#0284C7', '#D97706', '#0D9488'];

export const InteractiveArrayCanvas: React.FC<InteractiveArrayCanvasProps> = ({
  scene,
  currentStep = 0,
  darkBackdrop = false,
  showPresetAnnotations = true,
  resetSignal,
  className = '',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [activeTool, setActiveTool] = useState<CanvasTool>('lasso');
  const [addedSlotIds, setAddedSlotIds] = useState<string[]>([]);
  const [freeDots, setFreeDots] = useState<CustomFreeDot[]>([]);
  const [lassos, setLassos] = useState<UserLassoGroup[]>([]);
  const [drawingPts, setDrawingPts] = useState<Point2D[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);

  // History stack for clean undo
  const [actionHistory, setActionHistory] = useState<Array<{ type: 'lasso' | 'slot' | 'free'; id: string }>>([]);

  // Clear user drawings when scene changes (unless resetSignal stays same for cross-page drone)
  useEffect(() => {
    setAddedSlotIds([]);
    setFreeDots([]);
    setLassos([]);
    setDrawingPts([]);
    setIsDrawing(false);
    setActionHistory([]);
  }, [resetSignal]);

  // Visible preset complement nodes
  const visiblePresetComplementIds = useMemo(() => {
    if (!showPresetAnnotations || !scene.presetComplement) return new Set<string>();
    if (currentStep >= scene.presetComplement.stepVisible) {
      return new Set(scene.presetComplement.nodeIds);
    }
    return new Set<string>();
  }, [showPresetAnnotations, scene.presetComplement, currentStep]);

  // All currently visible dots/nodes (for lasso hit-testing)
  const visibleNodes = useMemo(() => {
    const activeNodes: Array<{ id: string; x: number; y: number }> = [];
    const addedSet = new Set(addedSlotIds);
    for (const node of scene.nodes) {
      if (!node.isEmptySlot || addedSet.has(node.id) || visiblePresetComplementIds.has(node.id)) {
        activeNodes.push({ id: node.id, x: node.x, y: node.y });
      }
    }
    for (const fd of freeDots) {
      activeNodes.push({ id: fd.id, x: fd.x, y: fd.y });
    }
    return activeNodes;
  }, [scene.nodes, addedSlotIds, freeDots, visiblePresetComplementIds]);

  // Preset group contours
  const presetGroupContours = useMemo(() => {
    if (!showPresetAnnotations || !scene.presetGroups) return [];
    const nodeMap = new Map<string, ArrayNode>();
    for (const n of scene.nodes) nodeMap.set(n.id, n);

    return scene.presetGroups
      .filter((g) => currentStep >= g.stepVisible)
      .map((g) => {
        const centers = g.nodeIds
          .map((id) => nodeMap.get(id))
          .filter((n): n is ArrayNode => Boolean(n))
          .map((n) => ({ x: n.x, y: n.y }));
        const pts = buildShrunkContourPoints(centers, scene.dotRadius + 7, 48);
        return {
          ...g,
          path: pointsToSvgPath(pts),
        };
      });
  }, [showPresetAnnotations, scene.presetGroups, scene.nodes, scene.dotRadius, currentStep]);

  // Preset complement enclosure (e.g., 3x5 red box on Method 4)
  const presetComplementContour = useMemo(() => {
    if (!showPresetAnnotations || !scene.presetComplement) return null;
    if (currentStep < scene.presetComplement.stepVisible) return null;
    const nodeMap = new Map<string, ArrayNode>();
    for (const n of scene.nodes) nodeMap.set(n.id, n);
    const centers = scene.presetComplement.nodeIds
      .map((id) => nodeMap.get(id))
      .filter((n): n is ArrayNode => Boolean(n))
      .map((n) => ({ x: n.x, y: n.y }));
    const pts = buildShrunkContourPoints(centers, scene.dotRadius + 5, 48);
    return {
      color: scene.presetComplement.groupBoxColor ?? '#DC2626',
      path: pointsToSvgPath(pts),
    };
  }, [showPresetAnnotations, scene.presetComplement, scene.nodes, scene.dotRadius, currentStep]);

  // Animate lasso shrink smoothly via requestAnimationFrame
  const animTimersRef = useRef<Map<string, number>>(new Map());
  useEffect(() => {
    const timers = animTimersRef.current;
    return () => {
      timers.forEach((raf) => cancelAnimationFrame(raf));
      timers.clear();
    };
  }, []);

  const animateLassoShrink = (lassoId: string, rawPts: Point2D[], targetPts: Point2D[]) => {
    const samples = targetPts.length;
    const resampledRaw = resampleClosedPolygon(rawPts, samples);
    const alignedRaw = alignPolygonToTarget(resampledRaw, targetPts);
    const startTime = performance.now();
    const duration = 420;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / duration);
      // easeOutCubic
      const ease = 1 - Math.pow(1 - rawT, 3);

      const interpolated: Point2D[] = alignedRaw.map((rp, i) => ({
        x: rp.x + (targetPts[i].x - rp.x) * ease,
        y: rp.y + (targetPts[i].y - rp.y) * ease,
      }));

      setLassos((prev) =>
        prev.map((item) =>
          item.id === lassoId
            ? {
                ...item,
                currentPts: rawT >= 1 ? targetPts : interpolated,
                isAnimating: rawT < 1,
              }
            : item
        )
      );

      if (rawT < 1) {
        const raf = requestAnimationFrame(tick);
        animTimersRef.current.set(lassoId, raf);
      } else {
        animTimersRef.current.delete(lassoId);
      }
    };

    const raf = requestAnimationFrame(tick);
    animTimersRef.current.set(lassoId, raf);
  };

  const drawingPtsRef = useRef<Point2D[]>([]);

  const getSvgCoords = (e: React.PointerEvent<SVGSVGElement>): Point2D => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const transformed = pt.matrixTransform(ctm.inverse());
      return { x: transformed.x, y: transformed.y };
    }
    const rect = svg.getBoundingClientRect();
    const scaleX = scene.width / (rect.width || 1);
    const scaleY = scene.height / (rect.height || 1);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activeTool === 'lasso') {
      e.currentTarget.setPointerCapture(e.pointerId);
      const pt = getSvgCoords(e);
      setIsDrawing(true);
      drawingPtsRef.current = [pt];
      setDrawingPts([pt]);
    } else if (activeTool === 'addDot') {
      const pt = getSvgCoords(e);
      // Check if user clicked an empty slot or an existing added slot
      const hitRadius = Math.max(18, scene.dotRadius + 6);
      let nearestSlot: ArrayNode | null = null;
      let nearestDist = Infinity;

      for (const n of scene.nodes) {
        if (!n.isEmptySlot) continue;
        const d = Math.hypot(pt.x - n.x, pt.y - n.y);
        if (d <= hitRadius && d < nearestDist) {
          nearestDist = d;
          nearestSlot = n;
        }
      }

      if (nearestSlot) {
        const slotId = nearestSlot.id;
        const exists = addedSlotIds.includes(slotId);
        if (exists) {
          setAddedSlotIds((prev) => prev.filter((id) => id !== slotId));
          setActionHistory((prev) => prev.filter((h) => !(h.type === 'slot' && h.id === slotId)));
          playSoftTone(420, 0.06);
        } else {
          setAddedSlotIds((prev) => [...prev, slotId]);
          setActionHistory((prev) => [...prev, { type: 'slot', id: slotId }]);
          playSoftTone(660, 0.07);
        }
        return;
      }

      // Check if user clicked a free custom dot to remove it
      const hitFree = freeDots.find((fd) => Math.hypot(pt.x - fd.x, pt.y - fd.y) <= hitRadius);
      if (hitFree) {
        setFreeDots((prev) => prev.filter((fd) => fd.id !== hitFree.id));
        setActionHistory((prev) => prev.filter((h) => !(h.type === 'free' && h.id === hitFree.id)));
        playSoftTone(420, 0.06);
        return;
      }

      // Avoid dropping right on top of an original dot
      const onExisting = scene.nodes.some(
        (n) => !n.isEmptySlot && Math.hypot(pt.x - n.x, pt.y - n.y) <= scene.dotRadius + 4
      );
      if (!onExisting) {
        const freeId = `free-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setFreeDots((prev) => [...prev, { id: freeId, x: pt.x, y: pt.y }]);
        setActionHistory((prev) => [...prev, { type: 'free', id: freeId }]);
        playSoftTone(660, 0.07);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDrawing || activeTool !== 'lasso') return;
    const pt = getSvgCoords(e);
    const current = drawingPtsRef.current;
    const last = current[current.length - 1];
    if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 4) {
      const next = [...current, pt];
      drawingPtsRef.current = next;
      setDrawingPts(next);
    }
  };

  const finishLasso = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    const pts = drawingPtsRef.current;
    drawingPtsRef.current = [];
    setDrawingPts([]);

    if (pts.length < 3) {
      return;
    }

    const captured = visibleNodes.filter((n) =>
      isPointCapturedByLasso({ x: n.x, y: n.y }, pts, scene.dotRadius * 0.65)
    );

    if (captured.length > 0) {
      const lassoId = `lasso-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const color = LASSO_COLORS[lassos.length % LASSO_COLORS.length];
      const targetPts = buildShrunkContourPoints(
        captured.map((c) => ({ x: c.x, y: c.y })),
        scene.dotRadius + 8,
        48
      );
      const initialPts = resampleClosedPolygon(pts, 48);

      const newGroup: UserLassoGroup = {
        id: lassoId,
        color,
        count: captured.length,
        nodeIds: captured.map((c) => c.id),
        targetPts,
        currentPts: initialPts,
        isAnimating: true,
      };

      setLassos((prev) => [...prev, newGroup]);
      setActionHistory((prev) => [...prev, { type: 'lasso', id: lassoId }]);
      playSoftTone(720, 0.09, 'triangle');
      animateLassoShrink(lassoId, pts, targetPts);
    }
  };

  const handleUndo = () => {
    const last = actionHistory[actionHistory.length - 1];
    if (!last) return;
    setActionHistory((prev) => prev.slice(0, -1));
    if (last.type === 'lasso') {
      setLassos((prev) => prev.filter((l) => l.id !== last.id));
    } else if (last.type === 'slot') {
      setAddedSlotIds((prev) => prev.filter((id) => id !== last.id));
    } else if (last.type === 'free') {
      setFreeDots((prev) => prev.filter((fd) => fd.id !== last.id));
    }
    playSoftTone(440, 0.06);
  };

  const handleClearUser = () => {
    setLassos([]);
    setAddedSlotIds([]);
    setFreeDots([]);
    setActionHistory([]);
    playSoftTone(380, 0.07);
  };

  const removeSingleLasso = (id: string) => {
    setLassos((prev) => prev.filter((l) => l.id !== id));
    setActionHistory((prev) => prev.filter((h) => !(h.type === 'lasso' && h.id === id)));
    playSoftTone(420, 0.06);
  };

  const totalAddedCount = addedSlotIds.length + freeDots.length;
  const lassoCounts = lassos.map((l) => l.count);
  const lassoSum = lassoCounts.reduce((a, b) => a + b, 0);

  // Outer & inner rect geometry for Page 1 concentric rectangle overlay
  const concentricOverlay = useMemo(() => {
    if (!scene.concentricRects || currentStep < 1) return null;
    const activeNodes = scene.nodes.filter((n) => !n.isEmptySlot);
    if (activeNodes.length === 0) return null;
    const xs = activeNodes.map((n) => n.x);
    const ys = activeNodes.map((n) => n.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const pad = scene.dotRadius + 6;
    // Inner rectangle hugs the 3x5 hole
    const holeNodes = scene.nodes.filter((n) => n.isEmptySlot);
    const hxs = holeNodes.map((n) => n.x);
    const hys = holeNodes.map((n) => n.y);
    const hMinX = Math.min(...hxs) - scene.dotRadius - 6;
    const hMaxX = Math.max(...hxs) + scene.dotRadius + 6;
    const hMinY = Math.min(...hys) - scene.dotRadius - 6;
    const hMaxY = Math.max(...hys) + scene.dotRadius + 6;

    return {
      outer: { x: minX - pad, y: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 },
      inner: { x: hMinX, y: hMinY, w: hMaxX - hMinX, h: hMaxY - hMinY },
    };
  }, [scene, currentStep]);

  const drawingPath = useMemo(() => {
    if (drawingPts.length < 2) return '';
    return (
      `M ${drawingPts[0].x.toFixed(1)} ${drawingPts[0].y.toFixed(1)} ` +
      drawingPts
        .slice(1)
        .map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ') +
      ' Z'
    );
  }, [drawingPts]);

  const addedSet = useMemo(() => new Set(addedSlotIds), [addedSlotIds]);

  return (
    <div
      className={`relative select-none rounded-2xl transition-colors duration-1000 ${
        darkBackdrop
          ? 'bg-[#1967B2] shadow-md border border-sky-700/40'
          : 'bg-white border border-slate-200/90 shadow-sm'
      } ${className}`}
    >
      {/* Interactive Feedback Chips (only shown when user has lassoed or added dots) */}
      {(lassos.length > 0 || totalAddedCount > 0) && (
        <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
          {lassos.length > 0 && (
            <div className="font-math rounded-lg bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-xs">
              {lassoCounts.length > 1 ? `${lassoCounts.join('＋')}＝${lassoSum}` : `${lassoSum}`}
            </div>
          )}
          {totalAddedCount > 0 && (
            <div className="font-math rounded-lg bg-orange-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              ＋{totalAddedCount}
            </div>
          )}
        </div>
      )}

      {/* Main SVG Interactive Array */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${scene.width} ${scene.height}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishLasso}
        onPointerCancel={finishLasso}
        className={`block h-full w-full touch-none ${
          activeTool === 'lasso'
            ? 'cursor-crosshair'
            : activeTool === 'addDot'
            ? 'cursor-cell'
            : 'cursor-default'
        }`}
      >
        {/* Empty grid slots (subtle guides when addDot active, or invisible click targets) */}
        {scene.nodes
          .filter((n) => n.isEmptySlot && !visiblePresetComplementIds.has(n.id))
          .map((n) => {
            const isAdded = addedSet.has(n.id);
            if (isAdded) return null;
            return (
              <g key={`slot-${n.id}`}>
                {activeTool === 'addDot' &&
                  (n.shape === 'square' ? (
                    <rect
                      x={n.x - scene.dotRadius}
                      y={n.y - scene.dotRadius}
                      width={scene.dotRadius * 2}
                      height={scene.dotRadius * 2}
                      rx={4}
                      fill="rgba(249, 115, 22, 0.08)"
                      stroke="#FB923C"
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                    />
                  ) : (
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={scene.dotRadius - 1}
                      fill="rgba(249, 115, 22, 0.08)"
                      stroke={darkBackdrop ? 'rgba(253, 186, 116, 0.7)' : '#FB923C'}
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                    />
                  ))}
              </g>
            );
          })}

        {/* Original active dots / seats */}
        {scene.nodes
          .filter((n) => !n.isEmptySlot)
          .map((n) => {
            if (n.shape === 'square') {
              return (
                <rect
                  key={n.id}
                  x={n.x - scene.dotRadius}
                  y={n.y - scene.dotRadius}
                  width={scene.dotRadius * 2}
                  height={scene.dotRadius * 2}
                  rx={4}
                  fill={scene.dotColor}
                  stroke={scene.dotStroke ?? '#334155'}
                  strokeWidth={1.8}
                />
              );
            }
            return (
              <circle
                key={n.id}
                cx={n.x}
                cy={n.y}
                r={scene.dotRadius}
                fill={darkBackdrop ? '#FFFFFF' : scene.dotColor}
                stroke={darkBackdrop ? 'rgba(255,255,255,0.4)' : scene.dotStroke ?? 'none'}
                strokeWidth={scene.dotStroke ? 1.5 : 0}
              />
            );
          })}

        {/* Preset complement dots (e.g., Method 4 3x5 orange dots) */}
        {scene.nodes
          .filter((n) => visiblePresetComplementIds.has(n.id))
          .map((n) => (
            <circle
              key={`preset-comp-${n.id}`}
              cx={n.x}
              cy={n.y}
              r={scene.dotRadius}
              fill="#FB923C"
              stroke="#EA580C"
              strokeWidth={1.5}
              className="animate-step-pop"
            />
          ))}

        {/* User-added complement dots in distinct vivid orange color */}
        {scene.nodes
          .filter((n) => addedSet.has(n.id))
          .map((n) =>
            n.shape === 'square' ? (
              <rect
                key={`added-${n.id}`}
                x={n.x - scene.dotRadius}
                y={n.y - scene.dotRadius}
                width={scene.dotRadius * 2}
                height={scene.dotRadius * 2}
                rx={4}
                fill="#F97316"
                stroke="#C2410C"
                strokeWidth={1.8}
              />
            ) : (
              <circle
                key={`added-${n.id}`}
                cx={n.x}
                cy={n.y}
                r={scene.dotRadius}
                fill="#F97316"
                stroke="#C2410C"
                strokeWidth={1.8}
              />
            )
          )}

        {/* User-added free dots */}
        {freeDots.map((fd) => (
          <circle
            key={fd.id}
            cx={fd.x}
            cy={fd.y}
            r={scene.dotRadius}
            fill="#F97316"
            stroke="#C2410C"
            strokeWidth={1.8}
          />
        ))}

        {/* Page 1 concentric red rectangles */}
        {concentricOverlay && (
          <g className="animate-step-pop" pointerEvents="none">
            <rect
              x={concentricOverlay.outer.x}
              y={concentricOverlay.outer.y}
              width={concentricOverlay.outer.w}
              height={concentricOverlay.outer.h}
              fill="none"
              stroke="#EF4444"
              strokeWidth={3}
              rx={4}
            />
            <rect
              x={concentricOverlay.inner.x}
              y={concentricOverlay.inner.y}
              width={concentricOverlay.inner.w}
              height={concentricOverlay.inner.h}
              fill="none"
              stroke="#F97316"
              strokeWidth={3}
              rx={4}
            />
          </g>
        )}

        {/* Preset complement enclosure */}
        {presetComplementContour && (
          <path
            d={presetComplementContour.path}
            fill="rgba(251, 146, 60, 0.08)"
            stroke={presetComplementContour.color}
            strokeWidth={2.2}
            className="animate-step-pop"
            pointerEvents="none"
          />
        )}

        {/* Preset textbook grouping enclosures */}
        {presetGroupContours.map((g) => (
          <path
            key={g.id}
            d={g.path}
            fill="none"
            stroke={g.color}
            strokeWidth={2.2}
            className="animate-step-pop"
            pointerEvents="none"
          />
        ))}

        {/* User Lasso Groups (dashed auto-shrunk frames + count badge) */}
        {lassos.map((l) => {
          const path = pointsToSvgPath(l.currentPts);
          const badgePos = getPolygonTopRight(l.targetPts);
          return (
            <g key={l.id}>
              <path
                d={path}
                fill={`${l.color}14`}
                stroke={l.color}
                strokeWidth={2.4}
                strokeDasharray="6 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {!l.isAnimating && (
                <g
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeSingleLasso(l.id);
                  }}
                >
                  <circle
                    cx={Math.min(scene.width - 14, badgePos.x + 2)}
                    cy={Math.max(14, badgePos.y - 2)}
                    r={11}
                    fill={l.color}
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                  />
                  <text
                    x={Math.min(scene.width - 14, badgePos.x + 2)}
                    y={Math.max(14, badgePos.y - 2) + 4}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={11}
                    fontWeight={700}
                    className="font-math"
                  >
                    {l.count}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Active freehand drawing dashed lasso line */}
        {isDrawing && drawingPath && (
          <path
            d={drawingPath}
            fill="rgba(37, 99, 235, 0.08)"
            stroke="#2563EB"
            strokeWidth={2.4}
            strokeDasharray="6 4"
            strokeLinecap="round"
            className="animate-dash-march"
            pointerEvents="none"
          />
        )}
      </svg>

      {/* Bottom-Right Floating Tool Dock (Lasso + Add Dot + Undo/Clear) */}
      <div className="absolute right-3 bottom-3 z-20 flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/95 p-1.5 shadow-md backdrop-blur-sm">
        <button
          type="button"
          onClick={() => setActiveTool(activeTool === 'lasso' ? 'none' : 'lasso')}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
            activeTool === 'lasso'
              ? 'border border-dashed border-sky-600 bg-sky-50 text-sky-700 shadow-xs'
              : 'border border-dashed border-slate-300 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Lasso className="h-3.5 w-3.5" />
          <span>套索</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTool(activeTool === 'addDot' ? 'none' : 'addDot')}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
            activeTool === 'addDot'
              ? 'border border-orange-500 bg-orange-50 text-orange-600 shadow-xs'
              : 'border border-transparent text-slate-600 hover:bg-slate-50'
          }`}
        >
          <PlusCircle className="h-3.5 w-3.5 text-orange-500" />
          <span>加点</span>
        </button>

        {actionHistory.length > 0 && (
          <>
            <div className="h-4 w-px bg-slate-200" />
            <button
              type="button"
              onClick={handleUndo}
              aria-label="撤销"
              className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 whitespace-nowrap"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>撤销</span>
            </button>
            <button
              type="button"
              onClick={handleClearUser}
              aria-label="清空"
              className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>清空</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
