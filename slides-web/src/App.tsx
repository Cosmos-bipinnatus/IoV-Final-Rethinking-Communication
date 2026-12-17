import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'framer-motion';
import { STEPS, resolveStepIndex, type SlideStep } from './data/steps';
import {
  ProtagonistStage,
  type GraphInteractMode,
  type MlpPhase,
} from './components/ProtagonistStage';
import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2Physics } from './scenes/Scene2Physics';
import { Scene3Link } from './scenes/Scene3Link';
import { Scene4Reframe } from './scenes/Scene4Reframe';
import { Scene5Outro } from './scenes/Scene5Outro';

export interface DeckDebugApi {
  readonly currentStepId: string;
  readonly stepIndex: number;
  readonly subStep: number;
  readonly totalSteps: number;
  goTo: (step: string | number, subStep?: number) => void;
  next: () => void;
  prev: () => void;
  replay: () => void;
}

declare global {
  interface Window {
    __DECK__?: DeckDebugApi;
  }
}

function getInitialStepIndex(): number {
  if (typeof window === 'undefined') return 0;
  return window.location.hash ? resolveStepIndex(window.location.hash) : 0;
}

export function App() {
  const isPrintMode = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('print') === '1';
  }, []);

  const [navState, setNavState] = useState<{ stepIndex: number; s43Expanded: boolean }>(() => ({
    stepIndex: getInitialStepIndex(),
    s43Expanded: false,
  }));
  const { stepIndex, s43Expanded } = navState;
  const [replayCount, setReplayCount] = useState<number>(0);

  // Interactive & sub-step states shared with ProtagonistStage
  const [p2Choice, setP2Choice] = useState<'wireless' | 'wired' | null>(null);
  const [s31Overlapped, setS31Overlapped] = useState<boolean>(false);
  const [graphMode, setGraphMode] = useState<GraphInteractMode>('default');
  const [mlpPhase, setMlpPhase] = useState<MlpPhase>('weight');

  const [scale, setScale] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    return Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  });
  const [printScale, setPrintScale] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    return Math.min(1, Math.max(0.25, (window.innerWidth - 36) / 1920));
  });

  const currentStep = STEPS[stepIndex];

  // Reset transient per-step states when step changes
  useEffect(() => {
    if (currentStep.id !== 'S1-2') setP2Choice(null);
    if (currentStep.id !== 'S3-3') setGraphMode('default');
  }, [currentStep.id]);

  const goTo = useCallback((target: string | number, subStep?: number) => {
    const resolved = resolveStepIndex(target);
    const targetStep = STEPS[resolved];
    setNavState({
      stepIndex: resolved,
      s43Expanded: targetStep.id === 'S4-3' ? subStep === 1 : false,
    });
  }, []);

  const next = useCallback(() => {
    setNavState((prev) => {
      const step = STEPS[prev.stepIndex];
      if (step.id === 'S4-3' && !prev.s43Expanded) {
        return { stepIndex: prev.stepIndex, s43Expanded: true };
      }
      const nextIdx = Math.min(STEPS.length - 1, prev.stepIndex + 1);
      return {
        stepIndex: nextIdx,
        s43Expanded: false,
      };
    });
  }, []);

  const prev = useCallback(() => {
    setNavState((prev) => {
      const step = STEPS[prev.stepIndex];
      if (step.id === 'S4-3' && prev.s43Expanded) {
        return { stepIndex: prev.stepIndex, s43Expanded: false };
      }
      const prevIdx = Math.max(0, prev.stepIndex - 1);
      return {
        stepIndex: prevIdx,
        s43Expanded: STEPS[prevIdx].id === 'S4-3',
      };
    });
  }, []);

  const advanceFromS12 = useCallback(() => {
    setNavState((prev) => {
      if (STEPS[prev.stepIndex].id !== 'S1-2') return prev;
      return { stepIndex: prev.stepIndex + 1, s43Expanded: false };
    });
  }, []);

  const replay = useCallback(() => {
    setReplayCount((c) => c + 1);
    setNavState((prev) =>
      STEPS[prev.stepIndex].id === 'S4-3' ? { ...prev, s43Expanded: false } : prev,
    );
  }, []);

  // Viewport scale calculation for 1920x1080 logic canvas
  useEffect(() => {
    const handleResize = () => {
      setScale(Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
      setPrintScale(Math.min(1, Math.max(0.25, (window.innerWidth - 36) / 1920)));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Two-way URL Hash sync (#step=1-1 .. #step=5-2) with file:// safety
  useEffect(() => {
    if (isPrintMode) return;
    const targetHash = `#step=${currentStep.hashSlug}`;
    if (window.location.hash !== targetHash) {
      try {
        window.history.replaceState(null, '', targetHash);
      } catch {
        // Ignore SecurityError in restricted file:// contexts
      }
    }
  }, [currentStep.hashSlug, isPrintMode]);

  useEffect(() => {
    if (isPrintMode) return;
    const onHashChange = () => {
      if (!window.location.hash) {
        setNavState({ stepIndex: 0, s43Expanded: false });
        return;
      }
      const resolved = resolveStepIndex(window.location.hash);
      setNavState({ stepIndex: resolved, s43Expanded: false });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isPrintMode]);

  // Keyboard & presenter remote bindings
  useEffect(() => {
    if (isPrintMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
        case 'PageDown':
          e.preventDefault();
          next();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          prev();
          break;
        case 'Home':
          e.preventDefault();
          goTo(0);
          break;
        case 'End':
          e.preventDefault();
          goTo(STEPS.length - 1);
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          replay();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => {});
          } else {
            document.exitFullscreen?.().catch(() => {});
          }
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPrintMode, next, prev, goTo, replay]);

  // Dynamic getter for window.__DECK__ backed by live ref
  const deckStateRef = useRef({
    currentStepId: currentStep.id,
    stepIndex,
    subStep: currentStep.id === 'S4-3' && s43Expanded ? 1 : 0,
    totalSteps: STEPS.length,
    goTo,
    next,
    prev,
    replay,
  });
  deckStateRef.current = {
    currentStepId: currentStep.id,
    stepIndex,
    subStep: currentStep.id === 'S4-3' && s43Expanded ? 1 : 0,
    totalSteps: STEPS.length,
    goTo,
    next,
    prev,
    replay,
  };

  useEffect(() => {
    Object.defineProperty(window, '__DECK__', {
      configurable: true,
      get: () => deckStateRef.current,
    });
    return () => {
      try {
        delete window.__DECK__;
      } catch {
        // ignore
      }
    };
  }, []);

  const renderSceneContent = (step: SlideStep, rKey: number, printMode: boolean) => {
    switch (step.scene) {
      case 1:
        return (
          <Scene1Intro
            stepId={step.id}
            replayKey={rKey}
            isPrintMode={printMode}
            p2Choice={printMode ? null : p2Choice}
            onP2Select={(choice) => setP2Choice(choice)}
            onAdvanceNext={advanceFromS12}
          />
        );
      case 2:
        return <Scene2Physics stepId={step.id} replayKey={rKey} isPrintMode={printMode} />;
      case 3:
        return (
          <Scene3Link
            stepId={step.id}
            replayKey={rKey}
            isPrintMode={printMode}
            onS31OverlapChange={printMode ? undefined : setS31Overlapped}
            graphMode={printMode ? 'default' : graphMode}
            onGraphModeChange={printMode ? undefined : setGraphMode}
          />
        );
      case 4:
        return (
          <Scene4Reframe
            stepId={step.id}
            replayKey={rKey}
            isPrintMode={printMode}
            mlpPhase={printMode ? 'combined' : mlpPhase}
            onMlpPhaseChange={printMode ? undefined : setMlpPhase}
            s43Expanded={printMode ? true : s43Expanded}
            onS43Expand={() =>
              setNavState((prev) =>
                STEPS[prev.stepIndex].id === 'S4-3' ? { ...prev, s43Expanded: true } : prev,
              )
            }
          />
        );
      case 5:
        return <Scene5Outro stepId={step.id} replayKey={rKey} isPrintMode={printMode} />;
    }
  };

  if (isPrintMode) {
    return (
      <MotionConfig reducedMotion="always">
        <div
          className="overflow-x-hidden bg-slate-50 py-6 print:overflow-visible print:bg-white print:py-0"
          data-testid="print-deck"
        >
          {/* Print-only hidden export toolbar */}
          <div
            data-testid="print-toolbar"
            className="mx-auto mb-6 flex max-w-[1200px] items-center justify-between rounded-2xl border border-border bg-white px-6 py-4 shadow-sm print:hidden"
          >
            <div className="flex items-center gap-4">
              <span className="h-3 w-3 rounded-full bg-link" />
              <span className="text-[18px] font-bold text-ink">
                列印 / PDF 備援檢視模式（共 {STEPS.length} 頁 · 1920×1080）
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const u = new URL(window.location.href);
                  u.searchParams.delete('print');
                  window.location.href = u.toString();
                }}
                className="rounded-xl border border-border bg-surface px-4 py-2 text-[15px] font-semibold text-ink transition-colors hover:border-link hover:text-link"
              >
                返回簡報模式
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl bg-link px-5 py-2 text-[15px] font-bold text-white shadow-sm transition-opacity hover:opacity-90"
              >
                列印 / 另存為 PDF
              </button>
            </div>
          </div>

          {STEPS.map((step) => (
            <div
              key={step.id}
              style={{
                width: `${1920 * printScale}px`,
                height: `${1080 * printScale}px`,
              }}
              className="print-slide-wrapper mx-auto mb-8 print:mb-0"
            >
              <section
                data-testid={`step-${step.id}`}
                style={{
                  transform: `scale(${printScale})`,
                  transformOrigin: 'top left',
                }}
                className="print-slide-page"
              >
                {renderSceneContent(step, 0, true)}

                <ProtagonistStage
                  step={step}
                  replayKey={0}
                  isPrintMode={true}
                  s31Overlapped={true}
                  mlpPhase="combined"
                  s43Expanded={true}
                />
              </section>
            </div>
          ))}
        </div>
      </MotionConfig>
    );
  }

  return (
    <div className="flex h-screen w-screen items-center justify-center overflow-hidden bg-white">
      <div
        style={{
          width: `${1920 * scale}px`,
          height: `${1080 * scale}px`,
        }}
        className="relative"
      >
        <main
          data-testid="slide-stage"
          role="region"
          aria-label="簡報主舞台"
          style={{
            width: '1920px',
            height: '1080px',
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          className="relative overflow-hidden bg-white text-ink"
        >
          {/* Screen reader & AXTree polite step announcement */}
          <div className="sr-only" aria-live="polite">
            {currentStep.code} {currentStep.sceneLabel}：{currentStep.title}
          </div>

          {/* Subtle 48px transparent left/right edge click zones (100% pure canvas) */}
          <button
            type="button"
            aria-label="上一步驟"
            onClick={prev}
            disabled={stepIndex === 0}
            className="absolute inset-y-0 left-0 z-20 w-[48px] cursor-pointer bg-transparent opacity-0 disabled:cursor-default"
          >
            <span className="sr-only">上一步驟</span>
          </button>

          <button
            type="button"
            aria-label="下一步驟"
            onClick={next}
            disabled={stepIndex === STEPS.length - 1}
            className="absolute inset-y-0 right-0 z-20 w-[48px] cursor-pointer bg-transparent opacity-0 disabled:cursor-default"
          >
            <span className="sr-only">下一步驟</span>
          </button>

          {/* Overlapping crossfade stage (no mode="wait" white flash) */}
          <LayoutGroup id="presentation-flow">
            <AnimatePresence initial={false}>
              <motion.section
                key={currentStep.id}
                data-testid={`step-${currentStep.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.34, ease: 'easeInOut' }}
                className="absolute inset-0 h-full w-full"
              >
                {renderSceneContent(currentStep, replayCount, false)}
              </motion.section>
            </AnimatePresence>

            {/* Stage-integrated Morphing Guide Node */}
            <ProtagonistStage
              step={currentStep}
              replayKey={replayCount}
              isPrintMode={false}
              p2Choice={p2Choice}
              s31Overlapped={s31Overlapped}
              graphMode={graphMode}
              mlpPhase={mlpPhase}
              s43Expanded={s43Expanded}
            />
          </LayoutGroup>
        </main>
      </div>
    </div>
  );
}

export default App;
