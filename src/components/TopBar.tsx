import React from 'react';
import { Sparkles } from 'lucide-react';

interface TopBarProps {
  activeSection: 'studio' | 'examples' | 'insights' | 'library';
  onNavigate: (section: 'studio' | 'examples' | 'insights' | 'library') => void;
  onSurpriseMe: () => void;
  isGenerating: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onNavigate,
  onSurpriseMe,
  isGenerating,
}) => {
  const navItems: {
    id: 'studio' | 'examples' | 'insights' | 'library';
    label: string;
  }[] = [
    { id: 'studio', label: 'Studio' },
    { id: 'examples', label: 'Examples' },
    { id: 'insights', label: 'Insights' },
    { id: 'library', label: 'Library' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#2B2446] bg-[#0D0B16]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('studio');
          }}
          className="font-display text-xl font-bold tracking-tight text-[#FAF7FF] whitespace-nowrap shrink-0"
        >
          StorySphere AI
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B8B0D3]"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 rounded-sm ${
                  isActive
                    ? 'text-[#FAF7FF] font-semibold'
                    : 'hover:text-[#FAF7FF]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-pink-400 via-violet-400 to-amber-300"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onSurpriseMe}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition-all duration-150 hover:brightness-110 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0B16]"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{isGenerating ? 'Generating...' : 'Surprise Me'}</span>
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-around border-t border-[#251F3E] px-2 py-1.5 text-xs font-medium text-[#B8B0D3]"
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`px-3 py-1.5 rounded-xl whitespace-nowrap shrink-0 transition-colors ${
              activeSection === item.id
                ? 'bg-[#262040] text-[#FAF7FF] font-semibold'
                : 'hover:text-[#FAF7FF]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
