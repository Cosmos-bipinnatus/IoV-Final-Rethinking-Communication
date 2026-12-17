import React from 'react';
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
  const isCelebrating = effectiveState === 'celebrating';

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
  } else if (step.id === 'S3-1') {
    targetY = s31Overlapped ? 404 : 476;
    targetScale = s31Overlapped ? 0.82 : 0.56;
    targetOpacity = s31Overlapped ? 1 : 0.75;
  } else if (step.id === 'S3-2') {
    targetScale = 0.56;
  } else if (step.id === 'S3-3') {
    if (graphMode === 'Vertex') {
      targetX = 1048;
      targetY = 290;
      targetScale = 0.82;
    } else if (graphMode === 'Edge') {
      targetX = 1048;
      targetY = 290;
      targetScale = 0.76;
    } else if (graphMode === 'Topology') {
      targetX = 1048;
      targetY = 290;
      targetScale = 0.78;
    } else if (graphMode === 'Protocol') {
      targetX = 1048;
      targetY = 290;
      targetScale = 0.8;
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
      targetX = 1360;
      targetY = 224;
      targetScale = 0.92;
    } else {
      targetX = 1180;
      targetY = 578;
      targetScale = 0.94;
    }
  }

  const tiltDeg = isCurious ? -8 : isThinking ? 5 : 0;
  const eyeOffsetY = isThinking ? -2.2 : isCurious ? -0.8 : 0;
  const eyeOffsetX = isThinking ? 1.5 : isConnecting ? -1.4 : 0;

  // Absolute 1920x1080 trajectories decoupled from parent spring & scale(0.72)
  const renderAbsoluteEffects = () => {
    // S2-1: Twin wave source at exact right Radiation antenna tip (1111, 639) in both live & print
    if (step.id === 'S2-1') {
      return (
        <g key={`traj-s21-${replayKey}`} transform="translate(1111, 639)">
          <motion.circle
            cx={0}
            cy={0}
            r={18}
            fill="#0D9488"
            fillOpacity={0.18}
            animate={isPrintMode ? undefined : { scale: [0.88, 1.28, 0.88], opacity: [0.35, 0.1, 0.35] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx={0}
            cy={0}
            r={12}
            fill="#0D9488"
            stroke="#FFFFFF"
            strokeWidth="3"
            animate={isPrintMode ? undefined : { scale: [0.92, 1.12, 0.92] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle cx={0} cy={0} r={4} fill="#FFFFFF" />
        </g>
      );
    }

    if (isPrintMode) return null;

    // S1-3: Travel cleanly along exact track y=495 from Station 1 (238) through Station 6 (1682) and settle at gap (1538, 495)
    if (step.id === 'S1-3') {
      return (
        <motion.g
          key={`traj-s13-${replayKey}`}
          initial={{ x: 238, y: 495, opacity: 1 }}
          animate={{ x: [238, 1682, 1538], y: 495, opacity: 1 }}
          transition={{ duration: 1.85, times: [0, 0.78, 1], ease: 'easeInOut' }}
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

    // S2-2: Full-span continuous signal loop along y=477 from Source (240) to Destination (1680)
    if (step.id === 'S2-2') {
      return (
        <motion.g
          key={`traj-s22-${replayKey}`}
          initial={{ x: 240, y: 477 }}
          animate={{ x: [240, 1680], y: 477 }}
          transition={{ duration: 2.1, repeat: Infinity, repeatDelay: 0.35, ease: 'easeInOut' }}
        >
          <circle cx={0} cy={0} r={24} fill="#0D9488" fillOpacity="0.22" />
          <circle cx={0} cy={0} r={13} fill="#0D9488" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx={0} cy={0} r={4} fill="#FFFFFF" />
        </motion.g>
      );
    }

    // S2-3: Sweep through exact log10 centers Bluetooth (312, 560) -> Wi-Fi (674, 463) -> Fiber (1657, 472) -> Quote lead (106, 979)
    if (step.id === 'S2-3') {
      return (
        <motion.g
          key={`traj-s23-${replayKey}`}
          initial={{ x: 312, y: 560, opacity: 0.95 }}
          animate={{
            x: [312, 674, 1657, 106],
            y: [560, 463, 472, 979],
            opacity: [0.95, 1, 1, 1],
          }}
          transition={{ duration: 1.05, ease: 'easeInOut' }}
        >
          <circle cx={0} cy={0} r={24} fill="#0D9488" fillOpacity="0.2" />
          <circle cx={0} cy={0} r={15} fill="#0D9488" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx={0} cy={0} r={5} fill="#FFFFFF" />
        </motion.g>
      );
    }

    return null;
  };

  const usesSelfTrajectory = !isPrintMode && (step.id === 'S1-3' || step.id === 'S2-2' || step.id === 'S2-3');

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
        {/* Celebrating companion node on S5-2 */}
        {isCelebrating && (
          <g>
            <motion.path
              d="M 28 -8 Q 62 -44 96 -8"
              stroke="#0D9488"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
              pathLength={1}
              strokeDasharray="1"
              initial={isPrintMode ? false : { strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.75 }}
            />
            <circle cx={112} cy={0} r={30} fill="#0D9488" fillOpacity="0.14" />
            <circle cx={112} cy={0} r={22} fill="#0D9488" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx={106} cy={-3} r="2.2" fill="#FFFFFF" />
            <circle cx={118} cy={-3} r="2.2" fill="#FFFFFF" />
            <path
              d="M 106 5 Q 112 10 118 5"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}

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
