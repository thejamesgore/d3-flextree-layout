import {hierarchy} from 'd3-hierarchy';
import {flextree, type FlextreeNode} from 'd3-flextree-layout';

interface Item {
  name: string;
  width: number;
  height: number;
  kids?: Item[];
}

const data: Item = {name: 'root', width: 40, height: 20, kids: [
  {name: 'a', width: 30, height: 10},
]};

const layout = flextree<Item>({
  children: d => d.kids,
  nodeSize: n => [n.data.width, n.data.height],
  spacing: (a, b) => (a.parent === b.parent ? 4 : 12),
});

const root: FlextreeNode<Item> = layout(layout.hierarchy(data));
const xs: number[] = root.descendants().map(n => n.x + n.xSize);
const extentsWidth: number = root.extents.right - root.extents.left;
const sameLayout = layout.spacing(8).nodeSize([10, 10]);
const gapLayout = flextree<Item>({levelSpacing: 20}).levelSpacing(node => node.depth * 4);
const gap: number = gapLayout.hierarchy(data).levelSpacing;

const fromD3 = layout(hierarchy(data, d => d.kids));
const name: string = fromD3.data.name;
const version: string = flextree.version;
const fromSet = flextree<Item>({children: d => new Set(d.kids)});

// @ts-expect-error nodeSize must be a pair
flextree<Item>({nodeSize: 10});

void [xs, extentsWidth, sameLayout, name, version, fromSet];
