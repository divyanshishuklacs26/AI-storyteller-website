import React, { useState } from 'react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { EXAMPLE_PRESETS, type ExamplePreset } from '../data/examples';
import { STORY_IMAGE_ASSETS } from '../data/imageAssets';

interface ExampleGalleryProps {
  onSelectExample: (preset: ExamplePreset, autoGenerate: boolean) => void;
}

export const ExampleGallery: React.FC<ExampleGalleryProps> = ({
  onSelectExample,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="examples-section" className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-pink-300">Example Gallery</p>
          <h2 className="font-display text-2xl font-semibold text-[#FAF7FF] sm:text-3xl">
            Explore Ready-to-Run Inputs
          </h2>
          <p className="mt-1 text-sm text-[#BEB6D8]">
            Click any topic or dataset below to load it into the studio or generate its story, interactive picture, visual diagram, quiz, and insights immediately.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {EXAMPLE_PRESETS.map((preset) => {
          const asset = STORY_IMAGE_ASSETS[preset.imageKey];
          const hasError = failedImages[preset.id];

          return (
            <div
              key={preset.id}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#30294D] bg-[#171426] shadow-lg shadow-black/20 transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400/50"
            >
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1D1831]">
                  {!hasError && asset ? (
                    <img
                      src={asset.src}
                      alt={asset.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [preset.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Sparkles className="h-8 w-8 text-pink-300" />
                    </div>
                  )}
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${asset?.accentGradient ?? 'from-black/35 to-transparent'}`}
                  />
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A49BC4]">
                    <span className="font-semibold text-pink-300">
                      {preset.category}
                    </span>
                    <span className="capitalize">
                      {preset.recommendedMode} · {preset.recommendedTone}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#FAF7FF]">
                    {preset.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#C4BBE0]">
                    {preset.description}
                  </p>
                  {preset.previewTable && (
                    <p className="mt-2 font-mono text-[11px] text-emerald-300 tabular-nums">
                      Includes {preset.previewTable.totalRows}-row spreadsheet table ({preset.previewTable.headers.join(', ')})
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-[#2E274B] px-5 py-4">
                <button
                  type="button"
                  onClick={() => onSelectExample(preset, true)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Load & Generate</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectExample(preset, false)}
                  className="inline-flex items-center gap-1 rounded-2xl border border-[#38305B] bg-[#120F1F] px-3 py-2 text-xs font-medium text-[#FAF7FF] hover:bg-[#231D3A] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Edit Input</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
