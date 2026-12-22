import {CHAPTERS} from '../data/curriculum';
import type {ChapterId} from '../types/optics';

interface TopNavProps {
  activeChapterId: ChapterId;
  onSelectChapter: (id: ChapterId) => void;
  onResetOptics: () => void;
}

export function TopNav({activeChapterId, onSelectChapter, onResetOptics}: TopNavProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-[#F8FAFC]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectChapter('variational_foundations')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Optica
        </button>

        {/* Zone 2: 4 clean single-line chapter links */}
        <nav
          aria-label="Optics chapters"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {CHAPTERS.map((chapter) => {
            const active = chapter.id === activeChapterId;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onSelectChapter(chapter.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-slate-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {chapter.navLabel}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-[14px] h-[2px] bg-[#0369A1]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onResetOptics}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reset Optics
          </button>
        </div>
      </div>

      {/* Compact mobile chapter navigation strip */}
      <nav
        aria-label="Mobile chapters"
        className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-slate-200/80 px-4 py-2 text-xs font-medium"
      >
        {CHAPTERS.map((chapter) => {
          const active = chapter.id === activeChapterId;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onSelectChapter(chapter.id)}
              className={`min-h-[32px] whitespace-nowrap shrink-0 px-1 transition-colors ${
                active
                  ? 'text-[#0369A1] font-semibold border-b-2 border-[#0369A1]'
                  : 'text-slate-600'
              }`}
            >
              {chapter.navLabel}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
