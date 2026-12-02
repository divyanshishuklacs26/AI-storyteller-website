import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  RefreshCw,
  Download,
  Sun,
  Droplets,
  Leaf,
  BarChart2,
  BookOpen,
  Clock,
  Sparkles,
  Users,
  Lightbulb,
  Shield,
  Globe,
  Zap,
  Target,
  Layers,
  X,
  ArrowRight,
  GitBranch,
  Network,
  LayoutGrid,
  CalendarRange,
} from 'lucide-react';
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
import { toPng } from 'html-to-image';
import type {
  StoryVisual,
  VisualLayoutType,
  VisualThemeId,
  VisualNode,
} from '../types/story';

interface InteractiveVisualStudioProps {
  visual: StoryVisual;
  onRegenerate: () => void;
  isRegenerating: boolean;
}

const THEMES: Record<
  VisualThemeId,
  {
    name: string;
    canvasBg: string;
    primary: string;
    secondary: string;
    accent: string;
    nodeBg: string;
    nodeBorder: string;
    edgeColor: string;
    chartPalette: string[];
  }
> = {
  lavender: {
    name: 'Lavender Studio',
    canvasBg: 'from-[#171426] via-[#1C162C] to-[#141A2E]',
    primary: '#A78BFA',
    secondary: '#F472B6',
    accent: '#60A5FA',
    nodeBg: 'bg-[#1D1930]',
    nodeBorder: 'border-[#38305B]',
    edgeColor: '#A78BFA',
    chartPalette: ['#A78BFA', '#F472B6', '#60A5FA', '#FB923C', '#34D399'],
  },
  coral: {
    name: 'Coral Sunset',
    canvasBg: 'from-[#1F1522] via-[#1C1527] to-[#211A24]',
    primary: '#FB7185',
    secondary: '#FB923C',
    accent: '#A78BFA',
    nodeBg: 'bg-[#221829]',
    nodeBorder: 'border-rose-400/30',
    edgeColor: '#FB7185',
    chartPalette: ['#FB7185', '#FB923C', '#A78BFA', '#FBBF24', '#38BDF8'],
  },
  cobalt: {
    name: 'Cobalt Blueprint',
    canvasBg: 'from-[#12182B] via-[#141C2E] to-[#16152B]',
    primary: '#60A5FA',
    secondary: '#38BDF8',
    accent: '#818CF8',
    nodeBg: 'bg-[#161F36]',
    nodeBorder: 'border-blue-400/30',
    edgeColor: '#60A5FA',
    chartPalette: ['#60A5FA', '#38BDF8', '#818CF8', '#2DD4BF', '#FBBF24'],
  },
  botanical: {
    name: 'Botanical Sage',
    canvasBg: 'from-[#121F1D] via-[#151D24] to-[#15182B]',
    primary: '#34D399',
    secondary: '#38BDF8',
    accent: '#A78BFA',
    nodeBg: 'bg-[#162523]',
    nodeBorder: 'border-emerald-400/30',
    edgeColor: '#34D399',
    chartPalette: ['#34D399', '#38BDF8', '#A78BFA', '#FBBF24', '#F472B6'],
  },
};

const ICON_MAP: Record<
  VisualNode['iconHint'],
  React.ComponentType<{ className?: string }>
> = {
  sun: Sun,
  water: Droplets,
  leaf: Leaf,
  chart: BarChart2,
  book: BookOpen,
  clock: Clock,
  sparkles: Sparkles,
  users: Users,
  lightbulb: Lightbulb,
  shield: Shield,
  globe: Globe,
  zap: Zap,
  target: Target,
  layers: Layers,
};

const DARK_TOOLTIP_STYLE = {
  backgroundColor: '#151223',
  borderColor: '#3B335C',
  borderRadius: '12px',
  color: '#FAF7FF',
  fontSize: '12px',
};

export const InteractiveVisualStudio: React.FC<
  InteractiveVisualStudioProps
> = ({ visual, onRegenerate, isRegenerating }) => {
  const [layout, setLayout] = useState<VisualLayoutType>(
    visual.recommendedLayout || 'conceptmap'
  );
  const [themeId, setThemeId] = useState<VisualThemeId>('lavender');
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    visual.nodes[0]?.id ?? null
  );
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const theme = THEMES[themeId];

  useEffect(() => {
    setLayout(visual.recommendedLayout || 'conceptmap');
    setSelectedNodeId(visual.nodes[0]?.id ?? null);
    setHoveredNodeId(null);
    setZoom(1);
  }, [visual]);

  const selectedNode = useMemo(
    () => visual.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [visual.nodes, selectedNodeId]
  );

  const hoveredNode = useMemo(
    () => visual.nodes.find((n) => n.id === hoveredNodeId) ?? null,
    [visual.nodes, hoveredNodeId]
  );

  const activeFocusId = hoveredNodeId ?? selectedNodeId;
  const connectedNodeIds = useMemo(() => {
    if (!activeFocusId) return new Set<string>();
    const set = new Set<string>([activeFocusId]);
    for (const c of visual.connections) {
      if (c.fromId === activeFocusId) set.add(c.toId);
      if (c.toId === activeFocusId) set.add(c.fromId);
    }
    return set;
  }, [activeFocusId, visual.connections]);

  const nodePositions = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    const nodes = visual.nodes;
    const count = nodes.length;
    if (count === 0) return map;

    if (layout === 'mindmap') {
      const sorted = [...nodes].sort((a, b) => b.importance - a.importance);
      const center = sorted[0];
      map.set(center.id, { x: 450, y: 260 });
      const satellites = sorted.slice(1);
      satellites.forEach((n, idx) => {
        const angle =
          (idx / Math.max(satellites.length, 1)) * Math.PI * 2 - Math.PI / 2;
        const rx = 310;
        const ry = 185;
        map.set(n.id, {
          x: Math.round(450 + Math.cos(angle) * rx),
          y: Math.round(260 + Math.sin(angle) * ry),
        });
      });
    } else {
      const ordered = [...nodes].sort((a, b) => a.stepOrder - b.stepOrder);
      const cols = Math.min(4, Math.max(2, Math.ceil(count / 2)));
      ordered.forEach((n, idx) => {
        const col = Math.floor((idx / count) * cols);
        const itemsInCol = ordered.filter(
          (_, i) => Math.floor((i / count) * cols) === col
        );
        const rowIdx = itemsInCol.findIndex((item) => item.id === n.id);
        const x = 135 + (col / Math.max(cols - 1, 1)) * 630;
        const ySpacing = 440 / (itemsInCol.length + 1);
        const y = 40 + ySpacing * (rowIdx + 1) + (col % 2 === 1 ? 18 : -12);
        map.set(n.id, { x: Math.round(x), y: Math.round(y) });
      });
    }

    return map;
  }, [visual.nodes, layout]);

  const handleDownloadPng = async () => {
    if (!canvasRef.current) return;
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(canvasRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#171426',
      });
      const link = document.createElement('a');
      link.download = `${visual.visualTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 40)}-visual.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // Ignore export error
    } finally {
      setIsDownloading(false);
    }
  };

  const renderIllustrationArtwork = () => {
    const elements = visual.illustrationScene?.elements ?? [];
    const motif = visual.illustrationScene?.motifType ?? 'cycle';
    const accentColors: Record<string, string> = {
      violet: '#A78BFA',
      coral: '#F472B6',
      blue: '#60A5FA',
      amber: '#FBBF24',
      emerald: '#34D399',
    };

    return (
      <div className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-pink-300">
              Story Concept Illustration
            </p>
            <h4 className="font-display text-base font-semibold text-[#FAF7FF]">
              {visual.illustrationScene?.sceneTitle || visual.visualTitle}
            </h4>
          </div>
          <span className="text-xs font-medium capitalize text-[#A49BC4]">
            {motif} motif
          </span>
        </div>

        <svg
          viewBox="0 0 680 180"
          className="mt-3 w-full h-auto rounded-xl bg-gradient-to-r from-[#171426] via-[#1D162C] to-[#141A2E] border border-[#2F284D]"
          role="img"
          aria-label={visual.illustrationScene?.sceneTitle || 'Story concept diagram'}
        >
          <defs>
            <linearGradient id="storyFlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={theme.primary} stopOpacity="0.45" />
              <stop offset="50%" stopColor={theme.secondary} stopOpacity="0.45" />
              <stop offset="100%" stopColor={theme.accent} stopOpacity="0.45" />
            </linearGradient>
          </defs>

          <path
            d="M 60 90 Q 210 35, 340 90 T 620 90"
            fill="none"
            stroke="url(#storyFlowGrad)"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {elements.slice(0, 5).map((el, i) => {
            const count = Math.min(elements.length, 5);
            const x = 80 + (i / Math.max(count - 1, 1)) * 520;
            const y = i % 2 === 0 ? 78 : 102;
            const color = accentColors[el.accent] || theme.primary;

            return (
              <g key={i}>
                {el.shape === 'circle' && (
                  <circle cx={x} cy={y} r="28" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2.5" />
                )}
                {el.shape === 'diamond' && (
                  <polygon
                    points={`${x},${y - 30} ${x + 30},${y} ${x},${y + 30} ${x - 30},${y}`}
                    fill={color}
                    fillOpacity="0.22"
                    stroke={color}
                    strokeWidth="2.5"
                  />
                )}
                {el.shape === 'hexagon' && (
                  <polygon
                    points={`${x - 26},${y - 15} ${x},${y - 30} ${x + 26},${y - 15} ${x + 26},${y + 15} ${x},${y + 30} ${x - 26},${y + 15}`}
                    fill={color}
                    fillOpacity="0.22"
                    stroke={color}
                    strokeWidth="2.5"
                  />
                )}
                {(el.shape === 'pill' || el.shape === 'wave') && (
                  <rect
                    x={x - 36}
                    y={y - 20}
                    width="72"
                    height="40"
                    rx="20"
                    fill={color}
                    fillOpacity="0.22"
                    stroke={color}
                    strokeWidth="2.5"
                  />
                )}
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#FAF7FF"
                >
                  {el.label.slice(0, 14)}
                </text>
                <text
                  x={x}
                  y={y + 46}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#C4BBE0"
                >
                  {el.role.slice(0, 18)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  const renderEmbeddedChart = () => {
    if (!visual.chartData?.hasNumericData || visual.chartData.series.length === 0) {
      return null;
    }
    const data = visual.chartData.series;
    const type = visual.chartData.chartType;

    return (
      <div className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
        <div className="mb-3">
          <p className="text-xs font-semibold text-violet-300">
            Grounded Quantitative Data
          </p>
          <h4 className="font-display text-base font-semibold text-[#FAF7FF]">
            {visual.chartData.title}
          </h4>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {type === 'line' ? (
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B2446" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                <YAxis tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={theme.primary}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: theme.primary }}
                />
              </LineChart>
            ) : type === 'area' ? (
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B2446" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                <YAxis tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={theme.primary}
                  fill={theme.primary}
                  fillOpacity={0.22}
                  strokeWidth={2.5}
                />
                {data.some((d) => typeof d.secondaryValue === 'number') && (
                  <Area
                    type="monotone"
                    dataKey="secondaryValue"
                    stroke={theme.secondary}
                    fill={theme.secondary}
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                )}
              </AreaChart>
            ) : type === 'pie' ? (
              <PieChart>
                <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={78}
                  label
                >
                  {data.map((_, i) => (
                    <Cell
                      key={i}
                      fill={theme.chartPalette[i % theme.chartPalette.length]}
                    />
                  ))}
                </Pie>
              </PieChart>
            ) : (
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B2446" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                <YAxis tick={{ fontSize: 11, fill: '#B8B0D3' }} />
                <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {data.map((_, i) => (
                    <Cell
                      key={i}
                      fill={theme.chartPalette[i % theme.chartPalette.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderGraphCanvas = () => {
    return (
      <div className="relative overflow-auto rounded-2xl border border-[#322B52] bg-[#120F1F] p-4">
        <div
          className="relative mx-auto transition-transform duration-200 origin-top-left"
          style={{
            width: 900,
            height: 520,
            transform: `scale(${zoom})`,
          }}
        >
          {/* SVG Edges Layer */}
          <svg
            width={900}
            height={520}
            className="absolute inset-0 pointer-events-none"
          >
            <defs>
              <marker
                id="arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={theme.primary} />
              </marker>
              <marker
                id="arrow-muted"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#4B426E" />
              </marker>
            </defs>

            {visual.connections.map((conn, idx) => {
              const from = nodePositions.get(conn.fromId);
              const to = nodePositions.get(conn.toId);
              if (!from || !to) return null;

              const isHighlighted =
                !activeFocusId ||
                conn.fromId === activeFocusId ||
                conn.toId === activeFocusId;

              const mx = (from.x + to.x) / 2;
              const my = (from.y + to.y) / 2 - (idx % 2 === 0 ? 28 : -28);
              const d = `M ${from.x} ${from.y} Q ${mx} ${my} ${to.x} ${to.y}`;
              const labelX = 0.25 * from.x + 0.5 * mx + 0.25 * to.x;
              const labelY = 0.25 * from.y + 0.5 * my + 0.25 * to.y;

              return (
                <g key={idx} opacity={isHighlighted ? 1 : 0.25}>
                  <path
                    d={d}
                    fill="none"
                    stroke={isHighlighted ? theme.edgeColor : '#4B426E'}
                    strokeWidth={conn.strength === 'primary' ? 2.5 : 1.75}
                    strokeDasharray={
                      conn.strength === 'secondary' ? '5 4' : undefined
                    }
                    markerEnd={
                      isHighlighted
                        ? 'url(#arrow-active)'
                        : 'url(#arrow-muted)'
                    }
                  />
                  <rect
                    x={labelX - 42}
                    y={labelY - 10}
                    width="84"
                    height="18"
                    rx="6"
                    fill="#171426"
                    fillOpacity="0.96"
                    stroke={isHighlighted ? theme.edgeColor : '#38305B'}
                    strokeWidth="1"
                  />
                  <text
                    x={labelX}
                    y={labelY + 2}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#E6E0F7"
                  >
                    {conn.label.slice(0, 15)}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Interactive Concept Nodes */}
          {visual.nodes.map((node) => {
            const pos = nodePositions.get(node.id);
            if (!pos) return null;
            const Icon = ICON_MAP[node.iconHint] || Sparkles;
            const isSelected = selectedNodeId === node.id;
            const isConnected = connectedNodeIds.has(node.id);
            const dimmed = activeFocusId && !isConnected;

            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedNodeId(node.id)}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                style={{
                  left: pos.x,
                  top: pos.y,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute w-44 rounded-2xl border p-3 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                  isSelected
                    ? 'border-pink-400 bg-[#251E3E] shadow-lg ring-2 ring-pink-400/25 z-20'
                    : `${theme.nodeBorder} ${theme.nodeBg} shadow-sm hover:border-pink-400/50 z-10`
                } ${dimmed ? 'opacity-35' : 'opacity-100'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-[#0D0B16] shrink-0"
                    style={{ backgroundColor: theme.primary }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  {node.metricBadge ? (
                    <span className="font-mono text-[10px] font-semibold text-amber-200 tabular-nums truncate">
                      {node.metricBadge}
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium text-[#A49BC4] truncate">
                      {node.shortTag}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs font-semibold leading-snug text-[#FAF7FF]">
                  {node.label}
                </p>
              </button>
            );
          })}

          {/* Floating Hover Explanation Tooltip */}
          {hoveredNode && nodePositions.get(hoveredNode.id) && (
            <div
              style={{
                left: Math.min(
                  660,
                  Math.max(20, (nodePositions.get(hoveredNode.id)?.x ?? 200) - 110)
                ),
                top: Math.max(
                  12,
                  (nodePositions.get(hoveredNode.id)?.y ?? 150) - 115
                ),
              }}
              className="pointer-events-none absolute z-30 w-60 rounded-2xl border border-pink-300/30 bg-[#151223] p-3 text-xs text-white shadow-2xl"
            >
              <p className="font-semibold text-pink-200">{hoveredNode.label}</p>
              <p className="mt-1 leading-relaxed text-[#E6E0F7]">
                {hoveredNode.explanation}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderTimelineLayout = () => {
    const ordered = [...visual.nodes].sort((a, b) => a.stepOrder - b.stepOrder);
    return (
      <div className="space-y-4">
        {ordered.map((node, idx) => {
          const Icon = ICON_MAP[node.iconHint] || Clock;
          const isSelected = selectedNodeId === node.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedNodeId(node.id)}
              className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-pink-400 bg-[#231D3A] shadow-md ring-2 ring-pink-400/20'
                  : 'border-[#322B52] bg-[#120F1F] hover:border-[#4D437A]'
              }`}
            >
              <div className="flex flex-col items-center">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#0D0B16] font-mono text-xs font-bold tabular-nums"
                  style={{ backgroundColor: theme.primary }}
                >
                  {idx + 1}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-base font-semibold text-[#FAF7FF] flex items-center gap-2">
                    <Icon className="h-4 w-4 text-pink-300" />
                    <span>{node.label}</span>
                  </h4>
                  <span className="font-mono text-xs font-medium text-amber-200 tabular-nums">
                    {node.metricBadge || node.shortTag}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C7BFE0]">
                  {node.explanation}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  const renderInfographicLayout = () => {
    const ordered = [...visual.nodes].sort((a, b) => a.stepOrder - b.stepOrder);
    return (
      <div className="space-y-5">
        {renderIllustrationArtwork()}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ordered.map((node) => {
            const Icon = ICON_MAP[node.iconHint] || Sparkles;
            const isSelected = selectedNodeId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedNodeId(node.id)}
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-pink-400 bg-[#231D3A] shadow-md ring-2 ring-pink-400/20'
                    : 'border-[#322B52] bg-[#120F1F] hover:border-[#4D437A]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-[#0D0B16]"
                    style={{ backgroundColor: theme.primary }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-amber-200 tabular-nums">
                    {node.metricBadge || node.shortTag}
                  </span>
                </div>
                <h4 className="mt-3 text-sm font-semibold text-[#FAF7FF]">
                  {node.label}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#BEB6D8]">
                  {node.explanation}
                </p>
              </button>
            );
          })}
        </div>

        {renderEmbeddedChart()}
      </div>
    );
  };

  const studioContent = (
    <div
      className={`rounded-3xl border border-[#322B52] bg-gradient-to-br ${theme.canvasBg} p-6 shadow-xl shadow-black/25 sm:p-8`}
    >
      {/* Controls Bar */}
      <div className="flex flex-col gap-4 border-b border-[#2F284D] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold text-violet-300">
            Interactive Visual Atlas
          </p>
          <h3 className="font-display text-2xl font-semibold text-[#FAF7FF]">
            {visual.visualTitle}
          </h3>
          <p className="mt-0.5 text-sm text-[#BEB6D8]">{visual.visualSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Layout Switcher */}
          <div className="flex items-center gap-1 rounded-xl border border-[#38305B] bg-[#120F1F] p-1">
            {(
              [
                { id: 'conceptmap', label: 'Concept Map', icon: Network },
                { id: 'mindmap', label: 'Mind Map', icon: GitBranch },
                { id: 'timeline', label: 'Timeline', icon: CalendarRange },
                { id: 'infographic', label: 'Infographic', icon: LayoutGrid },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = layout === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLayout(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white'
                      : 'text-[#B8B0D3] hover:text-[#FAF7FF]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Theme Switcher */}
          <select
            aria-label="Visual color theme"
            value={themeId}
            onChange={(e) => setThemeId(e.target.value as VisualThemeId)}
            className="rounded-xl border border-[#38305B] bg-[#120F1F] px-3 py-2 text-xs font-medium text-[#FAF7FF] focus:outline-none"
          >
            {(Object.keys(THEMES) as VisualThemeId[]).map((id) => (
              <option key={id} value={id} className="bg-[#171426]">
                {THEMES[id].name}
              </option>
            ))}
          </select>

          {/* Zoom Controls */}
          {(layout === 'conceptmap' || layout === 'mindmap') && (
            <div className="flex items-center gap-1 rounded-xl border border-[#38305B] bg-[#120F1F] px-1.5 py-1">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
                className="rounded-md p-1 text-[#B8B0D3] hover:bg-[#231D3A] cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="px-1 font-mono text-[11px] font-medium text-[#FAF7FF] tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
                className="rounded-md p-1 text-[#B8B0D3] hover:bg-[#231D3A] cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Reset zoom"
                onClick={() => setZoom(1)}
                className="rounded-md p-1 text-[#B8B0D3] hover:bg-[#231D3A] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onRegenerate}
            disabled={isRegenerating}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#38305B] bg-[#120F1F] px-3 py-2 text-xs font-medium text-[#FAF7FF] hover:bg-[#231D3A] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRegenerating ? 'animate-spin' : ''}`}
            />
            <span>Regenerate</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={isDownloading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#38305B] bg-[#120F1F] px-3 py-2 text-xs font-medium text-[#FAF7FF] hover:bg-[#231D3A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isDownloading ? 'Exporting...' : 'Download PNG'}</span>
          </button>

          <button
            type="button"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Expand fullscreen'}
            onClick={() => setIsFullscreen((f) => !f)}
            className="rounded-xl border border-[#38305B] bg-[#120F1F] p-2 text-[#FAF7FF] hover:bg-[#231D3A] cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Visual Canvas + Inspector */}
      <div ref={canvasRef} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-5">
          {(layout === 'conceptmap' || layout === 'mindmap') &&
            renderGraphCanvas()}
          {layout === 'timeline' && renderTimelineLayout()}
          {layout === 'infographic' && renderInfographicLayout()}

          {layout !== 'infographic' && renderEmbeddedChart()}
        </div>

        {/* Interactive Concept Inspector & Annotations */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-pink-300">
                Concept Inspector
              </p>
              {selectedNode && (
                <span className="text-xs capitalize text-[#A49BC4]">
                  {selectedNode.category}
                </span>
              )}
            </div>

            {selectedNode ? (
              <div className="mt-2">
                <h4 className="font-display text-lg font-semibold text-[#FAF7FF]">
                  {selectedNode.label}
                </h4>
                {selectedNode.metricBadge && (
                  <p className="mt-1 font-mono text-xs font-semibold text-amber-200 tabular-nums">
                    Source value: {selectedNode.metricBadge}
                  </p>
                )}
                <p className="mt-2 text-sm leading-relaxed text-[#C7BFE0]">
                  {selectedNode.explanation}
                </p>

                <div className="mt-4 border-t border-[#2A2345] pt-3">
                  <p className="text-xs font-semibold text-[#FAF7FF]">
                    Connected Concepts
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {visual.connections
                      .filter(
                        (c) =>
                          c.fromId === selectedNode.id ||
                          c.toId === selectedNode.id
                      )
                      .map((c, idx) => {
                        const otherId =
                          c.fromId === selectedNode.id ? c.toId : c.fromId;
                        const otherNode = visual.nodes.find(
                          (n) => n.id === otherId
                        );
                        if (!otherNode) return null;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedNodeId(otherNode.id)}
                            className="flex w-full items-center justify-between gap-2 rounded-xl bg-[#1A162D] px-2.5 py-1.5 text-left text-xs hover:bg-[#251F40] cursor-pointer"
                          >
                            <span className="truncate font-medium text-[#FAF7FF]">
                              {c.fromId === selectedNode.id ? '' : '← '}
                              {c.label}
                              {c.fromId === selectedNode.id ? ' → ' : ' · '}
                              {otherNode.label}
                            </span>
                            <ArrowRight className="h-3 w-3 shrink-0 text-pink-300" />
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#A49BC4]">
                Hover or click any concept node in the diagram to inspect its details and highlight relationships.
              </p>
            )}
          </div>

          {visual.annotations.length > 0 && (
            <div className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
              <p className="text-xs font-semibold text-pink-300">
                Visual Annotations
              </p>
              <div className="mt-3 space-y-3">
                {visual.annotations.map((ann, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (ann.nodeId) setSelectedNodeId(ann.nodeId);
                    }}
                    className="block w-full rounded-xl border border-[#2C2549] bg-[#171426] p-3 text-left hover:border-pink-400/50 cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[#FAF7FF]">
                      {ann.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#BEB6D8]">
                      {ann.detail}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {visual.keywords.length > 0 && (
            <div className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
              <p className="text-xs font-semibold text-[#FAF7FF]">
                Core Keywords
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#BEB6D8]">
                {visual.keywords.join(' · ')}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#090810]/85 p-4 backdrop-blur-md sm:p-8">
        <div className="mx-auto max-w-7xl relative">
          <button
            type="button"
            aria-label="Close fullscreen visual"
            onClick={() => setIsFullscreen(false)}
            className="mb-3 ml-auto flex items-center gap-1.5 rounded-xl border border-[#38305B] bg-[#171426] px-3.5 py-2 text-xs font-semibold text-[#FAF7FF] shadow-md hover:bg-[#231D3A] cursor-pointer"
          >
            <X className="h-4 w-4" />
            <span>Close Fullscreen</span>
          </button>
          {studioContent}
        </div>
      </div>
    );
  }

  return (
    <section id="visual-studio" className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
      {studioContent}
    </section>
  );
};
