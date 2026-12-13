export interface Point2D {
  x: number;
  y: number;
}

export function pointInPolygon(pt: Point2D, poly: Point2D[]): boolean {
  if (poly.length < 3) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;

    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function distanceToSegment(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function distanceToInfiniteLine(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 1e-9) return Math.hypot(p.x - a.x, p.y - a.y);
  return Math.abs(dy * p.x - dx * p.y + b.x * a.y - b.y * a.x) / len;
}

export function isPointCapturedByLasso(pt: Point2D, poly: Point2D[], tolerance = 8): boolean {
  if (pointInPolygon(pt, poly)) return true;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (distanceToSegment(pt, a, b) <= tolerance) {
      return true;
    }
  }
  return false;
}

function cross(o: Point2D, a: Point2D, b: Point2D): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

export function convexHull(points: Point2D[]): Point2D[] {
  if (points.length <= 1) return points.slice();
  const sorted = points
    .slice()
    .sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));

  // Deduplicate nearly identical points
  const unique: Point2D[] = [];
  for (const p of sorted) {
    const prev = unique[unique.length - 1];
    if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 0.5) {
      unique.push(p);
    }
  }
  if (unique.length <= 2) return unique;

  const lower: Point2D[] = [];
  for (const p of unique) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper: Point2D[] = [];
  for (let i = unique.length - 1; i >= 0; i--) {
    const p = unique[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }

  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

/**
 * Generates a tight, rounded closed polygon (as Point2D[]) around captured dot centers.
 * Handles 1 point (circle), 2 / collinear points (capsule), rectangular blocks (rounded rect),
 * and general hulls (rounded offset convex hull).
 */
export function buildShrunkContourPoints(centers: Point2D[], padding: number, samples = 48): Point2D[] {
  if (centers.length === 0) return [];

  if (centers.length === 1) {
    const c = centers[0];
    const pts: Point2D[] = [];
    for (let i = 0; i < samples; i++) {
      const a = (i / samples) * Math.PI * 2;
      pts.push({ x: c.x + Math.cos(a) * padding, y: c.y + Math.sin(a) * padding });
    }
    return pts;
  }

  // Find furthest pair across all centers for accurate collinearity detection
  let bestA = centers[0];
  let bestB = centers[1];
  let bestD = -1;
  for (let i = 0; i < centers.length; i++) {
    for (let j = i + 1; j < centers.length; j++) {
      const d = Math.hypot(centers[j].x - centers[i].x, centers[j].y - centers[i].y);
      if (d > bestD) {
        bestD = d;
        bestA = centers[i];
        bestB = centers[j];
      }
    }
  }

  if (bestD < 0.5) {
    // All centers coincident
    const pts: Point2D[] = [];
    for (let i = 0; i < samples; i++) {
      const a = (i / samples) * Math.PI * 2;
      pts.push({ x: bestA.x + Math.cos(a) * padding, y: bestA.y + Math.sin(a) * padding });
    }
    return pts;
  }

  let maxLineDist = 0;
  for (const p of centers) {
    maxLineDist = Math.max(maxLineDist, distanceToInfiniteLine(p, bestA, bestB));
  }

  if (centers.length === 2 || maxLineDist < 1.5) {
    return buildCapsulePoints(bestA, bestB, padding, samples);
  }

  let hull = convexHull(centers);
  if (hull.length <= 2) {
    return buildCapsulePoints(bestA, bestB, padding, samples);
  }

  // Ensure strictly CCW winding in standard (x, y) coords (positive signed area)
  const n = hull.length;
  let signedArea = 0;
  for (let i = 0; i < n; i++) {
    const a = hull[i];
    const b = hull[(i + 1) % n];
    signedArea += a.x * b.y - b.x * a.y;
  }
  if (signedArea < 0) {
    hull = hull.slice().reverse();
  }

  // For a CCW polygon in (x, y) coords, outward normal of edge a->b is (ey/len, -ex/len)
  const edgeNormals: Point2D[] = [];
  for (let i = 0; i < n; i++) {
    const a = hull[i];
    const b = hull[(i + 1) % n];
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const len = Math.hypot(ex, ey) || 1;
    edgeNormals.push({ x: ey / len, y: -ex / len });
  }

  // Construct offset corners + circular arcs around each vertex in consistent CCW sweep
  const rawOutline: Point2D[] = [];
  const arcSteps = 5;
  for (let i = 0; i < n; i++) {
    const prevN = edgeNormals[(i - 1 + n) % n];
    const currN = edgeNormals[i];
    const v = hull[i];

    const a0 = Math.atan2(prevN.y, prevN.x);
    const a1 = Math.atan2(currN.y, currN.x);
    // Outward normal angle increases positively (CCW) around convex vertex
    let diff = a1 - a0;
    while (diff < 0) diff += Math.PI * 2;
    while (diff >= Math.PI * 2) diff -= Math.PI * 2;

    for (let s = 0; s <= arcSteps; s++) {
      const ang = a0 + (diff * s) / arcSteps;
      rawOutline.push({
        x: v.x + Math.cos(ang) * padding,
        y: v.y + Math.sin(ang) * padding,
      });
    }
  }

  return resampleClosedPolygon(rawOutline, samples);
}

function buildCapsulePoints(a: Point2D, b: Point2D, r: number, samples: number): Point2D[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const baseAngle = Math.atan2(dy, dx);
  const pts: Point2D[] = [];
  const halfSamples = Math.floor(samples / 2);

  for (let i = 0; i <= halfSamples; i++) {
    const ang = baseAngle - Math.PI / 2 + (Math.PI * i) / halfSamples;
    pts.push({ x: b.x + Math.cos(ang) * r, y: b.y + Math.sin(ang) * r });
  }
  for (let i = 0; i <= halfSamples; i++) {
    const ang = baseAngle + Math.PI / 2 + (Math.PI * i) / halfSamples;
    pts.push({ x: a.x + Math.cos(ang) * r, y: a.y + Math.sin(ang) * r });
  }
  return resampleClosedPolygon(pts, samples);
}

export function resampleClosedPolygon(poly: Point2D[], count: number): Point2D[] {
  if (poly.length === 0) return [];
  if (poly.length === 1) return Array.from({ length: count }, () => ({ ...poly[0] }));

  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segLengths.push(len);
    total += len;
  }

  if (total < 1e-6) {
    return Array.from({ length: count }, () => ({ ...poly[0] }));
  }

  const out: Point2D[] = [];
  const step = total / count;
  let segIdx = 0;
  let acc = 0;

  for (let i = 0; i < count; i++) {
    const targetDist = i * step;
    while (segIdx < segLengths.length - 1 && acc + segLengths[segIdx] < targetDist) {
      acc += segLengths[segIdx];
      segIdx++;
    }
    const a = poly[segIdx];
    const b = poly[(segIdx + 1) % poly.length];
    const segLen = segLengths[segIdx] || 1;
    const localT = Math.max(0, Math.min(1, (targetDist - acc) / segLen));
    out.push({
      x: a.x + (b.x - a.x) * localT,
      y: a.y + (b.y - a.y) * localT,
    });
  }

  return out;
}

/**
 * Aligns `source` cyclic order & winding with `target` so morph interpolation doesn't twist.
 */
export function alignPolygonToTarget(source: Point2D[], target: Point2D[]): Point2D[] {
  if (source.length !== target.length || source.length === 0) return source;
  const n = source.length;
  const rev = source.slice().reverse();

  let bestSeq = source;
  let bestErr = Infinity;

  for (const cand of [source, rev]) {
    for (let shift = 0; shift < n; shift++) {
      let err = 0;
      for (let i = 0; i < n; i++) {
        const s = cand[(i + shift) % n];
        const t = target[i];
        const dx = s.x - t.x;
        const dy = s.y - t.y;
        err += dx * dx + dy * dy;
      }
      if (err < bestErr) {
        bestErr = err;
        bestSeq = cand.map((_, i) => cand[(i + shift) % n]);
      }
    }
  }

  return bestSeq;
}

export function pointsToSvgPath(pts: Point2D[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;

  // Smooth closed quadratic spline passing through midpoints
  const n = pts.length;
  const mid = (a: Point2D, b: Point2D) => ({
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  });

  const start = mid(pts[n - 1], pts[0]);
  let d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const next = pts[(i + 1) % n];
    const m = mid(p, next);
    d += ` Q ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${m.x.toFixed(1)} ${m.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

export function getPolygonTopRight(pts: Point2D[]): Point2D {
  if (pts.length === 0) return { x: 0, y: 0 };
  let maxX = -Infinity;
  let minY = Infinity;
  for (const p of pts) {
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
  }
  return { x: maxX, y: minY };
}
