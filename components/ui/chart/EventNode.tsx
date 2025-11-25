'use client';

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { useEventStore } from '@/lib/store';
import { Ruler, Empire } from '@/lib/types';
import clsx from 'clsx';

// Significance color
const significanceColor = (sig?: number) => {
  if (sig === undefined) return 'bg-gray-500';
  if (sig >= 9) return 'bg-red-500';
  if (sig >= 7) return 'bg-amber-500';
  if (sig >= 5) return 'bg-yellow-500';
  return 'bg-gray-500';
};

// Expanded color palette

const empireColors = [
  'bg-red-500','bg-pink-500','bg-rose-400','bg-amber-500','bg-yellow-400',
  'bg-lime-500','bg-green-400','bg-emerald-500','bg-teal-400','bg-cyan-500',
  'bg-sky-400','bg-blue-500','bg-indigo-400','bg-violet-500','bg-purple-400',
  'bg-fuchsia-500','bg-pink-400','bg-orange-500','bg-rose-300','bg-lime-400',
  'bg-green-500','bg-teal-500','bg-cyan-400','bg-sky-500','bg-blue-400',
  'bg-indigo-500','bg-violet-400','bg-purple-500','bg-fuchsia-400','bg-pink-300',
  'bg-amber-400','bg-yellow-300','bg-orange-400','bg-red-400','bg-rose-200'
];

const usedEmpireColors = new Set<string>();
const empireColorMap: Record<string, string> = {};

const getEmpireColor = (empire?: string) => {
  if (!empire) return 'bg-gray-400';

  if (!empireColorMap[empire]) {
    // Pick a random unused color
    const availableColors = empireColors.filter(c => !usedEmpireColors.has(c));
    let color: string;
    if (availableColors.length > 0) {
      color = availableColors[Math.floor(Math.random() * availableColors.length)];
      usedEmpireColors.add(color);
    } else {
      // If all colors used, pick any random color
      color = empireColors[Math.floor(Math.random() * empireColors.length)];
    }
    empireColorMap[empire] = color;
  }

  return empireColorMap[empire];
};


type NodeData = Ruler | Empire;

const EventNode = memo(({ data, selected }: NodeProps<NodeData>) => {
  const { setSelectedRuler, setSelectedEmpire } = useEventStore();
  const isRuler = (d: NodeData): d is Ruler => 'empire_id' in d;

  const nodeWidth = isRuler(data) ? 300 + ((data.significance ?? 0) * 5) : 350;
  const bgColor = isRuler(data) ? 'bg-gray-800' : 'bg-gray-900';
  const sigColor = isRuler(data) ? significanceColor(data.significance) : 'bg-blue-400';
  const empireColor = isRuler(data) ? getEmpireColor(data.empireName) : getEmpireColor((data as Empire).name);

  // Timeline
  const empireStart = data.start_year ?? 0;
  const empireEnd = data.end_year ?? new Date().getFullYear();
  const empireDuration = empireEnd - empireStart || 1;

  let rulerStartPercent = 0;
  let rulerWidthPercent = 100;
  if (isRuler(data)) {
    const rulerStart = data.start_year ?? empireStart;
    const rulerEnd = data.end_year ?? new Date().getFullYear();
    rulerStartPercent = ((rulerStart - empireStart) / empireDuration) * 100;
    rulerWidthPercent = ((rulerEnd - rulerStart) / empireDuration) * 100;
  }

  return (
    <div
      onClick={() => {
        if (isRuler(data)) {
          setSelectedRuler(data);
          setSelectedEmpire(null);
        } else {
          setSelectedEmpire(data);
          setSelectedRuler(null);
        }
      }}
      className={clsx(
        'rounded-lg p-4 text-white shadow-lg border transition-all duration-200 cursor-pointer flex flex-col justify-between hover:ring-1 hover:ring-amber-400',
        bgColor,
        selected && 'ring-2 ring-amber-400'
      )}
      style={{ width: nodeWidth }}
    >
      {/* Handles */}
      <Handle type="target" position={Position.Left} className="!w-3 !h-3 !-left-2 !bg-gray-500 !border-gray-900" />
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !-top-2 !bg-gray-500 !border-gray-900" />
      <Handle type="source" position={Position.Right} className="!w-3 !h-3 !-right-2 !bg-gray-500 !border-gray-900" />
      <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !-bottom-2 !bg-gray-500 !border-gray-900" />

      {/* Header */}
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="text-lg font-bold truncate">{data.name}</h3>
          <div className="text-xs text-gray-400 mt-1">{data.start_year} - {data.end_year ?? 'Present'}</div>
        </div>
        {isRuler(data) && (
          <div className={`w-4 h-4 rounded-full ${sigColor}`} title={`Significance: ${data.significance ?? 0}/10`} />
        )}
      </div>

      {/* Timeline */}
      <div className="w-full h-3 bg-gray-700 rounded-full relative overflow-hidden mb-2">
        {isRuler(data) ? (
          <div
            className={clsx(empireColor, 'absolute h-3 rounded-full')}
            style={{ left: `${rulerStartPercent}%`, width: `${rulerWidthPercent}%` }}
            title={`${data.start_year} - ${data.end_year ?? 'Present'}`}
          />
        ) : (
          <div className={`${empireColor} h-3 w-full rounded-full`} />
        )}
      </div>

      {/* Footer */}
      {isRuler(data) ? (
        <div className="flex justify-between items-center text-xs text-gray-400">
          <span>{data.empireName}</span>
          <span>Sig: {data.significance ?? 0}/10</span>
        </div>
      ) : (
        <div className="text-xs text-gray-400 flex items-center gap-2">
          <span>Empire Node</span>
          <div className={`w-3 h-3 rounded-full ${empireColor}`} />
        </div>
      )}
    </div>
  );
});

EventNode.displayName = 'EventNode';
export default EventNode;
