'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Empire, FlowPosition } from '@/lib/types';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.NEXT_PUBLIC_DATABASE_URL!);

interface EmpireNodeEditorProps {
  position: FlowPosition;
  editingNode?: Empire | null; // null for adding new empire
  onClose: () => void;
  addNode?: (empire: Empire) => void;  // optional for creating new empire
  editNode?: (empire: Empire) => void; // optional for editing
}

const NODE_WIDTH = 340;
const NODE_HEIGHT = 400;

const EmpireNodeEditor: React.FC<EmpireNodeEditorProps> = ({
  position,
  editingNode,
  onClose,
  addNode,
  editNode,
}) => {
  const [name, setName] = useState(editingNode?.name || '');
  const [description, setDescription] = useState(editingNode?.description || '');
  const [region, setRegion] = useState(editingNode?.region || '');
  const [startYear, setStartYear] = useState(editingNode?.start_year?.toString() || '');
  const [endYear, setEndYear] = useState(editingNode?.end_year?.toString() || '');
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateSize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (editorRef.current && !editorRef.current.contains(e.target as Node)) onClose();
    };
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  const left = position.x + NODE_WIDTH > windowSize.width ? windowSize.width - NODE_WIDTH - 10 : position.x;
  const top = position.y + NODE_HEIGHT > windowSize.height ? windowSize.height - NODE_HEIGHT - 10 : position.y;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const startYearNum = startYear ? parseInt(startYear) : null;
    const endYearNum = endYear ? parseInt(endYear) : null;

    if (editingNode && editNode) {
      // Edit existing empire
      try {
        const rows: Record<string, any>[] = await sql`
          UPDATE empires
          SET name = ${name}, description = ${description}, region = ${region},
              start_year = ${startYearNum}, end_year = ${endYearNum}
          WHERE id = ${editingNode.id}
          RETURNING *
        `;
        editNode(rows[0] as Empire);
        onClose();
      } catch (err) {
        console.error('❌ Error editing empire:', err);
      }
    } else if (!editingNode && addNode) {
      // Add new empire
      try {
        const rows: Record<string, any>[] = await sql`
          INSERT INTO empires (name, description, region, start_year, end_year)
          VALUES (${name}, ${description}, ${region}, ${startYearNum}, ${endYearNum})
          RETURNING *
        `;
        addNode(rows[0] as Empire);
        onClose();
      } catch (err) {
        console.error('❌ Error adding new empire:', err);
      }
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        ref={editorRef}
        className="absolute z-50 bg-gradient-to-br from-gray-900 to-gray-800 text-gray-100 border border-gray-700/70 rounded-2xl shadow-2xl p-4 backdrop-blur-sm"
        style={{ left, top, width: NODE_WIDTH, height: NODE_HEIGHT }}
        initial={{ opacity: 0, scale: 0.9, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
      >
        <h3 className="text-xl font-semibold mb-3 text-blue-400">
          {editingNode ? 'Edit Empire' : 'Add New Empire'}
        </h3>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 text-sm">
          <input
            type="text"
            placeholder="Empire Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="p-2 rounded-lg bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="text"
            placeholder="Region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="p-2 rounded-lg bg-gray-700/80 focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Start Year"
              value={startYear}
              onChange={(e) => setStartYear(e.target.value)}
              className="p-2 rounded-lg bg-gray-700/80 focus:ring-2 focus:ring-blue-500 w-1/2"
            />
            <input
              type="number"
              placeholder="End Year"
              value={endYear}
              onChange={(e) => setEndYear(e.target.value)}
              className="p-2 rounded-lg bg-gray-700/80 focus:ring-2 focus:ring-blue-500 w-1/2"
            />
          </div>
          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="p-2 rounded-lg bg-gray-700/80 h-24 resize-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="mt-2 bg-blue-600 hover:bg-blue-700 transition-all text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            {editingNode ? 'Save Changes' : 'Add Empire'}
          </button>
        </form>
      </motion.div>
    </AnimatePresence>
  );
};

export default EmpireNodeEditor;
