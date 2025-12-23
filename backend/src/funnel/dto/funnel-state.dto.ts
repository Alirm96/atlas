/**
 * Represents the current state of the funnel for an anchor
 */
export class FunnelStateDto {
  anchorId: string;
  currentRound: 1 | 2 | 3 | 4;
  round1Selections: string[]; // Composition codes (C#)
  round2Selections: Record<string, string[]>; // Composition → Light codes
  round3Selections: Record<string, string[]>; // "C#_L#" → Palette codes
  round4Selections: string[]; // Final sketch IDs
  progressMetrics: FunnelProgressDto;
}

/**
 * Progress metrics for the funnel
 */
export class FunnelProgressDto {
  currentRound: number;
  round1Complete: boolean;
  round2Complete: boolean;
  round3Complete: boolean;
  round4Complete: boolean;
  totalSketchesGenerated: number;
  finalVariantsSelected: number;
}

/**
 * Grouped sketches by axis code
 */
export class GroupedSketchesDto {
  groupBy: 'composition' | 'light' | 'palette' | 'style';
  groups: SketchGroupDto[];
}

/**
 * A group of sketches sharing an axis code
 */
export class SketchGroupDto {
  code: string; // e.g., "C1", "L3", "P5", "S7"
  label: string; // e.g., "Aerial View", "Morning Light"
  sketches: any[]; // Sketch entities
  selectedCount: number;
  totalCount: number;
}
