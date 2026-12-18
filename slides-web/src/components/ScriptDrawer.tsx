import React, { useEffect, useRef, useState } from 'react';
import { STEPS, type SlideStep } from '../data/steps';
import { SCRIPT_NOTES, type ScriptBlock, type StepScriptNote } from '../data/scriptNotes';

interface ScriptDrawerProps {
  isOpen: boolean;
  isPortraitMobile: boolean;
  isDockOpen: boolean;
  drawerWidth: number;
  currentStep: SlideStep;
  stepIndex: number;
  subStep: 0 | 1;
  onClose: () => void;
  onGoTo: (index: number) => void;
}

function renderInlineEmphasis(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={idx}
          className="rounded bg-linkSoft px-1 py-0.5 font-semibold text-teal-800"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderScriptBlocks(blocks: ScriptBlock[], fontSizeClass: string) {
  return (
    <div className="space-y-3">
      {blocks.map((block, idx) => {
        if (block.type === 'line') {
          return (
            <p key={idx} className={`${fontSizeClass} leading-[1.75] text-ink`}>
              {renderInlineEmphasis(block.text)}
            </p>
          );
        }
        if (block.type === 'cue') {
          const styleMap = {
            emphasis: 'border-link/35 bg-linkSoft text-teal-800',
            pause: 'border-slate-300 bg-slate-100 text-slate-700',
            interact: 'border-wired/30 bg-wiredSoft text-wired',
          } as const;
          return (
            <div key={idx} className="flex items-center">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styleMap[block.kind]}`}
              >
                {block.label}
              </span>
            </div>
          );
        }
        if (block.type === 'branches') {
          return (
            <div key={idx} className="space-y-2 rounded-xl border border-border bg-white p-2.5">
              {block.items.map((item, bIdx) => (
                <div key={bIdx} className="text-sm leading-relaxed">
                  <span className="mr-1.5 inline-block rounded bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-muted">
                    {item.label}
                  </span>
                  <span className="text-ink">{item.text}</span>
                </div>
              ))}
            </div>
          );
        }
        return (
          <ol key={idx} className={`list-decimal space-y-2 pl-5 ${fontSizeClass} leading-[1.7] text-ink`}>
            {block.items.map((item, oIdx) => (
              <li key={oIdx}>{renderInlineEmphasis(item)}</li>
            ))}
          </ol>
        );
      })}
    </div>
  );
}

export const ScriptDrawer: React.FC<ScriptDrawerProps> = ({
  isOpen,
  isPortraitMobile,
  isDockOpen,
  drawerWidth,
  currentStep,
  stepIndex,
  subStep,
  onClose,
  onGoTo,
}) => {
  const [viewMode, setViewMode] = useState<'current' | 'all'>('current');
  const [largeText, setLargeText] = useState(false);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!isOpen || viewMode !== 'all') return;
    const el = cardRefs.current[currentStep.id];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isOpen, viewMode, currentStep.id]);

  if (!isOpen) return null;

  const blurIfPointer = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (e.detail > 0) e.currentTarget.blur();
  };

  const currentNote: StepScriptNote = SCRIPT_NOTES[currentStep.id];
  const fontSizeClass = largeText ? 'text-[19px]' : 'text-[16px]';
  const bodyBottomPad = isPortraitMobile
    ? isDockOpen
      ? 'pb-36'
      : 'pb-12'
    : isDockOpen
      ? 'pb-24'
      : 'pb-8';
  const showSceneLabel = isPortraitMobile || drawerWidth >= 320;

  return (
    <aside
      data-testid="script-drawer"
      data-layout={isPortraitMobile ? 'bottom' : 'right'}
      data-wheel-ignore="true"
      data-swipe-ignore="true"
      aria-label="講者講稿面板"
      style={isPortraitMobile ? undefined : { width: `${drawerWidth}px` }}
      className={`print:hidden flex shrink-0 flex-col bg-surface text-ink ${
        isPortraitMobile
          ? 'min-h-0 w-full flex-1 border-t border-border'
          : 'h-full border-l border-border'
      }`}
    >
      {/* Header */}
      <div className="flex shrink-0 flex-col gap-2 border-b border-border bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 rounded-md bg-linkSoft px-2 py-0.5 font-mono text-xs font-bold text-teal-800">
              {currentStep.code}
            </span>
            <span className="shrink-0 font-mono text-xs text-muted">
              {currentNote.sceneTime}
            </span>
            {showSceneLabel && (
              <span className="truncate text-xs font-medium text-muted">
                {currentStep.sceneLabel}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              data-testid="script-font-toggle"
              aria-label="切換講稿字體大小"
              aria-pressed={largeText}
              onClick={(e) => {
                blurIfPointer(e);
                setLargeText((v) => !v);
              }}
              className="rounded-lg border border-border bg-surface px-2 py-1 text-xs font-medium text-ink transition-colors hover:border-link/50 hover:text-teal-700"
            >
              {largeText ? '大字' : '標準'}
            </button>
            <button
              type="button"
              data-testid="script-close-btn"
              aria-label="隱藏講稿面板"
              title="隱藏講稿 (N)"
              onClick={(e) => {
                blurIfPointer(e);
                onClose();
              }}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-white text-muted transition-colors hover:border-link/50 hover:text-ink"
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
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <h2 className="truncate text-sm font-bold text-ink">{currentStep.title}</h2>

          <div className="flex shrink-0 rounded-xl border border-border bg-surface p-0.5 text-xs">
            <button
              type="button"
              data-testid="script-mode-current"
              aria-pressed={viewMode === 'current'}
              onClick={(e) => {
                blurIfPointer(e);
                setViewMode('current');
              }}
              className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                viewMode === 'current'
                  ? 'bg-white text-teal-800 shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              當前步進
            </button>
            <button
              type="button"
              data-testid="script-mode-all"
              aria-pressed={viewMode === 'all'}
              onClick={(e) => {
                blurIfPointer(e);
                setViewMode('all');
              }}
              className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                viewMode === 'all'
                  ? 'bg-white text-teal-800 shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              全篇講稿
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Body */}
      <div
        data-testid="script-drawer-body"
        data-scrollable="true"
        data-wheel-ignore="true"
        data-swipe-ignore="true"
        className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 ${bodyBottomPad}`}
      >
        {viewMode === 'current' ? (
          <div className="space-y-4">
            {currentStep.id === 'S4-3' && (
              <div className="rounded-xl border border-link/30 bg-linkSoft/70 px-3 py-2 text-xs font-medium text-teal-800">
                目前拍點：{subStep === 0 ? '第 1 拍（框內既定工具）' : '第 2 拍（Zoom-out 跳脫框架）'}
              </div>
            )}

            {currentNote.cueHint && (
              <div className="rounded-xl border border-wired/25 bg-wiredSoft/70 px-3 py-2 text-xs leading-relaxed text-blue-800">
                {currentNote.cueHint}
              </div>
            )}

            <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
              {renderScriptBlocks(currentNote.blocks, fontSizeClass)}
            </div>

            <div className="rounded-xl border border-border/80 bg-white/70 px-3.5 py-2.5">
              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted">
                <span>下一步預覽</span>
                <span className="font-mono">
                  {stepIndex < STEPS.length - 1 ? STEPS[stepIndex + 1].code : 'END'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-muted">{currentNote.nextPreview}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {STEPS.map((step) => {
              const note = SCRIPT_NOTES[step.id];
              const isActive = step.index === stepIndex;
              return (
                <article
                  key={step.id}
                  ref={(el) => {
                    cardRefs.current[step.id] = el;
                  }}
                  data-testid={`script-card-${step.id}`}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => onGoTo(step.index)}
                  className={`cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                    isActive
                      ? 'border-link bg-white shadow-sm ring-1 ring-link/20'
                      : 'border-border bg-white/75 hover:border-link/40 hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    aria-label={`跳至 ${step.code} ${step.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      blurIfPointer(e);
                      onGoTo(step.index);
                    }}
                    className="mb-2 flex w-full items-center justify-between gap-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-link rounded-md"
                  >
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${
                        isActive ? 'bg-teal-700 text-white' : 'bg-surface text-muted'
                      }`}
                    >
                      {step.code}
                    </span>
                    <span className="truncate text-xs font-semibold text-muted">
                      {step.title}
                    </span>
                  </button>
                  {renderScriptBlocks(note.blocks, fontSizeClass)}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
