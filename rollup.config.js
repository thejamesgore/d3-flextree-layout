import resolve from '@rollup/plugin-node-resolve';
import terser from '@rollup/plugin-terser';
import {readFileSync} from 'node:fs';

const {version, homepage} = JSON.parse(readFileSync('./package.json', 'utf8'));
const banner = `// d3-flextree-layout v${version} ${homepage}`;

// The UMD bundle includes d3-hierarchy, so a plain <script> tag works without
// loading d3 first. It extends the global `d3` object, like the original.
const output = {
  name: 'd3',
  extend: true,
  format: 'umd',
  banner,
  sourcemap: true,
};

export default {
  input: 'index.js',
  plugins: [resolve()],
  output: [
    {...output, file: 'dist/d3-flextree-layout.js'},
    {...output, file: 'dist/d3-flextree-layout.min.js', plugins: [terser({format: {preamble: banner}})]},
  ],
};
