# Changelog

## 3.1.0 (2026-12-23)

### New

- `levelSpacing` adds a gap between each node and its children. It can be a
  number, or a function that takes the parent node. The gap under a parent
  stays clear for the lines to its children. Unlike adding
  `depth * gap` to `y` after the layout, nodes can't overlap
  ([d3-flextree #12](https://github.com/Klortho/d3-flextree/issues/12)).

### Fixed

- Trees more than a few thousand levels deep no longer crash with
  "Maximum call stack size exceeded". The layout code now uses loops
  instead of calling itself once per level. Layouts are otherwise unchanged.
  Very large trees take about 15% longer.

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
