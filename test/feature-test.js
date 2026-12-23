// Tests for behaviour added after d3-flextree 2.1.2: very deep trees and the
// levelSpacing option.
import assert from 'node:assert/strict';
import {flextree} from '../index.js';

let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));

const randomTree = (depth = 0) => ({
  size: [int(1, 60), int(1, 40)],
  children: Array.from({length: depth > 4 ? 0 : int(0, 3)},
    () => randomTree(depth + 1)),
});

// Two nodes overlap if their boxes share area. Touching edges is fine.
const overlapping = nodes => {
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      const eps = 1e-9;
      if (a.left < b.right - eps && b.left < a.right - eps &&
          a.top < b.bottom - eps && b.top < a.bottom - eps) return [a, b];
    }
  }
  return null;
};

// A chain `depth` levels deep, with a small extra leaf at every level.
const deepTree = depth => {
  const root = {size: [10, 10]};
  let node = root;
  for (let i = 0; i < depth; i++) {
    const next = {size: [10, 10]};
    node.children = [next, {size: [4, 4]}];
    node = next;
  }
  return root;
};

const deep = flextree();
const deepRoot = deep(deep.hierarchy(deepTree(100000)));
assert.equal(deepRoot.height, 100000);
assert.ok(deepRoot.descendants().every(n => Number.isFinite(n.x)));
const {extents} = deepRoot;
assert.equal(extents.bottom, 100001 * 10);
console.log('feature: a tree 100,000 levels deep lays out');

for (let t = 0; t < 200; t++) {
  const data = randomTree();
  const gap = t % 2 === 0 ? 15 : node => node.depth * 5;
  const layout = flextree({spacing: t % 3, levelSpacing: gap});
  const root = layout(layout.hierarchy(data));
  for (const node of root.descendants()) {
    if (!node.parent) continue;
    const p = node.parent;
    const expected = p.y + p.ySize + (typeof gap === 'number' ? gap : gap(p));
    assert.equal(node.y, expected, `tree ${t}: child y`);
  }
  assert.equal(overlapping(root.descendants()), null, `tree ${t}: overlap`);
}
console.log('feature: levelSpacing adds the gap and no nodes overlap');

const layout = flextree();
assert.equal(layout.levelSpacing(), 0);
assert.equal(layout.levelSpacing(8), layout);
assert.equal(layout.levelSpacing(), 8);
