// Axis code configurations from docs/concept/

export interface AxisCode {
  code: string;
  label: string;
  description: string;
}

export const compositionCodes: AxisCode[] = [
  {
    code: 'C1',
    label: 'Distant Establishing',
    description: 'Extreme wide shot, vast landscape, massive scale, aerial perspective',
  },
  {
    code: 'C2',
    label: 'Environmental Mid-Range',
    description: 'Human-scale structures, readable spatial depth, lived-in atmosphere',
  },
  {
    code: 'C3',
    label: 'Intimate Human-Scale',
    description: 'Close to mid-range view, eye-level camera, personal atmosphere',
  },
  {
    code: 'C4',
    label: 'Vertical Emphasis',
    description: 'Towering structures, vertical framing, power and dread',
  },
  {
    code: 'C5',
    label: 'Horizontal Emphasis',
    description: 'Wide panorama, horizontal framing, travel and endurance',
  },
  {
    code: 'C6',
    label: 'Obstructed View',
    description: 'Partial concealment, obscured sightlines, mystery',
  },
  {
    code: 'C7',
    label: 'Aerial / Map-Like',
    description: 'Top-down view, cartographic clarity, atlas perspective',
  },
  {
    code: 'C8',
    label: 'Ruin-Focused',
    description: 'Decay and collapse, time-depth, archaeological perspective',
  },
];

export const lightCodes: AxisCode[] = [
  {
    code: 'L1',
    label: 'Early Morning',
    description: 'Dawn light, soft shadows, cool atmospheric haze',
  },
  {
    code: 'L2',
    label: 'High Noon',
    description: 'Harsh overhead sun, strong shadows, clarity',
  },
  {
    code: 'L3',
    label: 'Late Afternoon',
    description: 'Golden hour, warm directional light, long shadows',
  },
  {
    code: 'L4',
    label: 'Dusk',
    description: 'Fading light, dusky atmosphere, transitional mood',
  },
  {
    code: 'L5',
    label: 'Moonlight',
    description: 'Silvery illumination, deep shadows, nocturnal atmosphere',
  },
  {
    code: 'L6',
    label: 'Fire / Torchlight',
    description: 'Warm flickering light, dramatic shadows, intimate scale',
  },
  {
    code: 'L7',
    label: 'Overcast',
    description: 'Diffused light, soft shadows, muted atmosphere',
  },
  {
    code: 'L8',
    label: 'Storm Light',
    description: 'Dramatic contrast, turbulent atmosphere, threatening sky',
  },
];

export const paletteCodes: AxisCode[] = [
  {
    code: 'P1',
    label: 'Cold Northern',
    description: 'Slate grey, pine green, ice blue, stone',
  },
  {
    code: 'P2',
    label: 'Autumnal Decay',
    description: 'Rust, amber, faded ochre, weathered bronze',
  },
  {
    code: 'P3',
    label: 'Washed Desaturation',
    description: 'Low saturation, faded colors, parchment tones',
  },
  {
    code: 'P4',
    label: 'Warm–Cool Contrast',
    description: 'Candlelight against cold shadows, temperature tension',
  },
  {
    code: 'P5',
    label: 'Monochrome + Accent',
    description: 'Near-grayscale with single color accent',
  },
  {
    code: 'P6',
    label: 'Moss / Lichen / Rot',
    description: 'Organic decay, verdant growth on stone, biological takeover',
  },
  {
    code: 'P7',
    label: 'Ash / Soot',
    description: 'Charred remains, ash grey, burnt timber, volcanic',
  },
  {
    code: 'P8',
    label: 'Reclaimed Green',
    description: 'Nature reclaiming ruins, vibrant growth through cracks',
  },
];

export const styleCodes: AxisCode[] = [
  {
    code: 'S1',
    label: 'Loose Graphite',
    description: 'Gestural pencil work, tonal shading, sketch quality',
  },
  {
    code: 'S2',
    label: 'Ink Linework',
    description: 'Clean line art, hatching, pen and ink aesthetic',
  },
  {
    code: 'S3',
    label: 'Tonal Charcoal',
    description: 'Rich blacks, smudged tones, atmospheric depth',
  },
  {
    code: 'S4',
    label: 'Painterly Realism',
    description: 'Detailed brushwork, realistic rendering, fine art quality',
  },
  {
    code: 'S5',
    label: 'Atmospheric Impression',
    description: 'Loose brushwork, mood over detail, impressionistic',
  },
  {
    code: 'S6',
    label: 'Archaeological Diagram',
    description: 'Technical illustration, measured drawing, archaeological precision',
  },
  {
    code: 'S7',
    label: 'Cinematic Matte',
    description: 'Photorealistic, film-quality, cinematic lighting',
  },
  {
    code: 'S8',
    label: 'Storybook Illustration',
    description: 'Classic children\'s book aesthetic, warmth and narrative clarity',
  },
  {
    code: 'S9',
    label: 'Woodcut / Relief Logic',
    description: 'Bold shapes, limited tones, printmaking aesthetic',
  },
  {
    code: 'S10',
    label: 'Minimalist Silhouette',
    description: 'Pure shapes, high contrast, minimal detail',
  },
];

// Helper functions
export const getCompositionLabel = (code: string): string =>
  compositionCodes.find((c) => c.code === code)?.label ?? code;

export const getLightLabel = (code: string): string =>
  lightCodes.find((c) => c.code === code)?.label ?? code;

export const getPaletteLabel = (code: string): string =>
  paletteCodes.find((c) => c.code === code)?.label ?? code;

export const getStyleLabel = (code: string): string =>
  styleCodes.find((c) => c.code === code)?.label ?? code;

export const getCompositionDescription = (code: string): string =>
  compositionCodes.find((c) => c.code === code)?.description ?? '';

export const getLightDescription = (code: string): string =>
  lightCodes.find((c) => c.code === code)?.description ?? '';

export const getPaletteDescription = (code: string): string =>
  paletteCodes.find((c) => c.code === code)?.description ?? '';

export const getStyleDescription = (code: string): string =>
  styleCodes.find((c) => c.code === code)?.description ?? '';
