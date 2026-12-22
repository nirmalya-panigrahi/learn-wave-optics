import {LEMMAS} from '../data/curriculum';
import type {ChapterContent, LemmaId} from '../types/optics';

interface ConceptTabsProps {
  chapter: ChapterContent;
  activeLemmaId: LemmaId;
  onSelectLemma: (id: LemmaId) => void;
}

export function ConceptTabs({chapter, activeLemmaId, onSelectLemma}: ConceptTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={`${chapter.title} concepts`}
      className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-slate-200/70 p-1"
    >
      {chapter.lemmas.map((id) => {
        const lemma = LEMMAS[id];
        const active = id === activeLemmaId;
        return (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onSelectLemma(id)}
            className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {lemma.shortTab}
          </button>
        );
      })}
    </div>
  );
}
