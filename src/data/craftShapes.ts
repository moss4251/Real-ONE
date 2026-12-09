export type CraftShapeId =
  | 'rabbit'
  | 'monkey'
  | 'heart'
  | 'plane'
  | 'star'
  | 'circle'
  | 'tree';

export interface CraftShape {
  id: CraftShapeId;
  /** Open SVG path in 0..200 x 0..440 (x=200 is the right-edge fold crease) */
  cutCurve: string;
  /** Closed half-shape path in 0..200 x 0..440 */
  halfFillPath: string;
  /** Y coordinates where the curve starts & ends on x=200 */
  creaseTopY: number;
  creaseBottomY: number;
  /** Optional subtle interior detail strokes or cutout dots on the left half (0..200) */
  detailStrokes?: string[];
  detailDots?: Array<{ cx: number; cy: number; r: number }>;
  /** Soft accent tint for the gallery/rule presentation */
  paperTint: string;
}

export const CRAFT_SHAPES: CraftShape[] = [
  {
    id: 'rabbit',
    creaseTopY: 128,
    creaseBottomY: 392,
    cutCurve:
      'M 200 128 C 192 104, 178 44, 152 44 C 130 44, 132 104, 152 136 C 122 146, 114 186, 146 212 C 122 226, 102 246, 110 264 C 118 278, 138 270, 148 262 C 118 294, 114 342, 134 366 C 110 374, 102 388, 120 392 L 200 392',
    halfFillPath:
      'M 200 128 C 192 104, 178 44, 152 44 C 130 44, 132 104, 152 136 C 122 146, 114 186, 146 212 C 122 226, 102 246, 110 264 C 118 278, 138 270, 148 262 C 118 294, 114 342, 134 366 C 110 374, 102 388, 120 392 L 200 392 Z',
    detailStrokes: [
      'M 164 114 C 154 92, 150 66, 156 62 C 164 58, 172 86, 178 112',
      'M 192 188 C 180 185, 170 188, 162 194',
      'M 192 195 C 180 196, 170 202, 164 208',
    ],
    detailDots: [{ cx: 170, cy: 164, r: 6.5 }],
    paperTint: '#FFFDF9',
  },
  {
    id: 'monkey',
    creaseTopY: 92,
    creaseBottomY: 368,
    cutCurve:
      'M 200 92 C 162 92, 138 110, 130 132 C 96 122, 86 168, 124 176 C 128 198, 146 214, 166 220 C 122 232, 92 258, 98 286 C 104 304, 124 294, 134 276 C 142 262, 150 256, 154 256 C 142 288, 138 326, 150 350 C 124 362, 114 388, 136 394 C 154 398, 168 380, 174 368 L 200 368',
    halfFillPath:
      'M 200 92 C 162 92, 138 110, 130 132 C 96 122, 86 168, 124 176 C 128 198, 146 214, 166 220 C 122 232, 92 258, 98 286 C 104 304, 124 294, 134 276 C 142 262, 150 256, 154 256 C 142 288, 138 326, 150 350 C 124 362, 114 388, 136 394 C 154 398, 168 380, 174 368 L 200 368 Z',
    detailStrokes: [
      'M 122 142 C 106 140, 102 162, 120 165',
      'M 200 120 C 174 116, 152 132, 154 156 C 156 174, 144 188, 162 200 C 176 210, 190 212, 200 212',
      'M 200 194 C 188 194, 180 188, 176 182',
    ],
    detailDots: [{ cx: 174, cy: 148, r: 6 }],
    paperTint: '#FFFDF9',
  },
  {
    id: 'heart',
    creaseTopY: 142,
    creaseBottomY: 364,
    cutCurve:
      'M 200 142 C 174 96, 118 82, 82 118 C 46 154, 54 224, 108 278 C 146 316, 182 346, 200 364',
    halfFillPath:
      'M 200 142 C 174 96, 118 82, 82 118 C 46 154, 54 224, 108 278 C 146 316, 182 346, 200 364 Z',
    detailStrokes: ['M 122 126 C 100 132, 88 156, 94 182'],
    paperTint: '#FFFDF9',
  },
  {
    id: 'plane',
    creaseTopY: 56,
    creaseBottomY: 392,
    cutCurve:
      'M 200 56 C 180 76, 174 114, 174 156 L 42 248 L 42 278 L 174 252 L 176 322 L 120 364 L 120 388 L 184 370 L 200 392',
    halfFillPath:
      'M 200 56 C 180 76, 174 114, 174 156 L 42 248 L 42 278 L 174 252 L 176 322 L 120 364 L 120 388 L 184 370 L 200 392 Z',
    detailStrokes: [
      'M 200 104 C 190 108, 186 122, 188 136 L 200 136',
      'M 164 204 L 96 244',
    ],
    paperTint: '#FFFDF9',
  },
  {
    id: 'star',
    creaseTopY: 78,
    creaseBottomY: 284,
    cutCurve:
      'M 200 78 L 166 179 L 59 180 L 145 244 L 113 346 L 200 284',
    halfFillPath:
      'M 200 78 L 166 179 L 59 180 L 145 244 L 113 346 L 200 284 Z',
    detailStrokes: ['M 200 118 L 178 188 L 106 190'],
    paperTint: '#FFFDF9',
  },
  {
    id: 'circle',
    creaseTopY: 88,
    creaseBottomY: 352,
    cutCurve: 'M 200 88 A 132 132 0 0 0 200 352',
    halfFillPath: 'M 200 88 A 132 132 0 0 0 200 352 Z',
    detailStrokes: ['M 200 112 A 108 108 0 0 0 118 168'],
    paperTint: '#FFFDF9',
  },
  {
    id: 'tree',
    creaseTopY: 56,
    creaseBottomY: 382,
    cutCurve:
      'M 200 56 L 142 138 L 166 138 L 108 214 L 142 214 L 68 296 L 176 296 L 176 382 L 200 382',
    halfFillPath:
      'M 200 56 L 142 138 L 166 138 L 108 214 L 142 214 L 68 296 L 176 296 L 176 382 L 200 382 Z',
    detailStrokes: [
      'M 190 138 L 166 138',
      'M 190 214 L 142 214',
      'M 190 296 L 176 296',
    ],
    paperTint: '#FFFDF9',
  },
];

export function buildScrapPath(shape: CraftShape): string {
  return `M 0 0 L 200 0 L 200 440 L 0 440 Z ${shape.halfFillPath}`;
}
