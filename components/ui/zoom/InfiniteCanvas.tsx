// 'use client';

// import React, { useRef, useEffect } from 'react';
// import { ReactFlowInstance } from 'reactflow';

// type Props = {
//   instance: ReactFlowInstance | null;
// };

// const InfiniteCanvas: React.FC<Props> = ({ instance }) => {
//   const containerRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (!containerRef.current || !instance) return;

//     const container = containerRef.current;
//     let isDragging = false;
//     let startX = 0;
//     let startY = 0;
//     let panX = 0;
//     let panY = 0;

//     const onMouseDown = (e: MouseEvent) => {
//       isDragging = true;
//       startX = e.clientX - panX;
//       startY = e.clientY - panY;
//     };

//     const onMouseMove = (e: MouseEvent) => {
//       if (!isDragging) return;
//       panX = e.clientX - startX;
//       panY = e.clientY - startY;
//       instance.setViewport({ x: panX, y: panY, zoom: instance.getZoom() });
//     };

//     const onMouseUp = () => {
//       isDragging = false;
//     };

//     const onWheel = (e: WheelEvent) => {
//       e.preventDefault();
//       const zoomDelta = e.deltaY < 0 ? 0.1 : -0.1;
//       let newZoom = instance.getZoom() + zoomDelta;
//       if (newZoom < 0.05) newZoom = 0.05;
//       if (newZoom > 4) newZoom = 4;

//       instance.setZoom(newZoom, { duration: 100 });
//     };

//     container.addEventListener('mousedown', onMouseDown);
//     container.addEventListener('mousemove', onMouseMove);
//     window.addEventListener('mouseup', onMouseUp);
//     container.addEventListener('wheel', onWheel, { passive: false });

//     return () => {
//       container.removeEventListener('mousedown', onMouseDown);
//       container.removeEventListener('mousemove', onMouseMove);
//       window.removeEventListener('mouseup', onMouseUp);
//       container.removeEventListener('wheel', onWheel);
//     };
//   }, [instance]);

//   return (
//     <div
//       ref={containerRef}
//       className="w-full h-full bg-gray-950"
//       style={{ cursor: 'grab', overflow: 'hidden' }}
//     >
//       {/* Your ReactFlow component will be rendered inside this div */}
//     </div>
//   );
// };

// export default InfiniteCanvas;
