import React, { useMemo, useState } from 'react';
import { Search, Trash2, BookOpen, ArrowUpRight } from 'lucide-react';
import type { SavedStoryRecord, StorytellingMode } from '../types/story';

interface StoryLibraryProps {
  records: SavedStoryRecord[];
  onOpenRecord: (record: SavedStoryRecord) => void;
  onDeleteRecord: (id: string) => void;
  onCreateFirst: () => void;
}

export const StoryLibrary: React.FC<StoryLibraryProps> = ({
  records,
  onOpenRecord,
  onDeleteRecord,
  onCreateFirst,
}) => {
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | StorytellingMode>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((rec) => {
      if (modeFilter !== 'all' && rec.story.config.mode !== modeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.story.title.toLowerCase().includes(q) ||
        rec.story.subtitle.toLowerCase().includes(q) ||
        rec.story.inputSummary.toLowerCase().includes(q)
      );
    });
  }, [records, search, modeFilter]);

  return (
    <section id="library-section" className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-violet-300">Story Library</p>
          <h2 className="font-display text-2xl font-semibold text-[#FAF7FF] sm:text-3xl">
            Saved Stories & Visual History
          </h2>
          <p className="mt-1 text-sm text-[#BEB6D8]">
            Reopen any previously generated story along with its interactive visual, quiz, and data insights.
          </p>
        </div>

        {records.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F87AF]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved stories..."
                className="rounded-xl border border-[#352E56] bg-[#171426] pl-8 pr-3 py-2 text-xs text-[#FAF7FF] placeholder:text-[#7E769C] focus:border-pink-400 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter library by mode"
              value={modeFilter}
              onChange={(e) =>
                setModeFilter(e.target.value as 'all' | StorytellingMode)
              }
              className="rounded-xl border border-[#352E56] bg-[#171426] px-3 py-2 text-xs text-[#FAF7FF] focus:outline-none"
            >
              <option value="all" className="bg-[#171426]">All Modes</option>
              <option value="moral" className="bg-[#171426]">Moral</option>
              <option value="educational" className="bg-[#171426]">Educational</option>
              <option value="academic" className="bg-[#171426]">Academic</option>
              <option value="business" className="bg-[#171426]">Business</option>
              <option value="fictional" className="bg-[#171426]">Fictional</option>
              <option value="childrens" className="bg-[#171426]">Children&apos;s</option>
              <option value="historical" className="bg-[#171426]">Historical</option>
              <option value="inspirational" className="bg-[#171426]">Inspirational</option>
              <option value="custom" className="bg-[#171426]">Custom</option>
            </select>
          </div>
        )}
      </div>

      {records.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#38305B] bg-[#171426] p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#231D3A] text-pink-300">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-xl font-semibold text-[#FAF7FF]">
            Your Story Library is empty
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#BEB6D8]">
            Generated stories are saved here automatically so you can search, revisit, and export them anytime.
          </p>
          <button
            type="button"
            onClick={onCreateFirst}
            className="mt-5 rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 px-5 py-2.5 text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
          >
            Create Your First Story
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#30294D] bg-[#171426] p-8 text-center text-sm text-[#BEB6D8]">
          No saved stories match “{search}”.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((rec) => {
            const dateStr = new Date(rec.savedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            return (
              <div
                key={rec.id}
                className="flex flex-col justify-between rounded-3xl border border-[#30294D] bg-[#171426] p-5 shadow-lg shadow-black/20"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A49BC4]">
                    <span className="capitalize font-semibold text-pink-300">
                      {rec.story.config.mode}
                    </span>
                    <span className="tabular-nums">{dateStr}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#FAF7FF] line-clamp-2">
                    {rec.story.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#C4BBE0] line-clamp-3">
                    {rec.story.subtitle}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[#A49BC4]">
                    <span>{rec.story.sections.length} sections</span>
                    {rec.interactiveImage && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-pink-300 font-medium">
                          Interactive image ready
                        </span>
                      </>
                    )}
                    {rec.visual && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-300 font-medium">
                          Visual ready
                        </span>
                      </>
                    )}
                    {rec.quiz && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-300 font-medium">
                          Quiz ready
                        </span>
                      </>
                    )}
                    {rec.insights && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-violet-300 font-medium">
                          Insights ready
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#2E274B] pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenRecord(rec)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#231D3A] px-3.5 py-2 text-xs font-semibold text-[#FAF7FF] hover:bg-[#2F274D] cursor-pointer"
                  >
                    <span>Open Story</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-pink-300" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${rec.story.title}`}
                    onClick={() => onDeleteRecord(rec.id)}
                    className="rounded-lg p-2 text-[#8F87AF] hover:bg-rose-950/60 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
