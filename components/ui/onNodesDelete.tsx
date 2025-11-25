import { Node, Edge } from 'reactflow';
import { useCallback } from 'react';
import { useEventStore } from '@/lib/store';

// Helper: find connected nodes
const findConnections = (edges: Edge[], nodeId: string) => {
  const parentEdge = edges.find(e => e.target === nodeId);
  const childEdge = edges.find(e => e.source === nodeId);
  return {
    parentId: parentEdge?.source || null,
    childId: childEdge?.target || null,
  };
};

export function useNodeDeletion() {
  const { setNodes, setEdges } = useEventStore();

  const onNodesDelete = useCallback(
    (deletedNodes: Node[]) => {
      setEdges((eds: Edge[]) => {
        let updatedEdges = [...eds];

        deletedNodes.forEach(node => {
          // --- Prevent empire node deletion ---
          if (node.type === 'empire') return;

          // Find parent and child for "linked list" reconnection
          const { parentId, childId } = findConnections(updatedEdges, node.id);

          // Remove all edges connected to this node
          updatedEdges = updatedEdges.filter(
            e => e.source !== node.id && e.target !== node.id
          );

          // If both parent and child exist, reconnect them
          if (parentId && childId) {
            updatedEdges.push({
              id: `${parentId}-${childId}`,
              source: parentId,
              target: childId,
              type: 'smoothstep',
            });
          }
        });

        return updatedEdges;
      });

      // Remove only ruler nodes from state
      setNodes((nds: Node[]) =>
        nds.filter(node => node.type !== 'ruler' || !deletedNodes.some(d => d.id === node.id))
      );
    },
    [setNodes, setEdges]
  );

  return { onNodesDelete };
}
