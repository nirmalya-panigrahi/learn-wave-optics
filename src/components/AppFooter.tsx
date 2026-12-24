import {ArrowLeft, ArrowRight} from 'lucide-react';
import {LEMMAS, ORDERED_LEMMA_IDS} from '../data/curriculum';
import type {LemmaId} from '../types/optics';

interface AppFooterProps {
  activeLemmaId: LemmaId;
  onSelectLemma: (id: LemmaId) => void;
  onSelectOverview?: () => void;
}

export function AppFooter({activeLemmaId, onSelectLemma, onSelectOverview}: AppFooterProps) {
  const idx = ORDERED_LEMMA_IDS.indexOf(activeLemmaId);
  const prevId = idx > 0 ? ORDERED_LEMMA_IDS[idx - 1] : null;
  const nextId = idx >= 0 && idx < ORDERED_LEMMA_IDS.length - 1 ? ORDERED_LEMMA_IDS[idx + 1] : null;

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          {prevId ? (
            <button
              type="button"
              onClick={() => {
                onSelectLemma(prevId);
                window.scrollTo({top: 0, behavior: 'smooth'});
              }}
              className="group inline-flex min-h-[40px] items-center gap-2 text-left text-sm text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-0.5" />
              <span className="truncate">
                <span className="text-xs text-slate-400">Previous · </span>
                <span className="font-medium text-slate-800">{LEMMAS[prevId].shortTab}</span>
              </span>
            </button>
          ) : onSelectOverview ? (
            <button
              type="button"
              onClick={() => {
                onSelectOverview();
                window.scrollTo({top: 0, behavior: 'smooth'});
              }}
              className="group inline-flex min-h-[40px] items-center gap-2 text-left text-sm text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-0.5" />
              <span className="font-medium text-slate-800">Overview</span>
            </button>
          ) : (
            <span className="text-xs text-slate-400">Start of syllabus</span>
          )}
        </div>

        <div className="text-xs font-mono tabular-nums text-slate-400">
          {idx + 1} / {ORDERED_LEMMA_IDS.length}
        </div>

        <div className="min-w-0 sm:text-right">
          {nextId ? (
            <button
              type="button"
              onClick={() => {
                onSelectLemma(nextId);
                window.scrollTo({top: 0, behavior: 'smooth'});
              }}
              className="group inline-flex min-h-[40px] items-center gap-2 text-right text-sm text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
            >
              <span className="truncate">
                <span className="text-xs text-slate-400">Next · </span>
                <span className="font-medium text-slate-800">{LEMMAS[nextId].shortTab}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </button>
          ) : (
            <span className="text-xs text-slate-400">End of syllabus</span>
          )}
        </div>
      </div>
    </footer>
  );
}
