import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { SlideStep } from '../data/steps';

export type GraphInteractMode = 'default' | 'Vertex' | 'Edge' | 'Topology' | 'Protocol';
export type MlpPhase = 'weight' | 'activation' | 'backprop' | 'combined';

interface ProtagonistStageProps {
  step: SlideStep;
  replayKey: number;
  isPrintMode?: boolean;
  p2Choice?: 'wireless' | 'wired' | null;
  s31Overlapped?: boolean;
  graphMode?: GraphInteractMode;
  mlpPhase?: MlpPhase;
  s43Expanded?: boolean;
}

const NODE_RADIUS = 26;

export const ProtagonistStage: React.FC<ProtagonistStageProps> = ({
  step,
  replayKey,
  isPrintMode = false,
  p2Choice = null,
  s31Overlapped = true,
  graphMode = 'default',
  mlpPhase = 'combined',
  s43Expanded = false,
}) => {
  const [transientHidden, setTransientHidden] = useState(false);

  useEffect(() => {
    if (step.id === 'S2-1' || step.id === 'S2-2' || step.id === 'S3-2') {
      if (isPrintMode) {
        setTransientHidden(true);
        return;
      }
      setTransientHidden(false);
      const timer = window.setTimeout(() => setTransientHidden(true), 520);
      return () => window.clearTimeout(timer);
    }
    setTransientHidden(false);
  }, [step.id, replayKey, isPrintMode]);

  const effectiveState =
    step.id === 'S1-2' && p2Choice
      ? 'aha'
      : step.id === 'S4-3' && s43Expanded
        ? 'aha'
        : step.agentState;

  const isExpressive = step.agentMode === 'expressive';
  const isCurious = effectiveState === 'curious';
  const isAha = effectiveState === 'aha';
  const isThinking = effectiveState === 'thinking';
  const isConnecting = effectiveState === 'connecting';

  let targetX = step.agentPos.x;
  let targetY = step.agentPos.y;
  let targetScale = isExpressive ? 1.0 : 0.72;
  let targetOpacity = 1;

  if (step.id === 'S1-2' && p2Choice === 'wireless') {
    targetX = 530;
    targetY = 690;
  } else if (step.id === 'S1-2' && p2Choice === 'wired') {
    targetX = 1390;
    targetY = 690;
  } else if (step.id === 'S2-1' || step.id === 'S2-2') {
    if (transientHidden) {
      targetOpacity = 0;
      targetScale = 0.62;
    }
  } else if (step.id === 'S3-1') {
    targetScale = s31Overlapped ? 0.65 : 0.85;
    targetOpacity = s31Overlapped ? 0 : 1;
  } else if (step.id === 'S3-2') {
    targetScale = transientHidden ? 0.62 : 0.85;
    targetOpacity = transientHidden ? 0 : 1;
  } else if (step.id === 'S3-3') {
    if (graphMode === 'Topology') {
      targetX = 1315;
      targetY = 522;
      targetScale = 0.88;
    } else {
      targetX = 1315;
      targetY = 654;
      targetScale = graphMode === 'Vertex' ? 0.96 : 0.86;
    }
  } else if (step.id === 'S4-2') {
    if (mlpPhase === 'weight') {
      targetX = 690;
      targetY = 214;
    } else if (mlpPhase === 'activation') {
      targetX = 960;
      targetY = 214;
    } else if (mlpPhase === 'backprop') {
      targetX = 1230;
      targetY = 214;
    }
  } else if (step.id === 'S4-3') {
    if (s43Expanded) {
      targetX = 960;
      targetY = 573;
      targetScale = 0.45;
      targetOpacity = 0;
    } else {
      targetX = 960;
      targetY = 412;
      targetScale = 0.94;
      targetOpacity = 1;
    }
  }

  const tiltDeg = isCurious ? -8 : isThinking ? 5 : 0;
  const eyeOffsetY = isThinking ? -2.2 : isCurious ? -0.8 : 0;
  const eyeOffsetX = isThinking ? 1.5 : isConnecting ? -1.4 : 0;

  // Absolute 1920x1080 trajectories decoupled from parent spring & scale(0.72)
  const renderAbsoluteEffects = () => {
    if (isPrintMode) return null;

    // S1-3: Continuous travel along exact track y=495 from Station 1 (238) to Station 6 (1682)
    if (step.id === 'S1-3') {
      return (
        <motion.g
          key={`traj-s13-${replayKey}`}
          initial={{ x: 238, y: 495, opacity: 1 }}
          animate={{ x: [238, 1682], y: 495, opacity: 1 }}
          transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 0.4, ease: 'easeInOut' }}
        >
          <circle cx={0} cy={0} r={24} fill="#0D9488" fillOpacity="0.22" />
          <circle cx={0} cy={0} r={14} fill="#0D9488" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx={0} cy={0} r={4.5} fill="#FFFFFF" />
        </motion.g>
      );
    }

    // S1-5: Split cleanly along top bifurcation curves and fade BEFORE entering cards
    if (step.id === 'S1-5') {
      return (
        <g key={`traj-s15-${replayKey}`}>
          <motion.circle
            cx={0}
            cy={0}
            r={10}
            fill="#0D9488"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            initial={{ x: 960, y: 344, opacity: 0.95 }}
            animate={{ x: [960, 840, 720], y: [344, 382, 412], opacity: [0.95, 0.9, 0] }}
            transition={{ duration: 1.25, repeat: Infinity, repeatDelay: 0.45, ease: 'easeInOut' }}
          />
          <motion.circle
            cx={0}
            cy={0}
            r={10}
            fill="#0D9488"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            initial={{ x: 960, y: 344, opacity: 0.95 }}
            animate={{ x: [960, 1080, 1200], y: [344, 382, 412], opacity: [0.95, 0.9, 0] }}
            transition={{ duration: 1.25, repeat: Infinity, repeatDelay: 0.45, ease: 'easeInOut' }}
          />
        </g>
      );
    }

    return null;
  };

  const usesSelfTrajectory = !isPrintMode && step.id === 'S1-3';

  return (
    <svg
      data-testid="pedagogical-agent"
      data-agent-state={effectiveState}
      data-agent-mode={step.agentMode}
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible select-none"
      aria-hidden="true"
    >
      {/* Absolute 1920x1080 trajectories / twin source */}
      {renderAbsoluteEffects()}

      {/* Persistent Spring Protagonist Node */}
      <motion.g
        initial={false}
        animate={{
          x: targetX,
          y: targetY,
          scale: targetScale,
          rotate: tiltDeg,
          opacity: usesSelfTrajectory ? 0 : targetOpacity,
        }}
        transition={
          isPrintMode
            ? { duration: 0 }
            : { type: 'spring', stiffness: 170, damping: 24, mass: 0.85 }
        }
      >
        <g>
          <motion.circle
            cx={0}
            cy={0}
            r={isExpressive ? 38 : 34}
            fill="#0D9488"
            fillOpacity={0.16}
            animate={
              isPrintMode
                ? undefined
                : {
                    scale: [0.92, 1.14, 0.92],
                    fillOpacity: [0.12, 0.24, 0.12],
                  }
            }
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          />

          <circle
            cx={0}
            cy={0}
            r={NODE_RADIUS}
            fill="#0D9488"
            stroke="#FFFFFF"
            strokeWidth="3"
          />

          {isExpressive ? (
            <g>
              {isAha ? (
                <>
                  <circle cx={-8} cy={-4} r="3.4" fill="#FFFFFF" />
                  <circle cx={8} cy={-4} r="3.4" fill="#FFFFFF" />
                  <circle cx={-7} cy={-5} r="1.1" fill="#0D9488" />
                  <circle cx={9} cy={-5} r="1.1" fill="#0D9488" />
                  <path
                    d="M -8 5 Q 0 13 8 5"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                </>
              ) : (
                <>
                  <circle cx={-8 + eyeOffsetX} cy={-3 + eyeOffsetY} r="2.8" fill="#FFFFFF" />
                  <circle cx={8 + eyeOffsetX} cy={-3 + eyeOffsetY} r="2.8" fill="#FFFFFF" />
                  {isCurious ? (
                    <circle cx={1} cy={7} r="2.6" stroke="#FFFFFF" strokeWidth="2.2" fill="none" />
                  ) : isThinking ? (
                    <line
                      x1={-5}
                      y1={7}
                      x2={6}
                      y2={6}
                      stroke="#FFFFFF"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  ) : (
                    <path
                      d="M -7 5 Q 0 11 7 5"
                      stroke="#FFFFFF"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      fill="none"
                    />
                  )}
                </>
              )}

              {isCurious && (
                <text
                  x={25}
                  y={-21}
                  fill="#0D9488"
                  fontSize="19"
                  fontWeight="700"
                  fontFamily="Inter, sans-serif"
                >
                  ?
                </text>
              )}
              {isAha && (
                <g stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round">
                  <line x1={0} y1={-34} x2={0} y2={-41} />
                  <line x1={-18} y1={-28} x2={-23} y2={-33} />
                  <line x1={18} y1={-28} x2={23} y2={-33} />
                </g>
              )}
            </g>
          ) : (
            <g>
              <circle cx={0} cy={0} r={9} fill="#FFFFFF" fillOpacity="0.92" />
              <circle cx={0} cy={0} r={4} fill="#0D9488" />
            </g>
          )}
        </g>
      </motion.g>
    </svg>
  );
};
