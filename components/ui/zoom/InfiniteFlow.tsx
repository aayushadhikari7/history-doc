// 'use client';

// import React, { useEffect, useRef, useState, useCallback } from 'react';
// import ReactFlow, {
//   ReactFlowInstance,
//   Node,
//   Edge,
//   Background,
//   MiniMap,
//   applyNodeChanges,
//   NodeChange,
//   NodeMouseHandler,
//   MarkerType,
// } from 'reactflow';
// import 'reactflow/dist/style.css';

// type Props = {
//   nodes: Node[];
//   edges: Edge[];
//   onNodesChange: (changes: NodeChange[]) => void;
//   onNodeClick: NodeMouseHandler;
//   onNodeContextMenu: NodeMouseHandler;
//   onPaneClick: () => void;
//   onPaneContextMenu: (e: React.MouseEvent) => void;
//   setRfInstance: (inst: ReactFlowInstance) => void;
//   nodesDraggable?: boolean;
// };

// const InfiniteFlow: React.FC<Props> = ({
//   nodes,
//   edges,
//   onNodesChange,
//   onNodeClick,
//   onNodeContextMenu,
//   onPaneClick,
//   onPaneContextMenu,
//   setRfInstance,
//   nodesDraggable = true,
// }) => {
//   return (
//     <ReactFlow
//       nodes={nodes}
//       edges={edges}
//       nodesDraggable={nodesDraggable}
//       nodesConnectable={false}
//       onNodesChange={onNodesChange}
//       onNodeClick={onNodeClick}
//       onNodeContextMenu={onNodeContextMenu}
//       onPaneClick={onPaneClick}
//       onPaneContextMenu={onPaneContextMenu}
//       onInit={(inst) => setRfInstance(inst)}
//       minZoom={0.05}   // Infinite zoom in/out
//       maxZoom={10}
//       zoomOnScroll
//       panOnDrag
//     >
//       <Background color="#374151" gap={16} />
//       <MiniMap
//         position="bottom-left"
//         nodeColor={(n) => ('empire_id' in n.data ? '#f59e0b' : '#9ca3af')}
//         zoomable
//         pannable
//         maskColor="#111827"
//       />
//     </ReactFlow>
//   );
// };

// export default InfiniteFlow;
