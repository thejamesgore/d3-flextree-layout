// Loads the browser bundle the way a <script> tag would, with no d3 loaded,
// and checks that it adds a working d3.flextree.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
for (const file of ['d3-flextree-layout.js', 'd3-flextree-layout.min.js']) {
  const code = readFileSync(new URL(`../dist/${file}`, import.meta.url), 'utf8');
  const context = {};
  context.globalThis = context;
  vm.runInNewContext(code, context);
  const {d3} = context;
  const layout = d3.flextree({nodeSize: [10, 10], spacing: 2});
  const root = layout(layout.hierarchy({children: [{}, {}]}));
  const xs = root.children.map(c => c.x);
  if (d3.flextree.version !== pkg.version || xs[0] !== -6 || xs[1] !== 6) {
    console.error(`umd: ${file} gave version ${d3.flextree.version} and x ${xs}`);
    process.exit(1);
  }
}
console.log('umd: both bundles load standalone and lay out a tree');
