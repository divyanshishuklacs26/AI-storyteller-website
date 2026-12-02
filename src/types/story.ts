export type StorytellingMode =
  | 'moral'
  | 'educational'
  | 'academic'
  | 'business'
  | 'fictional'
  | 'childrens'
  | 'historical'
  | 'inspirational'
  | 'custom';

export type StoryLength = 'short' | 'medium' | 'long';

export type StoryTone =
  | 'funny'
  | 'emotional'
  | 'educational'
  | 'professional'
  | 'inspirational'
  | 'dramatic';

export type StoryComplexity = 'beginner' | 'intermediate' | 'advanced';

export type TargetAudience =
  | 'children'
  | 'students'
  | 'general'
  | 'professionals';

export interface StoryConfig {
  mode: StorytellingMode;
  customPrompt?: string;
  length: StoryLength;
  language: string;
  tone: StoryTone;
  complexity: StoryComplexity;
  audience: TargetAudience;
  customTitle?: string;
}

export interface TablePreview {
  sheetName: string;
  headers: string[];
  rows: (string | number | boolean | null)[][];
  totalRows: number;
}

export interface ParsedFileResult {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  extractedText: string;
  previewTable?: TablePreview;
  numericSummary?: {
    numericColumns: string[];
    rowCount: number;
  };
}

export interface StorySection {
  id: string;
  heading: string;
  content: string;
  isFactualAnchor: boolean;
  highlightedConcepts: string[];
}

export interface ExtractedFact {
  fact: string;
  sourceValue?: string;
}

export interface GeneratedStory {
  id: string;
  title: string;
  subtitle: string;
  introduction: string;
  sections: StorySection[];
  keyTakeaways: string[];
  moralOrLesson: string;
  inputSummary: string;
  extractedFacts: ExtractedFact[];
  factualVsCreativeNote: string;
  topicDomain:
    | 'science'
    | 'history'
    | 'business'
    | 'moral'
    | 'literature'
    | 'education'
    | 'general';
  config: StoryConfig;
  createdAt: string;
  sourcePreview: string;
  isDemoMode?: boolean;
}

export type VisualLayoutType =
  | 'infographic'
  | 'mindmap'
  | 'timeline'
  | 'conceptmap';

export type VisualThemeId =
  | 'lavender'
  | 'coral'
  | 'cobalt'
  | 'botanical';

export interface VisualNode {
  id: string;
  label: string;
  shortTag: string;
  explanation: string;
  category: 'core' | 'factor' | 'outcome' | 'character' | 'event';
  importance: number;
  iconHint:
    | 'sun'
    | 'water'
    | 'leaf'
    | 'chart'
    | 'book'
    | 'clock'
    | 'sparkles'
    | 'users'
    | 'lightbulb'
    | 'shield'
    | 'globe'
    | 'zap'
    | 'target'
    | 'layers';
  metricBadge?: string;
  stepOrder: number;
}

export interface VisualConnection {
  fromId: string;
  toId: string;
  label: string;
  strength: 'primary' | 'secondary';
}

export interface VisualAnnotation {
  title: string;
  detail: string;
  nodeId?: string;
}

export interface IllustrationElement {
  label: string;
  role: string;
  shape: 'circle' | 'hexagon' | 'diamond' | 'pill' | 'wave';
  accent: 'violet' | 'coral' | 'blue' | 'amber' | 'emerald';
}

export interface VisualChartSeriesPoint {
  name: string;
  value: number;
  secondaryValue?: number;
  unit?: string;
}

export interface StoryVisual {
  visualTitle: string;
  visualSubtitle: string;
  recommendedLayout: VisualLayoutType;
  sceneTheme: 'science' | 'history' | 'business' | 'moral' | 'nature' | 'general';
  nodes: VisualNode[];
  connections: VisualConnection[];
  annotations: VisualAnnotation[];
  keywords: string[];
  illustrationScene: {
    sceneTitle: string;
    motifType: 'cycle' | 'journey' | 'growth' | 'network' | 'balance';
    elements: IllustrationElement[];
  };
  chartData?: {
    hasNumericData: boolean;
    chartType: 'bar' | 'line' | 'area' | 'pie';
    title: string;
    xAxisLabel: string;
    yAxisLabel: string;
    series: VisualChartSeriesPoint[];
  };
}

export interface InsightRelationship {
  entityA: string;
  entityB: string;
  relationship: string;
}

export interface InsightTheme {
  theme: string;
  weight: number;
  description: string;
}

export interface InsightChart {
  id: string;
  title: string;
  description: string;
  chartType: 'bar' | 'pie' | 'line' | 'area';
  xKey: string;
  yKey: string;
  unit?: string;
  data: {
    label: string;
    value: number;
    comparison?: number;
  }[];
}

export interface StoryInsights {
  executiveSummary: string;
  patterns: string[];
  relationships: InsightRelationship[];
  trends: string[];
  keyObservations: string[];
  unexpectedFindings: string[];
  mainThemes: InsightTheme[];
  charts: InsightChart[];
  hasQuantitativeCharts: boolean;
  dataGroundedDisclaimer: string;
}

export type ImageBackdropKey =
  | 'science_lab'
  | 'fictional_world'
  | 'historical_voyage'
  | 'business_prism'
  | 'moral_lantern'
  | 'visual_atlas'
  | 'data_narrative'
  | 'hero_atlas';

export type ImagePaletteId =
  | 'aurora'
  | 'sunset'
  | 'oceanic'
  | 'botanical'
  | 'twilight';

export type ImageFrameStyle =
  | 'gallery'
  | 'storybook'
  | 'scientific'
  | 'prism';

export interface InteractiveImageHotspot {
  id: string;
  xPercent: number;
  yPercent: number;
  label: string;
  kind: 'concept' | 'scene' | 'character' | 'metric' | 'turning_point';
  summary: string;
  deepDetail: string;
  badge?: string;
  accentColor: 'violet' | 'coral' | 'amber' | 'emerald' | 'blue';
}

export interface SceneSvgShape {
  type:
    | 'sun'
    | 'mountain'
    | 'wave'
    | 'tree'
    | 'building'
    | 'orb'
    | 'arch'
    | 'path'
    | 'star'
    | 'leaf'
    | 'book'
    | 'spark';
  x: number;
  y: number;
  scale: number;
  color: string;
  opacity: number;
  rotation?: number;
}

export interface SvgArtworkGradient {
  id: string;
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  stops: {
    offset: string;
    color: string;
    opacity?: number;
  }[];
}

export interface SvgArtworkElement {
  kind: 'rect' | 'circle' | 'ellipse' | 'polygon' | 'path' | 'line' | 'text';
  layer: 'sky' | 'background' | 'subject' | 'foreground' | 'label';
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rx?: number;
  cx?: number;
  cy?: number;
  r?: number;
  ry?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  points?: string;
  d?: string;
  text?: string;
  fontSize?: number;
  fontWeight?: string;
  textAnchor?: 'start' | 'middle' | 'end';
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  opacity?: number;
  rotation?: number;
}

export interface StoryInteractiveImage {
  title: string;
  caption: string;
  narrativeMode: 'educational_concepts' | 'fictional_scene' | 'mixed_visual';
  backdropKey: ImageBackdropKey;
  paletteId: ImagePaletteId;
  skyGradient: [string, string];
  svgMarkup?: string;
  gradients?: SvgArtworkGradient[];
  illustrationElements?: SvgArtworkElement[];
  sceneShapes?: SceneSvgShape[];
  hotspots: InteractiveImageHotspot[];
  conceptConnections?: {
    fromId: string;
    toId: string;
    label: string;
  }[];
  designTags: string[];
}

export type StoryVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export type StoryNarrationStyle =
  | 'storyteller'
  | 'educator'
  | 'executive'
  | 'calm'
  | 'dramatic';

export interface StoryAudio {
  audioDataUrl: string;
  mimeType: string;
  voiceName: StoryVoiceName;
  narrationStyle: StoryNarrationStyle;
  durationEstimateSec?: number;
}

export type QuizDifficulty = 'easy' | 'medium' | 'challenging';

export interface StoryQuizQuestion {
  id: string;
  question: string;
  type: 'multiple_choice' | 'true_false';
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceAnchor: string;
  conceptTag: string;
}

export interface StoryQuiz {
  title: string;
  subtitle: string;
  difficulty: QuizDifficulty;
  questions: StoryQuizQuestion[];
}

export interface SavedStoryRecord {
  id: string;
  story: GeneratedStory;
  visual?: StoryVisual;
  interactiveImage?: StoryInteractiveImage;
  insights?: StoryInsights;
  quiz?: StoryQuiz;
  inputText: string;
  fileNames: string[];
  savedAt: string;
}
