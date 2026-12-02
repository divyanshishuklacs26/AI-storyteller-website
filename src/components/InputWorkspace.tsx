import React, { useRef, useState } from 'react';
import {
  Upload,
  FileSpreadsheet,
  FileText,
  X,
  Wand2,
  BookOpen,
  GraduationCap,
  Microscope,
  Briefcase,
  Feather,
  Smile,
  Landmark,
  Flame,
  Sliders,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type {
  ParsedFileResult,
  StoryConfig,
  StorytellingMode,
  StoryLength,
  StoryTone,
  StoryComplexity,
  TargetAudience,
} from '../types/story';
import { EXAMPLE_PRESETS } from '../data/examples';

interface InputWorkspaceProps {
  inputText: string;
  onChangeText: (val: string) => void;
  uploadedFiles: ParsedFileResult[];
  onFilesParsed: (files: ParsedFileResult[]) => void;
  onRemoveFile: (id: string) => void;
  config: StoryConfig;
  onChangeConfig: (next: StoryConfig) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  generationStage: string;
  errorMessage: string | null;
  aiConfigured: boolean;
  onLoadSampleMode: () => void;
}

const MODE_OPTIONS: {
  id: StorytellingMode;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'moral', label: 'Moral Stories', hint: 'Life lessons & ethics', icon: BookOpen },
  { id: 'educational', label: 'Educational', hint: 'Clear concept mastery', icon: GraduationCap },
  { id: 'academic', label: 'Academic', hint: 'Scientific & technical rigor', icon: Microscope },
  { id: 'business', label: 'Business', hint: 'Metrics & executive clarity', icon: Briefcase },
  { id: 'fictional', label: 'Fictional', hint: 'Imaginative world-building', icon: Feather },
  { id: 'childrens', label: "Children's", hint: 'Friendly & accessible', icon: Smile },
  { id: 'historical', label: 'Historical', hint: 'Chronological narrative', icon: Landmark },
  { id: 'inspirational', label: 'Inspirational', hint: 'Motivating human arc', icon: Flame },
  { id: 'custom', label: 'Custom Story', hint: 'Your exact direction', icon: Sliders },
];

export const InputWorkspace: React.FC<InputWorkspaceProps> = ({
  inputText,
  onChangeText,
  uploadedFiles,
  onFilesParsed,
  onRemoveFile,
  config,
  onChangeConfig,
  onGenerate,
  isGenerating,
  generationStage,
  errorMessage,
  aiConfigured,
  onLoadSampleMode,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [activePreviewFileId, setActivePreviewFileId] = useState<string | null>(null);

  const selectedPreviewFile =
    uploadedFiles.find((f) => f.id === activePreviewFileId) ?? uploadedFiles[0] ?? null;

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;

  const handleFileUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);
    setIsParsingFile(true);

    try {
      const formData = new FormData();
      Array.from(fileList)
        .slice(0, 5)
        .forEach((f) => {
          formData.append('files', f);
        });

      const res = await fetch('/api/parse-file', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not parse uploaded file.');
      }

      const parsed: ParsedFileResult[] = data.files ?? [];
      onFilesParsed(parsed);
      if (parsed[0]) {
        setActivePreviewFileId(parsed[0].id);
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to extract content from file.'
      );
    } finally {
      setIsParsingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const canGenerate =
    (inputText.trim().length > 0 || uploadedFiles.length > 0) &&
    !isGenerating &&
    !isParsingFile;

  return (
    <section id="studio-workspace" className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-pink-300">Input Workspace</p>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#FAF7FF] sm:text-3xl">
            Give Your Data a Story
          </h2>
          <p className="mt-1 text-sm text-[#BEB6D8]">
            Upload spreadsheets or documents, write plain text directly, or combine both together.
          </p>
        </div>

        {!aiConfigured && (
          <div className="flex items-center gap-3 rounded-2xl border border-amber-400/35 bg-amber-950/40 px-4 py-2.5 text-xs text-amber-100">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Live AI key not detected in Settings &gt; Secrets.{' '}
              <button
                type="button"
                onClick={onLoadSampleMode}
                className="font-semibold underline hover:text-white cursor-pointer"
              >
                Explore Sample Showcase Mode
              </button>
            </span>
          </div>
        )}
      </div>

      {/* Dual Input Grid: Option A (Upload Data) + Option B (Write or Paste Text) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Option A: Upload Your Data */}
        <div className="flex flex-col rounded-3xl border border-[#30294D] bg-[#171426] p-6 shadow-lg shadow-black/20 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#FAF7FF]">
                Option A · Upload Your Data
              </h3>
              <p className="text-xs text-[#A49BC4]">
                Excel (.xlsx, .xls), CSV, PDF, Word (.docx), TXT, MD, JSON
              </p>
            </div>
            {uploadedFiles.length > 0 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-pink-300 hover:text-pink-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                + Add / Replace
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".xlsx,.xls,.csv,.tsv,.pdf,.docx,.txt,.md,.json"
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files)}
          />

          <div
            role="button"
            tabIndex={0}
            aria-label="Drop files here or click to browse"
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFileUpload(e.dataTransfer.files);
            }}
            className={`mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-7 text-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
              isDragging
                ? 'border-pink-400 bg-[#251E3E]'
                : 'border-[#3A325C] bg-[#120F1F] hover:border-pink-400/70 hover:bg-[#1E1933]'
            }`}
          >
            {isParsingFile ? (
              <>
                <Loader2 className="h-7 w-7 animate-spin text-pink-300" />
                <p className="mt-2 text-sm font-medium text-[#FAF7FF]">
                  Extracting document structure...
                </p>
              </>
            ) : (
              <>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500/20 to-violet-500/25 text-pink-300 border border-pink-400/25">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#FAF7FF]">
                  Drag & drop files here, or browse
                </p>
                <p className="mt-1 text-xs text-[#A49BC4]">
                  Up to 5 files · 15 MB max per file
                </p>
              </>
            )}
          </div>

          {uploadError && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-400/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-100">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-300" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Uploaded File List */}
          {uploadedFiles.length > 0 && (
            <div className="mt-4 space-y-2">
              {uploadedFiles.map((f) => {
                const isSelected = selectedPreviewFile?.id === f.id;
                return (
                  <div
                    key={f.id}
                    className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-xs transition-colors ${
                      isSelected
                        ? 'border-pink-400/60 bg-[#231D3A]'
                        : 'border-[#2E274B] bg-[#120F1F]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActivePreviewFileId(f.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                    >
                      {f.previewTable ? (
                        <FileSpreadsheet className="h-4 w-4 shrink-0 text-emerald-300" />
                      ) : (
                        <FileText className="h-4 w-4 shrink-0 text-violet-300" />
                      )}
                      <span className="truncate font-semibold text-[#FAF7FF]">
                        {f.fileName}
                      </span>
                      <span className="shrink-0 text-[#A49BC4] tabular-nums">
                        {f.fileType} · {(f.fileSize / 1024).toFixed(1)} KB
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${f.fileName}`}
                      onClick={() => onRemoveFile(f.id)}
                      className="rounded-lg p-1 text-[#A49BC4] hover:bg-rose-950/70 hover:text-rose-200 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Preview of Extracted Content / Spreadsheet Table */}
          {selectedPreviewFile && (
            <div className="mt-4 flex-1 overflow-hidden rounded-2xl border border-[#2E274B] bg-[#120F1F]">
              <div className="flex items-center justify-between border-b border-[#2A2345] px-3 py-2 text-xs font-medium text-[#C7BFE0]">
                <span className="truncate">
                  Preview: {selectedPreviewFile.fileName}
                </span>
                {selectedPreviewFile.previewTable && (
                  <span className="tabular-nums shrink-0">
                    {selectedPreviewFile.previewTable.totalRows} rows
                  </span>
                )}
              </div>

              {selectedPreviewFile.previewTable ? (
                <div className="max-h-56 overflow-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="sticky top-0 bg-[#1E1933] text-[#FAF7FF]">
                      <tr>
                        {selectedPreviewFile.previewTable.headers.map((h, i) => (
                          <th
                            key={i}
                            className="border-b border-[#2F284D] px-2.5 py-2 font-semibold whitespace-nowrap"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#251F3E] font-mono tabular-nums text-[11px] text-[#D8D1EC]">
                      {selectedPreviewFile.previewTable.rows
                        .slice(0, 12)
                        .map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-[#1B172E]">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="px-2.5 py-1.5 whitespace-nowrap"
                              >
                                {cell === null ? '—' : String(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <pre className="max-h-56 overflow-auto whitespace-pre-wrap p-3 font-sans text-xs leading-relaxed text-[#D8D1EC]">
                  {selectedPreviewFile.extractedText.slice(0, 1800)}
                  {selectedPreviewFile.extractedText.length > 1800 ? '...' : ''}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Option B: Write or Paste Text */}
        <div className="flex flex-col rounded-3xl border border-[#30294D] bg-[#171426] p-6 shadow-lg shadow-black/20 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#FAF7FF]">
                Option B · Write or Paste Text
              </h3>
              <p className="text-xs text-[#A49BC4]">
                Works completely on its own—type notes, paste an article, or try a quick sample
              </p>
            </div>
            {inputText.trim().length > 0 && (
              <button
                type="button"
                onClick={() => onChangeText('')}
                className="text-xs font-medium text-[#A49BC4] hover:text-rose-300 cursor-pointer"
              >
                Clear text
              </button>
            )}
          </div>

          <textarea
            value={inputText}
            onChange={(e) => onChangeText(e.target.value)}
            rows={10}
            placeholder="Paste an article, study notes, business metrics, historical events, or a simple idea you want transformed into a story and interactive visual..."
            className="mt-4 w-full flex-1 resize-y rounded-2xl border border-[#352E56] bg-[#120F1F] p-4 text-sm leading-relaxed text-[#FAF7FF] placeholder:text-[#7E769C] focus:border-pink-400 focus:bg-[#151226] focus:outline-none focus:ring-2 focus:ring-pink-400/20"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#A49BC4]">Try sample:</span>
              {EXAMPLE_PRESETS.slice(0, 4).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onChangeText(preset.inputText);
                    onChangeConfig({
                      ...config,
                      mode: preset.recommendedMode,
                      tone: preset.recommendedTone,
                    });
                  }}
                  className="rounded-xl border border-[#38305B] bg-[#201B36] px-2.5 py-1 text-xs font-medium text-pink-200 transition-colors hover:border-pink-400/60 hover:bg-[#2A2346] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {preset.category}
                </button>
              ))}
            </div>

            <div className="font-mono text-xs text-[#A49BC4] tabular-nums">
              {charCount.toLocaleString()} chars · {wordCount.toLocaleString()} words
            </div>
          </div>
        </div>
      </div>

      {/* Storytelling Mode & Customization Panel */}
      <div className="mt-6 rounded-3xl border border-[#30294D] bg-[#171426] p-6 shadow-lg shadow-black/20">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#FAF7FF]">
              Choose Storytelling Style & Parameters
            </h3>
            <p className="text-xs text-[#A49BC4]">
              Select one of 9 narrative modes and tailor tone, depth, audience, and language
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-9">
          {MODE_OPTIONS.map((m) => {
            const Icon = m.icon;
            const active = config.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeConfig({ ...config, mode: m.id })}
                className={`flex flex-col items-start rounded-2xl border p-3 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                  active
                    ? 'border-pink-400/75 bg-gradient-to-br from-[#2B1E45] to-[#341D39] shadow-md shadow-pink-500/10'
                    : 'border-[#2E274B] bg-[#120F1F] hover:border-[#493E75] hover:bg-[#1D1831]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-pink-300' : 'text-[#9C93BC]'
                  }`}
                />
                <span
                  className={`mt-2 text-xs font-semibold ${
                    active ? 'text-[#FAF7FF]' : 'text-[#E3DCF6]'
                  }`}
                >
                  {m.label}
                </span>
                <span className="mt-0.5 text-[11px] leading-tight text-[#A49BC4]">
                  {m.hint}
                </span>
              </button>
            );
          })}
        </div>

        {config.mode === 'custom' && (
          <div className="mt-4">
            <label
              htmlFor="custom-story-prompt"
              className="block text-xs font-semibold text-[#FAF7FF]"
            >
              Custom Storytelling Direction
            </label>
            <input
              id="custom-story-prompt"
              type="text"
              value={config.customPrompt ?? ''}
              onChange={(e) =>
                onChangeConfig({ ...config, customPrompt: e.target.value })
              }
              placeholder="e.g., Tell this as an investigative podcast transcript between two researchers..."
              className="mt-1.5 w-full rounded-2xl border border-[#352E56] bg-[#120F1F] px-3.5 py-2.5 text-sm text-[#FAF7FF] placeholder:text-[#7E769C] focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400/20"
            />
          </div>
        )}

        {/* Customization Selectors */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className="block text-xs font-medium text-[#C7BFE0]">
              Story Length
            </label>
            <select
              value={config.length}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  length: e.target.value as StoryLength,
                })
              }
              className="mt-1 w-full rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-sm text-[#FAF7FF] focus:border-pink-400 focus:outline-none"
            >
              <option value="short" className="bg-[#171426]">Short</option>
              <option value="medium" className="bg-[#171426]">Medium</option>
              <option value="long" className="bg-[#171426]">Long</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#C7BFE0]">
              Tone
            </label>
            <select
              value={config.tone}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  tone: e.target.value as StoryTone,
                })
              }
              className="mt-1 w-full rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-sm text-[#FAF7FF] focus:border-pink-400 focus:outline-none"
            >
              <option value="educational" className="bg-[#171426]">Educational</option>
              <option value="inspirational" className="bg-[#171426]">Inspirational</option>
              <option value="professional" className="bg-[#171426]">Professional</option>
              <option value="emotional" className="bg-[#171426]">Emotional</option>
              <option value="dramatic" className="bg-[#171426]">Dramatic</option>
              <option value="funny" className="bg-[#171426]">Funny</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#C7BFE0]">
              Complexity
            </label>
            <select
              value={config.complexity}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  complexity: e.target.value as StoryComplexity,
                })
              }
              className="mt-1 w-full rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-sm text-[#FAF7FF] focus:border-pink-400 focus:outline-none"
            >
              <option value="beginner" className="bg-[#171426]">Beginner</option>
              <option value="intermediate" className="bg-[#171426]">Intermediate</option>
              <option value="advanced" className="bg-[#171426]">Advanced</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#C7BFE0]">
              Target Audience
            </label>
            <select
              value={config.audience}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  audience: e.target.value as TargetAudience,
                })
              }
              className="mt-1 w-full rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-sm text-[#FAF7FF] focus:border-pink-400 focus:outline-none"
            >
              <option value="general" className="bg-[#171426]">General Audience</option>
              <option value="children" className="bg-[#171426]">Children</option>
              <option value="students" className="bg-[#171426]">Students</option>
              <option value="professionals" className="bg-[#171426]">Professionals</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#C7BFE0]">
              Language
            </label>
            <select
              value={config.language}
              onChange={(e) =>
                onChangeConfig({ ...config, language: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-sm text-[#FAF7FF] focus:border-pink-400 focus:outline-none"
            >
              <option value="English" className="bg-[#171426]">English</option>
              <option value="Spanish" className="bg-[#171426]">Spanish</option>
              <option value="French" className="bg-[#171426]">French</option>
              <option value="German" className="bg-[#171426]">German</option>
              <option value="Hindi" className="bg-[#171426]">Hindi</option>
              <option value="Japanese" className="bg-[#171426]">Japanese</option>
              <option value="Portuguese" className="bg-[#171426]">Portuguese</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#C7BFE0]">
              Optional Title
            </label>
            <input
              type="text"
              value={config.customTitle ?? ''}
              onChange={(e) =>
                onChangeConfig({ ...config, customTitle: e.target.value })
              }
              placeholder="Auto-titled if blank"
              className="mt-1 w-full rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-sm text-[#FAF7FF] placeholder:text-[#7E769C] focus:border-pink-400 focus:outline-none"
            />
          </div>
        </div>

        {errorMessage && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/40 bg-rose-950/50 px-4 py-3 text-sm text-rose-100">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
              <span>{errorMessage}</span>
            </div>
            {(errorMessage.toLowerCase().includes('key') ||
              errorMessage.toLowerCase().includes('quota') ||
              errorMessage.toLowerCase().includes('limit')) && (
              <button
                type="button"
                onClick={onLoadSampleMode}
                className="rounded-xl bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try Sample Showcase Mode
              </button>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#2E274B] pt-5">
          <div className="text-xs text-[#A49BC4]">
            {isGenerating ? (
              <span className="inline-flex items-center gap-2 font-medium text-pink-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {generationStage}
              </span>
            ) : (
              <span>
                Facts, numbers, and concepts are preserved faithfully from your input.
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onGenerate}
            disabled={!canGenerate}
            className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-500/25 transition-all duration-150 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#171426]"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4" />
            )}
            <span>{isGenerating ? 'Crafting Story...' : 'Generate Story'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
