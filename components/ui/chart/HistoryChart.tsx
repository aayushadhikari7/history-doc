'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Background,
  MiniMap,
  NodeChange,
  MarkerType,
  applyNodeChanges,
  NodeMouseHandler,
  ReactFlowInstance,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { neon } from '@neondatabase/serverless';

import { Ruler, Empire, FlowPosition } from '@/lib/types';
import { useEventStore } from '@/lib/store';

import EventNode from './EventNode';
import RulerNodeEditor from './RulerNodeEditor';
import EmpireNodeEditor from './EmpireNodeEditor';
import ContextMenu from './ContextMenu';
import DetailPanel from '../details/DetailsPanel';
import ChartControls from './ChartControls';

const NODE_WIDTH = 350;
const NODE_HEIGHT = 140;
const ROW_GAP = 200;
const COL_GAP = 400;

const sql = neon(process.env.NEXT_PUBLIC_DATABASE_URL!);

// --- Layout function for empires and rulers
function layoutNodesByEmpire(empireNodes: Node[], rulerNodes: Node[]) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  empireNodes.forEach((emp, idx) => {
    const x = idx * COL_GAP;
    const y = 0;
    nodes.push({ ...emp, position: { x, y } });

    const rulers = rulerNodes
      .filter((r) => (r.data as Ruler).empire_id === emp.data.id)
      .sort((a, b) => (a.data.start_year || 0) - (b.data.start_year || 0));

    rulers.forEach((r, i) => {
      const rulerX = x;
      const rulerY = y + NODE_HEIGHT + ROW_GAP * (i + 1);
      nodes.push({ ...r, position: { x: rulerX, y: rulerY } });

      if (i === 0) {
        edges.push({
          id: `edge-${emp.id}-${r.id}`,
          source: emp.id,
          target: r.id,
          animated: true,
          style: { stroke: '#fbbf24', strokeWidth: 2 },
        });
      }

      if (i > 0) {
        edges.push({
          id: `edge-${rulers[i - 1].id}-${r.id}`,
          source: rulers[i - 1].id,
          target: r.id,
          animated: true,
          style: { stroke: '#22c55e', strokeWidth: 2 },
        });
      }

      const c = (r.data as Ruler).connections || {};

if (Array.isArray(c.leadsTo)) {
  c.leadsTo.forEach((lead) =>
    edges.push({
      id: `edge-${r.id}-leadsTo-${lead}`,
      source: r.id,
      target: lead,
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 2 },
    })
  );
}

if (Array.isArray(c.influences)) {
  c.influences.forEach((inf) =>
    edges.push({
      id: `edge-${inf}-influence-${r.id}`,
      source: inf,
      target: r.id,
      animated: true,
      style: { stroke: '#fbbf24', strokeWidth: 2, strokeDasharray: '4 2' },
    })
  );
}

    });
  });

  return { nodes, edges };
}

const HistoryChart: React.FC = () => {
  const setSelectedEvent = useEventStore((s) => s.setSelectedRuler);
  const addEvent = useEventStore((s) => s.addRuler);
  const editEvent = useEventStore((s) => s.editRuler);
  const removeEvent = useEventStore((s) => s.removeRuler);
  const addEmpire = useEventStore((s) => s.addEmpire);
  const editEmpire = useEventStore((s) => s.editEmpire);


  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [maxYear, setMaxYear] = useState<number>(2025);

  const [contextMenu, setContextMenu] = useState<{ isVisible: boolean; position: FlowPosition | null; node: Ruler | Empire | null }>({ isVisible: false, position: null, node: null });

  const [rulerEditorPopup, setRulerEditorPopup] = useState<{ isVisible: boolean; position: FlowPosition | null; editingNode: Ruler | null }>({ isVisible: false, position: null, editingNode: null });
  const [empireEditorPopup, setEmpireEditorPopup] = useState<{ isVisible: boolean; position: FlowPosition | null; editingNode: Empire | null }>({ isVisible: false, position: null, editingNode: null });

  const nodeTypes = useMemo(() => ({ event: EventNode }), []);

  // --- Fetch empires and rulers
  useEffect(() => {
    async function fetchData() {
      try {
        const empireRaw: Record<string, any>[] = await sql`SELECT * FROM empires ORDER BY name ASC`;
        const empireRows: Empire[] = empireRaw.map((e) => ({
          id: e.id,
          name: e.name,
          start_year: e.start_year,
          end_year: e.end_year,
          description: e.description,
        }));

        const rulerRaw: Record<string, any>[] = await sql`
          SELECT r.*, e.name AS empireName
          FROM rulers r
          JOIN empires e ON r.empire_id = e.id
          ORDER BY r.start_year ASC
        `;
        const rulers: Ruler[] = rulerRaw.map((r: any) => ({
          id: r.id,
          empire_id: r.empire_id,
          empireName: r.empireName,
          name: r.name,
          start_year: r.start_year,
          end_year: r.end_year,
          significance: r.significance ?? 0,
          summary: r.summary ?? '',
          details: r.details ?? '',
          connections: r.connections ?? {},
        }));

        const empireNodes: Node[] = empireRows.map((e) => ({
          id: e.id,
          type: 'event',
          data: e,
          position: { x: 0, y: 0 },
        }));
        const rulerNodes: Node[] = rulers.map((r) => ({
          id: r.id,
          type: 'event',
          data: r,
          position: { x: 0, y: 0 },
        }));

        const { nodes: layoutedNodes, edges: layoutedEdges } = layoutNodesByEmpire(empireNodes, rulerNodes);

        setNodes(layoutedNodes);
        setEdges(layoutedEdges);
      } catch (err) {
        console.error('❌ Error fetching data:', err);
      }
    }
    fetchData();
  }, []);

  // --- Node interactions ---
  const onNodeClick: NodeMouseHandler = useCallback((_e, node) => {
    if ('empire_id' in node.data) {
      setSelectedEvent(node.data as Ruler);
    } else {
      setSelectedEvent(null);
    }
    setContextMenu({ isVisible: false, position: null, node: null });
    setRulerEditorPopup({ isVisible: false, position: null, editingNode: null });
    setEmpireEditorPopup({ isVisible: false, position: null, editingNode: null });
  }, [setSelectedEvent]);

  const onPaneClick = useCallback(() => {
    setContextMenu({ isVisible: false, position: null, node: null });
    setRulerEditorPopup({ isVisible: false, position: null, editingNode: null });
    setEmpireEditorPopup({ isVisible: false, position: null, editingNode: null });
    setSelectedEvent(null);
  }, [setSelectedEvent]);

  const onNodesChange = useCallback((changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)), []);

  const onNodeContextMenu: NodeMouseHandler = useCallback((e, node) => {
    e.preventDefault();
    if (!rfInstance) return;

    const flowPos = rfInstance.project({ x: e.clientX, y: e.clientY });
    setContextMenu({ isVisible: true, position: { x: e.clientX, y: e.clientY, flowX: flowPos.x, flowY: flowPos.y }, node: node.data as Ruler | Empire });
    setRulerEditorPopup({ isVisible: false, position: null, editingNode: null });
    setEmpireEditorPopup({ isVisible: false, position: null, editingNode: null });
  }, [rfInstance]);

  const onPaneContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (!rfInstance) return;

    const container = e.currentTarget.getBoundingClientRect();
    const flowPos = rfInstance.project({ x: e.clientX - container.left, y: e.clientY - container.top });
    setContextMenu({ isVisible: true, position: { x: e.clientX, y: e.clientY, flowX: flowPos.x, flowY: flowPos.y }, node: null });
  }, [rfInstance]);

  const handleAddNode = (parent?: Empire | null) => {
  if (!contextMenu.position) return;

  if (!contextMenu.node && !parent) {
    // Clicked on empty space → Add new Empire
    setEmpireEditorPopup({ isVisible: true, position: contextMenu.position, editingNode: null });
  } else if (parent || (contextMenu.node && !('empire_id' in contextMenu.node))) {
    // Clicked on an Empire node → Add Ruler under this Empire
    setRulerEditorPopup({ isVisible: true, position: contextMenu.position, editingNode: null });
  }

  // Close the context menu
  setContextMenu({ isVisible: false, position: null, node: null });
};

  const handleEditNode = () => {
    if (!contextMenu.node || !contextMenu.position) return;
    if ('empire_id' in contextMenu.node) {
      setRulerEditorPopup({ isVisible: true, position: contextMenu.position, editingNode: contextMenu.node });
    } else {
      setEmpireEditorPopup({ isVisible: true, position: contextMenu.position, editingNode: contextMenu.node });
    }
    setContextMenu({ isVisible: false, position: null, node: null });
  };

  const handleDeleteNode = async () => {
    if (!contextMenu.node) return;

    const nodeId = contextMenu.node.id;
    if (!('empire_id' in contextMenu.node)) {
      alert('Cannot delete empire here');
      return;
    }

    try {
      await sql`DELETE FROM rulers WHERE id = ${nodeId}`;
    } catch (err) {
      console.error('❌ Error deleting ruler from DB:', err);
      return;
    }

    const incoming = edges.find((e) => e.target === nodeId);
    const outgoing = edges.find((e) => e.source === nodeId);

    if (incoming && outgoing) {
      const newEdge: Edge = {
        id: `edge-${incoming.source}-${outgoing.target}`,
        source: incoming.source,
        target: outgoing.target,
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed, width: 15, height: 15 },
        style: { stroke: '#22c55e', strokeWidth: 2 },
      };
      setEdges((eds) => [...eds.filter((e) => e.source !== nodeId && e.target !== nodeId), newEdge]);
    } else {
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
    }

    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    removeEvent(nodeId);
    setContextMenu({ isVisible: false, position: null, node: null });
  };

  const visibleNodes = useMemo(() => nodes.filter((n) => {
    const d = n.data as Ruler | Empire;
    return ('start_year' in d ? (d.start_year ?? Number.MIN_SAFE_INTEGER) <= maxYear : true);
  }), [nodes, maxYear]);

  const visibleNodeIds = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);
  const visibleEdges = useMemo(() => edges.filter((e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target)), [edges, visibleNodeIds]);

  return (
    <div className="relative h-full w-full bg-gray-900 overflow-auto">
      <ReactFlow
        nodes={visibleNodes}
        edges={visibleEdges}
        nodeTypes={nodeTypes}
        nodesDraggable
        nodesConnectable={false}
        onNodesChange={onNodesChange}
        onNodeClick={onNodeClick}
        onNodeContextMenu={onNodeContextMenu}
        onPaneClick={onPaneClick}
        onPaneContextMenu={onPaneContextMenu}
        onInit={(inst) => setRfInstance(inst)}
        fitView
      >
        {contextMenu.isVisible && contextMenu.position && (
          <ContextMenu
  x={contextMenu.position.x}
  y={contextMenu.position.y}
  node={contextMenu.node}
  onAddEmpire={() => handleAddNode(null)} // for adding a new empire when clicking empty space
  onAddRuler={(empire) => handleAddNode(empire)} // for adding a ruler to an empire
  onEditNode={handleEditNode}
  onDeleteNode={handleDeleteNode}
  onClose={() => setContextMenu({ isVisible: false, position: null, node: null })}
/>

        )}

       {rulerEditorPopup.isVisible && rulerEditorPopup.position && (
  <RulerNodeEditor
    rfInstance={rfInstance}
    position={rulerEditorPopup.position}
    editingNode={rulerEditorPopup.editingNode || undefined}
    onClose={() =>
      setRulerEditorPopup({ isVisible: false, position: null, editingNode: null })
    }
    editNode={editEvent}
    addNode={(ruler: Ruler, _emp?: Empire) => {
      if (!rfInstance) return;
      const node: Node = {
        id: ruler.id,
        type: 'event',
        data: ruler,
        position: {
          x: rulerEditorPopup.position!.flowX,
          y: rulerEditorPopup.position!.flowY,
        },
      };
      addEvent(ruler, node);
    }}
  />
)}

{empireEditorPopup.isVisible && empireEditorPopup.position && (
  <EmpireNodeEditor
    position={empireEditorPopup.position}
    editingNode={empireEditorPopup.editingNode || undefined}
    onClose={() =>
      setEmpireEditorPopup({ isVisible: false, position: null, editingNode: null })
    }
    editNode={editEmpire}   // ✅ now correctly typed
    addNode={addEmpire}     // ✅ now correctly typed
  />
)}


        <Background color="#374151" gap={16} />
        <MiniMap
  nodeColor={(n) => ('empire_id' in n.data ? '#f59e0b' : '#3b82f6')}
  nodeStrokeWidth={2}
  nodeClassName={(n) =>
    'empire_id' in n.data
      ? 'border-2 border-amber-600 rounded-lg'
      : 'border-2 border-blue-600 rounded-lg'
  }
  maskColor="rgba(17, 24, 39, 0.6)"
  zoomable
  pannable
/>


        <ChartControls instance={rfInstance} year={maxYear} setYear={setMaxYear} />
      </ReactFlow>

      <DetailPanel />
    </div>
  );
};

export default HistoryChart;
