import React from 'react';
import { motion } from 'framer-motion';
import type { AgentState } from '../data/steps';

interface PedagogicalAgentProps {
  state: AgentState;
  cue?: string;
  isPrintMode?: boolean;
  replayKey?: number;
}

export const PedagogicalAgent: React.FC<PedagogicalAgentProps> = ({
  state,
  cue,
  isPrintMode = false,
  replayKey = 0,
}) => {
  const isCurious = state === 'curious';
  const isAha = state === 'aha';
  const isThinking = state === 'thinking';
  const isConnecting = state === 'connecting';
  const isCelebrating = state === 'celebrating';
  const isGreeting = state === 'greeting';

  const tiltDeg = isCurious ? -8 : isThinking ? 4 : 0;
  const eyeOffsetY = isThinking ? -2.2 : isCurious ? -0.8 : 0;
  const eyeOffsetX = isThinking ? 1.5 : isConnecting ? -1.5 : 0;

  return (
    <div
      data-testid="pedagogical-agent"
      data-agent-state={state}
      className="pointer-events-none select-none absolute right-[72px] bottom-[54px] z-30 flex items-end gap-3"
      aria-hidden="true"
    >
      {cue && (
        <motion.div
          key={`${state}-${cue}-${replayKey}`}
          initial={isPrintMode ? false : { opacity: 0, y: 6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="mb-3 rounded-full border border-link/30 bg-linkSoft px-3.5 py-1 text-[15px] font-medium tracking-wide text-link shadow-sm"
        >
          {cue}
        </motion.div>
      )}

      <motion.div
        key={`agent-body-${state}-${replayKey}`}
        initial={isPrintMode ? false : { scale: 0.92, opacity: 0.85 }}
        animate={{
          scale: isAha ? [1, 1.09, 1] : 1,
          rotate: tiltDeg,
          y: isGreeting && !isPrintMode ? [0, -4, 0] : 0,
          opacity: 1,
        }}
        transition={{
          duration: isAha ? 0.55 : 0.45,
          ease: 'easeOut',
        }}
        className="relative flex items-center justify-center"
      >
        <svg
          width={isCelebrating ? 132 : 84}
          height={84}
          viewBox={isCelebrating ? '0 0 132 84' : '0 0 84 84'}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Connection arc toward main visual stage in connecting mode */}
          {isConnecting && (
            <motion.path
              d="M 18 32 C 4 20, -4 14, -14 10"
              stroke="#0D9488"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="4 4"
              initial={isPrintMode ? false : { opacity: 0, x: 8 }}
              animate={{ opacity: 0.9, x: 0 }}
              transition={{ duration: 0.5 }}
            />
          )}

          {/* Celebrating companion node */}
          {isCelebrating && (
            <g>
              <motion.path
                d="M 38 42 Q 62 20 84 42"
                stroke="#0D9488"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
                pathLength={1}
                strokeDasharray="1"
                initial={isPrintMode ? false : { strokeDashoffset: 1 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 0.7 }}
              />
              <circle cx="32" cy="46" r="26" fill="#0D9488" fillOpacity="0.14" />
              <circle cx="32" cy="46" r="20" fill="#0D9488" />
              <circle cx="26" cy="43" r="2.2" fill="#FFFFFF" />
              <circle cx="38" cy="43" r="2.2" fill="#FFFFFF" />
              <path
                d="M 26 50 Q 32 55 38 50"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {/* Primary Node ("小節點") centered at (cx, 42) */}
          {(() => {
            const cx = isCelebrating ? 96 : 42;
            const cy = 44;
            return (
              <g>
                {/* Soft outer pulse halo */}
                <motion.circle
                  cx={cx}
                  cy={cy}
                  r={36}
                  fill="#0D9488"
                  fillOpacity={isConnecting || isAha ? 0.18 : 0.12}
                  style={{ transformOrigin: `${cx}px ${cy}px` }}
                  animate={
                    isPrintMode
                      ? undefined
                      : {
                          scale: [0.94, 1.06, 0.94],
                          fillOpacity: [0.1, 0.2, 0.1],
                        }
                  }
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={28}
                  fill="#0D9488"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />

                {/* Eyes */}
                {isAha ? (
                  <>
                    <circle cx={cx - 8} cy={cy - 4} r="3.4" fill="#FFFFFF" />
                    <circle cx={cx + 8} cy={cy - 4} r="3.4" fill="#FFFFFF" />
                    <circle cx={cx - 7} cy={cy - 5} r="1.1" fill="#0D9488" />
                    <circle cx={cx + 9} cy={cy - 5} r="1.1" fill="#0D9488" />
                  </>
                ) : (
                  <>
                    <circle
                      cx={cx - 8 + eyeOffsetX}
                      cy={cy - 3 + eyeOffsetY}
                      r="2.8"
                      fill="#FFFFFF"
                    />
                    <circle
                      cx={cx + 8 + eyeOffsetX}
                      cy={cy - 3 + eyeOffsetY}
                      r="2.8"
                      fill="#FFFFFF"
                    />
                  </>
                )}

                {/* Mouth expression */}
                {isCurious ? (
                  <circle cx={cx + 1} cy={cy + 7} r="2.6" stroke="#FFFFFF" strokeWidth="2.2" fill="none" />
                ) : isThinking ? (
                  <line
                    x1={cx - 5}
                    y1={cy + 7}
                    x2={cx + 6}
                    y2={cy + 6}
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                ) : isAha ? (
                  <path
                    d={`M ${cx - 8} ${cy + 5} Q ${cx} ${cy + 13} ${cx + 8} ${cy + 5}`}
                    stroke="#FFFFFF"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                ) : (
                  <path
                    d={`M ${cx - 7} ${cy + 5} Q ${cx} ${cy + 11} ${cx + 7} ${cy + 5}`}
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}

                {/* State accents */}
                {isCurious && (
                  <text
                    x={cx + 22}
                    y={cy - 22}
                    fill="#0D9488"
                    fontSize="18"
                    fontWeight="700"
                    fontFamily="Inter, sans-serif"
                  >
                    ?
                  </text>
                )}
                {isThinking && (
                  <g fill="#0D9488" fillOpacity="0.65">
                    <circle cx={cx + 22} cy={cy - 24} r="2.2" />
                    <circle cx={cx + 27} cy={cy - 30} r="3" />
                  </g>
                )}
                {isAha && (
                  <g stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round">
                    <line x1={cx} y1={cy - 36} x2={cx} y2={cy - 42} />
                    <line x1={cx - 18} y1={cy - 30} x2={cx - 23} y2={cy - 35} />
                    <line x1={cx + 18} y1={cy - 30} x2={cx + 23} y2={cy - 35} />
                  </g>
                )}
              </g>
            );
          })()}
        </svg>
      </motion.div>
    </div>
  );
};
