// Tests for behaviour added after d3-flextree 2.1.2: very deep trees and the
// levelSpacing option.
import assert from 'node:assert/strict';
import {flextree} from '../index.js';

const eps = 1e-6;

let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
const pick = list => list[int(0, list.length - 1)];

// Each shape makes a different kind of tree. Sizes include fractions and
// very tall or very wide nodes. Half the trees also have zero sizes.
let allowZero = false;
const size = () => pick([
  () => [int(1, 60), int(1, 40)],
  () => [random() * 50, 0.5 + random() * 50],
  () => allowZero ? [int(0, 3), int(0, 3)] : [int(1, 3), int(1, 3)],
  () => [int(1, 10), int(50, 150)],
  () => [int(50, 150), int(1, 10)],
])();

const shapes = {
  small: (depth = 0) => ({
    size: size(),
    gap: int(0, 30),
    children: Array.from({length: depth > 4 ? 0 : int(0, 3)},
      () => shapes.small(depth + 1)),
  }),
  wide: () => ({
    size: size(),
    gap: int(0, 30),
    children: Array.from({length: int(20, 50)}, () => shapes.small(4)),
  }),
  // Long thin chains next to bushy subtrees, where nodes from one subtree
  // can sit under nodes from another.
  lopsided: (depth = 0) => {
    const chain = n => n === 0 ? {size: size(), gap: int(0, 30)}
      : {size: size(), gap: int(0, 30), children: [chain(n - 1)]};
    return {
      size: size(),
      gap: int(0, 30),
      children: [chain(int(5, 25)), shapes.small(2), chain(int(5, 25)),
        ...(depth < 2 ? [shapes.lopsided(depth + 1)] : [])],
    };
  },
};

// A parent keeps the gap above its children clear, because that is where
// the lines to its children go. So for spacing, a parent reaches down to
// the top of its children.
const reach = n => n.children ? n.children[0].top : n.bottom;

// The horizontal distance between two nodes, or null if they don't share
// any height (touching edges don't count).
const sideGap = (a, b) => {
  if (!(a.top < reach(b) - eps && b.top < reach(a) - eps)) return null;
  return Math.max(b.left - a.right, a.left - b.right);
};

// Every pair of boxes that shares height must be at least `spacing` apart.
// Returns the first pair that isn't.
const tooClose = (nodes, spacing) => {
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const gap = sideGap(nodes[i], nodes[j]);
      if (gap !== null && gap < spacing - eps) return [nodes[i], nodes[j], gap];
    }
  }
  return null;
};

// The layout should be as narrow as it can be: nodes can sit in the gap
// under a leaf, or beside a parent's gap, but not in it. The last child of a node is
// placed as close to its left siblings as spacing allows, and later steps
// don't move it, so it should touch them at exactly `spacing`.
const lastChildTooFar = (root, spacing) => {
  for (const node of root.descendants()) {
    const kids = node.children || [];
    if (kids.length < 2) continue;
    const right = kids[kids.length - 1].descendants();
    const left = kids.slice(0, -1).flatMap(k => k.descendants());
    let closest = Infinity;
    for (const a of left) {
      for (const b of right) {
        const gap = sideGap(a, b);
        if (gap !== null) closest = Math.min(closest, gap);
      }
    }
    if (closest !== Infinity && Math.abs(closest - spacing) > eps) {
      return [node, closest];
    }
  }
  return null;
};

const coords = root => root.descendants().map(n => [n.x, n.y]);

// Deep trees.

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
assert.equal(deepRoot.extents.bottom, 100001 * 10);
console.log('feature: a tree 100,000 levels deep lays out');

// levelSpacing on random trees of every shape.

let checked = 0;
let tight = 0;
for (const [name, make] of Object.entries(shapes)) {
  for (let t = 0; t < 60; t++) {
    allowZero = t % 2 === 1;
    const data = make();
    const spacing = pick([0, 1, 7.5]);
    const gap = pick([0, 15, node => node.data.gap]);
    const layout = flextree({spacing, levelSpacing: gap});
    const root = layout(layout.hierarchy(data));
    const label = `${name} tree ${t} (spacing ${spacing})`;

    for (const node of root.descendants()) {
      if (!node.parent) continue;
      const p = node.parent;
      const want = p.y + p.ySize + (typeof gap === 'number' ? gap : p.data.gap);
      assert.ok(Math.abs(node.y - want) < eps, `${label}: child y`);
    }
    const close = tooClose(root.descendants(), spacing);
    assert.equal(close, null, `${label}: nodes closer than spacing`);
    // The layout keeps zero-height nodes apart from their neighbours even
    // though they take up no height, so the width check skips those trees.
    if (root.descendants().every(n => n.ySize > 0)) {
      const far = lastChildTooFar(root, spacing);
      assert.equal(far, null, `${label}: wider than it needs to be`);
      tight++;
    }
    checked++;
  }
}
assert.ok(tight > checked / 3, `only ${tight} trees had their width checked`);
console.log(`feature: levelSpacing on ${checked} random trees: spacing kept ` +
  `and no overlaps; no wasted width on ${tight} of them`);

// levelSpacing(0) is the same as leaving it out.

for (let t = 0; t < 50; t++) {
  const data = pick(Object.values(shapes))();
  const plain = flextree({spacing: 2});
  const zero = flextree({spacing: 2, levelSpacing: 0});
  assert.deepEqual(coords(zero(zero.hierarchy(data))),
    coords(plain(plain.hierarchy(data))), `tree ${t}: levelSpacing 0`);
}
console.log('feature: levelSpacing 0 gives the same layout as no option');

// The function form is called with the parent.

const calls = [];
const spy = flextree({levelSpacing: node => (calls.push(node), 10)});
const spyRoot = spy(spy.hierarchy(shapes.lopsided()));
assert.ok(calls.length > 0);
assert.ok(calls.every(n => n.children && n.children.length > 0),
  'levelSpacing should only be asked about nodes that have children');
assert.ok(spyRoot.descendants().filter(n => n.children)
  .every(n => calls.includes(n)), 'every parent should be asked');
console.log('feature: levelSpacing is called with each parent');

// The reason levelSpacing exists: adding depth * gap to y after the layout
// can make nodes overlap. Here a tall node on the left leaves room beside it
// for a chain on the right, and shifting the chain down by depth pushes it
// into the wide node under the tall one.

const tucked = {size: [10, 10], children: [
  {size: [10, 100], children: [{size: [200, 10]}]},
  {size: [10, 10], children: [{size: [10, 10], children: [
    {size: [10, 10], children: [{size: [10, 10], children: [
      {size: [10, 10], children: [{size: [10, 10]}]}]}]}]}]},
]};
const step = 30;
const naive = flextree();
const naiveRoot = naive(naive.hierarchy(tucked));
naiveRoot.each(n => { n.y += n.depth * step; });
assert.notEqual(tooClose(naiveRoot.descendants(), 0), null,
  'adding depth * gap afterwards should overlap on this tree');
const proper = flextree({levelSpacing: step});
const properRoot = proper(proper.hierarchy(tucked));
assert.equal(tooClose(properRoot.descendants(), 0), null);
console.log('feature: the depth * gap workaround overlaps and levelSpacing ' +
  'does not');

// Getter and setter.

const layout = flextree();
assert.equal(layout.levelSpacing(), 0);
assert.equal(layout.levelSpacing(8), layout);
assert.equal(layout.levelSpacing(), 8);
