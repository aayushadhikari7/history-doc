export interface Empire {
  id: string;
  name: string;
  description?: string;
  region?: string;
  start_year?: number;
  end_year?: number;
}

export interface Ruler {
  id: string;
  empire_id: string;
  empireName?: string;
  name: string;
  start_year: number;
  end_year?: number;
  significance?: number;
  summary?: string;
  details?: string;
  connections?: {
    parent?: string;
    influences?: string[];
    leadsTo?: string[];
  };
}

// Alias for ReactFlow nodes
export type HistoricalEvent = Ruler;

// Flow position for NodeEditor & ContextMenu
export interface FlowPosition {
  x: number;      // screen X
  y: number;      // screen Y
  flowX: number;  // ReactFlow coords
  flowY: number;
}
