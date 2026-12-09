import { describe, expect, it } from '@jest/globals';

import type { Category } from '../categories';
import { buildTree, GROUND_Y, growthStage, stageLabel, type Tree, type TreeWord } from '../tree';

let nextId = 1;
function words(count: number, category: Category = 'その他'): TreeWord[] {
  return Array.from({ length: count }, () => {
    const id = nextId++;
    return { id, word: `語${id}`, category, createdAt: 1_700_000_000_000 + id * 1000 };
  });
}

function branchOf(tree: Tree, category: Category) {
  const branch = tree.branches.find((b) => b.category === category);
  if (!branch) throw new Error(`no branch for ${category}`);
  return branch;
}

describe('growthStage', () => {
  it.each([
    [0, '種'],
    [1, '芽'],
    [9, '芽'],
    [10, '苗木'],
    [29, '苗木'],
    [30, '若木'],
    [99, '若木'],
    [100, '大木'],
    [299, '大木'],
    [300, '巨木'],
    [5000, '巨木'],
  ])('%i words is a %s', (total, label) => {
    expect(stageLabel(growthStage(total))).toBe(label);
  });
});

describe('buildTree', () => {
  it('is only a seed when there are no words', () => {
    const tree = buildTree([]);
    expect(tree.stage).toBe('seed');
    expect(tree.trunk).toBeNull();
    expect(tree.branches).toEqual([]);
  });

  it('grows a taller, thicker trunk at every stage', () => {
    const trunks = [1, 10, 30, 100, 300].map((n) => buildTree(words(n)).trunk!);
    for (let i = 1; i < trunks.length; i++) {
      expect(trunks[i].top.y).toBeLessThan(trunks[i - 1].top.y);
      expect(trunks[i].baseWidth).toBeGreaterThan(trunks[i - 1].baseWidth);
    }
  });

  it('grows one branch per category that has words, in category order', () => {
    const tree = buildTree([
      ...words(2, '自然・科学'),
      ...words(1, '日常・暮らし'),
      ...words(3, 'IT・テクノロジー'),
    ]);
    expect(tree.branches.map((b) => [b.category, b.wordCount])).toEqual([
      ['日常・暮らし', 1],
      ['IT・テクノロジー', 3],
      ['自然・科学', 2],
    ]);
  });

  it('gives every word exactly one leaf, on its own category’s branch', () => {
    const all = [...words(4, '経済・金融'), ...words(7, '医療・健康'), ...words(1, 'その他')];
    const tree = buildTree(all);
    for (const branch of tree.branches) {
      const expected = all.filter((w) => w.category === branch.category).map((w) => w.id);
      expect(branch.leaves.map((l) => l.wordId).sort((a, b) => a - b)).toEqual(expected);
    }
    expect(tree.branches.flatMap((b) => b.leaves)).toHaveLength(all.length);
  });

  it('makes a category with more words a longer, thicker branch with more leaves', () => {
    const tree = buildTree([...words(2, '法律・制度'), ...words(20, '文化・芸術')]);
    const small = branchOf(tree, '法律・制度');
    const big = branchOf(tree, '文化・芸術');
    expect(big.length).toBeGreaterThan(small.length);
    expect(big.baseWidth).toBeGreaterThan(small.baseWidth);
    expect(big.leaves.length).toBeGreaterThan(small.leaves.length);
  });

  it('never makes a branch thicker than the trunk', () => {
    const tree = buildTree(words(250, '学術・教養'));
    expect(tree.branches[0].baseWidth).toBeLessThanOrEqual(tree.trunk!.baseWidth);
  });

  it('grows the same tree from the same words in any order', () => {
    const all = [...words(12, '仕事・ビジネス'), ...words(5, '日常・暮らし'), ...words(9, '自然・科学')];
    const shuffled = [...all].reverse();
    shuffled.push(shuffled.splice(3, 1)[0]);
    expect(buildTree(shuffled)).toEqual(buildTree(all));
  });

  it('fits everything inside the view box, above-ground parts above the ground', () => {
    const categories: Category[] = ['日常・暮らし', '仕事・ビジネス', 'IT・テクノロジー', 'その他'];
    for (const total of [1, 15, 60, 150, 400]) {
      const tree = buildTree(categories.flatMap((c) => words(Math.ceil(total / 4), c)));
      const { x, y, width, height } = tree.viewBox;
      for (const branch of tree.branches) {
        expect(branch.tip.y).toBeLessThan(GROUND_Y);
        for (const leaf of branch.leaves) {
          expect(leaf.center.x - leaf.size).toBeGreaterThanOrEqual(x);
          expect(leaf.center.x + leaf.size).toBeLessThanOrEqual(x + width);
          expect(leaf.center.y - leaf.size).toBeGreaterThanOrEqual(y);
          expect(leaf.center.y + leaf.size).toBeLessThanOrEqual(y + height);
        }
      }
    }
  });
});
