import {useCallback, useState} from 'react';
import {CHAPTERS, LEMMAS} from '../data/curriculum';
import type {ChapterId, LemmaId, OpticalState, OverlayVisibility, PageView} from '../types/optics';

export const DEFAULT_OPTICAL_STATE: OpticalState = {
  probeU: 0.25,
  interfaceCurvatureKappa: 0.45,
  mirrorProfile: 'circular_arc',
  curvatureModulation: 0.14,
  indexRatio: 1.5,
  indexGradientAlpha: 0.2,
  incidenceAngleDeg: 0,
  apertureRadius: 0.85,
  sourceDistance: 10.0,
  receiverZ: 0.35,
  wavelengthNm: 550,
  wavenumberScale: 6.0,
  dispersionSlope: -0.06,
  pathPerturbation: 0.42,
  focalLengthF: 1.0,
  cavitySpacingL: 2.0,
  grinProfileFamily: 'luneburg_lens',
  launchImpactParameter: 0.65,
  focusDimensionality: 'point_focus_2d',
  propagationDt: 0.65,
  waveletCount: 15,
  obliquityWeighted: true,
  fresnelZones: 4.5,
  obstructionMode: 'open',
  slitWidthMm: 0.2,
  apertureShape: 'circular_disk',
  foldCurvatureR: 1.2,
  cutoffFrequencyRatio: 1.15,
  propagationDistanceZ: 0.8,
  cuspA: -1.15,
  cuspB: 0.18,
  rainbowOrderP: 2,
  dropletIndexN: 1.333,
  w040Spherical: 1.2,
  w131Coma: 1.1,
  w222Astigmatism: 1.2,
  w20Defocus: -0.6,
  fieldAngleH: 0.65,
  stopPositionZ: 0.0,
  opticAxisAngleDeg: 38,
  birefringenceDeltaN: -0.17,
  prismApexDeg: 60,
  overlays: {...LEMMAS.snell_fresnel_reflection.defaultOverlays},
};

export function useOpticalState(initialView: PageView = 'overview') {
  const [pageView, setPageView] = useState<PageView>(initialView);
  const [activeLemmaId, setActiveLemmaId] = useState<LemmaId>(
    initialView === 'overview' ? 'snell_fresnel_reflection' : initialView
  );
  const [state, setState] = useState<OpticalState>({
    ...DEFAULT_OPTICAL_STATE,
    overlays: {
      ...LEMMAS[initialView === 'overview' ? 'snell_fresnel_reflection' : initialView]
        .defaultOverlays,
    },
  });

  const activeLemma = LEMMAS[activeLemmaId];
  const activeChapter = CHAPTERS.find((c) => c.id === activeLemma.chapterId) ?? CHAPTERS[0];

  const selectOverview = useCallback(() => {
    setPageView('overview');
  }, []);

  const selectLemma = useCallback((lemmaId: LemmaId) => {
    setActiveLemmaId(lemmaId);
    setPageView(lemmaId);
    setState((prev) => ({
      ...prev,
      overlays: {...LEMMAS[lemmaId].defaultOverlays},
    }));
  }, []);

  const selectChapter = useCallback(
    (chapterId: ChapterId) => {
      const target = CHAPTERS.find((c) => c.id === chapterId);
      if (target && target.lemmas.length > 0) {
        selectLemma(target.lemmas[0]);
      }
    },
    [selectLemma]
  );

  const updateParam = useCallback(
    <K extends keyof Omit<OpticalState, 'overlays'>>(key: K, value: OpticalState[K]) => {
      setState((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  const applyPatch = useCallback((patch: Partial<Omit<OpticalState, 'overlays'>>) => {
    setState((prev) => ({
      ...prev,
      ...patch,
    }));
  }, []);

  const toggleOverlay = useCallback((key: keyof OverlayVisibility) => {
    setState((prev) => ({
      ...prev,
      overlays: {
        ...prev.overlays,
        [key]: !prev.overlays[key],
      },
    }));
  }, []);

  const resetOptics = useCallback(() => {
    setState({
      ...DEFAULT_OPTICAL_STATE,
      overlays: {...LEMMAS[activeLemmaId].defaultOverlays},
    });
  }, [activeLemmaId]);

  return {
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
  };
}
