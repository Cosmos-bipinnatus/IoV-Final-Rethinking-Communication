import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { SlideStep } from '../data/steps';

interface BottomControlDockProps {
  steps: SlideStep[];
  currentStep: SlideStep;
  stepIndex: number;
  subStep: 0 | 1;
  rightOffset: number;
  isOpen: boolean;
  isPinned: boolean;
  isScriptOpen: boolean;
  isFullscreen: boolean;
  onOpenChange: (open: boolean) => void;
  onManualHide: () => void;
  onPinToggle: () => void;
  onScriptToggle: () => void;
  onFullscreenToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReplay: () => void;
  onGoTo: (index: number) => void;
  onHoverLockChange: (locked: boolean) => void;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  steps,
  currentStep,
  stepIndex,
  subStep,
  rightOffset,
  isOpen,
  isPinned,
  isScriptOpen,
  isFullscreen,
  onOpenChange,
  onManualHide,
  onPinToggle,
  onScriptToggle,
  onFullscreenToggle,
  onPrev,
  onNext,
  onReplay,
  onGoTo,
  onHoverLockChange,
}) => {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [hoveredStep, setHoveredStep] = useState<SlideStep | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [pointerInside, setPointerInside] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const dockRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setPickerOpen(false);
      setHoveredStep(null);
      setPointerInside(false);
      setFocusWithin(false);
    }
  }, [isOpen]);

  useEffect(() => {
    onHoverLockChange(pointerInside || pickerOpen || focusWithin);
  }, [pointerInside, pickerOpen, focusWithin, onHoverLockChange]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Close step picker on outside pointerdown or Escape key
  useEffect(() => {
    if (!pickerOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (dockRef.current && e.target instanceof Node && !dockRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
    };
    const onKeyDownCapture = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setPickerOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDownCapture, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDownCapture, true);
    };
  }, [pickerOpen]);

  const sceneGroups = useMemo(() => {
    const groups: Array<{ scene: number; label: string; items: SlideStep[] }> = [];
    for (const s of steps) {
      const last = groups[groups.length - 1];
      if (!last || last.scene !== s.scene) {
        groups.push({ scene: s.scene, label: s.sceneLabel, items: [s] });
      } else {
        last.items.push(s);
      }
    }
    return groups;
  }, [steps]);

  const blurIfPointer = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (e.detail > 0) e.currentTarget.blur();
  };

  const handleOpenPrint = (e: React.MouseEvent<HTMLButtonElement>) => {
    blurIfPointer(e);
    const u = new URL(window.location.href);
    u.searchParams.set('print', '1');
    u.hash = '';
    window.location.href = u.toString();
  };

  const canPrev = !(stepIndex === 0 && subStep === 0);
  const canNext = stepIndex < steps.length - 1;
  const isOverTime = elapsedSec >= 600;

  return (
    <div
      ref={dockRef}
      data-testid="bottom-dock"
      data-open={isOpen ? 'true' : 'false'}
      data-wheel-ignore="true"
      data-swipe-ignore="true"
      style={{ right: `${rightOffset}px` }}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') setPointerInside(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') setPointerInside(false);
      }}
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusWithin(false);
        }
      }}
      className="pointer-events-none fixed bottom-0 left-0 z-40 flex flex-col items-center px-2 safe-pb print:hidden"
    >
      {/* Subtle touch/click trigger pill when hidden */}
      {!isOpen && (
        <button
          type="button"
          data-testid="dock-trigger-pill"
          aria-label="展開底部控制列（快捷鍵 B）"
          onClick={(e) => {
            blurIfPointer(e);
            onOpenChange(true);
          }}
          className="pointer-events-auto mb-1.5 flex h-6 items-center gap-1.5 rounded-full border border-border/80 bg-white/90 px-3 text-[11px] font-medium text-muted opacity-45 shadow-sm backdrop-blur-sm transition-opacity hover:opacity-95 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link"
        >
          <span className="h-1 w-6 rounded-full bg-slate-400" />
          <span className="font-mono">{currentStep.code}</span>
        </button>
      )}

      {/* Expandable Floating Control Dock */}
      {isOpen && (
        <div
          role="toolbar"
          aria-label="簡報控制列"
          className="pointer-events-auto relative mb-2 w-full max-w-[1060px] rounded-2xl border border-border bg-white/95 px-3 py-2.5 shadow-[0_12px_36px_rgba(15,23,42,0.12)] backdrop-blur-md sm:px-4"
        >
          {/* Step Picker Popover */}
          {pickerOpen && (
            <div
              data-testid="dock-step-picker"
              data-wheel-ignore="true"
              data-swipe-ignore="true"
              className="absolute bottom-full left-0 mb-2 max-h-[55dvh] w-full max-w-[460px] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-white p-3 shadow-xl"
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  快速跳轉（共 {steps.length} 步進）
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    blurIfPointer(e);
                    setPickerOpen(false);
                  }}
                  className="rounded-lg px-2 py-0.5 text-xs font-medium text-muted hover:bg-surface hover:text-ink"
                >
                  關閉
                </button>
              </div>
              <div className="space-y-2.5">
                {sceneGroups.map((group) => (
                  <div key={group.scene}>
                    <div className="mb-1 px-1.5 text-[11px] font-bold text-teal-700">
                      {group.label}
                    </div>
                    <div className="space-y-1">
                      {group.items.map((item) => {
                        const active = item.index === stepIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            data-testid={`dock-picker-item-${item.id}`}
                            aria-current={active ? 'step' : undefined}
                            onClick={(e) => {
                              blurIfPointer(e);
                              onGoTo(item.index);
                              setPickerOpen(false);
                            }}
                            className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                              active
                                ? 'bg-linkSoft font-semibold text-teal-800'
                                : 'text-ink hover:bg-surface'
                            }`}
                          >
                            <span
                              className={`shrink-0 font-mono text-[11px] ${
                                active ? 'text-teal-800' : 'text-muted'
                              }`}
                            >
                              {item.code}
                            </span>
                            <span className="truncate">{item.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hover Tooltip for Progress Segment */}
          {hoveredStep && (
            <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-ink px-2.5 py-1 text-[11px] font-medium text-white shadow-md">
              <span className="mr-1.5 font-mono text-teal-300">{hoveredStep.code}</span>
              <span>{hoveredStep.title}</span>
            </div>
          )}

          {/* 19-Step Interactive Progress Bar grouped by 5 scenes */}
          <div
            data-testid="dock-progress-bar"
            className="mb-2 flex items-center gap-1.5"
            aria-label="簡報進度條"
          >
            {sceneGroups.map((group) => (
              <div key={group.scene} className="flex flex-1 items-center gap-0.5">
                {group.items.map((step) => {
                  const isCurrent = step.index === stepIndex;
                  const isPast = step.index < stepIndex;
                  const showHalfBeat = isCurrent && step.id === 'S4-3' && subStep === 0;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      data-testid={`dock-progress-seg-${step.id}`}
                      aria-label={`跳至 ${step.code} ${step.title}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      onMouseEnter={() => setHoveredStep(step)}
                      onMouseLeave={() => setHoveredStep(null)}
                      onFocus={() => setHoveredStep(step)}
                      onBlur={() => setHoveredStep(null)}
                      onClick={(e) => {
                        blurIfPointer(e);
                        onGoTo(step.index);
                      }}
                      className="group relative flex h-5 flex-1 items-center rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-link focus-visible:ring-offset-1"
                    >
                      <span
                        className={`block h-1.5 w-full overflow-hidden rounded-full transition-all group-hover:h-2 ${
                          isCurrent
                            ? showHalfBeat
                              ? 'bg-link/30 ring-1 ring-link/40'
                              : 'bg-link'
                            : isPast
                              ? 'bg-link/45 group-hover:bg-link/70'
                              : 'bg-slate-200 group-hover:bg-slate-300'
                        }`}
                      >
                        {showHalfBeat && <span className="block h-full w-1/2 bg-link" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Control Actions Row */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 text-xs">
            {/* Left: Step Picker */}
            <div className="flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                data-testid="dock-step-picker-btn"
                aria-expanded={pickerOpen}
                aria-label="選擇簡報步進"
                onClick={(e) => {
                  blurIfPointer(e);
                  setPickerOpen((o) => !o);
                }}
                className="flex max-w-[180px] items-center gap-1.5 rounded-xl border border-border bg-surface px-2.5 py-1.5 font-medium text-ink transition-colors hover:border-link/50 hover:text-teal-700 sm:max-w-[290px]"
              >
                <span className="shrink-0 font-mono text-[11px] font-bold text-teal-700">
                  {String(stepIndex + 1).padStart(2, '0')}/{steps.length}
                </span>
                <span className="hidden truncate sm:inline">
                  {currentStep.code} · {currentStep.title}
                </span>
                <span className="truncate sm:hidden">{currentStep.code}</span>
                {currentStep.id === 'S4-3' && (
                  <span className="shrink-0 rounded bg-linkSoft px-1 py-0.5 font-mono text-[10px] text-teal-800">
                    {subStep === 0 ? '1/2' : '2/2'}
                  </span>
                )}
              </button>
            </div>

            {/* Center: Prev / Next / Replay */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="dock-prev"
                aria-label="上一步驟"
                disabled={!canPrev}
                onClick={(e) => {
                  blurIfPointer(e);
                  onPrev();
                }}
                className="flex items-center gap-1 rounded-xl border border-border bg-white px-2.5 py-1.5 font-medium text-ink transition-colors hover:border-link/50 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M10 3.5L5.5 8L10 12.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="hidden md:inline">上一步</span>
              </button>

              <button
                type="button"
                data-testid="dock-next"
                aria-label="下一步驟"
                disabled={!canNext}
                onClick={(e) => {
                  blurIfPointer(e);
                  onNext();
                }}
                className="flex items-center gap-1 rounded-xl bg-teal-700 px-2.5 py-1.5 font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span className="hidden md:inline">下一步</span>
                <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M6 3.5L10.5 8L6 12.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <button
                type="button"
                data-testid="dock-replay"
                title="重播本頁動畫 (R)"
                aria-label="重播動畫"
                onClick={(e) => {
                  blurIfPointer(e);
                  onReplay();
                }}
                className="flex items-center gap-1 rounded-xl border border-border bg-white px-2 py-1.5 font-medium text-muted transition-colors hover:border-link/50 hover:text-ink"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3 8a5 5 0 1 1 1.4 3.5M3 4.5V8h3.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="hidden lg:inline">重播</span>
              </button>
            </div>

            {/* Right: Timer, Script, Fullscreen, Print, Pin */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              {/* Rehearsal Timer */}
              <div className="flex items-center rounded-xl border border-border bg-surface px-2 py-1">
                <button
                  type="button"
                  data-testid="dock-timer-toggle"
                  aria-label={timerRunning ? '暫停排練計時' : '開始 10 分鐘排練計時'}
                  aria-pressed={timerRunning}
                  title={timerRunning ? '暫停排練計時' : '開始 10 分鐘排練計時'}
                  onClick={(e) => {
                    blurIfPointer(e);
                    setTimerRunning((r) => !r);
                  }}
                  className={`flex items-center gap-1 font-mono text-[11px] font-semibold ${
                    isOverTime ? 'text-wireless' : timerRunning ? 'text-teal-700' : 'text-ink'
                  }`}
                >
                  {timerRunning ? (
                    <svg className="h-3 w-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                      <rect x="2" y="2" width="3" height="8" rx="0.7" />
                      <rect x="7" y="2" width="3" height="8" rx="0.7" />
                    </svg>
                  ) : (
                    <svg className="h-3 w-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                      <path d="M3 2.2L10 6L3 9.8V2.2Z" />
                    </svg>
                  )}
                  <span data-testid="dock-timer-display">{formatTime(elapsedSec)}</span>
                  <span className="hidden text-muted sm:inline">/ 10:00</span>
                </button>
                {elapsedSec > 0 && (
                  <button
                    type="button"
                    data-testid="dock-timer-reset"
                    title="歸零計時器"
                    aria-label="歸零計時器"
                    onClick={(e) => {
                      blurIfPointer(e);
                      setTimerRunning(false);
                      setElapsedSec(0);
                    }}
                    className="ml-1.5 text-[10px] font-medium text-muted hover:text-ink"
                  >
                    歸零
                  </button>
                )}
              </div>

              {/* Script Drawer Toggle */}
              <button
                type="button"
                data-testid="dock-script-toggle"
                aria-pressed={isScriptOpen}
                title="展開／隱藏右側講稿 (N)"
                onClick={(e) => {
                  blurIfPointer(e);
                  onScriptToggle();
                }}
                className={`flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-semibold transition-colors ${
                  isScriptOpen
                    ? 'border-link bg-linkSoft text-teal-800'
                    : 'border-border bg-white text-ink hover:border-link/50 hover:text-teal-700'
                }`}
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3 3.5h10M3 6.5h10M3 9.5h6M3 12.5h8"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span>講稿</span>
              </button>

              {/* Fullscreen Toggle */}
              <button
                type="button"
                data-testid="dock-fullscreen"
                aria-pressed={isFullscreen}
                title="切換全螢幕 (F)"
                onClick={(e) => {
                  blurIfPointer(e);
                  onFullscreenToggle();
                }}
                className={`hidden items-center gap-1 rounded-xl border px-2 py-1.5 font-medium transition-colors sm:flex ${
                  isFullscreen
                    ? 'border-link bg-linkSoft text-teal-800'
                    : 'border-border bg-white text-muted hover:border-link/50 hover:text-ink'
                }`}
              >
                <span>{isFullscreen ? '退出全螢幕' : '全螢幕'}</span>
              </button>

              {/* PDF Export Link */}
              <button
                type="button"
                data-testid="dock-print"
                aria-label="開啟列印 / PDF 備援模式"
                title="開啟列印 / PDF 備援模式"
                onClick={handleOpenPrint}
                className="hidden items-center rounded-xl border border-border bg-white px-2 py-1.5 font-mono text-[11px] font-medium text-muted transition-colors hover:border-link/50 hover:text-ink md:flex"
              >
                PDF
              </button>

              {/* Pin Toggle */}
              <button
                type="button"
                data-testid="dock-pin"
                aria-pressed={isPinned}
                title={isPinned ? '取消釘選（移開後自動隱藏）' : '釘選控制列'}
                onClick={(e) => {
                  blurIfPointer(e);
                  onPinToggle();
                }}
                className={`rounded-xl border px-2 py-1.5 font-medium transition-colors ${
                  isPinned
                    ? 'border-link bg-linkSoft text-teal-800'
                    : 'border-border bg-white text-muted hover:border-link/50 hover:text-ink'
                }`}
              >
                {isPinned ? '已釘選' : '釘選'}
              </button>

              {/* Hide Button */}
              {!isPinned && (
                <button
                  type="button"
                  data-testid="dock-hide"
                  title="隱藏控制列 (B)"
                  aria-label="隱藏控制列"
                  onClick={(e) => {
                    blurIfPointer(e);
                    onManualHide();
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-xl border border-border bg-white text-muted transition-colors hover:bg-surface hover:text-ink"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M4 4L12 12M12 4L4 12"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
