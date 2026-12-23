# Contributing

Bug reports and pull requests are welcome.

## Run the tests

```sh
npm install
npm test
```

`npm test` builds the browser bundles, then runs four checks:

- `test/main.js`: the original d3-flextree tests.
- `test/compat-test.js`: lays out 2,000 random trees and compares every
  coordinate with d3-flextree 2.1.2.
- `test/umd-test.js`: loads each browser bundle on its own and lays out a tree.
- `test/types`: type-checks `index.d.ts` in strict mode.

GitHub Actions runs the same checks on Node 20, 22 and 24, with d3-hierarchy
1, 2 and 3.

## Change the layout code

A change must not move any node. If it does, `compat-test.js` fails. If you
think d3-flextree 2.1.2 places a node wrongly, open an issue with the tree data
before you change the code.

## View the demo

From the repository root, start a web server and open `/demo/`:

```sh
python3 -m http.server
```

Then go to http://localhost:8000/demo/.
