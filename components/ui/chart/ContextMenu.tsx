'use client';

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ruler, Empire } from '@/lib/types';

interface ContextMenuProps {
  x: number;
  y: number;
  node: Ruler | Empire | null;
  onAddEmpire?: (existingEmpire?: Empire | null) => void;
  onAddRuler?: (empire: Empire) => void;
  onEditNode?: (node: Ruler | Empire) => void;
  onDeleteNode?: (node: Ruler | Empire) => void;
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  node,
  onAddEmpire,
  onAddRuler,
  onEditNode,
  onDeleteNode,
  onClose,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Prevent overflow
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    const rect = menu.getBoundingClientRect();
    const offsetX =
      rect.right > window.innerWidth ? window.innerWidth - rect.right - 10 : 0;
    const offsetY =
      rect.bottom > window.innerHeight ? window.innerHeight - rect.bottom - 10 : 0;

    menu.style.left = `${x + offsetX}px`;
    menu.style.top = `${y + offsetY}px`;
  }, [x, y]);

  // Close on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) onClose();
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  const isEmpireNode = node && 'name' in node && !('empire_id' in node);

  const handleAddEmpire = () => {
    onAddEmpire?.(null);
    onClose();
  };

  const handleAddRuler = () => {
    if (isEmpireNode && node) {
      onAddRuler?.(node as Empire);
      onClose();
    }
  };

  const handleEdit = () => {
    if (node) onEditNode?.(node);
    onClose();
  };

  const handleDelete = () => {
    if (node) onDeleteNode?.(node);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        ref={menuRef}
        className="absolute z-50 bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/60 shadow-2xl rounded-xl p-2 min-w-[180px]"
        style={{ left: x, top: y }}
        initial={{ opacity: 0, scale: 0.9, y: -4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
      >
        {/* No node clicked → add new empire */}
        {!node && onAddEmpire && (
          <button
            className="w-full text-left px-3 py-2 text-sm text-gray-100 hover:bg-gray-700/70 rounded-lg transition-all"
            onClick={handleAddEmpire}
          >
            ➕ Add New Empire
          </button>
        )}

        {/* Empire node clicked → add ruler or edit empire */}
        {isEmpireNode && node && (
          <>
            <button
              className="w-full text-left px-3 py-2 text-sm text-gray-100 hover:bg-gray-700/70 rounded-lg transition-all"
              onClick={handleAddRuler}
            >
              ➕ Add Ruler for <span className="text-blue-400">{node.name}</span>
            </button>

            <button
              className="w-full text-left px-3 py-2 text-sm text-gray-200 hover:bg-gray-700/70 rounded-lg transition-all mt-1"
              onClick={handleEdit}
            >
              ✏️ Edit Empire
            </button>
          </>
        )}

        {/* Ruler node clicked → edit or delete */}
        {node && !isEmpireNode && (
          <>
            <button
              className="w-full text-left px-3 py-2 text-sm text-gray-200 hover:bg-gray-700/70 rounded-lg transition-all"
              onClick={handleEdit}
            >
              ✏️ Edit Ruler
            </button>

            <button
              className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-all mt-1"
              onClick={handleDelete}
            >
              🗑️ Delete Ruler
            </button>
          </>
        )}

        <div className="border-t border-gray-700/50 my-1" />

        <button
          className="w-full text-left px-3 py-2 text-sm text-gray-400 hover:bg-gray-700/50 rounded-lg transition-all"
          onClick={onClose}
        >
          ❌ Close Menu
        </button>
      </motion.div>
    </AnimatePresence>
  );
};

export default ContextMenu;
