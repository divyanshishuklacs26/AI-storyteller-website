import React, { useState } from 'react';
import {
  Eye,
  BarChart3,
  RefreshCw,
  Maximize2,
  Minimize2,
  PenLine,
  Copy,
  Check,
  Download,
  Share2,
  Bookmark,
  PlusCircle,
  Loader2,
  ShieldCheck,
  Image as ImageIcon,
  Volume2,
  HelpCircle,
} from 'lucide-react';
import type {
  GeneratedStory,
  StoryAudio,
  StoryNarrationStyle,
  StoryVoiceName,
  StorytellingMode,
} from '../types/story';
import { exportStoryAsPdf } from '../utils/exportPdf';
import { StoryAudioPlayer } from './StoryAudioPlayer';

interface StoryReaderProps {
  story: GeneratedStory;
  storyAudio: StoryAudio | null;
  isGeneratingAudio: boolean;
  voiceName: StoryVoiceName;
  narrationStyle: StoryNarrationStyle;
  onChangeVoice: (v: StoryVoiceName) => void;
  onChangeNarrationStyle: (s: StoryNarrationStyle) => void;
  onGenerateAudio: () => void;
  onCreateQuiz: () => void;
  isGeneratingQuiz: boolean;
  hasQuiz: boolean;
  onCreateInteractiveImage: () => void;
  isGeneratingInteractiveImage: boolean;
  onVisualize: () => void;
  isGeneratingVisual: boolean;
  onDiscoverInsights: () => void;
  isGeneratingInsights: boolean;
  onRegenerate: () => void;
  onTransform: (
    action: 'longer' | 'simplify' | 'change_style' | 'rewrite_section',
    options?: {
      newMode?: StorytellingMode;
      sectionId?: string;
      rewriteInstruction?: string;
    }
  ) => void;
  isTransforming: boolean;
  onSaveToLibrary: () => void;
  isSaved: boolean;
  onStartNew: () => void;
}

function renderHighlightedParagraph(text: string, concepts: string[]) {
  if (!concepts || concepts.length === 0) return text;
  const cleaned = Array.from(
    new Set(concepts.map((c) => c.trim()).filter((c) => c.length >= 3))
  ).sort((a, b) => b.length - a.length);
  if (cleaned.length === 0) return text;

  const escaped = cleaned.map((c) =>
    c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isMatch = cleaned.some(
      (c) => c.toLowerCase() === part.toLowerCase()
    );
    if (isMatch) {
      return (
        <mark
          key={idx}
          className="rounded-md bg-pink-500/20 px-1.5 py-0.5 font-medium text-pink-200"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const StoryReader: React.FC<StoryReaderProps> = ({
  story,
  storyAudio,
  isGeneratingAudio,
  voiceName,
  narrationStyle,
  onChangeVoice,
  onChangeNarrationStyle,
  onGenerateAudio,
  onCreateQuiz,
  isGeneratingQuiz,
  hasQuiz,
  onCreateInteractiveImage,
  isGeneratingInteractiveImage,
  onVisualize,
  isGeneratingVisual,
  onDiscoverInsights,
  isGeneratingInsights,
  onRegenerate,
  onTransform,
  isTransforming,
  onSaveToLibrary,
  isSaved,
  onStartNew,
}) => {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [showRewriteBox, setShowRewriteBox] = useState(false);
  const [rewriteSectionId, setRewriteSectionId] = useState(
    story.sections[0]?.id ?? ''
  );
  const [rewriteInstruction, setRewriteInstruction] = useState('');
  const [showStylePicker, setShowStylePicker] = useState(false);
  const [showAudioStudio, setShowAudioStudio] = useState(false);

  const handleCopy = async () => {
    const fullText = [
      story.title,
      story.subtitle,
      '',
      story.introduction,
      '',
      ...story.sections.flatMap((s) => [s.heading, s.content, '']),
      'Key Takeaways:',
      ...story.keyTakeaways.map((k) => `- ${k}`),
      '',
      story.moralOrLesson ? `Lesson: ${story.moralOrLesson}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShare = async () => {
    const shareText = `${story.title} — ${story.subtitle}\n\n${story.introduction}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: story.title,
          text: shareText,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // Ignore
    }
  };

  const modeLabels: Record<StorytellingMode, string> = {
    moral: 'Moral Story',
    educational: 'Educational',
    academic: 'Academic',
    business: 'Business',
    fictional: 'Fictional',
    childrens: "Children's",
    historical: 'Historical',
    inspirational: 'Inspirational',
    custom: 'Custom',
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <div className="rounded-3xl border border-[#30294D] bg-[#171426] shadow-xl shadow-black/25">
        {/* Top Action & Feature Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2E274B] px-6 py-4 sm:px-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#A9A0C6]">
            <span className="font-semibold text-pink-300">
              {modeLabels[story.config.mode]}
            </span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{story.config.tone}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{story.config.audience} audience</span>
            <span aria-hidden="true">·</span>
            <span>{story.config.language}</span>
            {story.isDemoMode && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-amber-300">
                  Sample Showcase Mode
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onCreateInteractiveImage}
              disabled={isGeneratingInteractiveImage}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-pink-500/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isGeneratingInteractiveImage ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImageIcon className="h-3.5 w-3.5" />
              )}
              <span>
                {isGeneratingInteractiveImage
                  ? 'Creating Image...'
                  : 'Create Interactive Image'}
              </span>
            </button>

            <button
              type="button"
              onClick={onVisualize}
              disabled={isGeneratingVisual}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-violet-500/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isGeneratingVisual ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>
                {isGeneratingVisual ? 'Visualizing...' : 'Visualize My Story'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowAudioStudio(true);
                if (!storyAudio && !isGeneratingAudio) {
                  onGenerateAudio();
                }
              }}
              disabled={isGeneratingAudio}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#3B335C] bg-[#211C38] px-4 py-2 text-xs font-semibold text-[#FAF7FF] transition-colors hover:border-pink-400/60 hover:bg-[#2A2346] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isGeneratingAudio ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-pink-300" />
              )}
              <span>
                {isGeneratingAudio
                  ? 'Generating Audio...'
                  : storyAudio
                    ? 'Audio Ready'
                    : 'Listen / Audio'}
              </span>
            </button>

            <button
              type="button"
              onClick={onCreateQuiz}
              disabled={isGeneratingQuiz}
              className="inline-flex items-center gap-2 rounded-2xl border border-amber-300/40 bg-[#261E34] px-4 py-2 text-xs font-semibold text-amber-200 transition-colors hover:border-amber-300/75 hover:bg-[#312642] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isGeneratingQuiz ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <HelpCircle className="h-3.5 w-3.5 text-amber-300" />
              )}
              <span>
                {isGeneratingQuiz
                  ? 'Building Quiz...'
                  : hasQuiz
                    ? 'Open Story Quiz'
                    : 'Take Quiz'}
              </span>
            </button>

            <button
              type="button"
              onClick={onDiscoverInsights}
              disabled={isGeneratingInsights}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#3B335C] bg-[#211C38] px-4 py-2 text-xs font-semibold text-[#E2DBF7] transition-colors hover:border-violet-400/60 hover:bg-[#2A2346] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isGeneratingInsights ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <BarChart3 className="h-3.5 w-3.5 text-violet-300" />
              )}
              <span>
                {isGeneratingInsights ? 'Analyzing...' : 'Discover Insights'}
              </span>
            </button>
          </div>
        </div>

        {(showAudioStudio || storyAudio || isGeneratingAudio) && (
          <StoryAudioPlayer
            storyTitle={story.title}
            audio={storyAudio}
            voiceName={voiceName}
            narrationStyle={narrationStyle}
            onChangeVoice={onChangeVoice}
            onChangeStyle={onChangeNarrationStyle}
            onGenerateAudio={onGenerateAudio}
            isGenerating={isGeneratingAudio}
          />
        )}

        {/* Reading Canvas */}
        <div className="grid grid-cols-1 gap-10 px-6 py-8 sm:px-10 lg:grid-cols-12">
          {/* Primary Narrative Prose */}
          <article className="lg:col-span-8">
            <h2
              className="font-display text-3xl font-semibold tracking-tight text-[#FAF7FF] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {story.title}
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-[#C4BBE0] sm:text-lg">
              {story.subtitle}
            </p>

            <p className="mt-6 rounded-2xl border border-[#322B52] bg-[#120F1F] p-5 text-base italic leading-relaxed text-[#EAE4FB]">
              {story.introduction}
            </p>

            <div className="mt-8 space-y-7">
              {story.sections.map((section, idx) => (
                <section key={section.id || idx} className="group">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-[#FAF7FF]">
                      {section.heading}
                    </h3>
                    <span className="text-xs font-medium text-[#A49BC4]">
                      {section.isFactualAnchor
                        ? 'Fact-grounded passage'
                        : 'Narrative synthesis'}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[16px] leading-[1.78] text-[#DED7F2]">
                    {renderHighlightedParagraph(
                      section.content,
                      section.highlightedConcepts
                    )}
                  </p>
                </section>
              ))}
            </div>

            {/* Key Takeaways & Moral */}
            <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#2E274B] pt-8 md:grid-cols-2">
              <div>
                <h4 className="text-sm font-semibold text-[#FAF7FF]">
                  Key Takeaways
                </h4>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#D4CDE8]">
                  {story.keyTakeaways.map((point, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="font-mono text-xs font-semibold text-pink-300 mt-0.5 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {story.moralOrLesson && (
                <div className="rounded-2xl border border-pink-400/25 bg-gradient-to-br from-[#271832] to-[#231B36] p-5">
                  <h4 className="text-sm font-semibold text-pink-200">
                    Moral & Core Lesson
                  </h4>
                  <p className="mt-2 font-display text-base italic leading-relaxed text-[#FAF7FF]">
                    “{story.moralOrLesson}”
                  </p>
                </div>
              )}
            </div>
          </article>

          {/* Grounded Context Sidebar */}
          <aside className="space-y-6 border-t border-[#2E274B] pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <h4 className="text-xs font-semibold tracking-wide text-pink-300">
                Original Input Summary
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#C7BFE0]">
                {story.inputSummary}
              </p>
            </div>

            <div className="border-t border-[#2E274B] pt-5">
              <h4 className="text-xs font-semibold tracking-wide text-violet-300">
                Extracted Source Facts
              </h4>
              <dl className="mt-3 space-y-3">
                {story.extractedFacts.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#2F284D] bg-[#120F1F] px-3.5 py-2.5"
                  >
                    <dt className="text-xs text-[#BEB6D8]">{item.fact}</dt>
                    {item.sourceValue && (
                      <dd className="mt-0.5 font-mono text-xs font-semibold text-amber-200 tabular-nums">
                        {item.sourceValue}
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/35 p-4 text-xs leading-relaxed text-emerald-100">
              <div className="flex items-center gap-1.5 font-semibold text-emerald-200">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                <span>Fact & Fiction Boundary</span>
              </div>
              <p className="mt-1.5 text-emerald-100/90">
                {story.factualVsCreativeNote}
              </p>
            </div>
          </aside>
        </div>

        {/* Interactive Action Toolbar */}
        <div className="border-t border-[#2E274B] bg-[#131020] px-6 py-4 rounded-b-3xl sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRegenerate}
                disabled={isTransforming}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#1A162D] px-3 py-1.5 text-xs font-medium text-[#FAF7FF] hover:bg-[#251F40] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Regenerate</span>
              </button>

              <button
                type="button"
                onClick={() => onTransform('longer')}
                disabled={isTransforming}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#1A162D] px-3 py-1.5 text-xs font-medium text-[#FAF7FF] hover:bg-[#251F40] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Make Longer</span>
              </button>

              <button
                type="button"
                onClick={() => onTransform('simplify')}
                disabled={isTransforming}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#1A162D] px-3 py-1.5 text-xs font-medium text-[#FAF7FF] hover:bg-[#251F40] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Simplify</span>
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowStylePicker((v) => !v)}
                  disabled={isTransforming}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#1A162D] px-3 py-1.5 text-xs font-medium text-[#FAF7FF] hover:bg-[#251F40] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Change Style</span>
                </button>
                {showStylePicker && (
                  <div className="absolute left-0 bottom-full mb-2 z-30 w-44 rounded-2xl border border-[#3B335C] bg-[#19152B] p-1.5 shadow-2xl">
                    {(Object.keys(modeLabels) as StorytellingMode[]).map(
                      (m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            setShowStylePicker(false);
                            onTransform('change_style', { newMode: m });
                          }}
                          className="block w-full rounded-xl px-3 py-1.5 text-left text-xs font-medium text-[#FAF7FF] hover:bg-[#292247] cursor-pointer"
                        >
                          {modeLabels[m]}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setRewriteSectionId(story.sections[0]?.id ?? '');
                  setShowRewriteBox((v) => !v);
                }}
                disabled={isTransforming}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#1A162D] px-3 py-1.5 text-xs font-medium text-[#FAF7FF] hover:bg-[#251F40] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PenLine className="h-3.5 w-3.5" />
                <span>Rewrite Section</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#1A162D] px-3 py-1.5 text-xs font-medium text-[#FAF7FF] hover:bg-[#251F40] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                type="button"
                onClick={() => exportStoryAsPdf(story)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#1A162D] px-3 py-1.5 text-xs font-medium text-[#FAF7FF] hover:bg-[#251F40] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PDF</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#1A162D] px-3 py-1.5 text-xs font-medium text-[#FAF7FF] hover:bg-[#251F40] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>{shared ? 'Copied Summary' : 'Share'}</span>
              </button>

              <button
                type="button"
                onClick={onSaveToLibrary}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  isSaved
                    ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                    : 'border-[#352E56] bg-[#1A162D] text-[#FAF7FF] hover:bg-[#251F40]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={onStartNew}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#1A162D] px-3 py-1.5 text-xs font-medium text-[#C7BFE0] hover:text-[#FAF7FF] hover:bg-[#251F40] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>New Story</span>
              </button>
            </div>
          </div>

          {isTransforming && (
            <div className="mt-3 flex items-center gap-2 text-xs font-medium text-pink-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Refining narrative while keeping source facts anchored...</span>
            </div>
          )}

          {showRewriteBox && (
            <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#352E56] bg-[#19152B] p-4 sm:flex-row sm:items-end">
              <div className="sm:w-64">
                <label className="block text-xs font-semibold text-[#FAF7FF]">
                  Section to Rewrite
                </label>
                <select
                  value={rewriteSectionId}
                  onChange={(e) => setRewriteSectionId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-xs text-[#FAF7FF]"
                >
                  {story.sections.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#171426]">
                      {s.heading}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-[#FAF7FF]">
                  Rewrite Direction (optional)
                </label>
                <input
                  type="text"
                  value={rewriteInstruction}
                  onChange={(e) => setRewriteInstruction(e.target.value)}
                  placeholder="e.g., Make this section more vivid and emphasize the numbers"
                  className="mt-1 w-full rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-xs text-[#FAF7FF] placeholder:text-[#7E769C]"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onTransform('rewrite_section', {
                      sectionId: rewriteSectionId,
                      rewriteInstruction,
                    });
                    setShowRewriteBox(false);
                    setRewriteInstruction('');
                  }}
                  disabled={isTransforming}
                  className="rounded-xl bg-gradient-to-r from-pink-500 to-violet-500 px-4 py-2 text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
                >
                  Apply Rewrite
                </button>
                <button
                  type="button"
                  onClick={() => setShowRewriteBox(false)}
                  className="rounded-xl border border-[#352E56] px-3 py-2 text-xs font-medium text-[#C7BFE0] hover:bg-[#251F40] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
