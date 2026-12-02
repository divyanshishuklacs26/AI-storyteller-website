import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Download,
  Maximize2,
  Minimize2,
  Palette,
  RefreshCw,
  RotateCcw,
  Type as TypeIcon,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-react';
import { toPng } from 'html-to-image';
import type {
  ImageFrameStyle,
  ImagePaletteId,
  SceneSvgShape,
  StoryInteractiveImage,
  SvgArtworkElement,
} from '../types/story';

interface InteractiveStoryImageStudioProps {
  interactiveImage: StoryInteractiveImage;
  onRegenerate: () => void;
  isRegenerating: boolean;
}

const PALETTES: Record<
  ImagePaletteId,
  {
    name: string;
    outerBg: string;
    tintOverlay: string;
    swatch: string[];
  }
> = {
  aurora: {
    name: 'Aurora Violet & Coral',
    outerBg: 'from-[#18142B] via-[#1D162C] to-[#141A2E]',
    tintOverlay: 'from-violet-500/10 via-fuchsia-500/5 to-rose-500/15',
    swatch: ['#A78BFA', '#F472B6', '#60A5FA'],
  },
  sunset: {
    name: 'Sunset Apricot & Rose',
    outerBg: 'from-[#221523] via-[#1E1529] to-[#211A24]',
    tintOverlay: 'from-rose-500/15 via-orange-400/5 to-amber-500/15',
    swatch: ['#FB7185', '#FB923C', '#FBBF24'],
  },
  oceanic: {
    name: 'Oceanic Cobalt & Teal',
    outerBg: 'from-[#12192D] via-[#13202D] to-[#16152C]',
    tintOverlay: 'from-blue-500/15 via-cyan-400/5 to-indigo-500/15',
    swatch: ['#60A5FA', '#22D3EE', '#818CF8'],
  },
  botanical: {
    name: 'Botanical Emerald & Gold',
    outerBg: 'from-[#12201E] via-[#161E24] to-[#15182B]',
    tintOverlay: 'from-emerald-500/10 via-teal-400/5 to-amber-400/15',
    swatch: ['#34D399', '#FBBF24', '#38BDF8'],
  },
  twilight: {
    name: 'Twilight Indigo & Amber',
    outerBg: 'from-[#15142B] via-[#1B152D] to-[#211924]',
    tintOverlay: 'from-indigo-500/15 via-purple-500/5 to-amber-400/15',
    swatch: ['#6366F1', '#A78BFA', '#FBBF24'],
  },
};

const LAYER_ORDER: Record<SvgArtworkElement['layer'], number> = {
  sky: 0,
  background: 1,
  subject: 2,
  foreground: 3,
  label: 4,
};

function sanitizeSvgPaint(val?: string): string | undefined {
  if (!val) return undefined;
  const trimmed = val.trim();
  if (trimmed === 'none' || trimmed === 'transparent') return trimmed;
  if (/^#[0-9A-Fa-f]{3,8}$/.test(trimmed)) return trimmed;
  if (/^url\(#[-_a-zA-Z0-9]+\)$/.test(trimmed)) return trimmed;
  if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)$/.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

function renderArtworkElement(el: SvgArtworkElement, index: number) {
  const stroke = sanitizeSvgPaint(el.stroke);
  const fill =
    sanitizeSvgPaint(el.fill) ??
    (el.kind === 'line' || stroke ? 'none' : '#A78BFA');
  const strokeWidth = el.strokeWidth ?? (stroke ? 2 : undefined);
  const opacity = typeof el.opacity === 'number' ? Math.max(0, Math.min(1, el.opacity)) : 1;
  const transform = el.rotation
    ? `rotate(${el.rotation} ${el.cx ?? el.x ?? 480} ${el.cy ?? el.y ?? 270})`
    : undefined;

  switch (el.kind) {
    case 'rect':
      if (!el.width || !el.height || el.width <= 0 || el.height <= 0) {
        return null;
      }
      return (
        <rect
          key={index}
          x={el.x ?? 0}
          y={el.y ?? 0}
          width={el.width}
          height={el.height}
          rx={el.rx ?? 0}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={el.strokeDasharray}
          opacity={opacity}
          transform={transform}
        />
      );
    case 'circle':
      return (
        <circle
          key={index}
          cx={el.cx ?? el.x ?? 480}
          cy={el.cy ?? el.y ?? 270}
          r={Math.max(1, el.r ?? 24)}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={el.strokeDasharray}
          opacity={opacity}
          transform={transform}
        />
      );
    case 'ellipse':
      return (
        <ellipse
          key={index}
          cx={el.cx ?? el.x ?? 480}
          cy={el.cy ?? el.y ?? 270}
          rx={Math.max(1, el.rx ?? el.r ?? 36)}
          ry={Math.max(1, el.ry ?? el.r ?? 22)}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          opacity={opacity}
          transform={transform}
        />
      );
    case 'polygon':
      if (!el.points) return null;
      return (
        <polygon
          key={index}
          points={el.points}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          opacity={opacity}
          transform={transform}
        />
      );
    case 'line':
      return (
        <line
          key={index}
          x1={el.x1 ?? 0}
          y1={el.y1 ?? 0}
          x2={el.x2 ?? 100}
          y2={el.y2 ?? 100}
          stroke={stroke ?? (fill !== 'none' ? fill : '#E2DBF7')}
          strokeWidth={strokeWidth ?? 3}
          strokeDasharray={el.strokeDasharray}
          strokeLinecap="round"
          opacity={opacity}
          transform={transform}
        />
      );
    case 'text':
      if (!el.text) return null;
      return (
        <text
          key={index}
          x={el.x ?? 480}
          y={el.y ?? 270}
          fill={fill === 'none' ? '#FAF7FF' : fill}
          fontSize={Math.min(28, Math.max(11, el.fontSize ?? 14))}
          fontWeight={el.fontWeight ?? '600'}
          textAnchor={el.textAnchor ?? 'middle'}
          opacity={opacity}
          style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >
          {el.text}
        </text>
      );
    case 'path':
    default:
      if (!el.d) return null;
      return (
        <path
          key={index}
          d={el.d}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={el.strokeDasharray}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={opacity}
          transform={transform}
        />
      );
  }
}

const ALLOWED_SVG_TAGS = new Set([
  'svg',
  'defs',
  'lineargradient',
  'radialgradient',
  'stop',
  'g',
  'rect',
  'circle',
  'ellipse',
  'polygon',
  'polyline',
  'path',
  'line',
  'text',
  'tspan',
]);

const SVG_ATTR_MAP: Record<string, string> = {
  viewbox: 'viewBox',
  preserveaspectratio: 'preserveAspectRatio',
  gradientunits: 'gradientUnits',
  gradienttransform: 'gradientTransform',
  stopcolor: 'stopColor',
  'stop-color': 'stopColor',
  stopopacity: 'stopOpacity',
  'stop-opacity': 'stopOpacity',
  strokewidth: 'strokeWidth',
  'stroke-width': 'strokeWidth',
  strokelinecap: 'strokeLinecap',
  'stroke-linecap': 'strokeLinecap',
  strokelinejoin: 'strokeLinejoin',
  'stroke-linejoin': 'strokeLinejoin',
  strokedasharray: 'strokeDasharray',
  'stroke-dasharray': 'strokeDasharray',
  strokeopacity: 'strokeOpacity',
  'stroke-opacity': 'strokeOpacity',
  fillopacity: 'fillOpacity',
  'fill-opacity': 'fillOpacity',
  fillrule: 'fillRule',
  'fill-rule': 'fillRule',
  fontsize: 'fontSize',
  'font-size': 'fontSize',
  fontweight: 'fontWeight',
  'font-weight': 'fontWeight',
  fontfamily: 'fontFamily',
  'font-family': 'fontFamily',
  textanchor: 'textAnchor',
  'text-anchor': 'textAnchor',
  letterspacing: 'letterSpacing',
  'letter-spacing': 'letterSpacing',
};

const SAFE_PASS_ATTRS = new Set([
  'id',
  'x',
  'y',
  'width',
  'height',
  'rx',
  'ry',
  'cx',
  'cy',
  'r',
  'x1',
  'y1',
  'x2',
  'y2',
  'fx',
  'fy',
  'points',
  'd',
  'fill',
  'stroke',
  'opacity',
  'transform',
  'offset',
  'dx',
  'dy',
]);

function svgTagNameToReact(lowerTag: string): string {
  if (lowerTag === 'lineargradient') return 'linearGradient';
  if (lowerTag === 'radialgradient') return 'radialGradient';
  return lowerTag;
}

function domNodeToReactElement(
  node: Element,
  key: string | number
): React.ReactElement | null {
  const lowerTag = node.tagName.toLowerCase();
  if (!ALLOWED_SVG_TAGS.has(lowerTag)) {
    return null;
  }

  const reactTag = svgTagNameToReact(lowerTag);
  const props: Record<string, string> = { key: String(key) };

  for (let i = 0; i < node.attributes.length; i++) {
    const attr = node.attributes[i];
    const rawName = attr.name.toLowerCase();
    const val = attr.value;
    if (
      rawName.startsWith('on') ||
      /javascript:/i.test(val) ||
      /expression\(/i.test(val)
    ) {
      continue;
    }
    const mapped = SVG_ATTR_MAP[rawName];
    if (mapped) {
      props[mapped] = val;
    } else if (SAFE_PASS_ATTRS.has(rawName)) {
      props[rawName] = val;
    }
  }

  if (lowerTag === 'svg') {
    if (!props.viewBox) props.viewBox = '0 0 960 540';
    props.className = 'h-full w-full';
    props.preserveAspectRatio = props.preserveAspectRatio || 'xMidYMid slice';
    props.role = 'img';
  }

  const children: Array<React.ReactElement | string> = [];
  node.childNodes.forEach((child, idx) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const txt = child.textContent;
      if (txt && (lowerTag === 'text' || lowerTag === 'tspan')) {
        children.push(txt);
      }
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const el = domNodeToReactElement(child as Element, `${key}-${idx}`);
      if (el) children.push(el);
    }
  });

  return React.createElement(reactTag, props, ...children);
}

function renderSafeSvgFromMarkup(
  svgMarkup: string,
  title: string
): React.ReactElement | null {
  if (typeof window === 'undefined' || !svgMarkup.trim()) return null;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgMarkup.trim(), 'image/svg+xml');
    const root = doc.documentElement;
    if (!root || root.tagName.toLowerCase() !== 'svg') return null;
    const el = domNodeToReactElement(root, 'root-svg');
    if (!el) return null;
    return React.cloneElement(el, { 'aria-label': title } as Record<string, string>);
  } catch {
    return null;
  }
}

function renderLegacyShape(shape: SceneSvgShape, index: number) {
  const rot = shape.rotation ?? 0;
  const transform = `translate(${shape.x}, ${shape.y}) rotate(${rot}) scale(${shape.scale})`;
  const common = {
    fill: shape.color,
    fillOpacity: shape.opacity,
  };

  switch (shape.type) {
    case 'sun':
      return (
        <g key={index} transform={transform}>
          <circle cx="0" cy="0" r="42" fill={shape.color} fillOpacity={shape.opacity * 0.28} />
          <circle cx="0" cy="0" r="26" {...common} />
        </g>
      );
    case 'mountain':
      return (
        <g key={index} transform={transform}>
          <polygon points="-75,45 0,-55 75,45" {...common} />
        </g>
      );
    case 'wave':
      return (
        <path
          key={index}
          transform={transform}
          d="M -90 0 Q -45 -24 0 0 T 90 0 L 90 36 L -90 36 Z"
          {...common}
        />
      );
    case 'tree':
      return (
        <g key={index} transform={transform}>
          <rect x="-4" y="8" width="8" height="32" rx="3" fill={shape.color} fillOpacity={shape.opacity * 0.85} />
          <circle cx="0" cy="-8" r="24" {...common} />
        </g>
      );
    case 'book':
      return (
        <g key={index} transform={transform}>
          <path d="M -34 -18 Q -16 -24 0 -16 Q 16 -24 34 -18 L 34 20 Q 16 14 0 22 Q -16 14 -34 20 Z" {...common} />
        </g>
      );
    default:
      return (
        <circle
          key={index}
          cx={shape.x}
          cy={shape.y}
          r={24 * shape.scale}
          fill={shape.color}
          fillOpacity={shape.opacity}
        />
      );
  }
}

export const InteractiveStoryImageStudio: React.FC<
  InteractiveStoryImageStudioProps
> = ({ interactiveImage, onRegenerate, isRegenerating }) => {
  const [paletteId, setPaletteId] = useState<ImagePaletteId>(
    interactiveImage.paletteId
  );
  const [frameStyle, setFrameStyle] = useState<ImageFrameStyle>('gallery');
  const [showCaption, setShowCaption] = useState(true);
  const [focusZoom, setFocusZoom] = useState(false);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    interactiveImage.hotspots?.[0]?.id ?? null
  );
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPaletteId(interactiveImage.paletteId);
    setSelectedHotspotId(interactiveImage.hotspots?.[0]?.id ?? null);
    setZoom(1);
    setFocusZoom(false);
  }, [interactiveImage]);

  const palette = PALETTES[paletteId] ?? PALETTES.aurora;
  const hotspots = useMemo(
    () => (Array.isArray(interactiveImage.hotspots) ? interactiveImage.hotspots : []),
    [interactiveImage.hotspots]
  );

  const selectedIndex = useMemo(
    () => hotspots.findIndex((h) => h.id === selectedHotspotId),
    [hotspots, selectedHotspotId]
  );

  const selectedHotspot =
    hotspots[selectedIndex >= 0 ? selectedIndex : 0] ?? null;

  const parsedSvgElement = useMemo(() => {
    if (!interactiveImage.svgMarkup) return null;
    return renderSafeSvgFromMarkup(
      interactiveImage.svgMarkup,
      interactiveImage.title
    );
  }, [interactiveImage.svgMarkup, interactiveImage.title]);

  const sortedArtworkElements = useMemo(() => {
    const els = interactiveImage.illustrationElements ?? [];
    return [...els].sort(
      (a, b) => (LAYER_ORDER[a.layer] ?? 2) - (LAYER_ORDER[b.layer] ?? 2)
    );
  }, [interactiveImage.illustrationElements]);

  const hasCustomArtwork = sortedArtworkElements.length > 0;

  const stepTour = (dir: -1 | 1) => {
    const total = hotspots.length;
    if (total === 0) return;
    const base = selectedIndex >= 0 ? selectedIndex : 0;
    const nextIdx = (base + dir + total) % total;
    setSelectedHotspotId(hotspots[nextIdx].id);
  };

  const handleDownload = async () => {
    if (!exportRef.current) return;
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(exportRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#171426',
      });
      const link = document.createElement('a');
      link.download = `${interactiveImage.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 40)}-story-image.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // Ignore export error
    } finally {
      setIsDownloading(false);
    }
  };

  const frameClasses: Record<ImageFrameStyle, string> = {
    gallery: 'rounded-3xl border-4 border-[#38305B] shadow-2xl',
    storybook: 'rounded-3xl border-[6px] border-pink-300/35 shadow-2xl',
    scientific: 'rounded-2xl border-2 border-indigo-400/40 shadow-xl',
    prism:
      'rounded-3xl p-1.5 bg-gradient-to-br from-pink-500 via-violet-500 to-amber-400 shadow-2xl',
  };

  const effectiveZoom = focusZoom && selectedHotspot ? Math.max(zoom, 1.32) : zoom;
  const transformOrigin =
    focusZoom && selectedHotspot
      ? `${selectedHotspot.xPercent}% ${selectedHotspot.yPercent}%`
      : '50% 50%';

  const studioBody = (
    <div
      className={`rounded-3xl border border-[#322B52] bg-gradient-to-br ${palette.outerBg} p-6 shadow-xl shadow-black/25 sm:p-8`}
    >
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-[#2F284D] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold text-pink-300">
            {interactiveImage.narrativeMode === 'educational_concepts'
              ? 'Story-Grounded Educational Illustration'
              : 'Story-Grounded Scene Illustration'}
          </p>
          <h3 className="font-display text-2xl font-semibold text-[#FAF7FF]">
            {interactiveImage.title}
          </h3>
          <p className="mt-0.5 text-sm text-[#BEB6D8]">
            {interactiveImage.caption}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Focus Pan Toggle */}
          <button
            type="button"
            onClick={() => setFocusZoom((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              focusZoom
                ? 'border-pink-400/70 bg-[#2A1F42] text-pink-200'
                : 'border-[#38305B] bg-[#120F1F] text-[#B8B0D3] hover:text-[#FAF7FF]'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>{focusZoom ? 'Focused View' : 'Focus on Scene'}</span>
          </button>

          {/* Title Overlay Toggle */}
          <button
            type="button"
            onClick={() => setShowCaption((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showCaption
                ? 'border-pink-400/70 bg-[#2A1F42] text-pink-200'
                : 'border-[#38305B] bg-[#120F1F] text-[#B8B0D3] hover:text-[#FAF7FF]'
            }`}
          >
            <TypeIcon className="h-3.5 w-3.5" />
            <span>Title Overlay</span>
          </button>

          {/* Color Palette Selector */}
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#38305B] bg-[#120F1F] px-2.5 py-1.5">
            <Palette className="h-3.5 w-3.5 text-pink-300" />
            <select
              aria-label="Color palette"
              value={paletteId}
              onChange={(e) => setPaletteId(e.target.value as ImagePaletteId)}
              className="bg-transparent text-xs font-medium text-[#FAF7FF] focus:outline-none"
            >
              {(Object.keys(PALETTES) as ImagePaletteId[]).map((id) => (
                <option key={id} value={id} className="bg-[#171426]">
                  {PALETTES[id].name}
                </option>
              ))}
            </select>
          </div>

          {/* Design Frame Selector */}
          <select
            aria-label="Design frame style"
            value={frameStyle}
            onChange={(e) => setFrameStyle(e.target.value as ImageFrameStyle)}
            className="rounded-xl border border-[#38305B] bg-[#120F1F] px-3 py-2 text-xs font-medium text-[#FAF7FF] focus:outline-none"
          >
            <option value="gallery" className="bg-[#171426]">Gallery Frame</option>
            <option value="storybook" className="bg-[#171426]">Storybook Frame</option>
            <option value="scientific" className="bg-[#171426]">Diagram Plate</option>
            <option value="prism" className="bg-[#171426]">Prism Gradient Frame</option>
          </select>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1 rounded-xl border border-[#38305B] bg-[#120F1F] px-1.5 py-1">
            <button
              type="button"
              aria-label="Zoom out image"
              onClick={() => {
                setFocusZoom(false);
                setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)));
              }}
              className="rounded-md p-1 text-[#B8B0D3] hover:bg-[#231D3A] cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-1 font-mono text-[11px] font-medium text-[#FAF7FF] tabular-nums">
              {Math.round(effectiveZoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in image"
              onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
              className="rounded-md p-1 text-[#B8B0D3] hover:bg-[#231D3A] cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Reset image zoom"
              onClick={() => {
                setFocusZoom(false);
                setZoom(1);
              }}
              className="rounded-md p-1 text-[#B8B0D3] hover:bg-[#231D3A] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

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
            onClick={handleDownload}
            disabled={isDownloading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-violet-500 px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isDownloading ? 'Saving...' : 'Download Image'}</span>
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

      {/* Pure Story Illustration + Side Scene Explorer */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Uncluttered Story-Specific Illustration Canvas */}
        <div className="lg:col-span-8 space-y-3">
          <div ref={exportRef} className={frameClasses[frameStyle]}>
            <div className="relative overflow-hidden rounded-2xl bg-[#110E1C]">
              <div
                className="relative aspect-[16/9] w-full transition-transform duration-500 ease-out"
                style={{
                  transform: `scale(${effectiveZoom})`,
                  transformOrigin,
                }}
              >
                {parsedSvgElement ? (
                  parsedSvgElement
                ) : hasCustomArtwork ? (
                  <svg
                    viewBox="0 0 960 540"
                    className="h-full w-full"
                    preserveAspectRatio="xMidYMid slice"
                    role="img"
                    aria-label={interactiveImage.title}
                  >
                    <defs>
                      <linearGradient
                        id="storySkyGrad"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop
                          offset="0%"
                          stopColor={interactiveImage.skyGradient?.[0] || '#1E1B4B'}
                        />
                        <stop
                          offset="100%"
                          stopColor={interactiveImage.skyGradient?.[1] || '#4C1D95'}
                        />
                      </linearGradient>
                      {(interactiveImage.gradients ?? []).map((g) => (
                        <linearGradient
                          key={g.id}
                          id={g.id}
                          x1={g.x1 || '0%'}
                          y1={g.y1 || '0%'}
                          x2={g.x2 || '100%'}
                          y2={g.y2 || '100%'}
                        >
                          {(g.stops ?? []).map((stop, sIdx) => (
                            <stop
                              key={sIdx}
                              offset={stop.offset}
                              stopColor={stop.color}
                              stopOpacity={stop.opacity ?? 1}
                            />
                          ))}
                        </linearGradient>
                      ))}
                    </defs>

                    <rect width="960" height="540" fill="url(#storySkyGrad)" />
                    {sortedArtworkElements.map((el, idx) =>
                      renderArtworkElement(el, idx)
                    )}
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 800 450"
                    className="h-full w-full"
                    preserveAspectRatio="xMidYMid slice"
                    role="img"
                    aria-label={interactiveImage.title}
                  >
                    <defs>
                      <linearGradient
                        id="legacySkyGrad"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop
                          offset="0%"
                          stopColor={interactiveImage.skyGradient?.[0] || '#1E1B4B'}
                        />
                        <stop
                          offset="100%"
                          stopColor={interactiveImage.skyGradient?.[1] || '#4C1D95'}
                        />
                      </linearGradient>
                    </defs>
                    <rect width="800" height="450" fill="url(#legacySkyGrad)" />
                    {(interactiveImage.sceneShapes ?? []).map((shape, idx) =>
                      renderLegacyShape(shape, idx)
                    )}
                  </svg>
                )}

                {/* Subtle Mood Tint Overlay */}
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-tr ${palette.tintOverlay}`}
                />

                {/* Bottom Scrim Title Overlay */}
                {showCaption && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-5 pb-4 pt-10 text-white">
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <p className="font-display text-lg font-semibold leading-tight">
                          {interactiveImage.title}
                        </p>
                        <p className="mt-0.5 text-xs text-white/85">
                          {interactiveImage.caption}
                        </p>
                      </div>
                      <p className="text-[11px] font-medium text-white/80">
                        {interactiveImage.designTags.join(' · ')}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#A49BC4]">
            <span>
              Custom illustration composed directly from your story’s scenes, characters, and facts.
            </span>
            <div className="flex items-center gap-1.5">
              <span>Mood tint:</span>
              {palette.swatch.map((hex, i) => (
                <span
                  key={i}
                  className="h-3 w-3 rounded-full border border-white/40"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Guided Scene & Concept Explorer (beside artwork, never cluttering the image) */}
        <aside className="flex flex-col justify-between gap-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-pink-300">
                Scene & Concept Notes
              </span>
              <span className="font-mono text-xs text-[#A49BC4] tabular-nums">
                {hotspots.length > 0
                  ? `${selectedIndex >= 0 ? selectedIndex + 1 : 1} / ${hotspots.length}`
                  : '0 / 0'}
              </span>
            </div>

            {selectedHotspot ? (
              <div className="mt-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#A49BC4]">
                  <span className="capitalize font-semibold text-violet-300">
                    {selectedHotspot.kind.replace('_', ' ')}
                  </span>
                  {selectedHotspot.badge && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-semibold text-amber-200 tabular-nums">
                        {selectedHotspot.badge}
                      </span>
                    </>
                  )}
                </div>

                <h4 className="mt-1.5 font-display text-xl font-semibold text-[#FAF7FF]">
                  {selectedHotspot.label}
                </h4>
                <p className="mt-2 text-sm font-medium text-[#EAE4FB]">
                  {selectedHotspot.summary}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#BEB6D8]">
                  {selectedHotspot.deepDetail}
                </p>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#2A2345] pt-4">
                  <button
                    type="button"
                    onClick={() => stepTour(-1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#38305B] bg-[#1A162D] px-3 py-1.5 text-xs font-semibold text-[#FAF7FF] hover:bg-[#251F40] cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepTour(1)}
                    className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-pink-500 to-violet-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
                  >
                    <span>Next Moment</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#BEB6D8]">
                Select a moment below to read how it connects to the illustrated scene.
              </p>
            )}
          </div>

          {/* Scene Jump List */}
          <div className="rounded-2xl border border-[#322B52] bg-[#120F1F] p-5">
            <p className="text-xs font-semibold text-[#FAF7FF]">
              Illustrated Story Moments
            </p>
            <div className="mt-3 space-y-2">
              {hotspots.map((spot, idx) => {
                const active = spot.id === selectedHotspot?.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedHotspotId(spot.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      active
                        ? 'border-pink-400/70 bg-[#231D3A] font-semibold text-[#FAF7FF]'
                        : 'border-[#2B2446] bg-[#171426] text-[#BEB6D8] hover:border-[#493E75]'
                    }`}
                  >
                    <span className="font-mono font-bold text-pink-300 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="truncate flex-1">{spot.label}</span>
                    <span className="capitalize text-[11px] text-[#9C93BC]">
                      {spot.kind.replace('_', ' ')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#090810]/85 p-4 backdrop-blur-md sm:p-8">
        <div className="mx-auto max-w-7xl">
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="mb-3 ml-auto flex items-center gap-1.5 rounded-xl border border-[#38305B] bg-[#171426] px-3.5 py-2 text-xs font-semibold text-[#FAF7FF] shadow-md hover:bg-[#231D3A] cursor-pointer"
          >
            <X className="h-4 w-4" />
            <span>Close Fullscreen</span>
          </button>
          {studioBody}
        </div>
      </div>
    );
  }

  return (
    <section
      id="interactive-image-studio"
      className="mx-auto max-w-7xl px-4 py-6 sm:px-8"
    >
      {studioBody}
    </section>
  );
};
