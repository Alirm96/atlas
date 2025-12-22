export interface Region {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface CreateRegionDto {
  name: string;
  description: string;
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
  region_id: string;
  name: string;
  status: AnchorStatus;
  lore_identity: string;
  geographic_truth: string;
  scale_relationships: string;
  material_logic: string;
  base_narrative: string;
  created_at: string;
  updated_at: string;
}

export interface CreateAnchorDto {
  region_id: string;
  name: string;
  lore_identity: string;
  geographic_truth: string;
  scale_relationships: string;
  material_logic: string;
  base_narrative?: string;
}

export interface UpdateAnchorDto {
  name?: string;
  lore_identity?: string;
  geographic_truth?: string;
  scale_relationships?: string;
  material_logic?: string;
  base_narrative?: string;
}
