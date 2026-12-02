import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  TrendingUp,
  GitCompareArrows,
  Lightbulb,
  Compass,
  Sparkles,
  ShieldCheck,
  BarChart3,
} from 'lucide-react';
import type { StoryInsights, InsightChart } from '../types/story';

interface DiscoverInsightsPanelProps {
  insights: StoryInsights | null;
  onGenerateInsights: () => void;
  isGenerating: boolean;
  hasInput: boolean;
}

const CHART_COLORS = ['#A78BFA', '#F472B6', '#60A5FA', '#FB923C', '#34D399', '#818CF8'];

const DARK_TOOLTIP_STYLE = {
  backgroundColor: '#151223',
  borderColor: '#3B335C',
  borderRadius: '12px',
  color: '#FAF7FF',
  fontSize: '12px',
};

export const DiscoverInsightsPanel: React.FC<DiscoverInsightsPanelProps> = ({
  insights,
  onGenerateInsights,
  isGenerating,
  hasInput,
}) => {
  const [chartTypeOverrides, setChartTypeOverrides] = useState<
    Record<string, InsightChart['chartType']>
  >({});

  if (!insights) {
    return (
      <section id="insights-section" className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <div className="rounded-3xl border border-[#30294D] bg-[#171426] p-8 text-center shadow-lg shadow-black/20 sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#231D3A] text-pink-300">
            <BarChart3 className="h-6 w-6" />
          </div>
          <p className="mt-4 text-xs font-semibold text-pink-300">
            Discover Insights
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#FAF7FF]">
            Uncover patterns, trends, and grounded charts
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#BEB6D8]">
            Analyze your uploaded spreadsheets, documents, or written text to surface relationships, trends, and quantitative charts—without ever inventing numbers.
          </p>
          <button
            type="button"
            onClick={onGenerateInsights}
            disabled={!hasInput || isGenerating}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 px-6 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>
              {isGenerating
                ? 'Analyzing Source Data...'
                : hasInput
                  ? 'Analyze Current Input'
                  : 'Add Text or Upload a File Above First'}
            </span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="insights-section" className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <div className="rounded-3xl border border-[#30294D] bg-[#171426] p-6 shadow-xl shadow-black/25 sm:p-10">
        <div className="flex flex-col gap-3 border-b border-[#2E274B] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-pink-300">
              Discover Insights
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#FAF7FF] sm:text-3xl">
              Data Patterns, Relationships & Themes
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#C7BFE0]">
              {insights.executiveSummary}
            </p>
          </div>
          <button
            type="button"
            onClick={onGenerateInsights}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 rounded-xl border border-[#38305B] bg-[#120F1F] px-4 py-2 text-xs font-semibold text-[#FAF7FF] hover:bg-[#231D3A] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{isGenerating ? 'Refreshing...' : 'Refresh Insights'}</span>
          </button>
        </div>

        {/* Quantitative Charts */}
        {insights.hasQuantitativeCharts && insights.charts.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {insights.charts.map((chart) => {
              const activeType = chartTypeOverrides[chart.id] ?? chart.chartType;
              return (
                <div
                  key={chart.id}
                  className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#FAF7FF]">
                        {chart.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#A49BC4]">
                        {chart.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 rounded-xl border border-[#38305B] bg-[#171426] p-0.5">
                      {(['bar', 'line', 'area', 'pie'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() =>
                            setChartTypeOverrides((prev) => ({
                              ...prev,
                              [chart.id]: t,
                            }))
                          }
                          className={`rounded-lg px-2 py-1 text-[11px] font-medium capitalize cursor-pointer ${
                            activeType === t
                              ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white'
                              : 'text-[#A49BC4] hover:text-[#FAF7FF]'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 h-64 w-full rounded-xl bg-[#171426] p-3 border border-[#2D2649]">
                    <ResponsiveContainer width="100%" height="100%">
                      {activeType === 'line' ? (
                        <LineChart data={chart.data}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#2B2446" />
                          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                          <YAxis tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                          <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                          <Line
                            type="monotone"
                            dataKey="value"
                            name={chart.yKey}
                            stroke="#A78BFA"
                            strokeWidth={2.5}
                            dot={{ r: 4, fill: '#F472B6' }}
                          />
                        </LineChart>
                      ) : activeType === 'area' ? (
                        <AreaChart data={chart.data}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#2B2446" />
                          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                          <YAxis tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                          <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                          <Area
                            type="monotone"
                            dataKey="value"
                            name={chart.yKey}
                            stroke="#60A5FA"
                            fill="#60A5FA"
                            fillOpacity={0.22}
                            strokeWidth={2.5}
                          />
                        </AreaChart>
                      ) : activeType === 'pie' ? (
                        <PieChart>
                          <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                          <Pie
                            data={chart.data}
                            dataKey="value"
                            nameKey="label"
                            cx="50%"
                            cy="50%"
                            outerRadius={82}
                            label
                          >
                            {chart.data.map((_, i) => (
                              <Cell
                                key={i}
                                fill={CHART_COLORS[i % CHART_COLORS.length]}
                              />
                            ))}
                          </Pie>
                        </PieChart>
                      ) : (
                        <BarChart data={chart.data}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#2B2446" />
                          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                          <YAxis tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                          <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                          <Bar dataKey="value" name={chart.yKey} radius={[6, 6, 0, 0]}>
                            {chart.data.map((_, i) => (
                              <Cell
                                key={i}
                                fill={CHART_COLORS[i % CHART_COLORS.length]}
                              />
                            ))}
                          </Bar>
                          {chart.data.some(
                            (d) => typeof d.comparison === 'number'
                          ) && (
                            <Bar
                              dataKey="comparison"
                              name="Comparison"
                              fill="#F472B6"
                              radius={[6, 6, 0, 0]}
                            />
                          )}
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Thematic Prominence + Analytical Blocks */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Main Themes */}
          <div className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#FAF7FF]">
              <Compass className="h-4 w-4 text-pink-300" />
              <span>Main Themes</span>
            </div>
            <div className="mt-4 space-y-3.5">
              {insights.mainThemes.map((t, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#FAF7FF]">
                    <span>{t.theme}</span>
                    <span className="font-mono text-pink-300 tabular-nums">
                      {t.weight}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#241E3E]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-pink-400 to-violet-400"
                      style={{ width: `${Math.min(100, Math.max(8, t.weight))}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-[#A49BC4]">{t.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Patterns & Trends */}
          <div className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#FAF7FF]">
              <TrendingUp className="h-4 w-4 text-violet-300" />
              <span>Patterns & Trends</span>
            </div>
            <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#D4CDE8]">
              {[...insights.patterns, ...insights.trends].map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="font-mono font-semibold text-violet-300 tabular-nums">
                    {idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Key Observations & Unexpected Findings */}
          <div className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#FAF7FF]">
              <Lightbulb className="h-4 w-4 text-amber-300" />
              <span>Observations & Findings</span>
            </div>
            <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#D4CDE8]">
              {insights.keyObservations.map((obs, idx) => (
                <li key={`obs-${idx}`} className="flex gap-2">
                  <span className="font-semibold text-pink-300">•</span>
                  <span>{obs}</span>
                </li>
              ))}
              {insights.unexpectedFindings.map((finding, idx) => (
                <li
                  key={`find-${idx}`}
                  className="rounded-xl border border-amber-400/30 bg-amber-950/35 p-2.5 text-amber-100"
                >
                  <span className="font-semibold inline-flex items-center gap-1 mr-1 text-amber-200">
                    <Sparkles className="h-3 w-3 text-amber-300" />
                    Notable:
                  </span>
                  {finding}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Entity Relationships */}
        {insights.relationships.length > 0 && (
          <div className="mt-6 rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#FAF7FF]">
              <GitCompareArrows className="h-4 w-4 text-pink-300" />
              <span>Relationships Between Data Points & Concepts</span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {insights.relationships.map((rel, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#2F284D] bg-[#171426] px-4 py-3 text-xs"
                >
                  <p className="font-semibold text-[#FAF7FF]">
                    {rel.entityA} <span className="text-pink-300">↔</span> {rel.entityB}
                  </p>
                  <p className="mt-1 text-[#BEB6D8]">{rel.relationship}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-2 text-xs text-emerald-200">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
          <span>{insights.dataGroundedDisclaimer}</span>
        </div>
      </div>
    </section>
  );
};
