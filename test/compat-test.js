// Lays out random trees with this package and with the last release of the
// original d3-flextree (2.1.2), and checks that every coordinate matches.
import {createRequire} from 'node:module';
import {hierarchy} from 'd3-hierarchy';
import {flextree} from '../index.js';

const require = createRequire(import.meta.url);
const original = require('d3-flextree').flextree;

let seed = 1;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));

const randomTree = (depth = 0) => {
  const kids = depth > 6 ? 0 : int(0, depth === 0 ? 6 : 4);
  return {
    size: [int(1, 120), int(1, 80)],
    children: Array.from({length: kids}, () => randomTree(depth + 1)),
  };
};

const coords = root => root.descendants().map(n => [n.x, n.y]);
const spacings = [0, 7, (a, b) => (a.parent === b.parent ? 3 : 11)];
const TREES = 2000;
let failures = 0;

for (let i = 0; i < TREES; i++) {
  const data = randomTree();
  const spacing = spacings[i % spacings.length];
  const ours = coords(flextree({spacing})(hierarchy(data)));
  const theirs = coords(original({spacing})(hierarchy(data)));
  const same = ours.length === theirs.length &&
    ours.every(([x, y], j) => x === theirs[j][0] && y === theirs[j][1]);
  if (!same) {
    failures++;
    console.error(`tree ${i}: layout differs from d3-flextree 2.1.2`);
  }
}

if (failures) {
  console.error(`${failures} of ${TREES} trees differ`);
  process.exit(1);
}
console.log(`compat: ${TREES} random trees match d3-flextree 2.1.2 exactly`);
