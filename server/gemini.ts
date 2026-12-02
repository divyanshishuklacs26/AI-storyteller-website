import { GoogleGenAI, Type } from '@google/genai';
import type {
  StoryConfig,
  TablePreview,
  GeneratedStory,
  StoryVisual,
  StoryInteractiveImage,
  StoryInsights,
  StorytellingMode,
  StoryVoiceName,
  StoryNarrationStyle,
  QuizDifficulty,
  StoryQuiz,
} from '../src/types/story.ts';

const MODEL_NAME = 'gemini-4-hydrogen';
const FALLBACK_TEXT_MODEL = 'gemini-3.1-flash-lite';

export class GeminiConfigError extends Error {
  code: string;
  status: number;
  constructor(message: string, code = 'NO_API_KEY', status = 503) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function getErrorText(err: unknown): string {
  if (err instanceof Error) return err.message;
  try {
    return typeof err === 'string' ? err : JSON.stringify(err);
  } catch {
    return String(err);
  }
}

export function isRateOrQuotaError(err: unknown): boolean {
  const msg = getErrorText(err);
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
}

export function isDailyQuotaError(err: unknown): boolean {
  const msg = getErrorText(err);
  return (
    msg.includes('GenerateRequestsPerDay') ||
    msg.includes('PerDay') ||
    msg.includes('exceeded your current quota')
  );
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiConfigError(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets or explore Sample Showcase Mode.',
      'NO_API_KEY',
      503
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const msg = getErrorText(err);
      // Do not retry daily quota exhaustion on the same model
      if (isDailyQuotaError(err)) {
        throw err;
      }
      const isTransient =
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('500') ||
        msg.toLowerCase().includes('timeout') ||
        msg.toLowerCase().includes('temporarily');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  throw lastError;
}

async function generateWithTextFallback(
  ai: GoogleGenAI,
  buildParams: (
    model: string
  ) => Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  try {
    return await withRetry(() =>
      ai.models.generateContent(buildParams(MODEL_NAME))
    );
  } catch (primaryErr) {
    if (!isRateOrQuotaError(primaryErr)) {
      throw primaryErr;
    }
    try {
      return await withRetry(
        () => ai.models.generateContent(buildParams(FALLBACK_TEXT_MODEL)),
        2
      );
    } catch (fallbackErr) {
      // If fallback fails due to quota too, throw fallbackErr; otherwise preserve original 429 context
      throw isRateOrQuotaError(fallbackErr) ? fallbackErr : primaryErr;
    }
  }
}

function buildSourcePayload(
  inputText: string,
  fileContext: string,
  tables: TablePreview[]
): string {
  const parts: string[] = [];
  if (inputText.trim()) {
    parts.push(`USER WRITTEN / PASTED INPUT:\n${inputText.trim()}`);
  }
  if (fileContext.trim()) {
    parts.push(`UPLOADED FILE CONTENT:\n${fileContext.trim()}`);
  }
  if (tables.length > 0) {
    const serializedTables = tables
      .map((t) => {
        const headerLine = t.headers.join(' | ');
        const rowLines = t.rows
          .slice(0, 60)
          .map((r) => r.map((c) => (c === null ? '' : String(c))).join(' | '))
          .join('\n');
        return `TABLE (${t.sheetName}, ${t.totalRows} total rows):\n${headerLine}\n${rowLines}`;
      })
      .join('\n\n');
    parts.push(`STRUCTURED TABULAR DATA:\n${serializedTables}`);
  }
  return parts.join('\n\n---\n\n').slice(0, 45000);
}

const MODE_DESCRIPTIONS: Record<StorytellingMode, string> = {
  moral: 'Transform the content into a meaningful narrative with clear ethical choices, human resonance, and an explicit life lesson.',
  educational: 'Explain the concepts clearly through an engaging, memorable story that builds intuition step-by-step.',
  academic: 'Convert academic, scientific, historical, or technical material into a rigorous yet deeply readable narrative prioritizing precision.',
  business: 'Turn business metrics, reports, and operational data into a compelling executive narrative highlighting drivers, risks, and outcomes.',
  fictional: 'Craft an imaginative fictional narrative inspired by the supplied facts while explicitly separating creative framing from real data.',
  childrens: 'Explain the core ideas using warm, vivid, simple storytelling suitable for young readers without distorting the core truths.',
  historical: 'Present events and developments through chronological storytelling grounded in dates, causes, and human turning points.',
  inspirational: 'Highlight resilience, breakthroughs, and human potential emerging directly from the source material.',
  custom: 'Follow the user custom storytelling direction closely while staying anchored to the supplied source material.',
};

export async function extractPdfTextWithGemini(
  base64Pdf: string,
  fileName: string
): Promise<string> {
  const ai = getGeminiClient();
  const response = await generateWithTextFallback(ai, (model) => ({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'application/pdf',
            data: base64Pdf,
          },
        },
        {
          text: `Extract all readable text, headings, key numbers, and table data faithfully from "${fileName}". Do not invent or extrapolate anything not in the document.`,
        },
      ],
    },
  }));
  return (response.text ?? '').trim();
}

export async function generateStoryWithGemini(params: {
  inputText: string;
  fileContext: string;
  tables: TablePreview[];
  config: StoryConfig;
}): Promise<Omit<GeneratedStory, 'id' | 'createdAt' | 'sourcePreview' | 'config'>> {
  const ai = getGeminiClient();
  const sourcePayload = buildSourcePayload(
    params.inputText,
    params.fileContext,
    params.tables
  );

  const lengthGuidance =
    params.config.length === 'short'
      ? '3 concise narrative sections (approx. 300-450 words total).'
      : params.config.length === 'long'
        ? '5-6 rich, detailed narrative sections (approx. 850-1150 words total).'
        : '4 well-paced narrative sections (approx. 550-750 words total).';

  const systemInstruction = `You are StorySphere AI, a master narrative designer and factual synthesizer.
CRITICAL GROUNDING RULES:
1. Every story MUST remain directly relevant to and anchored in the user's supplied input or uploaded files. Never drift into unrelated topics.
2. Preserve important facts, numbers, dates, entities, and concepts accurately from the source.
3. NEVER invent statistics, fake citations, or unsupported numbers. Do not present fictional framing as factual data.
4. Explicitly separate creative storytelling elements from verified source facts in "factualVsCreativeNote" and flag factual sections with "isFactualAnchor": true.
5. Write in ${params.config.language}.
6. Mode guidance: ${MODE_DESCRIPTIONS[params.config.mode]}
7. Length target: ${lengthGuidance}
8. Tone: ${params.config.tone}. Complexity: ${params.config.complexity}. Target audience: ${params.config.audience}.
${params.config.customTitle ? `9. Preferred title direction: "${params.config.customTitle}".` : ''}
${params.config.mode === 'custom' && params.config.customPrompt ? `10. Custom story instruction from user: "${params.config.customPrompt}".` : ''}`;

  const response = await generateWithTextFallback(ai, (model) => ({
    model,
    contents: `Analyze the following source material thoroughly, then weave it into a grounded, engaging story following all rules:\n\n${sourcePayload}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            introduction: { type: Type.STRING },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  heading: { type: Type.STRING },
                  content: { type: Type.STRING },
                  isFactualAnchor: { type: Type.BOOLEAN },
                  highlightedConcepts: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: [
                  'id',
                  'heading',
                  'content',
                  'isFactualAnchor',
                  'highlightedConcepts',
                ],
              },
            },
            keyTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            moralOrLesson: { type: Type.STRING },
            inputSummary: { type: Type.STRING },
            extractedFacts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  fact: { type: Type.STRING },
                  sourceValue: { type: Type.STRING },
                },
                required: ['fact'],
              },
            },
            factualVsCreativeNote: { type: Type.STRING },
            topicDomain: {
              type: Type.STRING,
              enum: [
                'science',
                'history',
                'business',
                'moral',
                'literature',
                'education',
                'general',
              ],
            },
          },
          required: [
            'title',
            'subtitle',
            'introduction',
            'sections',
            'keyTakeaways',
            'moralOrLesson',
            'inputSummary',
            'extractedFacts',
            'factualVsCreativeNote',
            'topicDomain',
          ],
        },
      },
    }));

  const raw = (response.text ?? '{}').trim();
  return JSON.parse(raw);
}

export async function transformStoryWithGemini(params: {
  story: GeneratedStory;
  sourcePayload: string;
  action: 'longer' | 'simplify' | 'change_style' | 'rewrite_section';
  newMode?: StorytellingMode;
  sectionId?: string;
  rewriteInstruction?: string;
}): Promise<Omit<GeneratedStory, 'id' | 'createdAt' | 'sourcePreview' | 'config'>> {
  const ai = getGeminiClient();

  let actionPrompt = '';
  if (params.action === 'longer') {
    actionPrompt =
      'Expand this story into a deeper, richer, longer narrative (add nuance, vivid detail, and 1-2 more sections) while keeping 100% of facts grounded in the original source.';
  } else if (params.action === 'simplify') {
    actionPrompt =
      'Simplify the vocabulary, sentence structure, and explanations so the story is crystal clear and effortless to read, without losing key source facts.';
  } else if (params.action === 'change_style') {
    const mode = params.newMode ?? params.story.config.mode;
    actionPrompt = `Retell this exact source material in the "${mode}" storytelling mode (${MODE_DESCRIPTIONS[mode]}). Preserve all source facts and numbers.`;
  } else if (params.action === 'rewrite_section') {
    actionPrompt = `Rewrite ONLY the section with id "${params.sectionId}" to make it stronger${
      params.rewriteInstruction ? ` following this guidance: "${params.rewriteInstruction}"` : ''
    }. Keep all other sections intact and preserve factual grounding.`;
  }

  const response = await generateWithTextFallback(ai, (model) => ({
    model,
    contents: `${actionPrompt}\n\nORIGINAL SOURCE MATERIAL:\n${params.sourcePayload.slice(0, 18000)}\n\nCURRENT STORY JSON:\n${JSON.stringify(
        {
          title: params.story.title,
          subtitle: params.story.subtitle,
          introduction: params.story.introduction,
          sections: params.story.sections,
          keyTakeaways: params.story.keyTakeaways,
          moralOrLesson: params.story.moralOrLesson,
          inputSummary: params.story.inputSummary,
          extractedFacts: params.story.extractedFacts,
          factualVsCreativeNote: params.story.factualVsCreativeNote,
          topicDomain: params.story.topicDomain,
        }
      )}`,
      config: {
        systemInstruction:
          'You are StorySphere AI. Transform the story as requested while maintaining strict factual grounding in the original source material. Never invent statistics.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            introduction: { type: Type.STRING },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  heading: { type: Type.STRING },
                  content: { type: Type.STRING },
                  isFactualAnchor: { type: Type.BOOLEAN },
                  highlightedConcepts: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: [
                  'id',
                  'heading',
                  'content',
                  'isFactualAnchor',
                  'highlightedConcepts',
                ],
              },
            },
            keyTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            moralOrLesson: { type: Type.STRING },
            inputSummary: { type: Type.STRING },
            extractedFacts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  fact: { type: Type.STRING },
                  sourceValue: { type: Type.STRING },
                },
                required: ['fact'],
              },
            },
            factualVsCreativeNote: { type: Type.STRING },
            topicDomain: {
              type: Type.STRING,
              enum: [
                'science',
                'history',
                'business',
                'moral',
                'literature',
                'education',
                'general',
              ],
            },
          },
          required: [
            'title',
            'subtitle',
            'introduction',
            'sections',
            'keyTakeaways',
            'moralOrLesson',
            'inputSummary',
            'extractedFacts',
            'factualVsCreativeNote',
            'topicDomain',
          ],
        },
      },
    }));

  const raw = (response.text ?? '{}').trim();
  return JSON.parse(raw);
}

export async function generateVisualWithGemini(params: {
  story: GeneratedStory;
  sourcePayload: string;
}): Promise<StoryVisual> {
  const ai = getGeminiClient();

  const response = await generateWithTextFallback(ai, (model) => ({
    model,
    contents: `Create a deeply informative, domain-specific interactive visual concept diagram for this story and its source data.
Every node, connection, annotation, keyword, illustration element, and numerical chart series MUST come directly from the story and source data below.

STORY TITLE: ${params.story.title}
DOMAIN: ${params.story.topicDomain}
INTRODUCTION: ${params.story.introduction}
SECTIONS: ${params.story.sections.map((s) => `${s.heading}: ${s.content}`).join('\n')}
EXTRACTED FACTS: ${JSON.stringify(params.story.extractedFacts)}
SOURCE EXCERPT: ${params.sourcePayload.slice(0, 14000)}`,
      config: {
        systemInstruction: `You are StorySphere AI's Visual Architect.
Design a structured, interactive concept visualization:
- Generate 6 to 9 well-chosen concept nodes ("nodes") that capture the core thesis, key actors/factors, intermediate mechanisms, and outcomes/morals.
- Give each node a concise "label" (2-5 words), "shortTag" (1-2 words), rich "explanation" (1-2 clear sentences), "category", "importance" (1=supporting, 2=major, 3=central core), "iconHint", optional "metricBadge" (ONLY if grounded in actual source numbers!), and sequential "stepOrder" (1..N).
- Create 6 to 11 meaningful directional "connections" linking node IDs with concise action verbs ("powers", "transforms into", "triggers", "increases", "teaches").
- Create 3 to 4 crisp "annotations" highlighting critical takeaways.
- Include 6 to 10 "keywords".
- Design "illustrationScene" representing a bespoke visual metaphor (e.g. photosynthesis cycle, historical railway journey, business growth funnel, moral balance) with 4 to 6 visual elements.
- For "chartData": ONLY set "hasNumericData": true and populate "series" if the source actually contains numerical measurements, dates/values, or tabular quantities! Never invent fake numbers. If no numbers exist in the source, set "hasNumericData": false and leave "series" empty.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            visualTitle: { type: Type.STRING },
            visualSubtitle: { type: Type.STRING },
            recommendedLayout: {
              type: Type.STRING,
              enum: ['infographic', 'mindmap', 'timeline', 'conceptmap'],
            },
            sceneTheme: {
              type: Type.STRING,
              enum: ['science', 'history', 'business', 'moral', 'nature', 'general'],
            },
            nodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  shortTag: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    enum: ['core', 'factor', 'outcome', 'character', 'event'],
                  },
                  importance: { type: Type.INTEGER },
                  iconHint: {
                    type: Type.STRING,
                    enum: [
                      'sun',
                      'water',
                      'leaf',
                      'chart',
                      'book',
                      'clock',
                      'sparkles',
                      'users',
                      'lightbulb',
                      'shield',
                      'globe',
                      'zap',
                      'target',
                      'layers',
                    ],
                  },
                  metricBadge: { type: Type.STRING },
                  stepOrder: { type: Type.INTEGER },
                },
                required: [
                  'id',
                  'label',
                  'shortTag',
                  'explanation',
                  'category',
                  'importance',
                  'iconHint',
                  'stepOrder',
                ],
              },
            },
            connections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  fromId: { type: Type.STRING },
                  toId: { type: Type.STRING },
                  label: { type: Type.STRING },
                  strength: { type: Type.STRING, enum: ['primary', 'secondary'] },
                },
                required: ['fromId', 'toId', 'label', 'strength'],
              },
            },
            annotations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                  nodeId: { type: Type.STRING },
                },
                required: ['title', 'detail'],
              },
            },
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            illustrationScene: {
              type: Type.OBJECT,
              properties: {
                sceneTitle: { type: Type.STRING },
                motifType: {
                  type: Type.STRING,
                  enum: ['cycle', 'journey', 'growth', 'network', 'balance'],
                },
                elements: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      role: { type: Type.STRING },
                      shape: {
                        type: Type.STRING,
                        enum: ['circle', 'hexagon', 'diamond', 'pill', 'wave'],
                      },
                      accent: {
                        type: Type.STRING,
                        enum: ['violet', 'coral', 'blue', 'amber', 'emerald'],
                      },
                    },
                    required: ['label', 'role', 'shape', 'accent'],
                  },
                },
              },
              required: ['sceneTitle', 'motifType', 'elements'],
            },
            chartData: {
              type: Type.OBJECT,
              properties: {
                hasNumericData: { type: Type.BOOLEAN },
                chartType: {
                  type: Type.STRING,
                  enum: ['bar', 'line', 'area', 'pie'],
                },
                title: { type: Type.STRING },
                xAxisLabel: { type: Type.STRING },
                yAxisLabel: { type: Type.STRING },
                series: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      value: { type: Type.NUMBER },
                      secondaryValue: { type: Type.NUMBER },
                      unit: { type: Type.STRING },
                    },
                    required: ['name', 'value'],
                  },
                },
              },
              required: [
                'hasNumericData',
                'chartType',
                'title',
                'xAxisLabel',
                'yAxisLabel',
                'series',
              ],
            },
          },
          required: [
            'visualTitle',
            'visualSubtitle',
            'recommendedLayout',
            'sceneTheme',
            'nodes',
            'connections',
            'annotations',
            'keywords',
            'illustrationScene',
            'chartData',
          ],
        },
      },
    }));

  const raw = (response.text ?? '{}').trim();
  return JSON.parse(raw);
}

export async function generateInsightsWithGemini(params: {
  inputText: string;
  fileContext: string;
  tables: TablePreview[];
  storyTitle?: string;
}): Promise<StoryInsights> {
  const ai = getGeminiClient();
  const sourcePayload = buildSourcePayload(
    params.inputText,
    params.fileContext,
    params.tables
  );

  const response = await generateWithTextFallback(ai, (model) => ({
    model,
    contents: `Perform a rigorous, strictly factual "Discover Insights" analysis of the following source data/text${
        params.storyTitle ? ` (associated story: "${params.storyTitle}")` : ''
      }:\n\n${sourcePayload}`,
      config: {
        systemInstruction: `You are StorySphere AI's Data & Pattern Analyst.
STRICT INTEGRITY RULES:
1. Extract ONLY patterns, relationships, trends, observations, unexpected findings, and themes directly evidenced in the source.
2. NEVER invent statistics, fake percentages, or unsupported numbers.
3. For "charts":
   - If the source contains quantitative numbers, spreadsheet columns, dates with measurements, or tabular figures, build 1 to 3 accurate charts ('bar', 'pie', 'line', 'area') using ONLY the exact numbers from the input! Set "hasQuantitativeCharts": true.
   - If the input is purely qualitative prose with NO numerical measurements, set "hasQuantitativeCharts": false and return an empty "charts" array (we will visualize thematic prominence from "mainThemes" instead of fabricating fake numbers!).
4. For "mainThemes", provide 3 to 5 themes with relative prominence weights summing roughly to 100 based on text focus.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: { type: Type.STRING },
            patterns: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            relationships: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  entityA: { type: Type.STRING },
                  entityB: { type: Type.STRING },
                  relationship: { type: Type.STRING },
                },
                required: ['entityA', 'entityB', 'relationship'],
              },
            },
            trends: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            keyObservations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            unexpectedFindings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            mainThemes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  theme: { type: Type.STRING },
                  weight: { type: Type.INTEGER },
                  description: { type: Type.STRING },
                },
                required: ['theme', 'weight', 'description'],
              },
            },
            charts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  chartType: {
                    type: Type.STRING,
                    enum: ['bar', 'pie', 'line', 'area'],
                  },
                  xKey: { type: Type.STRING },
                  yKey: { type: Type.STRING },
                  unit: { type: Type.STRING },
                  data: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        value: { type: Type.NUMBER },
                        comparison: { type: Type.NUMBER },
                      },
                      required: ['label', 'value'],
                    },
                  },
                },
                required: [
                  'id',
                  'title',
                  'description',
                  'chartType',
                  'xKey',
                  'yKey',
                  'data',
                ],
              },
            },
            hasQuantitativeCharts: { type: Type.BOOLEAN },
            dataGroundedDisclaimer: { type: Type.STRING },
          },
          required: [
            'executiveSummary',
            'patterns',
            'relationships',
            'trends',
            'keyObservations',
            'unexpectedFindings',
            'mainThemes',
            'charts',
            'hasQuantitativeCharts',
            'dataGroundedDisclaimer',
          ],
        },
      },
    }));

  const raw = (response.text ?? '{}').trim();
  return JSON.parse(raw);
}

function sanitizeSvgMarkup(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .trim();
}

export async function generateInteractiveImageWithGemini(params: {
  story: GeneratedStory;
  sourcePayload: string;
}): Promise<StoryInteractiveImage> {
  const ai = getGeminiClient();

  const isEducational =
    params.story.config.mode === 'educational' ||
    params.story.config.mode === 'academic' ||
    params.story.config.mode === 'business' ||
    params.story.topicDomain === 'science' ||
    params.story.topicDomain === 'business' ||
    params.story.topicDomain === 'education';

  const response = await generateWithTextFallback(ai, (model) => ({
    model,
    contents: `Create a vivid, recognizable editorial illustration in SVG (viewBox="0 0 960 540") that visually depicts THIS SPECIFIC STORY—never generic abstract circles or a mind map.
${
  isEducational
    ? 'EDUCATIONAL FOCUS: Illustrate the concrete mechanism, scientific scene, historical device, ecosystem, or data pillars directly from the story so viewers immediately recognize what the story teaches.'
    : 'STORY SCENE FOCUS: Illustrate a memorable scene from the story showing its real setting, characters, landmarks, vehicles, props, and atmosphere.'
}

STORY TITLE: ${params.story.title}
MODE: ${params.story.config.mode}
DOMAIN: ${params.story.topicDomain}
INTRO: ${params.story.introduction}
SECTIONS: ${params.story.sections.map((s) => `${s.heading}: ${s.content}`).join('\n')}
FACTS: ${JSON.stringify(params.story.extractedFacts)}
SOURCE CONTEXT: ${params.sourcePayload.slice(0, 10000)}`,
    config: {
      systemInstruction: `You are StorySphere AI's Lead Editorial Vector Illustrator.
Output JSON containing a richly crafted, multi-layered <svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg"> in "svgMarkup":
1. STRICT STORY RELEVANCE: Draw the actual concrete scenes, objects, characters, landscapes, architecture, spacecraft, nature, or quantitative visuals described in the story. Never draw random unrelated shapes, and NEVER draw a mind map with floating bubble pins or connecting arrows over the picture.
2. HIGH-CRAFT VECTOR ARTWORK ("svgMarkup"):
   - Use <defs> with harmonious <linearGradient> and <radialGradient> lighting (deep atmospheric backdrops, glowing focal accents).
   - Compose clear depth layers: sky/atmosphere -> distant horizon/environment -> detailed multi-part hero subjects (<g> groups of paths, curves, highlights, shadows) -> foreground framing details.
   - Keep any text inside the SVG minimal (0 to 4 short 1–3 word labels only where genuinely helpful, high contrast, readable font-size 13–16).
   - Never include <script>, <style>, <foreignObject>, <image>, or inline event handlers.
3. "hotspots": Create 4 Scene & Concept Notes for the side Explorer panel (with xPercent 15..85 and yPercent 18..82 pointing to where that story detail lives on the 960x540 canvas). These appear in the sidebar only—never overlaid on top of the artwork.
4. Pick matching "backdropKey", "paletteId", 2-color "skyGradient", and 3 "designTags".`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          caption: { type: Type.STRING },
          narrativeMode: {
            type: Type.STRING,
            enum: ['educational_concepts', 'fictional_scene', 'mixed_visual'],
          },
          backdropKey: {
            type: Type.STRING,
            enum: [
              'science_lab',
              'fictional_world',
              'historical_voyage',
              'business_prism',
              'moral_lantern',
              'visual_atlas',
              'data_narrative',
              'hero_atlas',
            ],
          },
          paletteId: {
            type: Type.STRING,
            enum: ['aurora', 'sunset', 'oceanic', 'botanical', 'twilight'],
          },
          skyGradient: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          svgMarkup: { type: Type.STRING },
          hotspots: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                xPercent: { type: Type.NUMBER },
                yPercent: { type: Type.NUMBER },
                label: { type: Type.STRING },
                kind: {
                  type: Type.STRING,
                  enum: [
                    'concept',
                    'scene',
                    'character',
                    'metric',
                    'turning_point',
                  ],
                },
                summary: { type: Type.STRING },
                deepDetail: { type: Type.STRING },
                badge: { type: Type.STRING },
                accentColor: {
                  type: Type.STRING,
                  enum: ['violet', 'coral', 'amber', 'emerald', 'blue'],
                },
              },
              required: [
                'id',
                'xPercent',
                'yPercent',
                'label',
                'kind',
                'summary',
                'deepDetail',
                'accentColor',
              ],
            },
          },
          designTags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          'title',
          'caption',
          'narrativeMode',
          'backdropKey',
          'paletteId',
          'skyGradient',
          'svgMarkup',
          'hotspots',
          'designTags',
        ],
      },
    },
  }));

  const raw = (response.text ?? '{}').trim();
  const parsed = JSON.parse(raw) as StoryInteractiveImage;
  if (!Array.isArray(parsed.skyGradient) || parsed.skyGradient.length < 2) {
    parsed.skyGradient = ['#1E1B4B', '#9D174D'];
  }
  if (typeof parsed.svgMarkup === 'string') {
    parsed.svgMarkup = sanitizeSvgMarkup(parsed.svgMarkup);
  }
  return parsed;
}

const NARRATION_STYLE_PROMPTS: Record<StoryNarrationStyle, string> = {
  storyteller: 'Warm, engaging, expressive storyteller with natural dramatic pauses',
  educator: 'Clear, articulate, encouraging educator explaining ideas step by step',
  executive: 'Crisp, confident, composed executive briefing narrator',
  calm: 'Gentle, soothing, measured bedtime-story voice',
  dramatic: 'Rich, cinematic narrator with vivid emotional emphasis',
};

function chunkTextForTts(text: string, maxChunkChars = 1800): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChunkChars) return [cleaned];

  const sentences = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) ?? [cleaned];
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if ((current + ' ' + sentence).trim().length > maxChunkChars && current.trim()) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current = (current + ' ' + sentence).trim();
    }
  }
  if (current.trim()) {
    chunks.push(current.trim());
  }
  return chunks;
}

function concatenateWavClips(clips: Buffer[]): Buffer {
  if (clips.length === 1) return clips[0];
  const header = Buffer.from(clips[0].subarray(0, 44));
  const pcmBodies = clips.map((buf) =>
    buf.length > 44 ? buf.subarray(44) : buf
  );
  const totalPcmLength = pcmBodies.reduce((acc, b) => acc + b.length, 0);
  // Update standard 44-byte RIFF WAV sizes
  if (header.length >= 44 && header.toString('ascii', 0, 4) === 'RIFF') {
    header.writeUInt32LE(36 + totalPcmLength, 4);
    header.writeUInt32LE(totalPcmLength, 40);
  }
  return Buffer.concat([header, ...pcmBodies]);
}

export async function generateStoryAudioWithGemini(params: {
  story: GeneratedStory;
  voiceName: StoryVoiceName;
  narrationStyle: StoryNarrationStyle;
}): Promise<{ audioDataUrl: string; mimeType: string }> {
  const ai = getGeminiClient();

  const narrationTextParts = [
    `${params.story.title}.`,
    params.story.subtitle ? `${params.story.subtitle}.` : '',
    params.story.introduction || '',
    ...(params.story.sections ?? []).map((s) => `${s.heading}. ${s.content}`),
    params.story.moralOrLesson
      ? `Core takeaway: ${params.story.moralOrLesson}`
      : '',
  ].filter(Boolean);

  const fullScript = narrationTextParts.join('\n\n');
  const chunks = chunkTextForTts(fullScript, 1800).slice(0, 6);

  const stylePrompt = `${NARRATION_STYLE_PROMPTS[params.narrationStyle]}. Language: ${
    params.story.config?.language || 'English'
  }. Tone: ${params.story.config?.tone || 'engaging'}.`;

  const baseClientOpts = {
    apiKey: process.env.GEMINI_API_KEY?.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  };
  const v1AlphaAi = new GoogleGenAI({ ...baseClientOpts, apiVersion: 'v1alpha' });
  const v1BetaAi = new GoogleGenAI({ ...baseClientOpts, apiVersion: 'v1beta' });

  const wavBuffers: Buffer[] = [];

  for (const chunkText of chunks) {
    const requestPayload = {
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: chunkText,
              speechMetadata: {
                style: stylePrompt,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: params.voiceName },
          },
        },
      },
    };

    const callTts = async () => {
      try {
        return await ai.models.generateContent(requestPayload);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (!msg.includes('Unknown name')) {
          throw err;
        }
        // Retry against v1beta / v1alpha / prompt-directed AUDIO if upstream schema differs
        for (const candidate of [
          () => v1AlphaAi.models.generateContent(requestPayload),
          () => v1BetaAi.models.generateContent(requestPayload),
          () =>
            v1AlphaAi.models.generateContent({
              model: 'gemini-3.8-flash-lite-tts',
              contents: [
                {
                  role: 'user',
                  parts: [{ text: chunkText }],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: params.voiceName },
                  },
                },
              },
            }),
          () =>
            ai.models.generateContent({
              model: 'gemini-3.8-flash-lite-tts',
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: `[Voice: ${params.voiceName}; Style: ${stylePrompt}]\n\n${chunkText}`,
                    },
                  ],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
              },
            }),
        ]) {
          try {
            return await candidate();
          } catch (innerErr) {
            const innerMsg =
              innerErr instanceof Error ? innerErr.message : String(innerErr);
            if (!innerMsg.includes('Unknown name')) {
              throw innerErr;
            }
          }
        }
        throw err;
      }
    };

    const response = await withRetry(callTts);

    const audioPart = response.candidates?.[0]?.content?.parts?.find(
      (p) => p.inlineData?.data
    );
    const base64Audio = audioPart?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('Speech model returned no audio data for this story.');
    }
    wavBuffers.push(Buffer.from(base64Audio, 'base64'));
  }

  const combinedWav = concatenateWavClips(wavBuffers);
  return {
    audioDataUrl: `data:audio/wav;base64,${combinedWav.toString('base64')}`,
    mimeType: 'audio/wav',
  };
}

export async function generateStoryQuizWithGemini(params: {
  story: GeneratedStory;
  sourcePayload: string;
  difficulty: QuizDifficulty;
  questionCount: number;
}): Promise<StoryQuiz> {
  const ai = getGeminiClient();
  const safeCount = Math.min(8, Math.max(3, Math.round(params.questionCount || 5)));

  const difficultyGuide: Record<QuizDifficulty, string> = {
    easy: 'Clear recall & core concept check questions with straightforward distractors.',
    medium: 'Balanced comprehension, cause-and-effect reasoning, and factual detail checks.',
    challenging:
      'Deeper analytical synthesis, numerical accuracy checks, and nuanced relationship questions.',
  };

  const response = await generateWithTextFallback(ai, (model) => ({
    model,
    contents: `Generate an engaging, strictly grounded ${safeCount}-question quiz for this story.

QUIZ DIFFICULTY: ${params.difficulty} (${difficultyGuide[params.difficulty]})
LANGUAGE: ${params.story.config?.language || 'English'}
STORY TITLE: ${params.story.title}
SUBTITLE: ${params.story.subtitle}
INTRO: ${params.story.introduction}
SECTIONS:
${(params.story.sections ?? []).map((s) => `[${s.heading}] ${s.content}`).join('\n\n')}
KEY TAKEAWAYS: ${JSON.stringify(params.story.keyTakeaways ?? [])}
MORAL/LESSON: ${params.story.moralOrLesson || ''}
EXTRACTED FACTS: ${JSON.stringify(params.story.extractedFacts ?? [])}
SOURCE CONTEXT: ${params.sourcePayload.slice(0, 12000)}`,
      config: {
        systemInstruction: `You are StorySphere AI's Interactive Quiz Designer.
Create a ${safeCount}-question comprehension and concept-mastery quiz in ${params.story.config?.language || 'English'}:
1. Every question, option, and explanation MUST come directly from the story and source facts—never invent external trivia or unsupported numbers.
2. Mix 'multiple_choice' (exactly 4 concise options) and 1-2 'true_false' questions (exact options: ["True", "False"] or localized equivalents).
3. Ensure "correctIndex" is a valid 0-based index matching the exact right answer in "options", and distribute correctIndex evenly across 0, 1, 2, 3.
4. Provide a warm, helpful 1-2 sentence "explanation" clarifying why the answer is right, plus a crisp "sourceAnchor" naming the exact fact or story section, and a 1-3 word "conceptTag".
5. Give the quiz a friendly, inviting "title" and 1-sentence "subtitle".`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            difficulty: {
              type: Type.STRING,
              enum: ['easy', 'medium', 'challenging'],
            },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  question: { type: Type.STRING },
                  type: {
                    type: Type.STRING,
                    enum: ['multiple_choice', 'true_false'],
                  },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                  sourceAnchor: { type: Type.STRING },
                  conceptTag: { type: Type.STRING },
                },
                required: [
                  'id',
                  'question',
                  'type',
                  'options',
                  'correctIndex',
                  'explanation',
                  'sourceAnchor',
                  'conceptTag',
                ],
              },
            },
          },
          required: ['title', 'subtitle', 'difficulty', 'questions'],
        },
      },
    }));

  const raw = (response.text ?? '{}').trim();
  const parsed = JSON.parse(raw) as StoryQuiz;
  const normalizedQuestions = (parsed.questions ?? []).map((q, idx) => {
    const safeOptions =
      Array.isArray(q.options) && q.options.length >= 2
        ? q.options
        : ['True', 'False'];
    const safeCorrectIndex =
      typeof q.correctIndex === 'number' &&
      q.correctIndex >= 0 &&
      q.correctIndex < safeOptions.length
        ? q.correctIndex
        : 0;
    return {
      ...q,
      id: q.id || `q-${idx + 1}`,
      options: safeOptions,
      correctIndex: safeCorrectIndex,
    };
  });

  return {
    title: parsed.title || `${params.story.title} — Story Quiz`,
    subtitle:
      parsed.subtitle ||
      'Check your grasp of the key ideas, facts, and narrative turning points.',
    difficulty: params.difficulty,
    questions: normalizedQuestions,
  };
}
