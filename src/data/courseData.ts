export interface ArrayNode {
  id: string;
  x: number; // SVG canvas coordinates
  y: number;
  row: number;
  col: number;
  isEmptySlot?: boolean; // true = missing slot where student can add a complement dot
  shape?: 'circle' | 'square';
}

export interface PresetGroup {
  id: string;
  nodeIds: string[];
  color: string;
  fill?: string;
  stepVisible: number; // which step >= this group appears
  label?: string;
}

export interface PresetComplement {
  nodeIds: string[];
  stepVisible: number;
  groupBoxColor?: string;
}

export interface ArraySceneConfig {
  id: string;
  width: number;
  height: number;
  dotRadius: number;
  nodes: ArrayNode[];
  dotColor: string;
  dotStroke?: string;
  canvasBg?: string;
  presetGroups?: PresetGroup[];
  presetComplement?: PresetComplement;
  concentricRects?: boolean; // Page 1 two red rectangles
}

// ==========================================
// 1. DRONE ARRAY (7 rows x 9 cols, 48 active + 15 inner empty)
// ==========================================
const DRONE_COLS = 9;
const DRONE_ROWS = 7;
const DRONE_STEP_X = 44;
const DRONE_STEP_Y = 44;
const DRONE_OFFSET_X = 44;
const DRONE_OFFSET_Y = 44;

export function buildDroneNodes(): ArrayNode[] {
  const nodes: ArrayNode[] = [];
  for (let r = 0; r < DRONE_ROWS; r++) {
    for (let c = 0; c < DRONE_COLS; c++) {
      const isInnerHole = r >= 2 && r <= 4 && c >= 2 && c <= 6;
      nodes.push({
        id: `d-${r}-${c}`,
        x: DRONE_OFFSET_X + c * DRONE_STEP_X,
        y: DRONE_OFFSET_Y + r * DRONE_STEP_Y,
        row: r,
        col: c,
        isEmptySlot: isInnerHole,
        shape: 'circle',
      });
    }
  }
  return nodes;
}

function idsRect(prefix: string, r0: number, r1: number, c0: number, c1: number): string[] {
  const ids: string[] = [];
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      ids.push(`${prefix}-${r}-${c}`);
    }
  }
  return ids;
}

export const DRONE_CANVAS_W = DRONE_OFFSET_X * 2 + (DRONE_COLS - 1) * DRONE_STEP_X; // 440
export const DRONE_CANVAS_H = DRONE_OFFSET_Y * 2 + (DRONE_ROWS - 1) * DRONE_STEP_Y; // 352

export const DRONE_METHOD_GROUPS: Record<number, PresetGroup[]> = {
  // Method 1: 4个9和4个3
  1: [
    { id: 'm1-r0', nodeIds: idsRect('d', 0, 0, 0, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm1-r1', nodeIds: idsRect('d', 1, 1, 0, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm1-r5', nodeIds: idsRect('d', 5, 5, 0, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm1-r6', nodeIds: idsRect('d', 6, 6, 0, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm1-c0', nodeIds: idsRect('d', 2, 4, 0, 0), color: '#9333EA', stepVisible: 2 },
    { id: 'm1-c1', nodeIds: idsRect('d', 2, 4, 1, 1), color: '#9333EA', stepVisible: 2 },
    { id: 'm1-c7', nodeIds: idsRect('d', 2, 4, 7, 7), color: '#9333EA', stepVisible: 2 },
    { id: 'm1-c8', nodeIds: idsRect('d', 2, 4, 8, 8), color: '#9333EA', stepVisible: 2 },
  ],
  // Method 2: 8个6
  2: [
    { id: 'm2-t1', nodeIds: idsRect('d', 0, 1, 0, 2), color: '#2563EB', stepVisible: 1 },
    { id: 'm2-t2', nodeIds: idsRect('d', 0, 1, 3, 5), color: '#2563EB', stepVisible: 1 },
    { id: 'm2-t3', nodeIds: idsRect('d', 0, 1, 6, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm2-ml', nodeIds: idsRect('d', 2, 4, 0, 1), color: '#2563EB', stepVisible: 1 },
    { id: 'm2-mr', nodeIds: idsRect('d', 2, 4, 7, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm2-b1', nodeIds: idsRect('d', 5, 6, 0, 2), color: '#2563EB', stepVisible: 1 },
    { id: 'm2-b2', nodeIds: idsRect('d', 5, 6, 3, 5), color: '#2563EB', stepVisible: 1 },
    { id: 'm2-b3', nodeIds: idsRect('d', 5, 6, 6, 8), color: '#2563EB', stepVisible: 1 },
  ],
  // Method 3: 4个4、2个10、2个6
  3: [
    { id: 'm3-tl', nodeIds: idsRect('d', 0, 1, 0, 1), color: '#2563EB', stepVisible: 1 },
    { id: 'm3-tr', nodeIds: idsRect('d', 0, 1, 7, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm3-bl', nodeIds: idsRect('d', 5, 6, 0, 1), color: '#2563EB', stepVisible: 1 },
    { id: 'm3-br', nodeIds: idsRect('d', 5, 6, 7, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm3-tm', nodeIds: idsRect('d', 0, 1, 2, 6), color: '#C026D3', stepVisible: 2 },
    { id: 'm3-bm', nodeIds: idsRect('d', 5, 6, 2, 6), color: '#C026D3', stepVisible: 2 },
    { id: 'm3-ml', nodeIds: idsRect('d', 2, 4, 0, 1), color: '#B91C1C', stepVisible: 3 },
    { id: 'm3-mr', nodeIds: idsRect('d', 2, 4, 7, 8), color: '#B91C1C', stepVisible: 3 },
  ],
  // Method 4: 看成7个9 (补3个5)
  4: [
    { id: 'm4-r0', nodeIds: idsRect('d', 0, 0, 0, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm4-r1', nodeIds: idsRect('d', 1, 1, 0, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm4-r2', nodeIds: idsRect('d', 2, 2, 0, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm4-r3', nodeIds: idsRect('d', 3, 3, 0, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm4-r4', nodeIds: idsRect('d', 4, 4, 0, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm4-r5', nodeIds: idsRect('d', 5, 5, 0, 8), color: '#2563EB', stepVisible: 1 },
    { id: 'm4-r6', nodeIds: idsRect('d', 6, 6, 0, 8), color: '#2563EB', stepVisible: 1 },
  ],
};

export const DRONE_COMPLEMENT_IDS = idsRect('d', 2, 4, 2, 6);

// ==========================================
// 2. THEATER SEATS (5 rows x 11 cols, 43 active + 12 empty)
// ==========================================
export function buildTheaterConfig(): ArraySceneConfig {
  const cols = 11;
  const rows = 5;
  const stepX = 36;
  const stepY = 38;
  const offsetX = 42;
  const offsetY = 48;

  const nodes: ArrayNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isAisleEmpty = r < 4 && c >= 4 && c <= 6;
      nodes.push({
        id: `t-${r}-${c}`,
        x: offsetX + c * stepX,
        y: offsetY + r * stepY,
        row: r,
        col: c,
        isEmptySlot: isAisleEmpty,
        shape: 'square',
      });
    }
  }

  return {
    id: 'theater',
    width: offsetX * 2 + (cols - 1) * stepX, // 444
    height: offsetY * 2 + (rows - 1) * stepY, // 248
    dotRadius: 12,
    nodes,
    dotColor: '#FFFFFF',
    dotStroke: '#475569',
    presetGroups: [
      { id: 'th-left', nodeIds: idsRect('t', 0, 4, 0, 3), color: '#2563EB', stepVisible: 2 },
      { id: 'th-right', nodeIds: idsRect('t', 0, 4, 7, 10), color: '#2563EB', stepVisible: 2 },
      { id: 'th-mid', nodeIds: idsRect('t', 4, 4, 4, 6), color: '#DC2626', stepVisible: 3 },
    ],
  };
}

// ==========================================
// 3. TRIANGLE GO STONES (8 rows, 33 active + 3 inner empty)
// ==========================================
export function buildTriangleConfig(): ArraySceneConfig {
  const rows = 8;
  const stepX = 44;
  const stepY = 40;
  const width = 440;
  const height = 360;
  const centerX = width / 2;
  const topY = 42;

  const nodes: ArrayNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k <= r; k++) {
      const isEmpty = (r === 4 && k === 2) || (r === 5 && (k === 2 || k === 3));
      nodes.push({
        id: `g-${r}-${k}`,
        x: centerX + (k - r / 2) * stepX,
        y: topY + r * stepY,
        row: r,
        col: k,
        isEmptySlot: isEmpty,
        shape: 'circle',
      });
    }
  }

  return {
    id: 'triangle',
    width,
    height,
    dotRadius: 13,
    nodes,
    dotColor: '#0F172A',
    presetGroups: [
      {
        id: 'tri-top',
        nodeIds: ['g-0-0', 'g-1-0', 'g-1-1', 'g-2-0', 'g-2-1', 'g-2-2'],
        color: '#DC2626',
        stepVisible: 1,
      },
      {
        id: 'tri-ml',
        nodeIds: ['g-3-0', 'g-3-1', 'g-4-0', 'g-4-1', 'g-5-0', 'g-5-1'],
        color: '#DC2626',
        stepVisible: 1,
      },
      {
        id: 'tri-mr',
        nodeIds: ['g-3-2', 'g-3-3', 'g-4-3', 'g-4-4', 'g-5-4', 'g-5-5'],
        color: '#DC26D6'.replace('D6', '26'),
        stepVisible: 1,
      },
      {
        id: 'tri-bl',
        nodeIds: ['g-6-0', 'g-6-1', 'g-6-2', 'g-7-0', 'g-7-1', 'g-7-2'],
        color: '#DC2626',
        stepVisible: 1,
      },
      {
        id: 'tri-br',
        nodeIds: ['g-6-4', 'g-6-5', 'g-6-6', 'g-7-5', 'g-7-6', 'g-7-7'],
        color: '#DC2626',
        stepVisible: 1,
      },
      {
        id: 'tri-bm',
        nodeIds: ['g-6-3', 'g-7-3', 'g-7-4'],
        color: '#2563EB',
        stepVisible: 2,
      },
    ],
  };
}

// ==========================================
// 4. RANDOM QUIZ GENERATOR (5 distinct non-rectangular arrays)
// ==========================================
export interface RandomQuizQuestion {
  id: string;
  answer: number;
  hintFormula: string;
  scene: ArraySceneConfig;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createGridQuizScene(
  id: string,
  rows: number,
  cols: number,
  isHole: (r: number, c: number) => boolean,
  dotColor: string
): { scene: ArraySceneConfig; answer: number } {
  const maxW = 460;
  const maxH = 340;
  const step = Math.min(44, Math.floor((maxW - 72) / Math.max(1, cols - 1)), Math.floor((maxH - 72) / Math.max(1, rows - 1)));
  const width = (cols - 1) * step + 88;
  const height = (rows - 1) * step + 88;
  const offsetX = 44;
  const offsetY = 44;

  const nodes: ArrayNode[] = [];
  let activeCount = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hole = isHole(r, c);
      if (!hole) activeCount++;
      nodes.push({
        id: `${id}-${r}-${c}`,
        x: offsetX + c * step,
        y: offsetY + r * step,
        row: r,
        col: c,
        isEmptySlot: hole,
        shape: 'circle',
      });
    }
  }

  return {
    scene: {
      id,
      width,
      height,
      dotRadius: Math.min(14, Math.max(10, Math.floor(step * 0.32))),
      nodes,
      dotColor,
    },
    answer: activeCount,
  };
}

export function generateRandomQuestions(count = 5): RandomQuizQuestion[] {
  const builders: (() => RandomQuizQuestion)[] = [
    // 1. Hollow rectangle
    () => {
      const rows = randInt(6, 7);
      const cols = randInt(7, 9);
      const padR = randInt(1, 2);
      const padC = randInt(1, 2);
      const innerR = rows - padR * 2;
      const innerC = cols - padC * 2;
      const { scene, answer } = createGridQuizScene(
        `q-hollow-${Date.now()}-${Math.random()}`,
        rows,
        cols,
        (r, c) => r >= padR && r < rows - padR && c >= padC && c < cols - padC,
        '#15803D'
      );
      return {
        id: scene.id,
        answer,
        hintFormula: `${rows}×${cols}－${innerR}×${innerC}＝${answer}`,
        scene,
      };
    },

    // 2. U-shape (missing top-middle block)
    () => {
      const rows = randInt(5, 6);
      const cols = randInt(7, 9);
      const sideC = 2;
      const bottomR = randInt(1, 2);
      const holeR = rows - bottomR;
      const holeC = cols - sideC * 2;
      const { scene, answer } = createGridQuizScene(
        `q-ushape-${Date.now()}-${Math.random()}`,
        rows,
        cols,
        (r, c) => r < holeR && c >= sideC && c < cols - sideC,
        '#0369A1'
      );
      return {
        id: scene.id,
        answer,
        hintFormula: `${rows}×${cols}－${holeR}×${holeC}＝${answer}`,
        scene,
      };
    },

    // 3. Corner-cut L-shape
    () => {
      const rows = randInt(5, 7);
      const cols = randInt(7, 9);
      const cutR = randInt(2, 3);
      const cutC = randInt(3, 4);
      const cutLeft = Math.random() > 0.5;
      const { scene, answer } = createGridQuizScene(
        `q-lshape-${Date.now()}-${Math.random()}`,
        rows,
        cols,
        (r, c) => r < cutR && (cutLeft ? c < cutC : c >= cols - cutC),
        '#0F766E'
      );
      return {
        id: scene.id,
        answer,
        hintFormula: `${rows}×${cols}－${cutR}×${cutC}＝${answer}`,
        scene,
      };
    },

    // 4. Cross / Four-corners cut
    () => {
      const rows = randInt(6, 7);
      const cols = randInt(6, 8);
      const cutR = 2;
      const cutC = 2;
      const { scene, answer } = createGridQuizScene(
        `q-cross-${Date.now()}-${Math.random()}`,
        rows,
        cols,
        (r, c) =>
          (r < cutR || r >= rows - cutR) && (c < cutC || c >= cols - cutC),
        '#1D4ED8'
      );
      return {
        id: scene.id,
        answer,
        hintFormula: `${rows}×${cols}－4×(${cutR}×${cutC})＝${answer}`,
        scene,
      };
    },

    // 5. Hollow Triangle or Stepped Pyramid
    () => {
      const rows = randInt(6, 7);
      const stepX = 44;
      const stepY = 40;
      const width = 400;
      const height = rows * stepY + 64;
      const centerX = width / 2;
      const topY = 42;
      const hollowMode = rows === 7 ? 'three' : 'one';

      const nodes: ArrayNode[] = [];
      let activeCount = 0;

      for (let r = 0; r < rows; r++) {
        for (let k = 0; k <= r; k++) {
          let isHole = false;
          if (hollowMode === 'three') {
            isHole = (r === 3 && k === 1) || (r === 4 && (k === 1 || k === 2)) ? false : false;
            // For 7-row triangle: row 3 (4 slots) center? Wait: row 4 has 5 slots (k=2 is center), row 5 has 6 slots (k=2,3 are center)
            isHole = (r === 4 && k === 2) || (r === 5 && (k === 2 || k === 3));
          } else {
            // 6-row triangle: row 4 has 5 slots, center k=2 empty
            isHole = r === 4 && k === 2;
          }
          if (!isHole) activeCount++;
          nodes.push({
            id: `qt-${r}-${k}`,
            x: centerX + (k - r / 2) * stepX,
            y: topY + r * stepY,
            row: r,
            col: k,
            isEmptySlot: isHole,
            shape: 'circle',
          });
        }
      }

      const fullTotal = (rows * (rows + 1)) / 2;
      const missingCount = fullTotal - activeCount;

      return {
        id: `q-tri-${Date.now()}-${Math.random()}`,
        answer: activeCount,
        hintFormula: `${fullTotal}－${missingCount}＝${activeCount}`,
        scene: {
          id: `q-tri-${Date.now()}`,
          width,
          height,
          dotRadius: 13,
          nodes,
          dotColor: '#1E293B',
        },
      };
    },
  ];

  return shuffle(builders)
    .slice(0, count)
    .map((fn) => fn());
}
