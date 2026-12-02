import type {
  GeneratedStory,
  ImageBackdropKey,
  StoryInteractiveImage,
  SvgArtworkElement,
} from '../types/story';

export const PRESET_IMAGE_KEYS: Record<string, ImageBackdropKey> = {
  'science-photosynthesis': 'science_lab',
  'business-saas-metrics': 'business_prism',
  'history-railroad': 'historical_voyage',
  'moral-lantern': 'moral_lantern',
  'random-urban-trees': 'fictional_world',
  'educational-compound': 'visual_atlas',
};

export const PRESET_INTERACTIVE_IMAGES: Record<string, StoryInteractiveImage> = {
  'science-photosynthesis': {
    title: 'Inside the Sunlit Leaf: Photosynthesis Scene',
    caption: 'Solar rays, water droplets, and CO2 converging inside chlorophyll-rich leaves',
    narrativeMode: 'educational_concepts',
    backdropKey: 'science_lab',
    paletteId: 'botanical',
    skyGradient: ['#062C2B', '#0F4C5C'],
    gradients: [
      {
        id: 'sunBeamGrad',
        x1: '0%',
        y1: '0%',
        x2: '100%',
        y2: '100%',
        stops: [
          { offset: '0%', color: '#FDE047', opacity: 0.9 },
          { offset: '100%', color: '#F59E0B', opacity: 0.1 },
        ],
      },
      {
        id: 'leafBladeGrad',
        x1: '0%',
        y1: '0%',
        x2: '100%',
        y2: '80%',
        stops: [
          { offset: '0%', color: '#34D399', opacity: 0.95 },
          { offset: '100%', color: '#059669', opacity: 0.95 },
        ],
      },
    ],
    illustrationElements: [
      // Sky & sunbeams
      { kind: 'circle', layer: 'sky', cx: 130, cy: 105, r: 90, fill: '#FBBF24', opacity: 0.16 },
      { kind: 'circle', layer: 'sky', cx: 130, cy: 105, r: 46, fill: '#FDE047', opacity: 0.92 },
      { kind: 'polygon', layer: 'background', points: '165,85 520,210 470,295 140,145', fill: 'url(#sunBeamGrad)', opacity: 0.45 },
      { kind: 'polygon', layer: 'background', points: '175,120 430,335 375,380 125,155', fill: 'url(#sunBeamGrad)', opacity: 0.3 },
      // Soil & root base
      { kind: 'path', layer: 'background', d: 'M 0 430 Q 260 400 540 425 T 960 415 L 960 540 L 0 540 Z', fill: '#1C1917', opacity: 0.95 },
      { kind: 'path', layer: 'background', d: 'M 470 430 C 440 465, 390 485, 330 515 M 475 430 C 510 470, 560 495, 620 518 M 472 430 L 472 522', fill: 'none', stroke: '#78716C', strokeWidth: 5, opacity: 0.7 },
      // Rising H2O droplets
      { kind: 'path', layer: 'subject', d: 'M 250 385 C 264 405, 266 424, 250 428 C 234 424, 236 405, 250 385 Z', fill: '#38BDF8', opacity: 0.92 },
      { kind: 'path', layer: 'subject', d: 'M 310 345 C 322 363, 323 378, 310 382 C 297 378, 298 363, 310 345 Z', fill: '#60A5FA', opacity: 0.85 },
      // Central sunlit leaf cross-section
      { kind: 'path', layer: 'subject', d: 'M 472 435 L 472 300', fill: 'none', stroke: '#10B981', strokeWidth: 10, opacity: 0.95 },
      { kind: 'path', layer: 'subject', d: 'M 285 265 C 340 135, 610 115, 765 215 C 675 345, 425 365, 285 265 Z', fill: 'url(#leafBladeGrad)', stroke: '#6EE7B7', strokeWidth: 3 },
      // Leaf veins
      { kind: 'path', layer: 'subject', d: 'M 295 263 Q 515 245 745 218', fill: 'none', stroke: '#A7F3D0', strokeWidth: 4, opacity: 0.85 },
      { kind: 'path', layer: 'subject', d: 'M 420 250 Q 455 190 505 162 M 520 242 Q 560 185 615 166 M 445 250 Q 490 295 545 312 M 555 240 Q 600 282 650 292', fill: 'none', stroke: '#A7F3D0', strokeWidth: 2.5, opacity: 0.65 },
      // Chloroplasts inside the leaf
      { kind: 'ellipse', layer: 'subject', cx: 475, cy: 205, rx: 28, ry: 16, fill: '#064E3B', stroke: '#6EE7B7', strokeWidth: 2 },
      { kind: 'ellipse', layer: 'subject', cx: 565, cy: 265, rx: 26, ry: 15, fill: '#064E3B', stroke: '#6EE7B7', strokeWidth: 2 },
      { kind: 'ellipse', layer: 'subject', cx: 635, cy: 202, rx: 22, ry: 13, fill: '#064E3B', stroke: '#6EE7B7', strokeWidth: 2 },
      // Glucose hexagon molecule crystal emerging
      { kind: 'polygon', layer: 'foreground', points: '790,310 828,288 866,310 866,354 828,376 790,354', fill: '#F472B6', stroke: '#FBCFE8', strokeWidth: 3, opacity: 0.92 },
      { kind: 'circle', layer: 'foreground', cx: 828, cy: 332, r: 12, fill: '#FDF2F8', opacity: 0.9 },
      // O2 bubbles floating up
      { kind: 'circle', layer: 'foreground', cx: 740, cy: 135, r: 18, fill: '#93C5FD', opacity: 0.35, stroke: '#DBEAFE', strokeWidth: 2 },
      { kind: 'circle', layer: 'foreground', cx: 795, cy: 92, r: 13, fill: '#93C5FD', opacity: 0.35, stroke: '#DBEAFE', strokeWidth: 2 },
      // Clean micro labels
      { kind: 'text', layer: 'label', x: 130, y: 175, text: 'Sunlight', fontSize: 14, fontWeight: '600', textAnchor: 'middle', fill: '#FDE68A' },
      { kind: 'text', layer: 'label', x: 250, y: 452, text: '6 H₂O', fontSize: 14, fontWeight: '600', textAnchor: 'middle', fill: '#BAE6FD' },
      { kind: 'text', layer: 'label', x: 828, y: 400, text: 'Glucose C₆H₁₂O₆', fontSize: 14, fontWeight: '600', textAnchor: 'middle', fill: '#FBCFE8' },
    ],
    hotspots: [
      {
        id: 'hs-sun',
        xPercent: 16,
        yPercent: 22,
        label: 'Photon Capture',
        kind: 'concept',
        summary: 'Chlorophyll a and b absorb incoming solar photons inside leaf chloroplasts.',
        deepDetail:
          'Sunlight provides the initial energy spark. Pigments chlorophyll a and b on thylakoid membranes capture light waves and excite electrons to start the energy chain.',
        badge: 'Stage 1 · Light',
        accentColor: 'amber',
      },
      {
        id: 'hs-water',
        xPercent: 28,
        yPercent: 74,
        label: 'Water Splitting (6 H2O)',
        kind: 'metric',
        summary: 'Water molecules split on thylakoid membranes, releasing breathable O2.',
        deepDetail:
          'Six molecules of water (H2O) donate electrons to replace those excited by sunlight, venting 6 molecules of oxygen (O2) into the atmosphere.',
        badge: '6 H2O → 6 O2',
        accentColor: 'blue',
      },
      {
        id: 'hs-calvin',
        xPercent: 56,
        yPercent: 45,
        label: 'Chloroplasts & Calvin Cycle',
        kind: 'concept',
        summary: 'RuBisCO fixes 6 CO2 molecules inside the stroma without direct sunlight.',
        deepDetail:
          'In the stroma, RuBisCO captures atmospheric carbon dioxide (CO2) and uses ATP and NADPH energy carriers to assemble three-carbon sugars.',
        badge: '6 CO2 Fixed',
        accentColor: 'emerald',
      },
      {
        id: 'hs-glucose',
        xPercent: 84,
        yPercent: 62,
        label: 'Glucose Fuel (C6H12O6)',
        kind: 'metric',
        summary: 'Three-carbon sugars combine into 1 stable molecule of glucose.',
        deepDetail:
          'The complete recipe balances 6 CO2 + 6 H2O with light energy to form 1 glucose molecule and 6 O2 molecules.',
        badge: '1 Glucose',
        accentColor: 'coral',
      },
    ],
    designTags: ['Leaf Cross-Section', 'Sunlight-to-Sugar', '6:6:1:6 Balance'],
  },

  'business-saas-metrics': {
    title: 'CloudCraft ARR Climb & Retention Architecture',
    caption: 'Quarterly scaling from $420K to $810K ARR as monthly churn drops from 4.2% to 1.8%',
    narrativeMode: 'educational_concepts',
    backdropKey: 'business_prism',
    paletteId: 'aurora',
    skyGradient: ['#19143A', '#3B1954'],
    gradients: [
      {
        id: 'towerGrad1',
        x1: '0%',
        y1: '0%',
        x2: '0%',
        y2: '100%',
        stops: [
          { offset: '0%', color: '#60A5FA', opacity: 0.95 },
          { offset: '100%', color: '#3730A3', opacity: 0.95 },
        ],
      },
      {
        id: 'towerGrad2',
        x1: '0%',
        y1: '0%',
        x2: '0%',
        y2: '100%',
        stops: [
          { offset: '0%', color: '#F472B6', opacity: 0.95 },
          { offset: '100%', color: '#9D174D', opacity: 0.95 },
        ],
      },
      {
        id: 'towerGrad3',
        x1: '0%',
        y1: '0%',
        x2: '0%',
        y2: '100%',
        stops: [
          { offset: '0%', color: '#FBBF24', opacity: 0.95 },
          { offset: '100%', color: '#D97706', opacity: 0.95 },
        ],
      },
    ],
    illustrationElements: [
      // Ambient radial city grid horizon
      { kind: 'line', layer: 'background', x1: 80, y1: 420, x2: 880, y2: 420, stroke: '#6366F1', strokeWidth: 2, opacity: 0.45 },
      { kind: 'line', layer: 'background', x1: 80, y1: 320, x2: 880, y2: 320, stroke: '#6366F1', strokeWidth: 1, strokeDasharray: '6 6', opacity: 0.25 },
      { kind: 'line', layer: 'background', x1: 80, y1: 220, x2: 880, y2: 220, stroke: '#6366F1', strokeWidth: 1, strokeDasharray: '6 6', opacity: 0.25 },
      // Q1–Q4 Architectural Growth Towers
      { kind: 'rect', layer: 'subject', x: 145, y: 270, width: 115, height: 150, rx: 12, fill: 'url(#towerGrad1)' },
      { kind: 'rect', layer: 'subject', x: 325, y: 230, width: 115, height: 190, rx: 12, fill: 'url(#towerGrad1)' },
      { kind: 'rect', layer: 'subject', x: 505, y: 175, width: 115, height: 245, rx: 12, fill: 'url(#towerGrad2)' },
      { kind: 'rect', layer: 'subject', x: 685, y: 110, width: 115, height: 310, rx: 12, fill: 'url(#towerGrad3)' },
      // Glass window accents on towers
      { kind: 'rect', layer: 'subject', x: 165, y: 292, width: 75, height: 14, rx: 4, fill: '#DBEAFE', opacity: 0.35 },
      { kind: 'rect', layer: 'subject', x: 345, y: 252, width: 75, height: 14, rx: 4, fill: '#DBEAFE', opacity: 0.35 },
      { kind: 'rect', layer: 'subject', x: 525, y: 198, width: 75, height: 14, rx: 4, fill: '#FCE7F3', opacity: 0.45 },
      { kind: 'rect', layer: 'subject', x: 705, y: 132, width: 75, height: 16, rx: 4, fill: '#FEF3C7', opacity: 0.55 },
      // Upward compounding curve along the peaks
      { kind: 'path', layer: 'foreground', d: 'M 202 248 C 320 220, 445 175, 562 145 S 700 100, 755 82', fill: 'none', stroke: '#34D399', strokeWidth: 5, opacity: 0.9 },
      { kind: 'circle', layer: 'foreground', cx: 202, cy: 248, r: 7, fill: '#34D399' },
      { kind: 'circle', layer: 'foreground', cx: 382, cy: 205, r: 7, fill: '#34D399' },
      { kind: 'circle', layer: 'foreground', cx: 562, cy: 145, r: 7, fill: '#34D399' },
      { kind: 'circle', layer: 'foreground', cx: 742, cy: 85, r: 9, fill: '#FDE047' },
      // Clean grounded labels
      { kind: 'text', layer: 'label', x: 202, y: 452, text: 'Q1 · $420K', fontSize: 14, fontWeight: '600', textAnchor: 'middle', fill: '#BFDBFE' },
      { kind: 'text', layer: 'label', x: 382, y: 452, text: 'Q2 · $515K', fontSize: 14, fontWeight: '600', textAnchor: 'middle', fill: '#BFDBFE' },
      { kind: 'text', layer: 'label', x: 562, y: 452, text: 'Q3 · $640K', fontSize: 14, fontWeight: '600', textAnchor: 'middle', fill: '#FBCFE8' },
      { kind: 'text', layer: 'label', x: 742, y: 452, text: 'Q4 · $810K', fontSize: 14, fontWeight: '700', textAnchor: 'middle', fill: '#FDE68A' },
    ],
    hotspots: [
      {
        id: 'biz-q1',
        xPercent: 22,
        yPercent: 56,
        label: 'Q1 Baseline Leak',
        kind: 'metric',
        summary: '140 customers generated $420K ARR with 4.2% monthly churn.',
        deepDetail:
          'At the opening of Q1, CloudCraft had solid initial demand ($28K net expansion), yet 4.2% monthly churn limited compounding growth.',
        badge: '$420K · 4.2% Churn',
        accentColor: 'blue',
      },
      {
        id: 'biz-q2',
        xPercent: 40,
        yPercent: 50,
        label: 'Q2 Onboarding Fix',
        kind: 'turning_point',
        summary: 'Redesigning onboarding dropped churn to 3.1% and raised ARR to $515K.',
        deepDetail:
          'Active accounts rose to 168 while net expansion climbed to $44K, proving early customer experience drove immediate retention.',
        badge: '$515K ARR',
        accentColor: 'amber',
      },
      {
        id: 'biz-q3',
        xPercent: 59,
        yPercent: 40,
        label: 'Q3 Expansion Momentum',
        kind: 'concept',
        summary: '195 accounts retained at 2.4% churn unlocked $68K net expansion.',
        deepDetail:
          'With fewer cancellations eroding the base, ARR surged to $640K and account expansion accelerated sharply.',
        badge: '$640K · 2.4% Churn',
        accentColor: 'violet',
      },
      {
        id: 'biz-q4',
        xPercent: 78,
        yPercent: 30,
        label: 'Q4 Compounding Peak',
        kind: 'metric',
        summary: 'Reached $810K ARR across 232 customers and 1.8% monthly churn.',
        deepDetail:
          'Q4 Net Expansion hit $105K—nearly 4x Q1 levels—showing how retention multiplies revenue across the year.',
        badge: '$810K · $105K Exp',
        accentColor: 'emerald',
      },
    ],
    designTags: ['ARR Growth Skyline', 'Retention Flywheel', 'Q1–Q4 Trajectory'],
  },

  'history-railroad': {
    title: 'Promontory Summit 1869: The Canyon Crossing',
    caption: 'Steam locomotive crossing the Sierra Nevada trestle as east and west tracks unite',
    narrativeMode: 'fictional_scene',
    backdropKey: 'historical_voyage',
    paletteId: 'sunset',
    skyGradient: ['#1E1B4B', '#9A3412'],
    gradients: [
      {
        id: 'duskSun',
        x1: '0%',
        y1: '0%',
        x2: '0%',
        y2: '100%',
        stops: [
          { offset: '0%', color: '#FDE047', opacity: 0.95 },
          { offset: '100%', color: '#EA580C', opacity: 0.85 },
        ],
      },
    ],
    illustrationElements: [
      // Dusk sun and mountain silhouettes
      { kind: 'circle', layer: 'sky', cx: 740, cy: 135, r: 62, fill: 'url(#duskSun)' },
      { kind: 'polygon', layer: 'background', points: '-20,400 180,145 385,400', fill: '#312E81', opacity: 0.85 },
      { kind: 'polygon', layer: 'background', points: '250,400 500,120 755,400', fill: '#431407', opacity: 0.85 },
      { kind: 'polygon', layer: 'background', points: '570,400 810,165 980,400', fill: '#2E1065', opacity: 0.85 },
      // Canyon trestle bridge & railbed
      { kind: 'rect', layer: 'subject', x: 0, y: 375, width: 960, height: 14, fill: '#92400E' },
      { kind: 'line', layer: 'subject', x1: 120, y1: 389, x2: 120, y2: 540, stroke: '#78350F', strokeWidth: 12 },
      { kind: 'line', layer: 'subject', x1: 320, y1: 389, x2: 320, y2: 540, stroke: '#78350F', strokeWidth: 12 },
      { kind: 'line', layer: 'subject', x1: 540, y1: 389, x2: 540, y2: 540, stroke: '#78350F', strokeWidth: 12 },
      { kind: 'line', layer: 'subject', x1: 760, y1: 389, x2: 760, y2: 540, stroke: '#78350F', strokeWidth: 12 },
      { kind: 'line', layer: 'subject', x1: 120, y1: 389, x2: 320, y2: 520, stroke: '#B45309', strokeWidth: 4, opacity: 0.7 },
      { kind: 'line', layer: 'subject', x1: 320, y1: 389, x2: 540, y2: 520, stroke: '#B45309', strokeWidth: 4, opacity: 0.7 },
      { kind: 'line', layer: 'subject', x1: 540, y1: 389, x2: 760, y2: 520, stroke: '#B45309', strokeWidth: 4, opacity: 0.7 },
      // Vintage Steam Locomotive
      { kind: 'rect', layer: 'subject', x: 350, y: 280, width: 175, height: 68, rx: 10, fill: '#1E293B', stroke: '#F59E0B', strokeWidth: 2 },
      { kind: 'rect', layer: 'subject', x: 300, y: 248, width: 65, height: 100, rx: 6, fill: '#7C2D12', stroke: '#FBBF24', strokeWidth: 2 },
      { kind: 'rect', layer: 'subject', x: 314, y: 266, width: 28, height: 30, rx: 3, fill: '#FDE68A', opacity: 0.9 },
      { kind: 'polygon', layer: 'subject', points: '485,280 510,235 524,235 516,280', fill: '#0F172A' },
      { kind: 'polygon', layer: 'subject', points: '525,348 565,375 525,375', fill: '#B45309' },
      // Tender & passenger carriage behind
      { kind: 'rect', layer: 'subject', x: 165, y: 274, width: 120, height: 74, rx: 8, fill: '#581C87', stroke: '#F59E0B', strokeWidth: 2 },
      // Wheels
      { kind: 'circle', layer: 'subject', cx: 335, cy: 360, r: 16, fill: '#0F172A', stroke: '#F59E0B', strokeWidth: 3 },
      { kind: 'circle', layer: 'subject', cx: 388, cy: 360, r: 16, fill: '#0F172A', stroke: '#F59E0B', strokeWidth: 3 },
      { kind: 'circle', layer: 'subject', cx: 445, cy: 360, r: 14, fill: '#0F172A', stroke: '#F59E0B', strokeWidth: 3 },
      { kind: 'circle', layer: 'subject', cx: 492, cy: 360, r: 14, fill: '#0F172A', stroke: '#F59E0B', strokeWidth: 3 },
      { kind: 'circle', layer: 'subject', cx: 195, cy: 360, r: 14, fill: '#0F172A', stroke: '#F59E0B', strokeWidth: 3 },
      { kind: 'circle', layer: 'subject', cx: 255, cy: 360, r: 14, fill: '#0F172A', stroke: '#F59E0B', strokeWidth: 3 },
      // Steam plume billowing
      { kind: 'circle', layer: 'foreground', cx: 500, cy: 215, r: 22, fill: '#FEF3C7', opacity: 0.7 },
      { kind: 'circle', layer: 'foreground', cx: 465, cy: 190, r: 28, fill: '#FDE68A', opacity: 0.55 },
      { kind: 'circle', layer: 'foreground', cx: 418, cy: 168, r: 34, fill: '#FED7AA', opacity: 0.42 },
      // Golden Spike shimmer at Promontory
      { kind: 'circle', layer: 'foreground', cx: 615, cy: 375, r: 18, fill: '#FDE047', opacity: 0.35 },
      { kind: 'rect', layer: 'foreground', x: 612, y: 364, width: 6, height: 22, rx: 2, fill: '#FDE047' },
      { kind: 'text', layer: 'label', x: 615, y: 430, text: 'Promontory · May 10, 1869', fontSize: 14, fontWeight: '600', textAnchor: 'middle', fill: '#FDE68A' },
    ],
    hotspots: [
      {
        id: 'hist-sac',
        xPercent: 22,
        yPercent: 56,
        label: 'Sacramento Launch (1863)',
        kind: 'scene',
        summary: 'Central Pacific began pushing east from California in 1863.',
        deepDetail:
          'Starting at the western coast, Central Pacific engineers faced the steep granite wall of the Sierra Nevada almost immediately.',
        badge: '1863 · West',
        accentColor: 'amber',
      },
      {
        id: 'hist-sierra',
        xPercent: 45,
        yPercent: 42,
        label: 'Sierra Nevada Workforce',
        kind: 'character',
        summary: 'Over 10,000 Chinese laborers blasted tunnels through solid granite.',
        deepDetail:
          'Using black powder and nitroglycerin, the Chinese workforce carved perilous mountain passes under harsh winter conditions.',
        badge: '10,000+ Laborers',
        accentColor: 'coral',
      },
      {
        id: 'hist-plains',
        xPercent: 78,
        yPercent: 60,
        label: 'Union Pacific Plains Crew',
        kind: 'character',
        summary: 'Civil War veterans and Irish immigrants laid track west from Omaha.',
        deepDetail:
          'Building across the open Great Plains from Nebraska, Union Pacific crews raced westward toward the mountain meeting point.',
        badge: 'Omaha → West',
        accentColor: 'blue',
      },
      {
        id: 'hist-utah',
        xPercent: 64,
        yPercent: 68,
        label: 'Promontory Summit Link',
        kind: 'turning_point',
        summary: 'May 10, 1869: The two lines joined in Utah, uniting the coast-to-coast rail.',
        deepDetail:
          'Six years of parallel construction culminated at Promontory Summit, compressing a six-month cross-country trip into roughly one week.',
        badge: 'May 10, 1869',
        accentColor: 'emerald',
      },
    ],
    designTags: ['Mountain Trestle Scene', '1863–1869 Locomotive', 'Golden Spike'],
  },

  'moral-lantern': {
    title: 'The Woodcarver’s Foggy Mountain Road',
    caption: 'A warm brass oil lantern spilling light across damp evening cobblestones',
    narrativeMode: 'fictional_scene',
    backdropKey: 'moral_lantern',
    paletteId: 'twilight',
    skyGradient: ['#0F0C24', '#2A1B47'],
    gradients: [
      {
        id: 'lanternGlow',
        x1: '0%',
        y1: '0%',
        x2: '100%',
        y2: '100%',
        stops: [
          { offset: '0%', color: '#FDE047', opacity: 0.7 },
          { offset: '100%', color: '#F97316', opacity: 0.05 },
        ],
      },
    ],
    illustrationElements: [
      // Moon & evening stars
      { kind: 'circle', layer: 'sky', cx: 790, cy: 95, r: 34, fill: '#FEF3C7', opacity: 0.9 },
      { kind: 'circle', layer: 'sky', cx: 778, cy: 88, r: 30, fill: '#181335', opacity: 1 },
      { kind: 'circle', layer: 'sky', cx: 140, cy: 75, r: 2.5, fill: '#FDE68A', opacity: 0.85 },
      { kind: 'circle', layer: 'sky', cx: 290, cy: 55, r: 2, fill: '#E9D5FF', opacity: 0.75 },
      { kind: 'circle', layer: 'sky', cx: 560, cy: 70, r: 2.5, fill: '#FDE68A', opacity: 0.8 },
      // Village cottages silhouette in fog
      { kind: 'path', layer: 'background', d: 'M 0 385 Q 240 310 520 355 T 960 335 L 960 540 L 0 540 Z', fill: '#1B1633' },
      { kind: 'rect', layer: 'background', x: 640, y: 270, width: 120, height: 85, fill: '#261E47' },
      { kind: 'polygon', layer: 'background', points: '625,272 700,218 775,272', fill: '#4C1D95' },
      { kind: 'rect', layer: 'background', x: 685, y: 300, width: 28, height: 32, rx: 4, fill: '#FBBF24', opacity: 0.75 },
      // Cobblestone winding village road
      { kind: 'path', layer: 'subject', d: 'M 180 540 Q 340 430 480 410 T 760 360 L 820 360 Q 610 435 450 540 Z', fill: '#332B54' },
      // Warm cone of light from the woodcarver's lantern
      { kind: 'circle', layer: 'subject', cx: 365, cy: 330, r: 165, fill: 'url(#lanternGlow)' },
      // Woodcarver silhouette holding lantern
      { kind: 'ellipse', layer: 'subject', cx: 275, cy: 405, rx: 32, ry: 78, fill: '#1E1B4B' },
      { kind: 'circle', layer: 'subject', cx: 275, cy: 308, r: 20, fill: '#312E81' },
      { kind: 'path', layer: 'subject', d: 'M 290 335 L 352 325', fill: 'none', stroke: '#312E81', strokeWidth: 10 },
      // Brass Oil Lantern
      { kind: 'rect', layer: 'subject', x: 344, y: 325, width: 32, height: 44, rx: 5, fill: '#FDE047', stroke: '#B45309', strokeWidth: 3 },
      { kind: 'polygon', layer: 'subject', points: '340,325 360,308 380,325', fill: '#92400E' },
      { kind: 'circle', layer: 'subject', cx: 360, cy: 348, r: 10, fill: '#FFFFFF', opacity: 0.9 },
      // Illuminated cobble stepping stones
      { kind: 'ellipse', layer: 'foreground', cx: 410, cy: 468, rx: 24, ry: 9, fill: '#F59E0B', opacity: 0.45 },
      { kind: 'ellipse', layer: 'foreground', cx: 485, cy: 448, rx: 20, ry: 8, fill: '#F59E0B', opacity: 0.35 },
      { kind: 'ellipse', layer: 'foreground', cx: 560, cy: 422, rx: 18, ry: 7, fill: '#FBBF24', opacity: 0.25 },
      // Pine framing left
      { kind: 'polygon', layer: 'foreground', points: '25,470 85,245 145,470', fill: '#131026' },
      { kind: 'text', layer: 'label', x: 360, y: 292, text: 'Shared Light', fontSize: 14, fontWeight: '600', textAnchor: 'middle', fill: '#FEF3C7' },
    ],
    hotspots: [
      {
        id: 'mor-lantern',
        xPercent: 37,
        yPercent: 62,
        label: 'The Open Oil Lantern',
        kind: 'scene',
        summary: 'The woodcarver refuses to close his lantern shutter on the dark village path.',
        deepDetail:
          'Even in a town without streetlamps, the old woodcarver lets warm oil light spill wide across the road instead of shielding it.',
        badge: 'Symbolic Object',
        accentColor: 'amber',
      },
      {
        id: 'mor-apprentice',
        xPercent: 28,
        yPercent: 68,
        label: 'Woodcarver & Apprentice',
        kind: 'character',
        summary: 'The young apprentice wonders why oil is spent lighting strangers’ footsteps.',
        deepDetail:
          'Looking through a scarcity lens, the apprentice assumes lighting the path for others brings no personal return.',
        badge: 'Scene I',
        accentColor: 'violet',
      },
      {
        id: 'mor-stones',
        xPercent: 52,
        yPercent: 82,
        label: 'Illuminated Cobblestones',
        kind: 'turning_point',
        summary: 'Visible stones keep fellow travelers from stumbling into the woodcarver.',
        deepDetail:
          'When everyone sees the slick road clearly, collisions disappear and the carrier walks home safely himself.',
        badge: 'Insight',
        accentColor: 'blue',
      },
      {
        id: 'mor-market',
        xPercent: 73,
        yPercent: 54,
        label: 'Morning Village Market',
        kind: 'scene',
        summary: 'Grain merchants arrive safely at dawn to trade with the entire village.',
        deepDetail:
          'Generous light strengthens town commerce, ensuring fresh grain reaches the market the next morning.',
        badge: 'Shared Moral',
        accentColor: 'emerald',
      },
    ],
    designTags: ['Lanternlit Road', 'Fable Dusk Scene', 'Cobblestone Glow'],
  },

  'random-urban-trees': {
    title: 'Cedar Avenue: Living Canopy vs Bare Asphalt',
    caption: 'Tree-shaded cooling (5–9°F lower) and root filtration beside unshaded city asphalt',
    narrativeMode: 'fictional_scene',
    backdropKey: 'fictional_world',
    paletteId: 'botanical',
    skyGradient: ['#13203A', '#1E3A5F'],
    gradients: [
      {
        id: 'canopyGrad',
        x1: '0%',
        y1: '0%',
        x2: '0%',
        y2: '100%',
        stops: [
          { offset: '0%', color: '#34D399', opacity: 0.95 },
          { offset: '100%', color: '#065F46', opacity: 0.95 },
        ],
      },
    ],
    illustrationElements: [
      // Summer sun over bare asphalt right side
      { kind: 'circle', layer: 'sky', cx: 810, cy: 95, r: 44, fill: '#FBBF24', opacity: 0.9 },
      // Sidewalk & Street split: shaded left vs hot asphalt right
      { kind: 'rect', layer: 'background', x: 0, y: 390, width: 495, height: 150, fill: '#1E293B' },
      { kind: 'rect', layer: 'background', x: 495, y: 390, width: 465, height: 150, fill: '#3F2329' },
      // City brick/glass buildings behind
      { kind: 'rect', layer: 'background', x: 560, y: 175, width: 145, height: 215, rx: 6, fill: '#312E81' },
      { kind: 'rect', layer: 'background', x: 725, y: 215, width: 165, height: 175, rx: 6, fill: '#4338CA' },
      // Mature Cedar Avenue street trees (left half)
      { kind: 'rect', layer: 'subject', x: 148, y: 255, width: 22, height: 140, rx: 4, fill: '#78350F' },
      { kind: 'rect', layer: 'subject', x: 356, y: 245, width: 24, height: 150, rx: 4, fill: '#78350F' },
      { kind: 'circle', layer: 'subject', cx: 160, cy: 205, r: 88, fill: 'url(#canopyGrad)' },
      { kind: 'circle', layer: 'subject', cx: 265, cy: 175, r: 95, fill: '#10B981', opacity: 0.92 },
      { kind: 'circle', layer: 'subject', cx: 370, cy: 200, r: 85, fill: 'url(#canopyGrad)' },
      // Raindrops caught by canopy & roots filtering below
      { kind: 'line', layer: 'foreground', x1: 210, y1: 45, x2: 202, y2: 78, stroke: '#7DD3FC', strokeWidth: 3, opacity: 0.85 },
      { kind: 'line', layer: 'foreground', x1: 280, y1: 38, x2: 272, y2: 72, stroke: '#7DD3FC', strokeWidth: 3, opacity: 0.85 },
      { kind: 'line', layer: 'foreground', x1: 350, y1: 52, x2: 342, y2: 86, stroke: '#7DD3FC', strokeWidth: 3, opacity: 0.85 },
      { kind: 'path', layer: 'foreground', d: 'M 155 400 C 125 440, 95 470, 65 495 M 165 400 C 195 445, 225 470, 260 498 M 365 400 C 330 445, 300 470, 275 498', fill: 'none', stroke: '#38BDF8', strokeWidth: 3.5, opacity: 0.65 },
      // Heat shimmer waves over bare asphalt
      { kind: 'path', layer: 'foreground', d: 'M 610 365 Q 625 345 610 325 T 610 285 M 755 365 Q 770 345 755 325 T 755 285', fill: 'none', stroke: '#FB7185', strokeWidth: 3, opacity: 0.7 },
      { kind: 'text', layer: 'label', x: 260, y: 450, text: '5–9°F Cooler Canopy', fontSize: 14, fontWeight: '600', textAnchor: 'middle', fill: '#A7F3D0' },
      { kind: 'text', layer: 'label', x: 720, y: 450, text: 'Hot Unshaded Asphalt', fontSize: 14, fontWeight: '600', textAnchor: 'middle', fill: '#FECDD3' },
    ],
    hotspots: [
      {
        id: 'urb-shade',
        xPercent: 28,
        yPercent: 38,
        label: 'Cedar Avenue Canopy',
        kind: 'scene',
        summary: 'Mature leaves shade Maya’s sidewalk 5–9°F cooler than bare asphalt.',
        deepDetail:
          'At pedestrian height, mature street trees block intense summer sun and cool neighborhood air noticeably compared to treeless streets.',
        badge: '5–9°F Cooler',
        accentColor: 'emerald',
      },
      {
        id: 'urb-rain',
        xPercent: 30,
        yPercent: 14,
        label: 'Stormwater Interception',
        kind: 'concept',
        summary: 'Broad tree crowns catch sudden summer cloudbursts before drains flood.',
        deepDetail:
          'By slowing down rainfall drop-by-drop, urban canopies flatten peak runoff surges during heavy storms.',
        badge: 'Drain Relief',
        accentColor: 'blue',
      },
      {
        id: 'urb-roots',
        xPercent: 25,
        yPercent: 84,
        label: 'Root Zone Filtration',
        kind: 'concept',
        summary: 'Underground roots filter street pollutants out of stormwater runoff.',
        deepDetail:
          'Before rain reaches municipal waterways, soil and tree roots trap grit and urban contaminants.',
        badge: 'Clean Runoff',
        accentColor: 'violet',
      },
      {
        id: 'urb-asphalt',
        xPercent: 74,
        yPercent: 64,
        label: 'Treeless Asphalt Contrast',
        kind: 'scene',
        summary: 'Unshaded blocks retain heat and shed rapid runoff into city drains.',
        deepDetail:
          'Without canopy cover, dark pavement radiates heat at walking height and pushes storm surges straight into gutters.',
        badge: 'Heat Contrast',
        accentColor: 'coral',
      },
    ],
    designTags: ['Canopy vs Asphalt', '5–9°F Shade Cooling', 'Root Filtration'],
  },

  'educational-compound': {
    title: 'The 30-Year Compounding Garden',
    caption: 'How a single $1,000 seed compounds at 8% annually into $10,063 by Year 30',
    narrativeMode: 'educational_concepts',
    backdropKey: 'visual_atlas',
    paletteId: 'oceanic',
    skyGradient: ['#0F172A', '#1E1B4B'],
    gradients: [
      {
        id: 'goldCurve',
        x1: '0%',
        y1: '100%',
        x2: '100%',
        y2: '0%',
        stops: [
          { offset: '0%', color: '#38BDF8', opacity: 0.9 },
          { offset: '100%', color: '#FBBF24', opacity: 0.95 },
        ],
      },
    ],
    illustrationElements: [
      // Ground terrace
      { kind: 'rect', layer: 'background', x: 0, y: 425, width: 960, height: 115, fill: '#171426' },
      // Four golden coin stacks / terraced growth pillars (Yr 0, Yr 10, Yr 20, Yr 30)
      { kind: 'rect', layer: 'subject', x: 135, y: 382, width: 90, height: 43, rx: 6, fill: '#38BDF8', opacity: 0.9 },
      { kind: 'rect', layer: 'subject', x: 335, y: 332, width: 90, height: 93, rx: 6, fill: '#818CF8', opacity: 0.9 },
      { kind: 'rect', layer: 'subject', x: 535, y: 235, width: 90, height: 190, rx: 6, fill: '#F472B6', opacity: 0.92 },
      { kind: 'rect', layer: 'subject', x: 735, y: 95, width: 95, height: 330, rx: 8, fill: '#FBBF24', opacity: 0.95 },
      // Sprouting leaves atop the $10,063 pillar
      { kind: 'path', layer: 'foreground', d: 'M 782 95 C 760 55, 720 45, 705 68 C 728 85, 760 92, 782 95 Z', fill: '#34D399' },
      { kind: 'path', layer: 'foreground', d: 'M 782 95 C 805 52, 845 45, 860 66 C 838 85, 805 92, 782 95 Z', fill: '#10B981' },
      // Exponential snowball arc connecting tops
      { kind: 'path', layer: 'foreground', d: 'M 180 375 C 320 360, 480 280, 782 88', fill: 'none', stroke: 'url(#goldCurve)', strokeWidth: 5 },
      { kind: 'text', layer: 'label', x: 180, y: 458, text: 'Yr 0 · $1,000', fontSize: 13, fontWeight: '600', textAnchor: 'middle', fill: '#BAE6FD' },
      { kind: 'text', layer: 'label', x: 380, y: 458, text: 'Yr 10 · $2,159', fontSize: 13, fontWeight: '600', textAnchor: 'middle', fill: '#C7D2FE' },
      { kind: 'text', layer: 'label', x: 580, y: 458, text: 'Yr 20 · $4,661', fontSize: 13, fontWeight: '600', textAnchor: 'middle', fill: '#FBCFE8' },
      { kind: 'text', layer: 'label', x: 782, y: 458, text: 'Yr 30 · $10,063', fontSize: 14, fontWeight: '700', textAnchor: 'middle', fill: '#FDE68A' },
    ],
    hotspots: [
      {
        id: 'comp-0',
        xPercent: 19,
        yPercent: 74,
        label: 'Year 0 Principal',
        kind: 'metric',
        summary: 'Starts with a single $1,000 deposit earning 8% annually.',
        deepDetail:
          'No additional money is ever added after Day 1—every future coin sprouts from the original $1,000 and its reinvested returns.',
        badge: '$1,000 Start',
        accentColor: 'blue',
      },
      {
        id: 'comp-10',
        xPercent: 40,
        yPercent: 66,
        label: 'Year 10 Doubling',
        kind: 'metric',
        summary: 'Passes $1,469 at Year 5 and reaches $2,159 by Year 10.',
        deepDetail:
          'At 8% annual compounding, the first decade quietly more than doubles the starting balance.',
        badge: '$2,159 (Yr 10)',
        accentColor: 'violet',
      },
      {
        id: 'comp-20',
        xPercent: 60,
        yPercent: 50,
        label: 'Year 20 Acceleration',
        kind: 'concept',
        summary: 'Climbs to $4,661 as interest-on-interest takes over.',
        deepDetail:
          'Notice the curve steepening: gains between Years 10 and 20 ($2,502) surpass the entire first decade.',
        badge: '$4,661 (Yr 20)',
        accentColor: 'amber',
      },
      {
        id: 'comp-30',
        xPercent: 81,
        yPercent: 28,
        label: 'Year 30 Canopy',
        kind: 'metric',
        summary: 'Reaches $10,063—over 10x the original $1,000 deposit.',
        deepDetail:
          'More than half of the final wealth ($5,402) arrives in the final decade alone, showing why starting early beats catching up late.',
        badge: '$10,063 (Yr 30)',
        accentColor: 'emerald',
      },
    ],
    designTags: ['Compounding Pillars', '8% Annual Curve', '10x Time Horizon'],
  },
};

export function buildFallbackInteractiveImage(
  story: GeneratedStory
): StoryInteractiveImage {
  const isEducational =
    story.config.mode === 'educational' ||
    story.config.mode === 'academic' ||
    story.config.mode === 'business' ||
    story.topicDomain === 'science' ||
    story.topicDomain === 'business' ||
    story.topicDomain === 'education';

  const backdropMap: Record<GeneratedStory['topicDomain'], ImageBackdropKey> = {
    science: 'science_lab',
    history: 'historical_voyage',
    business: 'business_prism',
    moral: 'moral_lantern',
    literature: 'fictional_world',
    education: 'visual_atlas',
    general: 'hero_atlas',
  };

  const hotspots = story.sections.slice(0, 4).map((sec, idx) => {
    const positions = [
      { x: 24, y: 42 },
      { x: 48, y: 48 },
      { x: 70, y: 44 },
      { x: 52, y: 68 },
    ];
    const colors: Array<'violet' | 'coral' | 'amber' | 'emerald' | 'blue'> = [
      'violet',
      'coral',
      'amber',
      'emerald',
    ];
    return {
      id: `hs-auto-${idx}`,
      xPercent: positions[idx].x,
      yPercent: positions[idx].y,
      label: sec.heading.slice(0, 32),
      kind: (isEducational ? 'concept' : 'scene') as 'concept' | 'scene',
      summary: sec.content.split('.')[0] + '.',
      deepDetail: sec.content,
      badge: isEducational ? `Concept ${idx + 1}` : `Scene ${idx + 1}`,
      accentColor: colors[idx % colors.length],
    };
  });

  const elements: SvgArtworkElement[] = [
    { kind: 'circle', layer: 'sky', cx: 760, cy: 110, r: 48, fill: '#FBBF24', opacity: 0.78 },
    { kind: 'path', layer: 'background', d: 'M 0 415 Q 250 325 520 375 T 960 355 L 960 540 L 0 540 Z', fill: '#1D1838', opacity: 0.95 },
    { kind: 'path', layer: 'subject', d: 'M 250 340 Q 365 305 480 345 Q 595 305 710 340 L 710 435 Q 595 405 480 442 Q 365 405 250 435 Z', fill: '#F472B6', opacity: 0.85 },
    { kind: 'path', layer: 'subject', d: 'M 270 326 Q 375 294 480 332 Q 585 294 690 326 L 690 418 Q 585 388 480 426 Q 375 388 270 418 Z', fill: '#FAF5FF', opacity: 0.92 },
    { kind: 'text', layer: 'label', x: 480, y: 235, text: story.title.slice(0, 34), fontSize: 18, fontWeight: '700', textAnchor: 'middle', fill: '#FDE68A' },
  ];

  return {
    title: story.title,
    caption: story.subtitle,
    narrativeMode: isEducational ? 'educational_concepts' : 'fictional_scene',
    backdropKey: backdropMap[story.topicDomain] ?? 'hero_atlas',
    paletteId: isEducational ? 'oceanic' : 'aurora',
    skyGradient: isEducational ? ['#131C3A', '#312E81'] : ['#24133D', '#701A75'],
    illustrationElements: elements,
    hotspots,
    designTags: [
      story.config.mode,
      story.topicDomain,
      isEducational ? 'Concept Illustration' : 'Story Scene',
    ],
  };
}
