import React from 'react';
import { STEPS } from '../data/steps';

interface ProgressBarProps {
  currentIndex: number;
  onSelect: (index: number) => void;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ currentIndex, onSelect }) => {
  return (
    <nav
      data-testid="progress-bar"
      aria-label="簡報進度導覽"
      className="absolute left-[96px] bottom-[28px] z-30 flex max-w-[1440px] items-center gap-1.5 rounded-full border border-border bg-white/95 px-4 py-2 shadow-sm"
    >
      {STEPS.map((step, idx) => {
        const isActive = idx === currentIndex;
        const isPassed = idx < currentIndex;
        const prevScene = idx > 0 ? STEPS[idx - 1].scene : step.scene;
        const showSceneDivider = idx > 0 && prevScene !== step.scene;

        return (
          <React.Fragment key={step.id}>
            {showSceneDivider && (
              <span className="mx-1.5 h-3.5 w-[1px] bg-border" aria-hidden="true" />
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(idx);
              }}
              aria-label={`前往步驟 ${step.id}`}
              aria-current={isActive ? 'step' : undefined}
              title={`${step.code}｜${step.title}`}
              className={`group relative flex h-5 items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-link ${
                isActive
                  ? 'w-10 bg-link'
                  : isPassed
                    ? 'w-4 bg-link/40 hover:bg-link/70'
                    : 'w-4 bg-slate-200 hover:bg-slate-300'
              }`}
            >
              <span className="sr-only">{step.code} {step.title}</span>
              <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2.5 py-1 text-[13px] font-medium text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                {step.code} · {step.title}
              </span>
            </button>
          </React.Fragment>
        );
      })}
    </nav>
  );
};
