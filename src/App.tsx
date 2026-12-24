import {AppFooter} from './components/AppFooter';
import {AuxiliaryPlot} from './components/AuxiliaryPlot';
import {ConceptGuide} from './components/ConceptGuide';
import {ConceptTabs} from './components/ConceptTabs';
import {ControlDeck} from './components/ControlDeck';
import {OpticalCanvas} from './components/OpticalCanvas';
import {OverviewPage} from './components/OverviewPage';
import {TopNav} from './components/TopNav';
import {VerificationStrip} from './components/VerificationStrip';
import {ORDERED_LEMMA_IDS} from './data/curriculum';
import {useOpticalState} from './hooks/useOpticalState';

export default function App() {
  const {
    state,
    pageView,
    activeLemmaId,
    activeLemma,
    activeChapter,
    selectOverview,
    selectLemma,
    selectChapter,
    updateParam,
    applyPatch,
    toggleOverlay,
    resetOptics,
  } = useOpticalState('overview');

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] lg:flex-row">
      <TopNav
        pageView={pageView}
        activeChapterId={activeChapter.id}
        activeLemmaId={activeLemmaId}
        onSelectOverview={selectOverview}
        onSelectChapter={selectChapter}
        onSelectLemma={selectLemma}
        onResetOptics={resetOptics}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-8 sm:px-6 sm:pt-8 lg:px-8">
          {pageView === 'overview' ? (
            <OverviewPage onSelectLemma={selectLemma} />
          ) : (
            <>
              {/* Focused Single-Concept Page Header */}
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="flex flex-col gap-1.5">
                  <div className="text-xs font-medium text-slate-500">
                    <span>{activeChapter.title}</span>
                    <span className="mx-2 text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">
                      Concept {String(activeLemma.index).padStart(2, '0')} of {ORDERED_LEMMA_IDS.length}
                    </span>
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {activeLemma.title}
                  </h1>
                  <p className="max-w-2xl text-sm text-slate-600">{activeLemma.subtitle}</p>
                </div>

                <ConceptTabs
                  chapter={activeChapter}
                  activeLemmaId={activeLemmaId}
                  onSelectLemma={selectLemma}
                />
              </div>

              {/* Two-Zone Interactive Sandbox Stage */}
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                {/* Primary Interactive Optical Canvas (8 cols) */}
                <div className="flex flex-col gap-4 lg:col-span-8">
                  <OpticalCanvas
                    lemmaId={activeLemmaId}
                    state={state}
                    hint={activeLemma.canvasHint}
                    hasDraggableHandle={activeLemma.hasDraggableHandle}
                    onUpdateParam={updateParam}
                    onApplyPatch={applyPatch}
                  />
                  <VerificationStrip
                    hooks={activeLemma.verificationChecks}
                    lemmaId={activeLemmaId}
                    state={state}
                  />
                </div>

                {/* Synchronized Control Deck + Diagnostic Plot (4 cols) */}
                <div className="flex flex-col gap-4 lg:col-span-4">
                  <AuxiliaryPlot
                    lemmaId={activeLemmaId}
                    state={state}
                    title={activeLemma.diagnosticTitle}
                    formulaLatex={activeLemma.diagnosticFormulaLatex}
                  />
                  <ControlDeck
                    controls={activeLemma.controls}
                    regimes={activeLemma.regimes}
                    state={state}
                    onUpdateParam={updateParam}
                    onApplyPatch={applyPatch}
                    onToggleOverlay={toggleOverlay}
                  />
                </div>
              </div>

              {/* Spacious Math-Formatted Concept Explanation + Olympiad Practice */}
              <ConceptGuide lemma={activeLemma} onApplyPatch={applyPatch} />
            </>
          )}
        </main>

        {pageView !== 'overview' && (
          <AppFooter
            activeLemmaId={activeLemmaId}
            onSelectLemma={selectLemma}
            onSelectOverview={selectOverview}
          />
        )}
      </div>
    </div>
  );
}
