'use client';

import React, { useEffect, useState } from 'react';
import { useEventStore } from '@/lib/store';
import { Ruler, Empire } from '@/lib/types';
import { neon } from '@neondatabase/serverless';
import clsx from 'clsx';

const sql = neon(process.env.NEXT_PUBLIC_DATABASE_URL!);

const rulerColors = [
  'bg-red-500', 'bg-amber-500', 'bg-yellow-500', 'bg-green-500', 
  'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 
  'bg-teal-500', 'bg-cyan-500'
];
const rulerColorMap: Record<string, string> = {};
const getRulerColor = (rulerName: string) => {
  if (!rulerColorMap[rulerName]) {
    rulerColorMap[rulerName] = rulerColors[Math.floor(Math.random() * rulerColors.length)];
  }
  return rulerColorMap[rulerName];
};

const DetailPanel: React.FC = () => {
  const { selectedRuler, selectedEmpire, setSelectedRuler, setSelectedEmpire } = useEventStore();
  const selectedNode = selectedRuler ?? selectedEmpire ?? null;

  const [empireDetails, setEmpireDetails] = useState<Empire | null>(null);
  const [rulers, setRulers] = useState<Ruler[]>([]);
  const [expandedRulers, setExpandedRulers] = useState<Record<string, boolean>>({});

  const isEmpireNode = (node: any): node is Empire => node && !('empire_id' in node) && 'start_year' in node;
  const isRulerNode = (node: any): node is Ruler => node && 'empire_id' in node;

useEffect(() => {
  async function fetchData() {
    if (!selectedNode) {
      setEmpireDetails(null);
      setRulers([]);
      setExpandedRulers({});
      return;
    }

    let empireId: string | null = null;

    // Determine which empire to fetch
    if (isEmpireNode(selectedNode)) {
      empireId = selectedNode.id;
    } else if (isRulerNode(selectedNode)) {
      empireId = selectedNode.empire_id;
    }

    // Fetch empire details
    if (empireId) {
      try {
        const empireRows: Record<string, any>[] = await sql`
          SELECT *
          FROM empires
          WHERE id = ${empireId}
          LIMIT 1
        `;
        if (empireRows.length > 0) {
          const e = empireRows[0];
          setEmpireDetails({
            id: e.id,
            name: e.name,
            start_year: e.start_year,
            end_year: e.end_year ?? undefined,
            description: e.description ?? undefined,
            region: e.region ?? undefined,
          });
        } else {
          setEmpireDetails(null);
        }
      } catch (err) {
        console.error('❌ Error fetching empire:', err);
        setEmpireDetails(null);
      }
    }

    // Fetch rulers if needed
    if (isEmpireNode(selectedNode)) {
      try {
        const rulerRows: Record<string, any>[] = await sql`
          SELECT *
          FROM rulers
          WHERE empire_id = ${selectedNode.id}
          ORDER BY start_year
        `;
        const rulersData = rulerRows.map(r => ({
          id: r.id,
          empire_id: r.empire_id,
          name: r.name,
          start_year: r.start_year,
          end_year: r.end_year ?? undefined,
          significance: r.significance,
          summary: r.summary,
          details: r.details,
          connections: r.connections ?? {},
        }));
        setRulers(rulersData);

        // Initially collapse all rulers
        const initialExpanded: Record<string, boolean> = {};
        rulersData.forEach(r => (initialExpanded[r.id] = false));
        setExpandedRulers(initialExpanded);
      } catch (err) {
        console.error('❌ Error fetching rulers:', err);
        setRulers([]);
        setExpandedRulers({});
      }
    } else if (isRulerNode(selectedNode)) {
      // Only show the selected ruler
      setRulers([selectedNode]);
      setExpandedRulers({ [selectedNode.id]: true });
    }
  }

  fetchData();
}, [selectedNode]);


  if (!selectedNode) return null;

  const panelClasses = clsx(
    'absolute top-0 right-0 h-full max-w-md w-full bg-gray-950 text-white shadow-2xl p-6 overflow-hidden transition-transform duration-500 ease-in-out',
    selectedNode ? 'translate-x-0' : 'translate-x-full'
  );

  const empireStart = empireDetails?.start_year ?? 0;
  const empireEnd = empireDetails?.end_year ?? new Date().getFullYear();
  const empireDuration = empireEnd - empireStart || 1;

  const toggleRuler = (id: string) => {
    setExpandedRulers(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className={panelClasses}>
      <button
  onClick={() => { setSelectedRuler(null); setSelectedEmpire(null); }}
  className="absolute top-2 right-2 text-gray-400 hover:text-white transition-colors z-50"
  aria-label="Close panel"
>
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
</button>

      {/* Sticky Empire Header */}
      <div className="sticky top-0 bg-gray-950 z-20 py-4">
        <h2 className="text-3xl font-bold text-amber-400">{empireDetails?.name || selectedNode.name}</h2>
        <p className="text-gray-400 font-medium">{empireStart} - {empireEnd ?? 'Present'}</p>
      </div>

      {/* Scrollable content */}
      <div className="overflow-y-auto max-h-[calc(100vh-5rem)] space-y-6 pt-4">
        {empireDetails && (
          <div className="bg-gray-900 p-6 rounded-lg border border-gray-700 shadow space-y-4">
            <p className="text-gray-400"><strong>Region:</strong> {empireDetails.region || 'Unknown'}</p>
            <p className="text-gray-400"><strong>Description:</strong> {empireDetails.description || 'No description available.'}</p>

            {/* Timeline Bar with Rulers */}
            <div className="relative w-full h-6 bg-gray-700 rounded mt-4 overflow-hidden">
              {rulers.map(r => {
  const startPercent = ((r.start_year - empireStart) / empireDuration) * 100;
  const endYear = r.end_year ?? empireEnd;
  const widthPercent = ((endYear - r.start_year) / empireDuration) * 100;
  const color = getRulerColor(r.name);

  return (
    <div
      key={r.id}
      className={clsx('absolute h-6 rounded cursor-pointer', color, selectedRuler?.id === r.id && 'ring-2 ring-amber-400')}
      style={{ left: `${startPercent}%`, width: `${widthPercent}%` }}
      onClick={() => setSelectedRuler(r)}
      title={`${r.name}: ${r.start_year} - ${r.end_year ?? 'Present'}`}
    >
      {/* Optional hover card for more info */}
      <div className="absolute left-1/2 -translate-x-1/2 -translate-y-full w-56 bg-gray-800 border border-gray-600 rounded shadow-lg p-2 text-xs z-10
                      opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 ease-in-out">
        <p className="font-semibold text-amber-400">{r.name}</p>
        <p>{r.start_year} - {r.end_year ?? 'Present'}</p>
        <p className="text-gray-300 truncate">{r.summary || 'No summary'}</p>
        <p className="text-gray-300 truncate">Significance: {r.significance ?? 0}/10</p>
      </div>
    </div>
  );
})}
            </div>
          </div>
        )}

        {/* Ruler List */}
        {rulers.length > 0 && (
          <div className="space-y-4">
            {rulers.map(r => (
              <div key={r.id} className="bg-gray-900 border border-gray-700 rounded-lg shadow">
                <button
                  onClick={() => toggleRuler(r.id)}
                  className="w-full text-left p-4 flex justify-between items-center"
                >
                  <span className="font-semibold">{r.name}</span>
                  <span className="text-gray-400">{expandedRulers[r.id] ? '−' : '+'}</span>
                </button>
                {expandedRulers[r.id] && (
                  <div className="p-4 space-y-2 border-t border-gray-700">
                    <p className="text-gray-400">{r.start_year} - {r.end_year ?? 'Present'}</p>
                    {r.summary && <p className="text-gray-300">{r.summary}</p>}
                    {r.details && <p className="text-gray-300">{r.details}</p>}
                    <p className="text-gray-400">Significance: {r.significance ?? 0}/10</p>
                    {r.connections?.parent && <p className="text-gray-400">Predecessor: {r.connections.parent}</p>}
                    {Array.isArray(r.connections?.leadsTo) && r.connections.leadsTo.length > 0 && (
                      <p className="text-gray-400">Leads To: {r.connections.leadsTo.join(', ')}</p>
                    )}
                    {Array.isArray(r.connections?.influences) && r.connections.influences.length > 0 && (
                      <p className="text-gray-400">Influenced By: {r.connections.influences.join(', ')}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};

export default DetailPanel;
