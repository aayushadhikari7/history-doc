// 'use client';

// import React, { useEffect, useState, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Ruler, FlowPosition } from '@/lib/types';
// import { neon } from '@neondatabase/serverless';

// const sql = neon(process.env.NEXT_PUBLIC_DATABASE_URL!);

// interface Empire {
//   id: string;
//   name: string;
// }

// interface NodeEditorProps {
//   rfInstance: any;
//   position: FlowPosition;
//   editingNode?: Ruler | null;
//   parentNode?: Ruler | null;
//   onClose: () => void;
//   addNode: (ruler: Ruler, empire?: Empire) => void;
//   editNode: (ruler: Ruler) => void;
//   removeNode?: (id: string) => void;
// }

// const NODE_WIDTH = 340;
// const NODE_HEIGHT = 440;

// const NodeEditor: React.FC<NodeEditorProps> = ({
//   rfInstance,
//   position,
//   editingNode = null,
//   parentNode = null,
//   onClose,
//   addNode,
//   editNode,
//   removeNode,
// }) => {
//   const isAddingChildNode = !editingNode && !!parentNode;

//   const initialName = isAddingChildNode
//     ? `${parentNode.empireName || 'New'} : `
//     : editingNode?.name || '';

//   const initialStartYear = isAddingChildNode
//     ? parentNode.start_year.toString()
//     : editingNode?.start_year.toString() || '';
//   const initialEndYear = isAddingChildNode
//     ? parentNode.end_year?.toString() || ''
//     : editingNode?.end_year?.toString() || '';

//   const [name, setName] = useState(initialName);
//   const [summary, setSummary] = useState(editingNode?.summary || '');
//   const [details, setDetails] = useState(editingNode?.details || '');
//   const [significance, setSignificance] = useState(editingNode?.significance?.toString() || '0');
//   const [empireId, setEmpireId] = useState(
//     isAddingChildNode ? parentNode.empire_id || '' : editingNode?.empire_id || ''
//   );
//   const [startYear, setStartYear] = useState(initialStartYear);
//   const [endYear, setEndYear] = useState(initialEndYear);
//   const [empires, setEmpires] = useState<Empire[]>([]);
//   const [newEmpireName, setNewEmpireName] = useState('');
//   const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

//   const isAddingNewEmpire = empireId === 'new';
//   const parentStartYear = parentNode?.start_year;
//   const parentEndYear = parentNode?.end_year;

//   // Ref for click outside close
//   const editorRef = useRef<HTMLDivElement>(null);

//   // Track window size
//   useEffect(() => {
//     const updateSize = () =>
//       setWindowSize({ width: window.innerWidth, height: window.innerHeight });
//     updateSize();
//     window.addEventListener('resize', updateSize);
//     return () => window.removeEventListener('resize', updateSize);
//   }, []);

//   // Fetch empires
//   useEffect(() => {
//     async function fetchEmpires() {
//       try {
//         const rows: Record<string, any>[] =
//           await sql`SELECT id, name FROM empires ORDER BY name ASC`;
//         setEmpires(rows.map((r) => ({ id: r.id, name: r.name })));
//       } catch (err) {
//         console.error('❌ Error fetching empires:', err);
//       }
//     }
//     fetchEmpires();
//   }, []);

//   // Close on outside click or ESC
//   useEffect(() => {
//     const handleClickOutside = (e: MouseEvent) => {
//       if (editorRef.current && !editorRef.current.contains(e.target as Node)) onClose();
//     };
//     const handleEsc = (e: KeyboardEvent) => {
//       if (e.key === 'Escape') onClose();
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     document.addEventListener('keydown', handleEsc);
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside);
//       document.removeEventListener('keydown', handleEsc);
//     };
//   }, [onClose]);

//   // Prevent clipping
//   const left =
//     position.x + NODE_WIDTH > windowSize.width
//       ? windowSize.width - NODE_WIDTH - 10
//       : position.x;
//   const top =
//     position.y + NODE_HEIGHT > windowSize.height
//       ? windowSize.height - NODE_HEIGHT - 10
//       : position.y;

//   const isStartYearValid =
//     !isAddingChildNode ||
//     !parentStartYear ||
//     Number(startYear) >= parentStartYear;
//   const isEndYearValid =
//     !isAddingChildNode ||
//     !parentEndYear ||
//     endYear === '' ||
//     Number(endYear) <= parentEndYear;

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!isStartYearValid || !isEndYearValid) {
//       alert("The start and end years must be within the parent's range.");
//       return;
//     }

//     try {
//       let empire: Empire | undefined;

//       if (!empireId && newEmpireName.trim()) {
//         const empireRows: Record<string, any>[] =
//           await sql`INSERT INTO empires (name) VALUES (${newEmpireName}) RETURNING *`;
//         empire = { id: empireRows[0].id, name: empireRows[0].name };
//       } else if (empireId) {
//         empire = empires.find((e) => e.id === empireId);
//       }

//       if (editingNode) {
//         const rows: Record<string, any>[] = await sql`
//           UPDATE rulers
//           SET name = ${name}, empire_id = ${empire?.id}, start_year = ${Number(
//           startYear
//         )}, end_year = ${endYear ? Number(endYear) : null}, summary = ${summary}, details = ${details}, significance = ${Number(
//           significance
//         )}
//           WHERE id = ${editingNode.id}
//           RETURNING *
//         `;

//         const updatedRuler: Ruler = {
//           id: rows[0].id,
//           empire_id: rows[0].empire_id,
//           empireName: empire?.name || '',
//           name: rows[0].name,
//           start_year: rows[0].start_year,
//           end_year: rows[0].end_year ?? undefined,
//           significance: rows[0].significance ?? 0,
//           summary: rows[0].summary ?? '',
//           details: rows[0].details ?? '',
//           connections: rows[0].connections ?? {},
//         };

//         editNode(updatedRuler);
//       } else {
//         const rows: Record<string, any>[] = await sql`
//           INSERT INTO rulers (name, empire_id, start_year, end_year, summary, details, significance)
//           VALUES (${name}, ${empire?.id}, ${Number(startYear)}, ${
//           endYear ? Number(endYear) : null
//         }, ${summary}, ${details}, ${Number(significance)})
//           RETURNING *
//         `;

//         const newRuler: Ruler = {
//           id: rows[0].id,
//           empire_id: rows[0].empire_id,
//           empireName: empire?.name || '',
//           name: rows[0].name,
//           start_year: rows[0].start_year,
//           end_year: rows[0].end_year ?? undefined,
//           significance: rows[0].significance ?? 0,
//           summary: rows[0].summary ?? '',
//           details: rows[0].details ?? '',
//           connections: rows[0].connections ?? {},
//         };

//         addNode(newRuler, empire);
//       }

//       onClose();
//     } catch (err) {
//       console.error('❌ Error adding/editing ruler:', err);
//     }
//   };

//   const handleDelete = async () => {
//     if (!editingNode) return;
//     try {
//       await sql`DELETE FROM rulers WHERE id = ${editingNode.id}`;
//       removeNode?.(editingNode.id);
//       onClose();
//     } catch (err) {
//       console.error('❌ Error deleting ruler:', err);
//     }
//   };

//   return (
//     <AnimatePresence>
//       <motion.div
//         ref={editorRef}
//         className="absolute z-50 bg-gradient-to-br from-gray-900 to-gray-800 text-gray-100 border border-gray-700/70 rounded-2xl shadow-2xl p-4 backdrop-blur-sm"
//         style={{
//           left,
//           top,
//           width: NODE_WIDTH,
//           height: NODE_HEIGHT,
//           overflowY: 'auto',
//         }}
//         initial={{ opacity: 0, scale: 0.9, y: -10 }}
//         animate={{ opacity: 1, scale: 1, y: 0 }}
//         exit={{ opacity: 0, scale: 0.9 }}
//         transition={{ duration: 0.15, ease: 'easeOut' }}
//       >
//         <h3 className="text-xl font-semibold mb-3 text-blue-400">
//           {editingNode
//             ? 'Edit Ruler'
//             : isAddingChildNode
//             ? `Add Ruler for ${parentNode.name}`
//             : 'Add New Ruler'}
//         </h3>

//         <form
//           onSubmit={handleSubmit}
//           className="flex flex-col gap-2 text-sm overflow-y-auto"
//         >
//           <input
//             type="text"
//             placeholder="Ruler Name"
//             value={name}
//             onChange={(e) => setName(e.target.value)}
//             className="p-2 rounded-lg bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-blue-500"
//             required
//           />

//           <div className="flex gap-2">
//             <input
//               type="number"
//               placeholder="Start Year"
//               value={startYear}
//               onChange={(e) => setStartYear(e.target.value)}
//               className={`flex-1 p-2 rounded-lg bg-gray-700/80 focus:ring-2 focus:ring-blue-500 ${
//                 !isStartYearValid ? 'border-2 border-red-500' : ''
//               }`}
//               min={isAddingChildNode ? parentStartYear : undefined}
//               max={isAddingChildNode ? parentEndYear : undefined}
//               required
//             />
//             <input
//               type="number"
//               placeholder="End Year"
//               value={endYear}
//               onChange={(e) => setEndYear(e.target.value)}
//               className={`flex-1 p-2 rounded-lg bg-gray-700/80 focus:ring-2 focus:ring-blue-500 ${
//                 !isEndYearValid ? 'border-2 border-red-500' : ''
//               }`}
//               min={isAddingChildNode ? parentStartYear : undefined}
//               max={isAddingChildNode ? parentEndYear : undefined}
//             />
//           </div>

//           <textarea
//             placeholder="Summary"
//             value={summary}
//             onChange={(e) => setSummary(e.target.value)}
//             className="p-2 rounded-lg bg-gray-700/80 h-16 resize-none focus:ring-2 focus:ring-blue-500"
//           />
//           <textarea
//             placeholder="Details"
//             value={details}
//             onChange={(e) => setDetails(e.target.value)}
//             className="p-2 rounded-lg bg-gray-700/80 h-20 resize-none focus:ring-2 focus:ring-blue-500"
//           />
//           <input
//             type="number"
//             placeholder="Significance"
//             value={significance}
//             onChange={(e) => setSignificance(e.target.value)}
//             className="p-2 rounded-lg bg-gray-700/80 focus:ring-2 focus:ring-blue-500"
//           />

//           <select
//             value={empireId}
//             onChange={(e) => setEmpireId(e.target.value)}
//             className="p-2 rounded-lg bg-gray-700/80 focus:ring-2 focus:ring-blue-500"
//             disabled={isAddingChildNode}
//           >
//             <option value="">Select Empire</option>
//             {empires.map((e) => (
//               <option key={e.id} value={e.id}>
//                 {e.name}
//               </option>
//             ))}
//             {!isAddingChildNode && (
//               <option value="new">➕ Add New Empire</option>
//             )}
//           </select>

//           {isAddingNewEmpire && (
//             <input
//               type="text"
//               placeholder="New Empire Name"
//               value={newEmpireName}
//               onChange={(e) => setNewEmpireName(e.target.value)}
//               className="p-2 rounded-lg bg-gray-700/80 focus:ring-2 focus:ring-blue-500"
//               required
//             />
//           )}

//           <div className="flex justify-between mt-3">
//             <button
//               type="submit"
//               className="bg-blue-600 hover:bg-blue-700 transition-all text-white px-4 py-2 rounded-lg text-sm font-medium"
//               disabled={!isStartYearValid || !isEndYearValid}
//             >
//               {editingNode ? 'Save Changes' : 'Add Ruler'}
//             </button>

//             {editingNode && (
//               <button
//                 type="button"
//                 onClick={handleDelete}
//                 className="bg-red-600 hover:bg-red-700 transition-all px-4 py-2 rounded-lg text-sm font-medium"
//               >
//                 Delete
//               </button>
//             )}
//           </div>
//         </form>
//       </motion.div>
//     </AnimatePresence>
//   );
// };

// export default NodeEditor;
