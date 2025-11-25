import dagre from 'dagre';
import { HistoricalEvent } from './types';

const NODE_WIDTH = 350;
const NODE_HEIGHT = 140;

/**
 * Layout function using Dagre
 */
export function layoutNodesEdges(nodes: any[], edges: any[], direction: 'TB' | 'LR' = 'TB') {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) => dagreGraph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT }));
  edges.forEach((edge) => dagreGraph.setEdge(edge.source, edge.target));

  dagre.layout(dagreGraph);

  return nodes.map((node) => {
    const n = dagreGraph.node(node.id);
    node.position = { x: n.x - NODE_WIDTH / 2, y: n.y - NODE_HEIGHT / 2 };
    return node;
  });
}

/**
 * Build nodes & edges from rulers
 */
export function buildNodesEdges(rulers: HistoricalEvent[]) {
  const nodes = rulers.map((ruler) => ({
    id: ruler.id,
    type: 'event', // EventNode in ReactFlow
    data: ruler,
    position: { x: 0, y: 0 }, // layout will overwrite
  }));

  const edges: any[] = [];

  rulers.forEach((ruler) => {
    const conns = ruler.connections || {};

    // parent
    if (conns.parent) {
      edges.push({
        id: `${conns.parent}-${ruler.id}-parent`,
        source: conns.parent,
        target: ruler.id,
        animated: true,
        style: { stroke: '#a8a29e', strokeWidth: 2 },
      });
    }

    // influences
    if (conns.influences) {
      conns.influences.forEach((inf) => {
        edges.push({
          id: `${inf}-influence-${ruler.id}`,
          source: inf,
          target: ruler.id,
          animated: true,
          style: { stroke: '#fbbf24', strokeWidth: 2, strokeDasharray: '4 2' },
        });
      });
    }

    // leadsTo
    if (conns.leadsTo) {
      conns.leadsTo.forEach((lead) => {
        edges.push({
          id: `${ruler.id}-leadsTo-${lead}`,
          source: ruler.id,
          target: lead,
          animated: true,
          style: { stroke: '#22c55e', strokeWidth: 2 },
        });
      });
    }
  });

  return { nodes, edges };
}

/**
 * Optionally filter rulers by year
 */
export function filterRulersByYear(rulers: HistoricalEvent[], maxYear: number) {
  return rulers.filter((r) => r.start_year <= maxYear);
}
