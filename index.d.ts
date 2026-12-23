import type {HierarchyNode} from 'd3-hierarchy';

export interface NodeExtents {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/**
 * A d3-hierarchy node with the extra properties that flextree computes or
 * derives. The coordinates are meaningful only after the layout has run.
 */
export interface FlextreeNode<Datum> extends HierarchyNode<Datum> {
  /** The x-coordinate of the node's centre. */
  x: number;
  /** The y-coordinate of the node's top edge. */
  y: number;
  /** The node's size, from the `nodeSize` option. */
  readonly size: [number, number];
  readonly xSize: number;
  readonly ySize: number;
  /** The minimum spacing between this node and `oNode`, from the `spacing` option. */
  spacing(oNode: FlextreeNode<Datum>): number;
  /** The gap between this node and its children, from the `levelSpacing` option. */
  readonly levelSpacing: number;
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  /** Every node in this subtree; the same as `descendants()`. */
  readonly nodes: this[];
  readonly root: this;
  readonly numChildren: number;
  readonly hasChildren: boolean;
  readonly noChildren: boolean;
  readonly firstChild: this | null;
  readonly lastChild: this | null;
  /** The bounding box of this subtree. */
  readonly extents: NodeExtents;
  /** The bounding box of this node alone. */
  readonly nodeExtents: NodeExtents;
  copy(): this;
}

export type NodeSize<Datum> =
  | [number, number]
  | ((node: FlextreeNode<Datum>) => [number, number]);

export type Spacing<Datum> =
  | number
  | ((node: FlextreeNode<Datum>, oNode: FlextreeNode<Datum>) => number);

export type LevelSpacing<Datum> =
  | number
  | ((node: FlextreeNode<Datum>) => number);

export type Children<Datum> =
  (data: Datum) => Iterable<Datum> | null | undefined;

export interface FlextreeOptions<Datum> {
  /** Returns a data object's children. Used only by `layout.hierarchy`. Default: `data => data.children`. */
  children: Children<Datum>;
  /** A fixed `[xSize, ySize]`, or a function of the node. Default: `node => node.data.size`. */
  nodeSize: NodeSize<Datum>;
  /** A fixed minimum gap between neighbours, or a function of the two nodes. Default: `0`. */
  spacing: Spacing<Datum>;
  /** A fixed gap between a node and its children, or a function of the parent. Default: `0`. */
  levelSpacing: LevelSpacing<Datum>;
}

export interface FlextreeLayout<Datum> {
  /**
   * Lays out the tree: sets `x` and `y` on every node of `tree`, which can be
   * a d3 hierarchy or one made by `layout.hierarchy`. Returns `tree`.
   */
  <T extends HierarchyNode<Datum>>(tree: T): T & FlextreeNode<Datum>;
  children(): Children<Datum>;
  children(children: Children<Datum>): this;
  nodeSize(): NodeSize<Datum>;
  nodeSize(nodeSize: NodeSize<Datum>): this;
  spacing(): Spacing<Datum>;
  spacing(spacing: Spacing<Datum>): this;
  levelSpacing(): LevelSpacing<Datum>;
  levelSpacing(levelSpacing: LevelSpacing<Datum>): this;
  /** Builds a hierarchy of `FlextreeNode`s from plain data. */
  hierarchy(data: Datum, children?: Children<Datum>): FlextreeNode<Datum>;
  /** Returns a readable text dump of a laid-out tree's sizes and coordinates. */
  dump(tree: HierarchyNode<Datum>): string;
}

export declare const flextree: {
  <Datum = unknown>(options?: Partial<FlextreeOptions<Datum>>): FlextreeLayout<Datum>;
  readonly version: string;
};
