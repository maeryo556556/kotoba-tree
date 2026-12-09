import { CATEGORIES, type Category } from './categories';
import type { Word } from './word';

/**
 * The vocabulary tree as plain geometry, computed only from the words so the same words always
 * grow the same tree. Coordinates are SVG user units; y grows downward and the ground is at GROUND_Y.
 */

export type GrowthStage = 'seed' | 'sprout' | 'sapling' | 'young' | 'large' | 'giant';

/** Ordered by size; a stage starts at its minWords. */
export const GROWTH_STAGES: readonly { stage: GrowthStage; label: string; minWords: number }[] = [
  { stage: 'seed', label: '種', minWords: 0 },
  { stage: 'sprout', label: '芽', minWords: 1 },
  { stage: 'sapling', label: '苗木', minWords: 10 },
  { stage: 'young', label: '若木', minWords: 30 },
  { stage: 'large', label: '大木', minWords: 100 },
  { stage: 'giant', label: '巨木', minWords: 300 },
];

export function growthStage(totalWords: number): GrowthStage {
  let found: GrowthStage = 'seed';
  for (const { stage, minWords } of GROWTH_STAGES) {
    if (totalWords >= minWords) found = stage;
  }
  return found;
}

export function stageLabel(stage: GrowthStage): string {
  return GROWTH_STAGES.find((s) => s.stage === stage)!.label;
}

export type TreeWord = Pick<Word, 'id' | 'word' | 'category' | 'createdAt'>;

export type Point = { x: number; y: number };

export type Leaf = {
  wordId: number;
  word: string;
  center: Point;
  /** Half the leaf's length. */
  size: number;
  /** Degrees, clockwise from pointing right. */
  rotation: number;
};

export type Branch = {
  category: Category;
  wordCount: number;
  /** A quadratic curve from base to tip. */
  base: Point;
  control: Point;
  tip: Point;
  length: number;
  baseWidth: number;
  tipWidth: number;
  leaves: Leaf[];
};

export type Trunk = { base: Point; top: Point; baseWidth: number; topWidth: number };

export type ViewBox = { x: number; y: number; width: number; height: number };

export type Tree = {
  stage: GrowthStage;
  totalWords: number;
  viewBox: ViewBox;
  /** Absent for a seed. */
  trunk: Trunk | null;
  /** One per category that has words, in CATEGORIES order. */
  branches: Branch[];
};

/** The area the tree normally grows in; the view box only widens when a tree outgrows it. */
export const FRAME: ViewBox = { x: 40, y: 40, width: 320, height: 360 };
export const GROUND_Y = 370;
export const TRUNK_X = FRAME.x + FRAME.width / 2;

type Shape = {
  trunkHeight: number;
  trunkWidth: number;
  leafSize: number;
  /** Where on the trunk (0 = ground, 1 = top) the outermost branches start. */
  lowestBranch: number;
};

const SHAPES: Record<Exclude<GrowthStage, 'seed'>, Shape> = {
  sprout: { trunkHeight: 50, trunkWidth: 3.5, leafSize: 10, lowestBranch: 0.85 },
  sapling: { trunkHeight: 80, trunkWidth: 6, leafSize: 8.5, lowestBranch: 0.6 },
  young: { trunkHeight: 115, trunkWidth: 10, leafSize: 8, lowestBranch: 0.5 },
  large: { trunkHeight: 140, trunkWidth: 16, leafSize: 7, lowestBranch: 0.45 },
  giant: { trunkHeight: 155, trunkWidth: 22, leafSize: 6.5, lowestBranch: 0.4 },
};

/** Branches fan out at most this far from vertical, in degrees. */
const MAX_SPREAD = 70;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** Grows from 0 toward 1 as a category gains words. */
function saturation(count: number, half: number): number {
  return count / (count + half);
}

/** A stable pseudo-random number in [0, 1) for an integer. */
function hash01(n: number): number {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 2 ** 32;
}

const round = (n: number) => Math.round(n * 10) / 10;
const pt = (x: number, y: number): Point => ({ x: round(x), y: round(y) });
const rad = (deg: number) => (deg * Math.PI) / 180;

function byAge(a: TreeWord, b: TreeWord): number {
  return a.createdAt - b.createdAt || a.id - b.id;
}

function branchAngles(count: number): number[] {
  if (count === 1) return [0];
  const spread = Math.min(MAX_SPREAD, 15 + 8 * count);
  return Array.from({ length: count }, (_, i) => -spread + (2 * spread * i) / (count - 1));
}

/** Leaves fill a disc around the tip, oldest in the middle, newest on the rim. */
function growLeaves(words: TreeWord[], tip: Point, leafSize: number, phase: number): Leaf[] {
  const spacing = leafSize * 0.95;
  return words.map((w, i) => {
    const theta = i * GOLDEN_ANGLE + phase;
    const r = i === 0 && words.length === 1 ? 0 : spacing * Math.sqrt(i + 0.5);
    const jitter = hash01(w.id);
    return {
      wordId: w.id,
      word: w.word,
      center: pt(tip.x + r * Math.cos(theta), tip.y + r * Math.sin(theta)),
      size: round(leafSize * (0.85 + 0.3 * jitter)),
      rotation: round((((theta * 180) / Math.PI + (jitter - 0.5) * 60) % 360 + 360) % 360),
    };
  });
}

function fitViewBox(trunk: Trunk | null, branches: Branch[]): ViewBox {
  let minX = FRAME.x;
  let minY = FRAME.y;
  let maxX = FRAME.x + FRAME.width;
  let maxY = FRAME.y + FRAME.height;
  const include = (p: Point, margin: number) => {
    minX = Math.min(minX, p.x - margin);
    minY = Math.min(minY, p.y - margin);
    maxX = Math.max(maxX, p.x + margin);
    maxY = Math.max(maxY, p.y + margin);
  };
  if (trunk) include(trunk.top, trunk.topWidth);
  for (const b of branches) {
    include(b.tip, b.tipWidth);
    include(b.control, 0);
    for (const leaf of b.leaves) include(leaf.center, leaf.size + 2);
  }
  return { x: round(minX), y: round(minY), width: round(maxX - minX), height: round(maxY - minY) };
}

export function buildTree(words: readonly TreeWord[]): Tree {
  const totalWords = words.length;
  const stage = growthStage(totalWords);
  if (stage === 'seed') {
    return { stage, totalWords, viewBox: FRAME, trunk: null, branches: [] };
  }
  const shape = SHAPES[stage];

  const trunk: Trunk = {
    base: pt(TRUNK_X, GROUND_Y),
    top: pt(TRUNK_X, GROUND_Y - shape.trunkHeight),
    baseWidth: shape.trunkWidth,
    topWidth: round(shape.trunkWidth * 0.45),
  };

  const byCategory = new Map<Category, TreeWord[]>();
  for (const w of [...words].sort(byAge)) {
    const list = byCategory.get(w.category);
    if (list) list.push(w);
    else byCategory.set(w.category, [w]);
  }
  const grown = CATEGORIES.filter((c) => byCategory.has(c));
  const angles = branchAngles(grown.length);

  const branches = grown.map((category, i): Branch => {
    const members = byCategory.get(category)!;
    const n = members.length;
    const angle = angles[i];
    const along =
      shape.lowestBranch + (1 - shape.lowestBranch) * (1 - Math.abs(angle) / MAX_SPREAD);
    const base = pt(TRUNK_X, GROUND_Y - shape.trunkHeight * along);
    const trunkWidthThere = shape.trunkWidth + (trunk.topWidth - shape.trunkWidth) * along;

    const length = shape.trunkHeight * (0.35 + 0.55 * saturation(n, 8));
    const baseWidth = Math.min(trunkWidthThere, shape.trunkWidth * (0.25 + 0.5 * saturation(n, 10)));
    // Leave the trunk at a wider angle and curve up toward the tip.
    const controlAngle = rad(angle * 1.3);
    const control = pt(
      base.x + length * 0.55 * Math.sin(controlAngle),
      base.y - length * 0.55 * Math.cos(controlAngle),
    );
    const tip = pt(base.x + length * Math.sin(rad(angle)), base.y - length * Math.cos(rad(angle)));
    const phase = CATEGORIES.indexOf(category) * 1.3;

    return {
      category,
      wordCount: n,
      base,
      control,
      tip,
      length: round(length),
      baseWidth: round(baseWidth),
      tipWidth: round(Math.max(0.6, baseWidth * 0.3)),
      leaves: growLeaves(members, tip, shape.leafSize, phase),
    };
  });

  return { stage, totalWords, viewBox: fitViewBox(trunk, branches), trunk, branches };
}
