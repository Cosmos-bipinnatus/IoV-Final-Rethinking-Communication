import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'framer-motion';
import { STEPS, resolveStepIndex, type SlideStep } from './data/steps';
import {
  ProtagonistStage,
  type GraphInteractMode,
  type MlpPhase,
} from './components/ProtagonistStage';
import { BottomControlDock } from './components/BottomControlDock';
import { ScriptDrawer } from './components/ScriptDrawer';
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
  readonly isDockOpen: boolean;
  readonly isScriptOpen: boolean;
  goTo: (step: string | number, subStep?: number) => void;
  next: () => void;
  prev: () => void;
  replay: () => void;
  toggleDock: (open?: boolean) => void;
  toggleScript: (open?: boolean) => void;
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

  // Dock & Script Drawer state (hidden by default for 100% pure live stage)
  const [isDockOpen, setIsDockOpen] = useState<boolean>(false);
  const [isDockPinned, setIsDockPinned] = useState<boolean>(false);
  const [dockHoverLocked, setDockHoverLocked] = useState<boolean>(false);
  const [inBottomZone, setInBottomZone] = useState<boolean>(false);
  const [isScriptOpen, setIsScriptOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const manualHideCooldownRef = useRef<number>(0);
  const lastFocusByKeyboardRef = useRef<boolean>(false);

  const [viewport, setViewport] = useState<{ vw: number; vh: number }>(() => {
    if (typeof window === 'undefined') return { vw: 1920, vh: 1080 };
    return { vw: window.innerWidth, vh: window.innerHeight };
  });

  const currentStep = STEPS[stepIndex];
  const subStep: 0 | 1 = currentStep.id === 'S4-3' && s43Expanded ? 1 : 0;

  // Reset transient per-step states when step changes
  useEffect(() => {
    if (currentStep.id !== 'S1-2') setP2Choice(null);
    if (currentStep.id !== 'S3-3') setGraphMode('default');
  }, [currentStep.id]);

  const goTo = useCallback((target: string | number, targetSubStep?: number) => {
    const resolved = resolveStepIndex(target);
    const targetStep = STEPS[resolved];
    setNavState({
      stepIndex: resolved,
      s43Expanded: targetStep.id === 'S4-3' ? targetSubStep === 1 : false,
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

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const toggleDock = useCallback(
    (force?: boolean) => {
      const nextOpen = typeof force === 'boolean' ? force : !isDockOpen;
      setIsDockOpen(nextOpen);
      if (!nextOpen) {
        setIsDockPinned(false);
        manualHideCooldownRef.current = performance.now() + 900;
      }
    },
    [isDockOpen],
  );

  const handleManualHideDock = useCallback(() => {
    manualHideCooldownRef.current = performance.now() + 900;
    setIsDockOpen(false);
    setIsDockPinned(false);
  }, []);

  const handlePinToggle = useCallback(() => {
    const nextPin = !isDockPinned;
    setIsDockPinned(nextPin);
    if (nextPin) setIsDockOpen(true);
  }, [isDockPinned]);

  const toggleScript = useCallback((force?: boolean) => {
    setIsScriptOpen((prevOpen) => (typeof force === 'boolean' ? force : !prevOpen));
  }, []);

  // Viewport resize & fullscreen tracking
  useEffect(() => {
    const handleResize = () => {
      setViewport({ vw: window.innerWidth, vh: window.innerHeight });
    };
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const { vw, vh } = viewport;
  const isPortraitMobile = vw < 768 && vh >= vw;
  const drawerWidth =
    isScriptOpen && !isPortraitMobile ? Math.round(Math.min(410, Math.max(280, vw * 0.28))) : 0;
  const topStageHeightForPortraitScript = Math.min(
    Math.round(vh * 0.42),
    Math.round((vw * 9) / 16) + 12,
  );
  const bottomReserved = isDockPinned && !isPortraitMobile ? 76 : 0;
  const availWidth = Math.max(160, vw - drawerWidth);
  const availHeight =
    isScriptOpen && isPortraitMobile
      ? Math.max(120, topStageHeightForPortraitScript)
      : Math.max(120, vh - bottomReserved);
  const scale = Math.max(0.1, Math.min(availWidth / 1920, availHeight / 1080));
  const printScale = Math.min(1, Math.max(0.14, (vw - 36) / 1920));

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

  // Bottom dock mouse-edge auto-reveal & 2.0s idle auto-hide
  const dockHideTimerRef = useRef<number | null>(null);

  const clearDockTimer = useCallback(() => {
    if (dockHideTimerRef.current !== null) {
      window.clearTimeout(dockHideTimerRef.current);
      dockHideTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (isPrintMode) return;
    clearDockTimer();
    if (isDockOpen && !isDockPinned && !dockHoverLocked && !inBottomZone) {
      dockHideTimerRef.current = window.setTimeout(() => {
        setIsDockOpen(false);
        dockHideTimerRef.current = null;
      }, 2000);
    }
    return clearDockTimer;
  }, [isPrintMode, isDockOpen, isDockPinned, dockHoverLocked, inBottomZone, clearDockTimer]);

  useEffect(() => {
    if (isPrintMode) return;
    const onMouseMove = (e: MouseEvent) => {
      const nearBottom = e.clientY >= window.innerHeight - 40;
      setInBottomZone(nearBottom);
      if (nearBottom && performance.now() > manualHideCooldownRef.current) {
        setIsDockOpen(true);
      }
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [isPrintMode]);

  // Track whether focus arrived via keyboard Tab vs pointer click
  useEffect(() => {
    if (isPrintMode) return;
    const onKeyDownCapture = (e: KeyboardEvent) => {
      if (e.key === 'Tab') lastFocusByKeyboardRef.current = true;
    };
    const onPointerDownCapture = () => {
      lastFocusByKeyboardRef.current = false;
    };
    window.addEventListener('keydown', onKeyDownCapture, true);
    window.addEventListener('pointerdown', onPointerDownCapture, true);
    return () => {
      window.removeEventListener('keydown', onKeyDownCapture, true);
      window.removeEventListener('pointerdown', onPointerDownCapture, true);
    };
  }, [isPrintMode]);

  // Keyboard & presenter remote bindings
  useEffect(() => {
    if (isPrintMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable)
      ) {
        return;
      }

      if (active instanceof HTMLButtonElement) {
        if (lastFocusByKeyboardRef.current && (e.key === ' ' || e.key === 'Enter')) {
          return;
        }
        if (!lastFocusByKeyboardRef.current && e.key === ' ') {
          active.blur();
        }
      }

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
          toggleFullscreen();
          break;
        case 'b':
        case 'B':
          e.preventDefault();
          toggleDock();
          break;
        case 'n':
        case 'N':
          e.preventDefault();
          toggleScript();
          break;
        case 'Escape':
          if (isDockOpen && !isDockPinned) {
            handleManualHideDock();
          } else if (isScriptOpen) {
            setIsScriptOpen(false);
          }
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isPrintMode,
    isDockOpen,
    isDockPinned,
    isScriptOpen,
    next,
    prev,
    goTo,
    replay,
    toggleFullscreen,
    toggleDock,
    handleManualHideDock,
    toggleScript,
  ]);

  // Mouse wheel navigation with trackpad inertia decay guard
  const wheelStateRef = useRef({
    accum: 0,
    lastEventAt: 0,
    lockAt: 0,
    locked: false,
    lastAbsDelta: 0,
  });

  useEffect(() => {
    if (isPrintMode) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest('[data-wheel-ignore="true"]')) {
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const normDelta =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
            ? e.deltaY * window.innerHeight
            : e.deltaY;

      if (Math.abs(normDelta) < 1) return;

      e.preventDefault();
      const now = performance.now();
      const st = wheelStateRef.current;

      if (now - st.lastEventAt > 220) {
        st.accum = 0;
        st.locked = false;
      }

      if (st.locked) {
        const enoughCooldown = now - st.lockAt > 400;
        const isFreshImpulse =
          now - st.lastEventAt > 160 || Math.abs(normDelta) > st.lastAbsDelta * 1.5;
        if (enoughCooldown && isFreshImpulse) {
          st.locked = false;
          st.accum = 0;
        }
      }

      st.lastEventAt = now;
      st.lastAbsDelta = Math.abs(normDelta);

      if (st.locked) return;

      st.accum += normDelta;
      if (Math.abs(st.accum) >= 36) {
        if (st.accum > 0) next();
        else prev();
        st.locked = true;
        st.lockAt = now;
        st.accum = 0;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [isPrintMode, next, prev]);

  // Mobile touch horizontal & edge-to-center swipe navigation
  const touchSwipeRef = useRef<{
    x: number;
    y: number;
    t: number;
    aborted: boolean;
  } | null>(null);
  const lastSwipeAtRef = useRef<number>(-1000);

  const handleStageTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.target instanceof Element && e.target.closest('[data-swipe-ignore="true"]')) {
      touchSwipeRef.current = null;
      return;
    }
    if (e.touches.length !== 1) {
      if (touchSwipeRef.current) touchSwipeRef.current.aborted = true;
      return;
    }
    const touch = e.touches[0];
    touchSwipeRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      t: performance.now(),
      aborted: false,
    };
  };

  const handleStageTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1 && touchSwipeRef.current) {
      touchSwipeRef.current.aborted = true;
    }
  };

  const handleStageTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchSwipeRef.current;
    touchSwipeRef.current = null;
    if (!start || start.aborted || e.changedTouches.length === 0) return;

    const endTouch = e.changedTouches[0];
    const dx = endTouch.clientX - start.x;
    const dy = endTouch.clientY - start.y;
    const dt = performance.now() - start.t;

    if (dt < 800 && Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      lastSwipeAtRef.current = performance.now();
      if (dx < 0) next();
      else prev();
    }
  };

  const handleEdgeClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    direction: 'prev' | 'next',
  ) => {
    if (e.detail > 0) e.currentTarget.blur();
    if (performance.now() - lastSwipeAtRef.current < 220) return;
    if (direction === 'prev') prev();
    else next();
  };

  // Dynamic getter for window.__DECK__ backed by live ref
  const deckStateRef = useRef<DeckDebugApi>({
    currentStepId: currentStep.id,
    stepIndex,
    subStep,
    totalSteps: STEPS.length,
    isDockOpen,
    isScriptOpen,
    goTo,
    next,
    prev,
    replay,
    toggleDock,
    toggleScript,
  });
  deckStateRef.current = {
    currentStepId: currentStep.id,
    stepIndex,
    subStep,
    totalSteps: STEPS.length,
    isDockOpen,
    isScriptOpen,
    goTo,
    next,
    prev,
    replay,
    toggleDock,
    toggleScript,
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
            className="mx-auto mb-6 flex max-w-[1200px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white px-4 py-4 shadow-sm sm:px-6 print:hidden"
          >
            <div className="flex items-center gap-4">
              <span className="h-3 w-3 shrink-0 rounded-full bg-link" />
              <span className="text-[16px] font-bold text-ink sm:text-[18px]">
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

  const stageViewportStyle =
    isScriptOpen && isPortraitMobile
      ? { height: `${availHeight}px`, width: '100%' }
      : isDockPinned && !isPortraitMobile
        ? { paddingBottom: `${bottomReserved}px` }
        : undefined;

  return (
    <div
      className={`presentation-shell relative flex overflow-hidden bg-white ${
        isPortraitMobile ? 'flex-col' : 'flex-row'
      }`}
    >
      {/* Stage Viewport Area (supports touch swipe & edge taps) */}
      <div
        data-testid="stage-viewport"
        onTouchStart={handleStageTouchStart}
        onTouchMove={handleStageTouchMove}
        onTouchEnd={handleStageTouchEnd}
        onTouchCancel={() => {
          touchSwipeRef.current = null;
        }}
        style={stageViewportStyle}
        className={`relative flex min-h-0 min-w-0 items-center justify-center overflow-hidden bg-white touch-none ${
          isScriptOpen && isPortraitMobile ? 'shrink-0' : 'flex-1'
        }`}
      >
        {/* Subtle viewport-level transparent left/right edge click zones */}
        <button
          type="button"
          data-testid="edge-prev"
          aria-label="上一步驟"
          onClick={(e) => handleEdgeClick(e, 'prev')}
          disabled={stepIndex === 0 && subStep === 0}
          style={{ width: 'clamp(24px, 5%, 48px)' }}
          className="absolute inset-y-0 left-0 z-20 cursor-pointer bg-transparent opacity-0 disabled:cursor-default"
        >
          <span className="sr-only">上一步驟</span>
        </button>

        <button
          type="button"
          data-testid="edge-next"
          aria-label="下一步驟"
          onClick={(e) => handleEdgeClick(e, 'next')}
          disabled={stepIndex === STEPS.length - 1}
          style={{ width: 'clamp(24px, 5%, 48px)' }}
          className="absolute inset-y-0 right-0 z-20 cursor-pointer bg-transparent opacity-0 disabled:cursor-default"
        >
          <span className="sr-only">下一步驟</span>
        </button>

        {/* Scaled 1920x1080 Logical Canvas */}
        <div
          style={{
            width: `${1920 * scale}px`,
            height: `${1080 * scale}px`,
          }}
          className="relative shrink-0"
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
              {currentStep.id === 'S4-3'
                ? subStep === 0
                  ? '（第 1 拍）'
                  : '（第 2 拍：Zoom-out）'
                : ''}
            </div>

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

      {/* Collapsible Script Drawer (Right dock on desktop/landscape, bottom split on mobile portrait) */}
      <ScriptDrawer
        isOpen={isScriptOpen}
        isPortraitMobile={isPortraitMobile}
        isDockOpen={isDockOpen}
        drawerWidth={drawerWidth}
        currentStep={currentStep}
        stepIndex={stepIndex}
        subStep={subStep}
        onClose={() => setIsScriptOpen(false)}
        onGoTo={(idx) => goTo(idx)}
      />

      {/* Bottom Auto-Hide Control Dock */}
      <BottomControlDock
        steps={STEPS}
        currentStep={currentStep}
        stepIndex={stepIndex}
        subStep={subStep}
        rightOffset={isPortraitMobile ? 0 : drawerWidth}
        isOpen={isDockOpen}
        isPinned={isDockPinned}
        isScriptOpen={isScriptOpen}
        isFullscreen={isFullscreen}
        onOpenChange={setIsDockOpen}
        onManualHide={handleManualHideDock}
        onPinToggle={handlePinToggle}
        onScriptToggle={() => toggleScript()}
        onFullscreenToggle={toggleFullscreen}
        onPrev={prev}
        onNext={next}
        onReplay={replay}
        onGoTo={(idx) => goTo(idx)}
        onHoverLockChange={setDockHoverLocked}
      />
    </div>
  );
}

export default App;
