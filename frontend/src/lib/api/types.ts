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
