# Changelog

## 3.0.1 (2026-12-23)

The first release as d3-flextree-layout. Version 3.0.0 was withdrawn from npm.
3.0.1 has the same code.

The layout gives the same coordinates
as d3-flextree 2.1.2.

### Breaking changes

- The package name is now `d3-flextree-layout`.
- The package is an ES module. On Node 22 and later, `require()` still works.
  On older versions of Node, use `import()`.
- The browser bundle is now `dist/d3-flextree-layout.min.js`. It was
  `build/d3-flextree.min.js`.

### New

- Works with d3-hierarchy 1, 2 and 3.
- The `children` accessor can return any iterable, such as a `Set`, as
  d3-hierarchy 3 allows.
- TypeScript types are included. You can remove `@types/d3-flextree`.
- The licence is MIT. It was WTFPL.

## Earlier versions

Versions 1.0.0 to 2.1.2 were released as
[d3-flextree](https://github.com/Klortho/d3-flextree) by Chris Maloney.
