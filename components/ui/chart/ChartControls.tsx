'use client';

import React from 'react';
import type { ReactFlowInstance, Node } from 'reactflow';
import clsx from 'clsx';

type Props = {
  instance: ReactFlowInstance | null;
  year: number;
  setYear: (y: number) => void;
};

const ChartControls: React.FC<Props> = ({ instance, year, setYear }) => {

  const resetView = () => {
  if (!instance) return;

  const nodes = instance.getNodes();
  if (!nodes.length) return;

  // Filter nodes you want to fit (e.g., empire nodes)
  const empireNodes = nodes.filter(n => n.data && !('empire_id' in n.data));

  if (empireNodes.length > 0) {
    // Fit only these nodes
    instance.fitView({
      nodes: empireNodes,
      padding: 0.2, // adjust padding as needed
      maxZoom: 1.5, // prevent zooming in too much
      duration: 500,
    });
  } else {
    // fallback: fit all nodes
    instance.fitView({ padding: 0.2, maxZoom: 1.5, duration: 500 });
  }
};


  return (
<div className={clsx(
  'absolute bottom-12 left-6 z-50 pointer-events-auto flex flex-col gap-4',
  'bg-gray-900/80 p-5 rounded-2xl shadow-2xl backdrop-blur-md border border-gray-700 transition-all'
)}>
  {/* Zoom + Reset Controls */}
  <div className="flex gap-3 justify-center">
    <button
      onClick={() => instance?.zoomIn?.()}
      className="w-12 h-12 flex items-center justify-center bg-gray-800 hover:bg-amber-500 text-white rounded-full shadow-lg transition-all transform hover:scale-110"
      title="Zoom In"
    >+</button>
    <button
      onClick={() => instance?.zoomOut?.()}
      className="w-12 h-12 flex items-center justify-center bg-gray-800 hover:bg-amber-500 text-white rounded-full shadow-lg transition-all transform hover:scale-110"
      title="Zoom Out"
    >−</button>
    <button
      onClick={resetView}
      className="w-12 h-12 flex items-center justify-center bg-gray-800 hover:bg-amber-500 text-white rounded-full shadow-lg transition-all transform hover:scale-110"
      title="Reset View"
    >
      ⟳
    </button>
  </div>

  {/* Year Filter Slider */}
  <div className="flex flex-col mt-3 gap-2">
    <div className="flex justify-between items-center mb-1">
      <p className="text-xs text-gray-400 font-medium">Filter by year</p>
      <p className="text-sm text-amber-400 font-semibold">{year}</p>
    </div>
    <input
      type="range"
      min={-1000}
      max={2025}
      step={50}
      value={year}
      onChange={(e) => setYear(Number(e.target.value))}
      className="w-64 h-2 rounded-full accent-amber-500 cursor-pointer hover:accent-amber-400 transition-all"
    />
    <div className="flex justify-between text-gray-500 text-xs mt-1">
      <span>-1000</span>
      <span>2025</span>
    </div>
  </div>
</div>

  );
};

export default ChartControls;
