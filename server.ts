import express from 'express';
import path from 'path';
import multer from 'multer';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { parseUploadedFile, isSupportedFile } from './server/fileParser.ts';
import {
  GeminiConfigError,
  generateStoryWithGemini,
  transformStoryWithGemini,
  generateVisualWithGemini,
  generateInteractiveImageWithGemini,
  generateInsightsWithGemini,
  generateStoryAudioWithGemini,
  generateStoryQuizWithGemini,
  isDailyQuotaError,
  isRateOrQuotaError,
} from './server/gemini.ts';
import type {
  StoryConfig,
  TablePreview,
  GeneratedStory,
  StoryVoiceName,
  StoryNarrationStyle,
  QuizDifficulty,
} from './src/types/story.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB max
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    if (!isSupportedFile(file.originalname)) {
      cb(
        new Error(
          'Unsupported file type. Please upload .xlsx, .xls, .csv, .tsv, .pdf, .docx, .txt, .md, or .json.'
        )
      );
      return;
    }
    cb(null, true);
  },
});

function handleApiError(res: express.Response, err: unknown) {
  if (err instanceof GeminiConfigError) {
    return res.status(err.status).json({
      error: err.message,
      code: err.code,
    });
  }
  const msg = err instanceof Error ? err.message : 'Unexpected server error';

  if (
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('403')
  ) {
    console.warn('[StorySphere API Auth]', 'Gemini API key rejected (403).');
    return res.status(403).json({
      error:
        'The configured Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
      code: 'API_KEY_INVALID',
    });
  }
  if (isRateOrQuotaError(err)) {
    const dailyQuota = isDailyQuotaError(err);
    const retryMatch = msg.match(/Please retry in ([^."\\]+)/i);
    const retryHint = retryMatch?.[1]?.trim();
    console.warn(
      '[StorySphere API Quota]',
      dailyQuota ? 'Daily free-tier quota reached.' : 'Rate limit reached.'
    );
    return res.status(429).json({
      error: dailyQuota
        ? `Free-tier daily quota reached for this Gemini model${retryHint ? ` (resets in ~${retryHint.replace(/\.\d+s$/, 's')})` : ''}. Add a billing-enabled API key in Settings > Secrets to increase your quota, or try Sample Showcase Mode.`
        : 'Gemini API rate limit reached. Please wait a moment and try again, or use a billing-enabled API key in Settings > Secrets for higher limits.',
      code: dailyQuota ? 'QUOTA_EXHAUSTED' : 'RATE_LIMITED',
    });
  }

  console.error('[StorySphere API Error]', msg);
  return res.status(500).json({
    error: msg,
    code: 'SERVER_ERROR',
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Health & API status check (does NOT expose key value)
  app.get('/api/health', (_req, res) => {
    const key = process.env.GEMINI_API_KEY?.trim();
    const aiConfigured = Boolean(key && key !== 'MY_GEMINI_API_KEY');
    res.json({
      status: 'ok',
      aiConfigured,
    });
  });

  // Upload and extract content from multiple supported file formats
  app.post('/api/parse-file', (req, res) => {
    upload.array('files', 5)(req, res, async (uploadErr) => {
      if (uploadErr) {
        return res.status(400).json({
          error: uploadErr instanceof Error ? uploadErr.message : 'File upload failed.',
          code: 'UPLOAD_ERROR',
        });
      }

      const uploadedFiles = req.files as Express.Multer.File[] | undefined;
      if (!uploadedFiles || uploadedFiles.length === 0) {
        return res.status(400).json({
          error: 'No files were uploaded.',
          code: 'NO_FILES',
        });
      }

      try {
        const parsedResults = [];
        for (const f of uploadedFiles) {
          const parsed = await parseUploadedFile(f.buffer, f.originalname);
          parsedResults.push(parsed);
        }
        return res.json({ files: parsedResults });
      } catch (err) {
        return res.status(400).json({
          error: err instanceof Error ? err.message : 'Failed to parse file.',
          code: 'PARSE_ERROR',
        });
      }
    });
  });

  // Generate grounded story from plain text, uploaded file data, or both
  app.post('/api/story/generate', async (req, res) => {
    try {
      const {
        inputText = '',
        fileContext = '',
        tables = [],
        config,
      } = req.body as {
        inputText?: string;
        fileContext?: string;
        tables?: TablePreview[];
        config?: StoryConfig;
      };

      if (!String(inputText).trim() && !String(fileContext).trim() && (!Array.isArray(tables) || tables.length === 0)) {
        return res.status(400).json({
          error: 'Please enter some text or upload a supported file before generating a story.',
          code: 'EMPTY_INPUT',
        });
      }

      if (!config || !config.mode) {
        return res.status(400).json({
          error: 'Storytelling configuration is required.',
          code: 'INVALID_CONFIG',
        });
      }

      const generated = await generateStoryWithGemini({
        inputText: String(inputText),
        fileContext: String(fileContext),
        tables: Array.isArray(tables) ? tables : [],
        config,
      });

      return res.json({ story: generated });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  // Transform or rewrite a generated story / section
  app.post('/api/story/transform', async (req, res) => {
    try {
      const { story, sourcePayload, action, newMode, sectionId, rewriteInstruction } =
        req.body as {
          story: GeneratedStory;
          sourcePayload: string;
          action: 'longer' | 'simplify' | 'change_style' | 'rewrite_section';
          newMode?: StoryConfig['mode'];
          sectionId?: string;
          rewriteInstruction?: string;
        };

      if (!story || !action) {
        return res.status(400).json({
          error: 'Story and transformation action are required.',
          code: 'INVALID_REQUEST',
        });
      }

      const updated = await transformStoryWithGemini({
        story,
        sourcePayload: String(sourcePayload ?? ''),
        action,
        newMode,
        sectionId,
        rewriteInstruction,
      });

      return res.json({ story: updated });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  // Generate Interactive Visual Concept Diagram / Infographic / Mind Map / Timeline
  app.post('/api/story/visualize', async (req, res) => {
    try {
      const { story, sourcePayload } = req.body as {
        story: GeneratedStory;
        sourcePayload: string;
      };

      if (!story) {
        return res.status(400).json({
          error: 'A generated story is required to build its visual atlas.',
          code: 'INVALID_REQUEST',
        });
      }

      const visual = await generateVisualWithGemini({
        story,
        sourcePayload: String(sourcePayload ?? ''),
      });

      return res.json({ visual });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  // Generate Interactive Story Image (concepts for educational stories, scenes for fictional stories)
  app.post('/api/story/interactive-image', async (req, res) => {
    try {
      const { story, sourcePayload } = req.body as {
        story: GeneratedStory;
        sourcePayload: string;
      };

      if (!story) {
        return res.status(400).json({
          error: 'A generated story is required to create its interactive image.',
          code: 'INVALID_REQUEST',
        });
      }

      const interactiveImage = await generateInteractiveImageWithGemini({
        story,
        sourcePayload: String(sourcePayload ?? ''),
      });

      return res.json({ interactiveImage });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  // Generate narrated WAV audio for a generated story
  app.post('/api/story/audio', async (req, res) => {
    try {
      const {
        story,
        voiceName = 'Kore',
        narrationStyle = 'storyteller',
      } = req.body as {
        story: GeneratedStory;
        voiceName?: StoryVoiceName;
        narrationStyle?: StoryNarrationStyle;
      };

      if (!story || !story.title) {
        return res.status(400).json({
          error: 'A generated story is required to synthesize audio.',
          code: 'INVALID_REQUEST',
        });
      }

      const validVoices = new Set<StoryVoiceName>([
        'Kore',
        'Puck',
        'Charon',
        'Fenrir',
        'Zephyr',
      ]);
      const safeVoice: StoryVoiceName = validVoices.has(voiceName)
        ? voiceName
        : 'Kore';

      const validStyles = new Set<StoryNarrationStyle>([
        'storyteller',
        'educator',
        'executive',
        'calm',
        'dramatic',
      ]);
      const safeStyle: StoryNarrationStyle = validStyles.has(narrationStyle)
        ? narrationStyle
        : 'storyteller';

      const result = await generateStoryAudioWithGemini({
        story,
        voiceName: safeVoice,
        narrationStyle: safeStyle,
      });

      return res.json({
        audio: {
          ...result,
          voiceName: safeVoice,
          narrationStyle: safeStyle,
        },
      });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  // Generate an interactive grounded quiz for a generated story
  app.post('/api/story/quiz', async (req, res) => {
    try {
      const {
        story,
        sourcePayload = '',
        difficulty = 'medium',
        questionCount = 5,
      } = req.body as {
        story: GeneratedStory;
        sourcePayload?: string;
        difficulty?: QuizDifficulty;
        questionCount?: number;
      };

      if (!story || !story.title) {
        return res.status(400).json({
          error: 'A generated story is required to build a quiz.',
          code: 'INVALID_REQUEST',
        });
      }

      const validDifficulties = new Set<QuizDifficulty>([
        'easy',
        'medium',
        'challenging',
      ]);
      const safeDifficulty: QuizDifficulty = validDifficulties.has(difficulty)
        ? difficulty
        : 'medium';
      const safeCount = Math.min(8, Math.max(3, Number(questionCount) || 5));

      const quiz = await generateStoryQuizWithGemini({
        story,
        sourcePayload: String(sourcePayload ?? ''),
        difficulty: safeDifficulty,
        questionCount: safeCount,
      });

      return res.json({ quiz });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  // Discover Insights & Charts
  app.post('/api/story/insights', async (req, res) => {
    try {
      const { inputText = '', fileContext = '', tables = [], storyTitle } =
        req.body as {
          inputText?: string;
          fileContext?: string;
          tables?: TablePreview[];
          storyTitle?: string;
        };

      if (!String(inputText).trim() && !String(fileContext).trim() && (!Array.isArray(tables) || tables.length === 0)) {
        return res.status(400).json({
          error: 'Provide text or upload a file to discover insights.',
          code: 'EMPTY_INPUT',
        });
      }

      const insights = await generateInsightsWithGemini({
        inputText: String(inputText),
        fileContext: String(fileContext),
        tables: Array.isArray(tables) ? tables : [],
        storyTitle,
      });

      return res.json({ insights });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StorySphere AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
