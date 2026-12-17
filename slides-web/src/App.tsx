import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { STEPS, resolveStepIndex, type SlideStep } from './data/steps';
import { PedagogicalAgent } from './components/PedagogicalAgent';
import { ProgressBar } from './components/ProgressBar';
import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2Physics } from './scenes/Scene2Physics';
import { Scene3Link } from './scenes/Scene3Link';
import { Scene4Reframe } from './scenes/Scene4Reframe';
import { Scene5Outro } from './scenes/Scene5Outro';

declare global {
  interface Window {
    __DECK__?: {
      currentStepId: string;
      stepIndex: number;
      totalSteps: number;
      goTo: (step: string | number) => void;
      next: () => void;
      prev: () => void;
      replay: () => void;
    };
  }
}

function renderSceneContent(step: SlideStep, replayKey: number, isPrintMode: boolean) {
  switch (step.scene) {
    case 1:
      return <Scene1Intro stepId={step.id} replayKey={replayKey} isPrintMode={isPrintMode} />;
    case 2:
      return <Scene2Physics stepId={step.id} replayKey={replayKey} isPrintMode={isPrintMode} />;
    case 3:
      return <Scene3Link stepId={step.id} replayKey={replayKey} isPrintMode={isPrintMode} />;
    case 4:
      return <Scene4Reframe stepId={step.id} replayKey={replayKey} isPrintMode={isPrintMode} />;
    case 5:
      return <Scene5Outro stepId={step.id} replayKey={replayKey} isPrintMode={isPrintMode} />;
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

  const [stepIndex, setStepIndex] = useState<number>(getInitialStepIndex);
  const [replayCount, setReplayCount] = useState<number>(0);
  const [scale, setScale] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    return Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  });
  const [printScale, setPrintScale] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    return Math.min(1, (window.innerWidth - 36) / 1920);
  });

  const currentStep = STEPS[stepIndex];

  const goTo = useCallback((target: string | number) => {
    const resolved = resolveStepIndex(target);
    setStepIndex(resolved);
  }, []);

  const next = useCallback(() => {
    setStepIndex((idx) => Math.min(STEPS.length - 1, idx + 1));
  }, []);

  const prev = useCallback(() => {
    setStepIndex((idx) => Math.max(0, idx - 1));
  }, []);

  const replay = useCallback(() => {
    setReplayCount((c) => c + 1);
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

  // Two-way URL Hash sync (#step=1-1 .. #step=5-2)
  useEffect(() => {
    if (isPrintMode) return;
    const targetHash = `#step=${currentStep.hashSlug}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [currentStep.hashSlug, isPrintMode]);

  useEffect(() => {
    if (isPrintMode) return;
    const onHashChange = () => {
      if (window.location.hash) {
        setStepIndex(resolveStepIndex(window.location.hash));
      }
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

  // Expose debugging interface window.__DECK__
  useEffect(() => {
    window.__DECK__ = {
      currentStepId: currentStep.id,
      stepIndex,
      totalSteps: STEPS.length,
      goTo,
      next,
      prev,
      replay,
    };
  }, [currentStep.id, stepIndex, goTo, next, prev, replay]);

  if (isPrintMode) {
    return (
      <div className="overflow-x-hidden bg-white py-6 print:overflow-visible print:py-0" data-testid="print-deck">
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
              {/* Minimal top header */}
              <header className="absolute top-[38px] left-[96px] right-[96px] z-20 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-border bg-surface px-4 py-1 text-[16px] font-semibold text-muted">
                    {step.sceneLabel}
                  </span>
                  <span className="font-mono text-[16px] font-semibold text-link">
                    {step.code}
                  </span>
                </div>
                <span className="font-mono text-[16px] text-muted">
                  {String(step.index + 1).padStart(2, '0')} / {STEPS.length}
                </span>
              </header>

              {renderSceneContent(step, 0, true)}

              <PedagogicalAgent
                state={step.agentState}
                cue={step.agentCue}
                isPrintMode={true}
              />
            </section>
          </div>
        ))}
      </div>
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

          {/* Minimal top bar */}
          <header className="absolute top-[38px] left-[96px] right-[96px] z-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-border bg-surface px-4 py-1 text-[16px] font-semibold text-muted">
                {currentStep.sceneLabel}
              </span>
              <span className="font-mono text-[16px] font-semibold text-link">
                {currentStep.code}
              </span>
            </div>

            <div className="flex items-center gap-4">
              {currentStep.id !== 'S1-1' && (
                <button
                  type="button"
                  onClick={replay}
                  aria-label="重播當前動畫"
                  className="rounded-full border border-border bg-surface px-4 py-1 font-mono text-[15px] font-medium text-muted transition-colors hover:border-link hover:text-link"
                >
                  R 重播動畫
                </button>
              )}
              <span className="font-mono text-[17px] font-semibold text-muted">
                {String(stepIndex + 1).padStart(2, '0')} / {STEPS.length}
              </span>
            </div>
          </header>

          {/* Left/Right subtle mouse click edge zones */}
          <button
            type="button"
            aria-label="上一步驟"
            onClick={prev}
            disabled={stepIndex === 0}
            className="absolute top-[110px] bottom-[100px] left-0 z-20 w-[72px] cursor-pointer bg-transparent opacity-0 transition-opacity hover:opacity-100 disabled:cursor-default"
          >
            <span className="sr-only">上一步驟</span>
          </button>

          <button
            type="button"
            aria-label="下一步驟"
            onClick={next}
            disabled={stepIndex === STEPS.length - 1}
            className="absolute top-[110px] bottom-[100px] right-0 z-20 w-[72px] cursor-pointer bg-transparent opacity-0 transition-opacity hover:opacity-100 disabled:cursor-default"
          >
            <span className="sr-only">下一步驟</span>
          </button>

          {/* Active Step Stage with LayoutGroup for continuous element morphing */}
          <LayoutGroup id="presentation-flow">
            <AnimatePresence mode="wait">
              <motion.section
                key={currentStep.id}
                data-testid={`step-${currentStep.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24 }}
                className="h-full w-full"
              >
                {renderSceneContent(currentStep, replayCount, false)}
              </motion.section>
            </AnimatePresence>
          </LayoutGroup>

          {/* Bottom-left minimal 19-step progress bar */}
          <ProgressBar currentIndex={stepIndex} onSelect={goTo} />

          {/* Bottom-right Virtual Pedagogical Agent "小節點" */}
          <PedagogicalAgent
            state={currentStep.agentState}
            cue={currentStep.agentCue}
            isPrintMode={false}
            replayKey={replayCount}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
