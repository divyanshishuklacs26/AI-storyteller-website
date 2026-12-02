import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  Play,
  Pause,
  Download,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import type {
  StoryAudio,
  StoryNarrationStyle,
  StoryVoiceName,
} from '../types/story';

interface StoryAudioPlayerProps {
  storyTitle: string;
  audio: StoryAudio | null;
  voiceName: StoryVoiceName;
  narrationStyle: StoryNarrationStyle;
  onChangeVoice: (v: StoryVoiceName) => void;
  onChangeStyle: (s: StoryNarrationStyle) => void;
  onGenerateAudio: () => void;
  isGenerating: boolean;
}

const VOICES: { id: StoryVoiceName; label: string; desc: string }[] = [
  { id: 'Kore', label: 'Kore', desc: 'Warm & expressive' },
  { id: 'Puck', label: 'Puck', desc: 'Bright & playful' },
  { id: 'Charon', label: 'Charon', desc: 'Deep & dramatic' },
  { id: 'Fenrir', label: 'Fenrir', desc: 'Crisp & executive' },
  { id: 'Zephyr', label: 'Zephyr', desc: 'Calm & clear' },
];

const STYLES: { id: StoryNarrationStyle; label: string }[] = [
  { id: 'storyteller', label: 'Storyteller' },
  { id: 'educator', label: 'Educator' },
  { id: 'executive', label: 'Executive Brief' },
  { id: 'calm', label: 'Bedtime Calm' },
  { id: 'dramatic', label: 'Dramatic' },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const StoryAudioPlayer: React.FC<StoryAudioPlayerProps> = ({
  storyTitle,
  audio,
  voiceName,
  narrationStyle,
  onChangeVoice,
  onChangeStyle,
  onGenerateAudio,
  isGenerating,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.playbackRate = playbackRate;
    }
  }, [audio?.audioDataUrl]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      try {
        el.playbackRate = playbackRate;
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleCycleSpeed = () => {
    const speeds = [0.85, 1, 1.15, 1.25];
    const next = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
    }
  };

  const handleDownloadWav = () => {
    if (!audio?.audioDataUrl) return;
    const link = document.createElement('a');
    const slug = storyTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40);
    link.href = audio.audioDataUrl;
    link.download = `${slug || 'storysphere-audio'}.wav`;
    link.click();
  };

  return (
    <div className="border-b border-[#2E274B] bg-gradient-to-r from-[#1B1630] via-[#21172E] to-[#171C30] px-6 py-4 sm:px-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Voice & Style Selectors */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-pink-200">
            <Volume2 className="h-4 w-4 text-pink-300" />
            <span>Story Audio Studio</span>
          </div>

          <select
            aria-label="Narrator voice"
            value={voiceName}
            onChange={(e) => onChangeVoice(e.target.value as StoryVoiceName)}
            className="rounded-xl border border-[#38305B] bg-[#120F1F] px-3 py-1.5 text-xs font-medium text-[#FAF7FF] focus:border-pink-400 focus:outline-none"
          >
            {VOICES.map((v) => (
              <option key={v.id} value={v.id} className="bg-[#171426]">
                Voice: {v.label} ({v.desc})
              </option>
            ))}
          </select>

          <select
            aria-label="Narration style"
            value={narrationStyle}
            onChange={(e) =>
              onChangeStyle(e.target.value as StoryNarrationStyle)
            }
            className="rounded-xl border border-[#38305B] bg-[#120F1F] px-3 py-1.5 text-xs font-medium text-[#FAF7FF] focus:border-pink-400 focus:outline-none"
          >
            {STYLES.map((s) => (
              <option key={s.id} value={s.id} className="bg-[#171426]">
                Style: {s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onGenerateAudio}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-violet-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-all hover:brightness-110 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isGenerating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>
              {isGenerating
                ? 'Synthesizing Audio...'
                : audio
                  ? 'Regenerate Audio'
                  : 'Generate Audio'}
            </span>
          </button>
        </div>

        {/* Interactive Player Controls when WAV is ready */}
        {audio && (
          <div className="flex flex-1 flex-wrap items-center gap-3 rounded-2xl border border-[#3A325C] bg-[#120F1F] px-4 py-2 shadow-sm lg:max-w-xl">
            <audio
              ref={audioRef}
              src={audio.audioDataUrl}
              onTimeUpdate={() => {
                if (audioRef.current) {
                  setCurrentTime(audioRef.current.currentTime);
                }
              }}
              onLoadedMetadata={() => {
                if (audioRef.current) {
                  setDuration(audioRef.current.duration);
                }
              }}
              onEnded={() => setIsPlaying(false)}
            />

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause story narration' : 'Play story narration'}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-sm hover:brightness-110 shrink-0 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 ml-0.5" />
              )}
            </button>

            <input
              type="range"
              aria-label="Seek audio position"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={(e) => {
                const val = Number(e.target.value);
                setCurrentTime(val);
                if (audioRef.current) {
                  audioRef.current.currentTime = val;
                }
              }}
              className="h-1.5 flex-1 min-w-[110px] accent-pink-400 cursor-pointer"
            />

            <span className="font-mono text-[11px] font-medium text-[#C7BFE0] tabular-nums shrink-0">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            <button
              type="button"
              onClick={handleCycleSpeed}
              title="Change playback speed"
              className="rounded-lg border border-[#38305B] px-2 py-1 font-mono text-[11px] font-semibold text-[#FAF7FF] hover:bg-[#231D3A] tabular-nums shrink-0 cursor-pointer"
            >
              {playbackRate}x
            </button>

            <button
              type="button"
              onClick={handleDownloadWav}
              className="inline-flex items-center gap-1 rounded-lg border border-[#38305B] px-2.5 py-1 text-[11px] font-semibold text-[#FAF7FF] hover:bg-[#231D3A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3 w-3" />
              <span>WAV</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
