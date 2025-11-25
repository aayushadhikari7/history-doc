// store.ts
import { create } from 'zustand';
import { Node, Edge } from 'reactflow';
import { Ruler, Empire } from './types';

interface EventStore {
  // Rulers
  rulers: Ruler[];
  selectedRuler: Ruler | null;

  // Empires
  empires: Empire[];
  selectedEmpire: Empire | null;

  // React Flow nodes and edges
  nodes: Node[];
  edges: Edge[];

  // --- Ruler actions ---
  setSelectedRuler: (ruler: Ruler | null) => void;
  addRuler: (ruler: Ruler, node: Node, edge?: Edge) => void;
  editRuler: (ruler: Ruler) => void;
  removeRuler: (id: string) => void;

  // --- Empire actions ---
  setSelectedEmpire: (empire: Empire | null) => void;
  addEmpire: (empire: Empire) => void;
  editEmpire: (empire: Empire) => void;
  removeEmpire: (id: string) => void;

  // --- Node/Edge setters ---
  setNodes: (updater: (nodes: Node[]) => Node[]) => void;
  setEdges: (updater: (edges: Edge[]) => Edge[]) => void;
}

export const useEventStore = create<EventStore>((set) => ({
  // Initial state
  rulers: [],
  selectedRuler: null,
  empires: [],
  selectedEmpire: null,
  nodes: [],
  edges: [],

  // --- Ruler setters ---
  setSelectedRuler: (ruler) => set({ selectedRuler: ruler }),
  addRuler: (ruler, node, edge) =>
    set((state) => ({
      rulers: [...state.rulers, ruler],
      nodes: [...state.nodes, node],
      edges: edge ? [...state.edges, edge] : state.edges,
    })),
  editRuler: (ruler) =>
    set((state) => ({
      rulers: state.rulers.map((r) => (r.id === ruler.id ? ruler : r)),
      selectedRuler:
        state.selectedRuler?.id === ruler.id ? ruler : state.selectedRuler,
    })),
  removeRuler: (id) =>
    set((state) => {
      const updatedRulers = state.rulers.filter((r) => r.id !== id);
      const updatedNodes = state.nodes.filter((n) => n.id !== id);
      const updatedEdges = state.edges.filter((e) => e.source !== id && e.target !== id);
      return {
        rulers: updatedRulers,
        nodes: updatedNodes,
        edges: updatedEdges,
        selectedRuler:
          state.selectedRuler?.id === id ? null : state.selectedRuler,
      };
    }),

  // --- Empire setters ---
  setSelectedEmpire: (empire) => set({ selectedEmpire: empire }),
  addEmpire: (empire) =>
    set((state) => ({
      empires: [...state.empires, empire],
      nodes: [
        ...state.nodes,
        { id: empire.id, type: 'event', data: empire, position: { x: 0, y: 0 } },
      ],
    })),
  editEmpire: (empire) =>
    set((state) => ({
      empires: state.empires.map((e) => (e.id === empire.id ? empire : e)),
      nodes: state.nodes.map((n) =>
        n.id === empire.id ? { ...n, data: empire } : n
      ),
      selectedEmpire:
        state.selectedEmpire?.id === empire.id ? empire : state.selectedEmpire,
    })),
  removeEmpire: (id) =>
    set((state) => ({
      empires: state.empires.filter((e) => e.id !== id),
      nodes: state.nodes.filter((n) => n.id !== id),
      edges: state.edges.filter((e) => e.source !== id && e.target !== id),
      selectedEmpire:
        state.selectedEmpire?.id === id ? null : state.selectedEmpire,
    })),

  // --- Node/Edge setters ---
  setNodes: (updater) => set((state) => ({ nodes: updater(state.nodes) })),
  setEdges: (updater) => set((state) => ({ edges: updater(state.edges) })),
}));
