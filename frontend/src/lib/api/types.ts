export interface Region {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRegionDto {
  name: string;
  description?: string;
}

export interface UpdateRegionDto {
  name?: string;
  description?: string;
}

export enum AnchorStatus {
  DRAFT = 'draft',
  ROUGH_SKETCHES = 'rough_sketches',
  FUNNEL_ROUND_1 = 'funnel_round_1',
  FUNNEL_ROUND_2 = 'funnel_round_2',
  FUNNEL_ROUND_3 = 'funnel_round_3',
  FUNNEL_ROUND_4 = 'funnel_round_4',
  VARIANT_MATRIX = 'variant_matrix',
  VARIANT_GENERATION = 'variant_generation',
  PORTFOLIO_SELECTION = 'portfolio_selection',
  COMPLETE = 'complete',
}

export interface Anchor {
  id: string;
  code: string;
  name: string;
  regionId: string;
  baseNarrative: string;
  loreConstants: Record<string, any>;
  geographyConstants: Record<string, any>;
  materialConstants: Record<string, any>;
  moodAtmosphere: Record<string, any>;
  status: AnchorStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAnchorDto {
  code: string;
  name: string;
  regionId: string;
  baseNarrative?: string;
  loreConstants?: Record<string, any>;
  geographyConstants?: Record<string, any>;
  materialConstants?: Record<string, any>;
  moodAtmosphere?: Record<string, any>;
}

export interface UpdateAnchorDto {
  name?: string;
  baseNarrative?: string;
  loreConstants?: Record<string, any>;
  geographyConstants?: Record<string, any>;
  materialConstants?: Record<string, any>;
  moodAtmosphere?: Record<string, any>;
}

export interface Sketch {
  id: string;
  anchorId: string;
  imageUrl: string;
  phase: string;
  compositionCode?: string;
  lightCode?: string;
  paletteCode?: string;
  styleCode?: string;
  selectionStatus: 'pending' | 'selected' | 'rejected';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSketchDto {
  anchorId: string;
  imageUrl: string;
  phase: string;
}

export interface UpdateSketchDto {
  compositionCode?: string;
  lightCode?: string;
  paletteCode?: string;
  styleCode?: string;
  selectionStatus?: 'pending' | 'selected' | 'rejected';
  notes?: string;
}

export interface SketchFilters {
  phase?: string;
  compositionCodes?: string[];
  lightCodes?: string[];
  paletteCodes?: string[];
  styleCodes?: string[];
  selectionStatus?: 'selected' | 'rejected' | 'pending';
}

// Funnel types
export interface FunnelState {
  anchorId: string;
  currentRound: 1 | 2 | 3 | 4;
  round1Selections: string[]; // Composition codes
  round2Selections: Record<string, string[]>; // Composition → Light codes
  round3Selections: Record<string, string[]>; // "C#_L#" → Palette codes
  round4Selections: string[]; // Final sketch IDs
  progressMetrics: FunnelProgress;
}

export interface FunnelProgress {
  currentRound: number;
  round1Complete: boolean;
  round2Complete: boolean;
  round3Complete: boolean;
  round4Complete: boolean;
  totalSketchesGenerated: number;
  finalVariantsSelected: number;
}

export interface GroupedSketches {
  groupBy: 'composition' | 'light' | 'palette' | 'style';
  groups: SketchGroup[];
}

export interface SketchGroup {
  code: string; // e.g., "C1", "L3", "P5", "S7"
  label: string; // e.g., "Aerial View", "Morning Light"
  sketches: Sketch[];
  selectedCount: number;
  totalCount: number;
}

export interface GenerationJob {
  jobId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  progress: number; // 0-100
  totalSketches: number;
  completedSketches: number;
  errorMessage?: string;
}
