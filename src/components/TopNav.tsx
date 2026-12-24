import {Menu, X} from 'lucide-react';
import {useState} from 'react';
import {CHAPTERS, LEMMAS} from '../data/curriculum';
import type {ChapterId, LemmaId, PageView} from '../types/optics';

interface TopNavProps {
  pageView: PageView;
  activeChapterId: ChapterId;
  activeLemmaId: LemmaId;
  onSelectOverview: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onSelectLemma: (id: LemmaId) => void;
  onResetOptics: () => void;
}

export function TopNav({
  pageView,
  activeChapterId,
  activeLemmaId,
  onSelectOverview,
  onSelectChapter,
  onSelectLemma,
  onResetOptics,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderNavContent = (onAfterSelect?: () => void) => (
    <div className="flex h-full flex-col justify-between">
      <div className="flex flex-col gap-6">
        {/* Wordmark */}
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => {
              onSelectOverview();
              onAfterSelect?.();
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap cursor-pointer"
          >
            Optica
          </button>
          {onAfterSelect && (
            <button
              type="button"
              aria-label="Close navigation"
              onClick={onAfterSelect}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Overview + Chapter & concept navigation */}
        <nav aria-label="Optics chapters" className="flex flex-col gap-5">
          <button
            type="button"
            aria-current={pageView === 'overview' ? 'page' : undefined}
            onClick={() => {
              onSelectOverview();
              onAfterSelect?.();
            }}
            className={`flex min-h-[34px] items-center rounded-md px-2 py-1.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
              pageView === 'overview'
                ? 'bg-[#0369A1]/10 text-[#0369A1]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            Overview
          </button>

          {CHAPTERS.map((chapter) => {
            const isChapterActive = pageView !== 'overview' && chapter.id === activeChapterId;
            return (
              <div key={chapter.id} className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectChapter(chapter.id);
                    onAfterSelect?.();
                  }}
                  className={`flex items-center justify-between rounded-md px-2 py-1 text-left text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isChapterActive
                      ? 'text-slate-900'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <span>{chapter.navLabel}</span>
                </button>
                <div className="flex flex-col gap-0.5 pl-1">
                  {chapter.lemmas.map((lemmaId) => {
                    const lemma = LEMMAS[lemmaId];
                    const isActive = pageView !== 'overview' && lemmaId === activeLemmaId;
                    return (
                      <button
                        key={lemmaId}
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => {
                          onSelectLemma(lemmaId);
                          onAfterSelect?.();
                        }}
                        className={`flex min-h-[34px] items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#0369A1]/10 font-semibold text-[#0369A1]'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <span className="font-mono tabular-nums text-[10px] text-slate-400">
                          {String(lemma.index).padStart(2, '0')}
                        </span>
                        <span className="truncate">{lemma.shortTab}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Reset action */}
      <div className="border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={() => {
            onResetOptics();
            onAfterSelect?.();
          }}
          className="w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
        >
          Reset Optics
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile / tablet compact top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-[#F8FAFC]/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onSelectOverview}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap cursor-pointer"
          >
            Optica
          </button>
        </div>

        <button
          type="button"
          onClick={onResetOptics}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
        >
          Reset Optics
        </button>
      </header>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-[1px]"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 h-full w-64 max-w-[82vw] overflow-y-auto border-r border-slate-200 bg-white p-4 shadow-lg">
            {renderNavContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Desktop persistent left side nav bar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-r lg:border-slate-200 lg:bg-white lg:px-4 lg:py-5">
        {renderNavContent()}
      </aside>
    </>
  );
}
