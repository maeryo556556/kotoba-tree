import { Platform } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, type GProps } from 'react-native-svg';

import { GROUND_Y, TRUNK_X, type Leaf, type Point, type Tree } from '../domain/tree';
import { categoryColors, treeColors } from './theme';

type Props = {
  tree: Tree;
  onPressLeaf: (wordId: number) => void;
};

export function VocabularyTree({ tree, onPressLeaf }: Props) {
  const { x, y, width, height } = tree.viewBox;
  const groundCenter = { x: TRUNK_X, y: GROUND_Y };
  return (
    <Svg width="100%" height="100%" viewBox={`${x} ${y} ${width} ${height}`} preserveAspectRatio="xMidYMax meet">
      <Ellipse cx={groundCenter.x} cy={GROUND_Y + 8} rx={130} ry={16} fill={treeColors.soil} />
      {tree.trunk ? null : <Seed at={groundCenter} />}
      {tree.trunk ? (
        <Path
          d={taperedCurve(tree.trunk.base, midpoint(tree.trunk.base, tree.trunk.top), tree.trunk.top, tree.trunk.baseWidth, tree.trunk.topWidth)}
          fill={treeColors.bark}
        />
      ) : null}
      {tree.branches.map((b) => (
        <Path
          key={`branch-${b.category}`}
          d={taperedCurve(b.base, b.control, b.tip, b.baseWidth, b.tipWidth)}
          fill={treeColors.bark}
        />
      ))}
      {tree.branches.flatMap((b) =>
        b.leaves.map((leaf) => (
          <LeafShape key={leaf.wordId} leaf={leaf} color={categoryColors[b.category]} onPress={onPressLeaf} />
        )),
      )}
    </Svg>
  );
}

function LeafShape({ leaf, color, onPress }: { leaf: Leaf; color: string; onPress: (wordId: number) => void }) {
  const s = leaf.size;
  return (
    <G
      transform={`translate(${leaf.center.x} ${leaf.center.y}) rotate(${leaf.rotation})`}
      {...pressProps(() => onPress(leaf.wordId))}
      accessibilityLabel={leaf.word}>
      {/* A slightly larger invisible target so small leaves are still easy to tap. */}
      <Circle r={s * 1.15} fill="transparent" />
      <Path d={`M ${-s} 0 Q 0 ${-s * 0.6} ${s} 0 Q 0 ${s * 0.6} ${-s} 0 Z`} fill={color} />
      <Path d={`M ${-s * 0.8} 0 L ${s * 0.7} 0`} stroke={treeColors.leafVein} strokeWidth={0.8} />
    </G>
  );
}

/**
 * On web, react-native-svg forwards onPress to the DOM element as responder props, which React
 * rejects ("Unknown event handler property"), and it replaces onClick with onPress unless onPress
 * is null. So on web pass a click handler with onPress set to null.
 */
function pressProps(handler: () => void): Pick<GProps, 'onPress'> {
  if (Platform.OS !== 'web') return { onPress: handler };
  return { onClick: handler, onPress: null } as unknown as Pick<GProps, 'onPress'>;
}

function Seed({ at }: { at: Point }) {
  return (
    <G>
      <Path
        d={`M ${at.x - 60} ${GROUND_Y + 4} Q ${at.x} ${GROUND_Y - 30} ${at.x + 60} ${GROUND_Y + 4} Z`}
        fill={treeColors.soilDark}
      />
      <Ellipse
        cx={at.x}
        cy={GROUND_Y - 12}
        rx={9}
        ry={6}
        fill={treeColors.seed}
        transform={`rotate(-20 ${at.x} ${GROUND_Y - 12})`}
      />
    </G>
  );
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/** The outline of a quadratic curve whose stroke narrows from w0 to w1. */
function taperedCurve(p0: Point, c: Point, p1: Point, w0: number, w1: number, steps = 12): string {
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const px = u * u * p0.x + 2 * u * t * c.x + t * t * p1.x;
    const py = u * u * p0.y + 2 * u * t * c.y + t * t * p1.y;
    const dx = 2 * u * (c.x - p0.x) + 2 * t * (p1.x - c.x);
    const dy = 2 * u * (c.y - p0.y) + 2 * t * (p1.y - c.y);
    const len = Math.hypot(dx, dy) || 1;
    const half = (w0 + (w1 - w0) * t) / 2;
    const nx = (-dy / len) * half;
    const ny = (dx / len) * half;
    left.push(`${(px + nx).toFixed(1)} ${(py + ny).toFixed(1)}`);
    right.push(`${(px - nx).toFixed(1)} ${(py - ny).toFixed(1)}`);
  }
  return `M ${left.join(' L ')} L ${right.reverse().join(' L ')} Z`;
}
