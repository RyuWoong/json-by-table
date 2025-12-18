import { Node, Edge } from 'reactflow';

export interface TableRow {
  key: string;
  value: string | number | boolean | null;
  type: 'primitive' | 'object' | 'array';
  path: string;
}

export interface TableNodeData {
  label: string;
  rows: TableRow[];
  path: string;
  jsonPath: string[];
}

export type TableNode = Node<TableNodeData>;

export interface ParsedGraph {
  nodes: TableNode[];
  edges: Edge[];
}
