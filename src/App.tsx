import { useEffect, useRef, useState } from 'react';
import type {
  ParsedFileResult,
  StoryConfig,
  GeneratedStory,
  StoryVisual,
  StoryInteractiveImage,
  StoryInsights,
  StoryAudio,
  StoryVoiceName,
  StoryNarrationStyle,
  StoryQuiz,
  QuizDifficulty,
  SavedStoryRecord,
  StorytellingMode,
  TablePreview,
} from './types/story';
import { EXAMPLE_PRESETS, type ExamplePreset } from './data/examples';
import {
  PRESET_INTERACTIVE_IMAGES,
  buildFallbackInteractiveImage,
} from './data/interactiveImagePresets';
import { buildFallbackQuiz } from './data/quizFallback';
import {
  loadStoryLibrary,
  saveStoryRecord,
  deleteStoryRecord,
} from './utils/storage';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { InputWorkspace } from './components/InputWorkspace';
import { StoryReader } from './components/StoryReader';
import { StoryQuizStudio } from './components/StoryQuizStudio';
import { InteractiveVisualStudio } from './components/InteractiveVisualStudio';
import { InteractiveStoryImageStudio } from './components/InteractiveStoryImageStudio';
import { DiscoverInsightsPanel } from './components/DiscoverInsightsPanel';
import { ExampleGallery } from './components/ExampleGallery';
import { StoryLibrary } from './components/StoryLibrary';

const DEFAULT_CONFIG: StoryConfig = {
  mode: 'educational',
  length: 'medium',
  language: 'English',
  tone: 'educational',
  complexity: 'intermediate',
  audience: 'general',
  customTitle: '',
  customPrompt: '',
};

export default function App() {
  const [activeNav, setActiveNav] = useState<
    'studio' | 'examples' | 'insights' | 'library'
  >('studio');
  const [aiConfigured, setAiConfigured] = useState(true);

  // Input state
  const [inputText, setInputText] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<ParsedFileResult[]>([]);
  const [virtualTable, setVirtualTable] = useState<TablePreview | null>(null);
  const [config, setConfig] = useState<StoryConfig>(DEFAULT_CONFIG);

  // Generated output state
  const [story, setStory] = useState<GeneratedStory | null>(null);
  const [visual, setVisual] = useState<StoryVisual | null>(null);
  const [interactiveImage, setInteractiveImage] =
    useState<StoryInteractiveImage | null>(null);
  const [insights, setInsights] = useState<StoryInsights | null>(null);
  const [storyAudio, setStoryAudio] = useState<StoryAudio | null>(null);
  const [voiceName, setVoiceName] = useState<StoryVoiceName>('Kore');
  const [narrationStyle, setNarrationStyle] =
    useState<StoryNarrationStyle>('storyteller');
  const [storyQuiz, setStoryQuiz] = useState<StoryQuiz | null>(null);
  const [quizDifficulty, setQuizDifficulty] =
    useState<QuizDifficulty>('medium');
  const [quizQuestionCount, setQuizQuestionCount] = useState<number>(5);

  // Loading & error states
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [generationStage, setGenerationStage] = useState(
    'Analyzing your input...'
  );
  const [isTransforming, setIsTransforming] = useState(false);
  const [isGeneratingVisual, setIsGeneratingVisual] = useState(false);
  const [isGeneratingInteractiveImage, setIsGeneratingInteractiveImage] =
    useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Library state
  const [library, setLibrary] = useState<SavedStoryRecord[]>(() =>
    loadStoryLibrary()
  );
  const [savedStoryId, setSavedStoryId] = useState<string | null>(null);

  const storySectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.aiConfigured === 'boolean') {
          setAiConfigured(d.aiConfigured);
        }
      })
      .catch(() => {
        // Keep optimistic state on transient network failure
      });
  }, []);

  const buildCombinedContext = (
    textVal = inputText,
    filesVal = uploadedFiles,
    extraTable = virtualTable
  ) => {
    const fileContext = filesVal
      .map((f) => `[File: ${f.fileName}]\n${f.extractedText}`)
      .join('\n\n');
    const tables: TablePreview[] = [
      ...filesVal
        .map((f) => f.previewTable)
        .filter((t): t is TablePreview => Boolean(t)),
      ...(extraTable ? [extraTable] : []),
    ];
    return {
      inputText: textVal,
      fileContext,
      tables,
      combinedTextForTransform: [textVal, fileContext].filter(Boolean).join('\n\n'),
    };
  };

  const persistRecord = (
    nextStory: GeneratedStory,
    nextVisual: StoryVisual | null,
    nextInsights: StoryInsights | null,
    nextInteractiveImage: StoryInteractiveImage | null = interactiveImage,
    nextQuiz: StoryQuiz | null = storyQuiz
  ) => {
    const record: SavedStoryRecord = {
      id: nextStory.id,
      story: nextStory,
      visual: nextVisual ?? undefined,
      interactiveImage: nextInteractiveImage ?? undefined,
      insights: nextInsights ?? undefined,
      quiz: nextQuiz ?? undefined,
      inputText,
      fileNames: uploadedFiles.map((f) => f.fileName),
      savedAt: new Date().toISOString(),
    };
    const updated = saveStoryRecord(record);
    setLibrary(updated);
    setSavedStoryId(nextStory.id);
  };

  const activateSamplePreset = (preset: ExamplePreset) => {
    setInputText(preset.inputText);
    setUploadedFiles([]);
    setVirtualTable(preset.previewTable ?? null);
    const nextConfig: StoryConfig = {
      ...config,
      mode: preset.recommendedMode,
      tone: preset.recommendedTone,
    };
    setConfig(nextConfig);

    const demoStory: GeneratedStory = {
      ...preset.sampleOutput.story,
      id: `story-${Date.now()}`,
      config: nextConfig,
      createdAt: new Date().toISOString(),
      sourcePreview: preset.inputText.slice(0, 180),
      isDemoMode: true,
    };
    const demoInteractiveImg =
      PRESET_INTERACTIVE_IMAGES[preset.id] ??
      buildFallbackInteractiveImage(demoStory);

    setStory(demoStory);
    setVisual(preset.sampleOutput.visual);
    setInteractiveImage(demoInteractiveImg);
    setInsights(preset.sampleOutput.insights);
    setStoryAudio(null);
    setStoryQuiz(null);
    setErrorMessage(null);
    persistRecord(
      demoStory,
      preset.sampleOutput.visual,
      preset.sampleOutput.insights,
      demoInteractiveImg,
      null
    );
    setTimeout(() => {
      storySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const runStoryGeneration = async (
    overrideText?: string,
    overrideConfig?: StoryConfig,
    overrideTable?: TablePreview | null,
    fallbackPreset?: ExamplePreset
  ) => {
    const activeText = overrideText ?? inputText;
    const activeConfig = overrideConfig ?? config;
    const activeTable = overrideTable !== undefined ? overrideTable : virtualTable;
    const payload = buildCombinedContext(activeText, uploadedFiles, activeTable);

    if (
      !payload.inputText.trim() &&
      !payload.fileContext.trim() &&
      payload.tables.length === 0
    ) {
      setErrorMessage(
        'Please enter some text or upload a supported file before generating a story.'
      );
      return;
    }

    setErrorMessage(null);
    setIsGeneratingStory(true);
    setGenerationStage('Understanding your content & key facts...');

    const stageTimer1 = setTimeout(() => {
      setGenerationStage('Weaving grounded narrative structure...');
    }, 1600);
    const stageTimer2 = setTimeout(() => {
      setGenerationStage('Extracting takeaways and source anchors...');
    }, 3400);

    try {
      const res = await fetch('/api/story/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputText: payload.inputText,
          fileContext: payload.fileContext,
          tables: payload.tables,
          config: activeConfig,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'NO_API_KEY') {
          setAiConfigured(false);
          if (fallbackPreset) {
            activateSamplePreset(fallbackPreset);
            return;
          }
        }
        throw new Error(data.error || 'Story generation failed.');
      }

      const generated: GeneratedStory = {
        ...data.story,
        id: `story-${Date.now()}`,
        config: activeConfig,
        createdAt: new Date().toISOString(),
        sourcePreview: (payload.inputText || payload.fileContext).slice(0, 200),
      };

      setStory(generated);
      setVisual(null);
      setInteractiveImage(null);
      setInsights(null);
      setStoryAudio(null);
      setStoryQuiz(null);
      persistRecord(generated, null, null, null, null);
      setTimeout(() => {
        storySectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 100);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate story.'
      );
    } finally {
      clearTimeout(stageTimer1);
      clearTimeout(stageTimer2);
      setIsGeneratingStory(false);
    }
  };

  const handleTransformStory = async (
    action: 'longer' | 'simplify' | 'change_style' | 'rewrite_section',
    options?: {
      newMode?: StorytellingMode;
      sectionId?: string;
      rewriteInstruction?: string;
    }
  ) => {
    if (!story) return;
    setErrorMessage(null);
    setIsTransforming(true);
    const ctx = buildCombinedContext();

    try {
      const res = await fetch('/api/story/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          story,
          sourcePayload: ctx.combinedTextForTransform,
          action,
          newMode: options?.newMode,
          sectionId: options?.sectionId,
          rewriteInstruction: options?.rewriteInstruction,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not update story.');
      }

      const nextConfig: StoryConfig = options?.newMode
        ? { ...story.config, mode: options.newMode }
        : story.config;

      const updated: GeneratedStory = {
        ...data.story,
        id: story.id,
        config: nextConfig,
        createdAt: story.createdAt,
        sourcePreview: story.sourcePreview,
      };
      setStory(updated);
      setStoryAudio(null);
      setStoryQuiz(null);
      persistRecord(updated, visual, insights, interactiveImage, null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to transform story.'
      );
    } finally {
      setIsTransforming(false);
    }
  };

  const handleGenerateAudio = async () => {
    if (!story) return;
    setErrorMessage(null);
    setIsGeneratingAudio(true);

    try {
      const res = await fetch('/api/story/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          story,
          voiceName,
          narrationStyle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'NO_API_KEY') {
          setAiConfigured(false);
        }
        throw new Error(data.error || 'Audio generation failed.');
      }
      setStoryAudio(data.audio);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate story audio.'
      );
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleGenerateQuiz = async (
    overrideDifficulty?: QuizDifficulty,
    overrideCount?: number
  ) => {
    if (!story) return;
    const activeDifficulty = overrideDifficulty ?? quizDifficulty;
    const activeCount = overrideCount ?? quizQuestionCount;

    if (story.isDemoMode) {
      const demoQuiz = buildFallbackQuiz(story, activeDifficulty);
      setStoryQuiz(demoQuiz);
      persistRecord(story, visual, insights, interactiveImage, demoQuiz);
      setTimeout(() => {
        document
          .getElementById('quiz-studio')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return;
    }

    setErrorMessage(null);
    setIsGeneratingQuiz(true);
    const ctx = buildCombinedContext();

    try {
      const res = await fetch('/api/story/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          story,
          sourcePayload: ctx.combinedTextForTransform,
          difficulty: activeDifficulty,
          questionCount: activeCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'NO_API_KEY') {
          setAiConfigured(false);
        }
        throw new Error(data.error || 'Quiz generation failed.');
      }
      setStoryQuiz(data.quiz);
      persistRecord(story, visual, insights, interactiveImage, data.quiz);
      setTimeout(() => {
        document
          .getElementById('quiz-studio')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to build story quiz.'
      );
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleVisualizeStory = async () => {
    if (!story) return;
    setErrorMessage(null);
    setIsGeneratingVisual(true);
    const ctx = buildCombinedContext();

    try {
      const res = await fetch('/api/story/visualize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          story,
          sourcePayload: ctx.combinedTextForTransform,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Visual generation failed.');
      }
      setVisual(data.visual);
      persistRecord(story, data.visual, insights, interactiveImage, storyQuiz);
      setTimeout(() => {
        document
          .getElementById('visual-studio')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate visual.'
      );
    } finally {
      setIsGeneratingVisual(false);
    }
  };

  const handleCreateInteractiveImage = async () => {
    if (!story) return;
    if (story.isDemoMode) {
      const fallbackImg = buildFallbackInteractiveImage(story);
      setInteractiveImage(fallbackImg);
      persistRecord(story, visual, insights, fallbackImg, storyQuiz);
      setTimeout(() => {
        document
          .getElementById('interactive-image-studio')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return;
    }

    setErrorMessage(null);
    setIsGeneratingInteractiveImage(true);
    const ctx = buildCombinedContext();

    try {
      const res = await fetch('/api/story/interactive-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          story,
          sourcePayload: ctx.combinedTextForTransform,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Interactive image generation failed.');
      }
      setInteractiveImage(data.interactiveImage);
      persistRecord(
        story,
        visual,
        insights,
        data.interactiveImage,
        storyQuiz
      );
      setTimeout(() => {
        document
          .getElementById('interactive-image-studio')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to create interactive story image.'
      );
    } finally {
      setIsGeneratingInteractiveImage(false);
    }
  };

  const handleDiscoverInsights = async () => {
    const ctx = buildCombinedContext();
    if (
      !ctx.inputText.trim() &&
      !ctx.fileContext.trim() &&
      ctx.tables.length === 0
    ) {
      setErrorMessage('Provide text or upload a file to discover insights.');
      return;
    }

    setErrorMessage(null);
    setIsGeneratingInsights(true);

    try {
      const res = await fetch('/api/story/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputText: ctx.inputText,
          fileContext: ctx.fileContext,
          tables: ctx.tables,
          storyTitle: story?.title,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Insight analysis failed.');
      }
      setInsights(data.insights);
      if (story) {
        persistRecord(
          story,
          visual,
          data.insights,
          interactiveImage,
          storyQuiz
        );
      }
      setTimeout(() => {
        document
          .getElementById('insights-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to analyze insights.'
      );
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  const handleSelectExample = (preset: ExamplePreset, autoGenerate: boolean) => {
    setUploadedFiles([]);
    setInputText(preset.inputText);
    setVirtualTable(preset.previewTable ?? null);
    const nextConfig: StoryConfig = {
      ...config,
      mode: preset.recommendedMode,
      tone: preset.recommendedTone,
    };
    setConfig(nextConfig);

    if (autoGenerate) {
      if (!aiConfigured) {
        activateSamplePreset(preset);
      } else {
        runStoryGeneration(
          preset.inputText,
          nextConfig,
          preset.previewTable ?? null,
          preset
        );
      }
    } else {
      document
        .getElementById('studio-workspace')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSurpriseMe = () => {
    const randomPreset =
      EXAMPLE_PRESETS[Math.floor(Math.random() * EXAMPLE_PRESETS.length)];
    handleSelectExample(randomPreset, true);
  };

  const handleNavigate = (
    section: 'studio' | 'examples' | 'insights' | 'library'
  ) => {
    setActiveNav(section);
    const idMap = {
      studio: 'studio-workspace',
      examples: 'examples-section',
      insights: 'insights-section',
      library: 'library-section',
    };
    document
      .getElementById(idMap[section])
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#0D0B16] text-[#FAF7FF]">
      <TopBar
        activeSection={activeNav}
        onNavigate={handleNavigate}
        onSurpriseMe={handleSurpriseMe}
        isGenerating={isGeneratingStory}
      />

      <main>
        <HeroSection
          onStartCreating={() => handleNavigate('studio')}
          onExploreExamples={() => handleNavigate('examples')}
        />

        <InputWorkspace
          inputText={inputText}
          onChangeText={(val) => {
            setInputText(val);
            if (virtualTable) setVirtualTable(null);
          }}
          uploadedFiles={uploadedFiles}
          onFilesParsed={(newFiles) => {
            setUploadedFiles((prev) => [...prev, ...newFiles].slice(0, 5));
            setVirtualTable(null);
          }}
          onRemoveFile={(id) =>
            setUploadedFiles((prev) => prev.filter((f) => f.id !== id))
          }
          config={config}
          onChangeConfig={setConfig}
          onGenerate={() => runStoryGeneration()}
          isGenerating={isGeneratingStory}
          generationStage={generationStage}
          errorMessage={errorMessage}
          aiConfigured={aiConfigured}
          onLoadSampleMode={() => activateSamplePreset(EXAMPLE_PRESETS[0])}
        />

        {/* Story Output + Quiz + Interactive Story Image + Interactive Visual Studio */}
        {story && (
          <div ref={storySectionRef}>
            {errorMessage && (
              <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/40 bg-rose-950/50 px-4 py-3 text-xs font-medium text-rose-100">
                  <span>{errorMessage}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {(errorMessage.toLowerCase().includes('key') ||
                      errorMessage.toLowerCase().includes('quota') ||
                      errorMessage.toLowerCase().includes('limit')) && (
                      <button
                        type="button"
                        onClick={() => activateSamplePreset(EXAMPLE_PRESETS[0])}
                        className="rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-400 whitespace-nowrap cursor-pointer"
                      >
                        Try Sample Showcase
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setErrorMessage(null)}
                      className="rounded-lg px-2 py-1 text-xs font-semibold text-rose-200 hover:bg-rose-900/60 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            )}
            <StoryReader
              story={story}
              storyAudio={storyAudio}
              isGeneratingAudio={isGeneratingAudio}
              voiceName={voiceName}
              narrationStyle={narrationStyle}
              onChangeVoice={setVoiceName}
              onChangeNarrationStyle={setNarrationStyle}
              onGenerateAudio={handleGenerateAudio}
              onCreateQuiz={() => {
                if (storyQuiz) {
                  document
                    .getElementById('quiz-studio')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  handleGenerateQuiz();
                }
              }}
              isGeneratingQuiz={isGeneratingQuiz}
              hasQuiz={Boolean(storyQuiz)}
              onCreateInteractiveImage={handleCreateInteractiveImage}
              isGeneratingInteractiveImage={isGeneratingInteractiveImage}
              onVisualize={handleVisualizeStory}
              isGeneratingVisual={isGeneratingVisual}
              onDiscoverInsights={handleDiscoverInsights}
              isGeneratingInsights={isGeneratingInsights}
              onRegenerate={() => runStoryGeneration()}
              onTransform={handleTransformStory}
              isTransforming={isTransforming}
              onSaveToLibrary={() =>
                persistRecord(
                  story,
                  visual,
                  insights,
                  interactiveImage,
                  storyQuiz
                )
              }
              isSaved={savedStoryId === story.id}
              onStartNew={() => {
                setStory(null);
                setVisual(null);
                setInteractiveImage(null);
                setInsights(null);
                setStoryAudio(null);
                setStoryQuiz(null);
                setInputText('');
                setUploadedFiles([]);
                setVirtualTable(null);
                handleNavigate('studio');
              }}
            />

            {storyQuiz && (
              <StoryQuizStudio
                quiz={storyQuiz}
                difficulty={quizDifficulty}
                questionCount={quizQuestionCount}
                onChangeDifficulty={setQuizDifficulty}
                onChangeQuestionCount={setQuizQuestionCount}
                onRegenerate={handleGenerateQuiz}
                isRegenerating={isGeneratingQuiz}
              />
            )}

            {interactiveImage && (
              <InteractiveStoryImageStudio
                interactiveImage={interactiveImage}
                onRegenerate={handleCreateInteractiveImage}
                isRegenerating={isGeneratingInteractiveImage}
              />
            )}

            {visual && (
              <InteractiveVisualStudio
                visual={visual}
                onRegenerate={handleVisualizeStory}
                isRegenerating={isGeneratingVisual}
              />
            )}
          </div>
        )}

        <DiscoverInsightsPanel
          insights={insights}
          onGenerateInsights={handleDiscoverInsights}
          isGenerating={isGeneratingInsights}
          hasInput={
            inputText.trim().length > 0 ||
            uploadedFiles.length > 0 ||
            virtualTable !== null
          }
        />

        <ExampleGallery onSelectExample={handleSelectExample} />

        <StoryLibrary
          records={library}
          onOpenRecord={(rec) => {
            setStory(rec.story);
            setVisual(rec.visual ?? null);
            setInteractiveImage(rec.interactiveImage ?? null);
            setInsights(rec.insights ?? null);
            setStoryQuiz(rec.quiz ?? null);
            setStoryAudio(null);
            setInputText(rec.inputText);
            setSavedStoryId(rec.id);
            setTimeout(() => {
              storySectionRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
              });
            }, 80);
          }}
          onDeleteRecord={(id) => {
            const next = deleteStoryRecord(id);
            setLibrary(next);
          }}
          onCreateFirst={() => handleNavigate('studio')}
        />
      </main>

      <footer className="mt-12 border-t border-[#292244] bg-[#110E1D] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-[#A49BC4] sm:flex-row sm:px-8">
          <div className="font-display text-sm font-semibold text-[#FAF7FF]">
            StorySphere AI
          </div>
          <p>
            Grounded storytelling, audio narration, comprehension quizzes, and interactive concept visuals from any data or text.
          </p>
        </div>
      </footer>
    </div>
  );
}
