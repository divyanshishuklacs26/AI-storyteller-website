import React, { useState } from 'react';
import { ArrowDown, BookOpen, GitBranch, Image as ImageIcon } from 'lucide-react';

interface HeroSectionProps {
  onStartCreating: () => void;
  onExploreExamples: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartCreating,
  onExploreExamples,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);
  const [card1Error, setCard1Error] = useState(false);
  const [card2Error, setCard2Error] = useState(false);
  const [card3Error, setCard3Error] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#292244] bg-gradient-to-b from-[#131022] via-[#100D1B] to-[#0D0B16]"
    >
      {/* Cozy nocturnal pastel atmosphere glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/5 h-96 w-96 rounded-full bg-violet-500/15 blur-3xl animate-float-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-1/6 h-80 w-80 rounded-full bg-pink-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl"
      />

      {/* Cute starry storybook crescent & constellation vector accents */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 260"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-55"
      >
        <defs>
          <linearGradient id="heroRibbonDark" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#F472B6" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <path
          d="M0 190 Q 300 95 600 175 T 1200 140"
          fill="none"
          stroke="url(#heroRibbonDark)"
          strokeWidth="2"
        />
        {/* Gentle four-point stars */}
        <path
          d="M95 52 Q98 62 108 65 Q98 68 95 78 Q92 68 82 65 Q92 62 95 52 Z"
          fill="#FDE68A"
          opacity="0.7"
          className="animate-twinkle-soft"
        />
        <path
          d="M540 38 Q542 46 550 48 Q542 50 540 58 Q538 50 530 48 Q538 46 540 38 Z"
          fill="#F9A8D4"
          opacity="0.65"
          className="animate-twinkle-soft"
        />
        <path
          d="M1110 56 Q1113 65 1122 68 Q1113 71 1110 80 Q1107 71 1098 68 Q1107 65 1110 56 Z"
          fill="#C4B5FD"
          opacity="0.75"
        />
        {/* Cozy crescent moon silhouette */}
        <path
          d="M1045 34 A 18 18 0 1 0 1068 57 A 14 14 0 1 1 1045 34 Z"
          fill="#FDE68A"
          opacity="0.45"
        />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          {/* Left Narrative Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="mb-3 text-sm font-semibold tracking-wide text-pink-300">
              Data-Grounded Storytelling & Interactive Visuals
            </p>
            <h1
              className="font-display font-semibold tracking-tight text-[#FAF7FF] leading-[1.08]"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              Turn any dataset, document, or idea into a living story.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#CEC7E4] sm:text-lg">
              Upload Excel spreadsheets, CSVs, PDFs, or Word documents—or simply write directly in the editor. StorySphere AI crafts grounded narratives, narrated audio, interactive quizzes, picture scenes, and data insights.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartCreating}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-500/25 transition-all duration-150 hover:brightness-110 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#100D1B]"
              >
                <span>Start Creating</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onExploreExamples}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#3B335C] bg-[#19152B] px-5 py-3 text-sm font-semibold text-[#F5F1FF] transition-colors hover:border-pink-400/60 hover:bg-[#231D3B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <span>Browse Examples</span>
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 text-xs font-medium text-[#A9A0C6]">
              <span>Text alone or files</span>
              <span aria-hidden="true">·</span>
              <span>9 narrative modes</span>
              <span aria-hidden="true">·</span>
              <span>Audio & story quizzes</span>
              <span aria-hidden="true">·</span>
              <span>Interactive visuals & charts</span>
            </div>
          </div>

          {/* Right Visual Showcase Column */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full overflow-hidden rounded-3xl border border-[#352D55] bg-[#171426] p-2.5 shadow-2xl shadow-black/40">
              {!heroImgError ? (
                <img
                  src="/src/assets/images/hero_storysphere_1795679614868.jpg"
                  alt="Editorial illustration of structured data ribbons flowing into an illuminated story atlas"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full rounded-2xl object-cover min-h-[260px] lg:min-h-[360px]"
                />
              ) : (
                <div className="flex h-full min-h-[320px] w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#241B3E] via-[#2C1A35] to-[#1A2540] p-8 text-center">
                  <BookOpen className="h-12 w-12 text-pink-300 mb-3" />
                  <p className="font-display text-lg font-semibold text-[#FAF7FF]">
                    StorySphere Visual Studio
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Three cozy dark editorial capability cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="overflow-hidden rounded-3xl border border-[#30294D] bg-[#171426] shadow-lg shadow-black/20 transition-all duration-150 hover:border-pink-400/40">
            <div className="aspect-[16/10] bg-[#1E1933]">
              {!card1Error ? (
                <img
                  src="/src/assets/images/card_data_narrative_1795679615480.jpg"
                  alt="Spreadsheet lines transforming into warm book pages"
                  referrerPolicy="no-referrer"
                  onError={() => setCard1Error(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <BookOpen className="h-8 w-8 text-pink-300" />
                </div>
              )}
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold text-pink-300">
                01. Fact-Preserving Narratives
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#FAF7FF]">
                Raw rows to vivid prose
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#BEB6D8]">
                Statistics, entities, and dates stay grounded in your source while adapting to any audience.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#30294D] bg-[#171426] shadow-lg shadow-black/20 transition-all duration-150 hover:border-amber-300/40">
            <div className="aspect-[16/10] bg-[#1E1933]">
              {!card3Error ? (
                <img
                  src="/src/assets/images/scene_fictional_world_1795680497730.jpg"
                  alt="Illustrated twilight hillside town with warm lanterns and paper boats"
                  referrerPolicy="no-referrer"
                  onError={() => setCard3Error(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <ImageIcon className="h-8 w-8 text-amber-300" />
                </div>
              )}
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold text-amber-300">
                02. Interactive Pictures & Audio
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#FAF7FF]">
                Explore scenes & listen aloud
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#BEB6D8]">
                Click hotspots inside colorful illustrated scenes, generate narrated audio, or customize palettes.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#30294D] bg-[#171426] shadow-lg shadow-black/20 transition-all duration-150 hover:border-violet-400/40">
            <div className="aspect-[16/10] bg-[#1E1933]">
              {!card2Error ? (
                <img
                  src="/src/assets/images/card_visual_atlas_1795679615586.jpg"
                  alt="Interactive concept map and botanical scientific diagram"
                  referrerPolicy="no-referrer"
                  onError={() => setCard2Error(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <GitBranch className="h-8 w-8 text-violet-300" />
                </div>
              )}
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold text-violet-300">
                03. Diagrams, Insights & Quizzes
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#FAF7FF]">
                Visual maps & story quizzes
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#BEB6D8]">
                Switch between mind maps, timelines, charts, and grounded comprehension quizzes in one click.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
