import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { StepId } from '../data/steps';
import { MathFormula } from '../components/MathFormula';

interface SceneProps {
  stepId: StepId;
  replayKey: number;
  isPrintMode?: boolean;
}

export const Scene4Reframe: React.FC<SceneProps> = ({
  stepId,
  replayKey,
  isPrintMode = false,
}) => {
  const [zoomedOut, setZoomedOut] = useState(isPrintMode);

  useEffect(() => {
    if (stepId !== 'S4-3') return;
    if (isPrintMode) {
      setZoomedOut(true);
      return;
    }
    setZoomedOut(false);
    const timer = window.setTimeout(() => {
      setZoomedOut(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [stepId, replayKey, isPrintMode]);

  const anim = (delay = 0, duration = 0.45) =>
    isPrintMode
      ? { initial: false as const, animate: { opacity: 1, y: 0, scale: 1 } }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration, delay, ease: 'easeOut' as const },
        };

  if (stepId === 'S4-1') {
    const toolShells = [
      { title: '有線導體與光纖', tag: '導波技術' },
      { title: '無線電磁波', tag: '空間輻射' },
      { title: '前沿新媒介', tag: 'HBC · 量子 · BCI' },
    ];

    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[124px] pb-[124px]">
        <div>
          <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
            TOOLS EVOLVE · ESSENCE REMAINS
          </span>
          <h2 className="mt-1 text-[46px] font-bold text-ink">
            技術與媒介，是當下知識條件裡最合適的抉擇
          </h2>
        </div>

        {/* Dual-layer Timeline Comparison */}
        <div className="my-auto flex flex-col gap-12 rounded-3xl border border-border bg-surface p-12">
          {/* Upper Track: Transient Tool Shells */}
          <div>
            <p className="mb-4 font-mono text-[18px] font-semibold text-muted">
              隨時代翻新的工具與傳輸媒介
            </p>
            <div className="grid grid-cols-3 gap-8">
              {toolShells.map((shell, idx) => (
                <motion.div
                  key={`${shell.title}-${replayKey}`}
                  initial={isPrintMode ? false : { opacity: 0.25, y: 8 }}
                  animate={{ opacity: 0.85, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.16 * idx }}
                  className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-7 text-center"
                >
                  <span className="font-mono text-[16px] text-muted">{shell.tag}</span>
                  <span className="mt-2 text-[28px] font-bold text-slate-600">
                    {shell.title}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Lower Track: Steady Teal Essence Line */}
          <div>
            <p className="mb-4 font-mono text-[18px] font-bold text-link">
              始終不變的核心本質
            </p>
            <div className="relative flex items-center justify-between rounded-2xl border-2 border-link bg-linkSoft px-10 py-8">
              <motion.div
                key={`s41-line-${replayKey}`}
                initial={isPrintMode ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.85, delay: 0.2 }}
                style={{ transformOrigin: 'left' }}
                className="h-2.5 flex-1 rounded-full bg-link"
              />
              <span className="mx-8 whitespace-nowrap text-[32px] font-bold text-link">
                當下知識與技術條件的抉擇 → 回到「連結」本身
              </span>
              <span className="h-5 w-5 rounded-full bg-link" />
            </div>
          </div>
        </div>

        <div className="max-w-[1440px]">
          <p className="text-[22px] text-muted">
            工具每隔幾年就會翻新一次，最終仍然要回到連線的本質
          </p>
        </div>
      </div>
    );
  }

  if (stepId === 'S4-2') {
    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[124px] pb-[124px]">
        <div>
          <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
            HUMAN OBSERVATION & IMAGINATION
          </span>
          <h2 className="mt-1 text-[46px] font-bold text-ink">
            人的觀察與思考，賦予交集意義並「建立」連結
          </h2>
        </div>

        {/* Meaning-making Bridge Diagram */}
        <div className="relative my-auto flex flex-col items-center gap-10 rounded-3xl border border-border bg-surface px-12 py-12">
          {/* Pair 1: Brain signals <-> Mechanical action */}
          <div className="flex w-full items-center justify-between gap-6">
            <div className="flex h-[116px] w-[390px] items-center justify-center rounded-2xl border-2 border-wired/40 bg-white px-6 text-center">
              <span className="text-[28px] font-bold text-ink">大腦的微弱電訊號</span>
            </div>

            <div className="relative flex flex-1 items-center justify-center">
              <motion.div
                key={`s42-line1-${replayKey}`}
                initial={isPrintMode ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, delay: 0.45 }}
                className="h-1.5 w-full rounded-full bg-link"
              />
            </div>

            <div className="flex h-[116px] w-[390px] items-center justify-center rounded-2xl border-2 border-wireless/40 bg-white px-6 text-center">
              <span className="text-[28px] font-bold text-ink">外部機械的精準動作</span>
            </div>
          </div>

          {/* Central Human Observation Focal Ring */}
          <motion.div
            key={`s42-hub-${replayKey}`}
            {...anim(0.25)}
            className="flex items-center gap-4 rounded-full border-2 border-link bg-linkSoft px-10 py-4 shadow-sm"
          >
            <span className="h-4 w-4 rounded-full bg-link" />
            <span className="text-[28px] font-bold text-link">
              人的觀察、思考與想像 → 建立連結
            </span>
          </motion.div>

          {/* Pair 2: Tiny environmental shifts <-> Predictive model */}
          <div className="flex w-full items-center justify-between gap-6">
            <div className="flex h-[116px] w-[390px] items-center justify-center rounded-2xl border-2 border-wired/40 bg-white px-6 text-center">
              <span className="text-[28px] font-bold text-ink">環境裡微小的變化</span>
            </div>

            <div className="relative flex flex-1 items-center justify-center">
              <motion.div
                key={`s42-line2-${replayKey}`}
                initial={isPrintMode ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, delay: 0.55 }}
                className="h-1.5 w-full rounded-full bg-link"
              />
            </div>

            <div className="flex h-[116px] w-[390px] items-center justify-center rounded-2xl border-2 border-wireless/40 bg-white px-6 text-center">
              <span className="text-[28px] font-bold text-ink">預測模型的判斷依據</span>
            </div>
          </div>
        </div>

        <div className="max-w-[1440px]">
          <p className="text-[22px] text-muted">
            客觀訊號一直都在，真正察覺交集並賦予意義的，是人的思考
          </p>
        </div>
      </div>
    );
  }

  // S4-3: Zoom-out "Beyond the Box"
  const outerNodes = [
    { x: 180, y: 120, label: '尚未對話的領域' },
    { x: 1120, y: 115, label: '人與自然環境' },
    { x: 195, y: 405, label: '被忽略的微小訊號' },
    { x: 1140, y: 400, label: '跨領域的新交集' },
  ];

  return (
    <div className="flex h-full flex-col justify-between px-[96px] pt-[120px] pb-[118px]">
      <div>
        <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
          STEP BEYOND THE FRAME
        </span>
        <h2 className="mt-1 text-[44px] font-bold text-ink">
          抬起頭看見目前還處於 <MathFormula tex={String.raw`I = 0`} className="text-[42px] text-link" /> 的世界
        </h2>
      </div>

      {/* Zoom-out visual canvas */}
      <div className="relative my-auto flex h-[540px] items-center justify-center overflow-hidden rounded-3xl border border-border bg-surface">
        <svg className="h-full w-full" viewBox="0 0 1360 520" fill="none">
          {/* Outer I = 0 nodes revealed after zoom-out */}
          {outerNodes.map((node, idx) => (
            <motion.g
              key={`${node.label}-${replayKey}`}
              initial={false}
              animate={{
                opacity: zoomedOut ? 1 : 0,
                scale: zoomedOut ? 1 : 0.7,
              }}
              transition={{ duration: 0.65, delay: zoomedOut ? 0.15 + idx * 0.08 : 0 }}
            >
              {/* Dashed Teal Exploratory Line */}
              <line
                x1="680"
                y1="260"
                x2={node.x}
                y2={node.y}
                stroke="#0D9488"
                strokeWidth="3"
                strokeDasharray="8 7"
              />
              <circle cx={node.x} cy={node.y} r="28" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="3" />
              <text
                x={node.x}
                y={node.y + 6}
                textAnchor="middle"
                fill="#64748B"
                fontSize="15"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                I = 0
              </text>
              <rect
                x={node.x - 108}
                y={node.y + 40}
                width="216"
                height="36"
                rx="10"
                fill="#FFFFFF"
                stroke="#E2E8F0"
                strokeWidth="1.5"
              />
              <text
                x={node.x}
                y={node.y + 64}
                textAnchor="middle"
                fill="#0F172A"
                fontSize="18"
                fontWeight="600"
                fontFamily="Inter, Noto Sans TC, sans-serif"
              >
                {node.label}
              </text>
            </motion.g>
          ))}

          {/* Central Tool Frame (Opaque #FFFFFF fill, zooms out smoothly) */}
          <motion.g
            initial={false}
            animate={{
              scale: zoomedOut ? 0.78 : 1.25,
              opacity: 1,
            }}
            transition={{ duration: 0.85, ease: 'easeInOut' }}
            style={{ transformOrigin: '680px 260px' }}
          >
            <rect
              x="470"
              y="185"
              width="420"
              height="150"
              rx="22"
              fill="#FFFFFF"
              stroke={zoomedOut ? '#64748B' : '#0F172A'}
              strokeWidth="4"
            />
            <text
              x="680"
              y="246"
              textAnchor="middle"
              fill={zoomedOut ? '#334155' : '#0F172A'}
              fontSize="26"
              fontWeight="700"
              fontFamily="Inter, Noto Sans TC, sans-serif"
            >
              既有工具與規格
            </text>
            <text
              x="680"
              y="286"
              textAnchor="middle"
              fill="#64748B"
              fontSize="20"
              fontWeight="500"
              fontFamily="Inter, Noto Sans TC, sans-serif"
            >
              更快 · 更穩 · 更低延遲
            </text>
          </motion.g>
        </svg>
      </div>

      <div className="max-w-[1440px]">
        <p className="text-[24px] font-semibold text-link">
          跳脫既有的工具與分類，手中的技術就有了更寬廣的想像空間
        </p>
      </div>
    </div>
  );
};
