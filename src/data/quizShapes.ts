export type AxisId = 'v' | 'h' | 'd1' | 'd2';

export interface QuizShape {
  id: string;
  /** SVG path inside 360x360 centered at (180, 180) */
  path: string;
  isSymmetric: boolean;
  /** Exact axes among the 4 米字格 lines that are axes of symmetry */
  axes: AxisId[];
  fill: string;
  stroke: string;
  isCircle?: boolean;
}

const QUIZ1_SYMMETRIC_POOL: QuizShape[] = [
  {
    id: 'q1-iso-triangle',
    path: 'M 180 66 L 76 276 L 284 276 Z',
    isSymmetric: true,
    axes: ['v'],
    fill: '#E0F2FE',
    stroke: '#0369A1',
  },
  {
    id: 'q1-iso-trapezoid',
    path: 'M 122 98 L 238 98 L 292 262 L 68 262 Z',
    isSymmetric: true,
    axes: ['v'],
    fill: '#DCFCE7',
    stroke: '#15803D',
  },
  {
    id: 'q1-pentagon-house',
    path: 'M 180 64 L 278 148 L 252 276 L 108 276 L 82 148 Z',
    isSymmetric: true,
    axes: ['v'],
    fill: '#FEF3C7',
    stroke: '#B45309',
  },
  {
    id: 'q1-diamond',
    path: 'M 180 58 L 264 180 L 180 302 L 96 180 Z',
    isSymmetric: true,
    axes: ['v', 'h'],
    fill: '#FCE7F3',
    stroke: '#BE185D',
  },
  {
    id: 'q1-hourglass',
    path: 'M 92 84 L 268 84 L 194 180 L 268 276 L 92 276 L 166 180 Z',
    isSymmetric: true,
    axes: ['v', 'h'],
    fill: '#EDE9FE',
    stroke: '#6D28D9',
  },
];

const QUIZ1_ASYMMETRIC_POOL: QuizShape[] = [
  {
    id: 'q1-right-trapezoid',
    path: 'M 94 96 L 198 96 L 284 264 L 94 264 Z',
    isSymmetric: false,
    axes: [],
    fill: '#FFE4E6',
    stroke: '#BE123C',
  },
  {
    id: 'q1-scalene-triangle',
    path: 'M 108 76 L 288 268 L 84 268 Z',
    isSymmetric: false,
    axes: [],
    fill: '#FFEDD5',
    stroke: '#C2410C',
  },
  {
    id: 'q1-letter-f',
    path: 'M 116 74 L 252 74 L 252 114 L 158 114 L 158 158 L 230 158 L 230 198 L 158 198 L 158 286 L 116 286 Z',
    isSymmetric: false,
    axes: [],
    fill: '#E0E7FF',
    stroke: '#3730A3',
  },
  {
    id: 'q1-letter-z',
    path: 'M 92 82 L 268 82 L 268 122 L 150 238 L 268 238 L 268 278 L 92 278 L 92 238 L 210 122 L 92 122 Z',
    isSymmetric: false,
    axes: [],
    fill: '#CCFBF1',
    stroke: '#0F766E',
  },
  {
    id: 'q1-lightning',
    path: 'M 198 66 L 264 66 L 204 162 L 268 162 L 138 298 L 172 196 L 108 196 Z',
    isSymmetric: false,
    axes: [],
    fill: '#FEF9C3',
    stroke: '#A16207',
  },
];

export const QUIZ1_PARALLELOGRAM: QuizShape = {
  id: 'q1-parallelogram',
  path: 'M 122 104 L 292 104 L 238 256 L 68 256 Z',
  isSymmetric: false,
  axes: [],
  fill: '#E0F2FE',
  stroke: '#0369A1',
};

const QUIZ2_RANDOM_POOL: QuizShape[] = [
  {
    id: 'q2-iso-triangle',
    path: 'M 180 66 L 76 276 L 284 276 Z',
    isSymmetric: true,
    axes: ['v'],
    fill: '#E0F2FE',
    stroke: '#0369A1',
  },
  {
    id: 'q2-arrow-right',
    path: 'M 72 146 L 194 146 L 194 94 L 296 180 L 194 266 L 194 214 L 72 214 Z',
    isSymmetric: true,
    axes: ['h'],
    fill: '#DCFCE7',
    stroke: '#15803D',
  },
  {
    id: 'q2-iso-trapezoid',
    path: 'M 122 98 L 238 98 L 292 262 L 68 262 Z',
    isSymmetric: true,
    axes: ['v'],
    fill: '#FEF3C7',
    stroke: '#B45309',
  },
  {
    id: 'q2-diamond',
    path: 'M 180 58 L 264 180 L 180 302 L 96 180 Z',
    isSymmetric: true,
    axes: ['v', 'h'],
    fill: '#FCE7F3',
    stroke: '#BE185D',
  },
  {
    id: 'q2-hourglass',
    path: 'M 92 84 L 268 84 L 194 180 L 268 276 L 92 276 L 166 180 Z',
    isSymmetric: true,
    axes: ['v', 'h'],
    fill: '#EDE9FE',
    stroke: '#6D28D9',
  },
  {
    id: 'q2-greek-cross',
    path: 'M 144 64 L 216 64 L 216 144 L 296 144 L 296 216 L 216 216 L 216 296 L 144 296 L 144 216 L 64 216 L 64 144 L 144 144 Z',
    isSymmetric: true,
    axes: ['v', 'h', 'd1', 'd2'],
    fill: '#CCFBF1',
    stroke: '#0F766E',
  },
  {
    id: 'q2-letter-h',
    path: 'M 102 74 L 146 74 L 146 158 L 214 158 L 214 74 L 258 74 L 258 286 L 214 286 L 214 202 L 146 202 L 146 286 L 102 286 Z',
    isSymmetric: true,
    axes: ['v', 'h'],
    fill: '#E0E7FF',
    stroke: '#3730A3',
  },
  {
    id: 'q2-heart',
    path: 'M 180 120 C 154 78, 92 78, 78 134 C 66 188, 120 242, 180 288 C 240 242, 294 188, 282 134 C 268 78, 206 78, 180 120 Z',
    isSymmetric: true,
    axes: ['v'],
    fill: '#FFE4E6',
    stroke: '#BE123C',
  },
];

export const QUIZ2_FIXED_SHAPES: QuizShape[] = [
  // Q6: 正方形
  {
    id: 'q2-square',
    path: 'M 76 76 L 284 76 L 284 284 L 76 284 Z',
    isSymmetric: true,
    axes: ['v', 'h', 'd1', 'd2'],
    fill: '#E0F2FE',
    stroke: '#0369A1',
  },
  // Q7: 星星 (4-pointed symmetric star matching all 4 米字格 lines)
  {
    id: 'q2-star',
    path: 'M 180 54 L 212 148 L 306 180 L 212 212 L 180 306 L 148 212 L 54 180 L 148 148 Z',
    isSymmetric: true,
    axes: ['v', 'h', 'd1', 'd2'],
    fill: '#FEF3C7',
    stroke: '#B45309',
  },
  // Q8: 长方形
  {
    id: 'q2-rectangle',
    path: 'M 64 110 L 296 110 L 296 250 L 64 250 Z',
    isSymmetric: true,
    axes: ['v', 'h'],
    fill: '#DCFCE7',
    stroke: '#15803D',
  },
  // Q9: 圆
  {
    id: 'q2-circle',
    path: 'M 180 62 A 118 118 0 1 0 180 298 A 118 118 0 1 0 180 62 Z',
    isSymmetric: true,
    axes: ['v', 'h', 'd1', 'd2'],
    fill: '#EDE9FE',
    stroke: '#6D28D9',
    isCircle: true,
  },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildQuiz1Questions(): QuizShape[] {
  // Pick 2 or 3 symmetric and 3 or 2 asymmetric so the 5 random questions are well balanced
  const symCount = Math.random() < 0.5 ? 2 : 3;
  const asymCount = 5 - symCount;
  const pickedSym = shuffleArray(QUIZ1_SYMMETRIC_POOL).slice(0, symCount);
  const pickedAsym = shuffleArray(QUIZ1_ASYMMETRIC_POOL).slice(0, asymCount);
  const firstFive = shuffleArray([...pickedSym, ...pickedAsym]);
  return [...firstFive, QUIZ1_PARALLELOGRAM];
}

export function buildQuiz2Questions(): QuizShape[] {
  const firstFive = shuffleArray(QUIZ2_RANDOM_POOL).slice(0, 5);
  return [...firstFive, ...QUIZ2_FIXED_SHAPES];
}
