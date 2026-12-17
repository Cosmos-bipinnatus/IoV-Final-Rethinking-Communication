import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { StepId } from '../data/steps';
import type { MlpPhase } from '../components/ProtagonistStage';
import { MathFormula } from '../components/MathFormula';

interface SceneProps {
  stepId: StepId;
  replayKey: number;
  isPrintMode?: boolean;
  mlpPhase?: MlpPhase;
  onMlpPhaseChange?: (phase: MlpPhase) => void;
  s43Expanded?: boolean;
  onS43Expand?: () => void;
}

export const Scene4Reframe: React.FC<SceneProps> = ({
  stepId,
  replayKey,
  isPrintMode = false,
  mlpPhase = 'combined',
  onMlpPhaseChange,
  s43Expanded = false,
  onS43Expand,
}) => {
  const [userLockedMlp, setUserLockedMlp] = useState(false);

  // Unlock MLP cycle whenever replayKey increments or leaving S4-2
  useEffect(() => {
    setUserLockedMlp(false);
  }, [replayKey, stepId]);

  // Auto-cycle S4-2 MLP phases (weight -> activation -> backprop -> combined) unless clicked
  useEffect(() => {
    if (stepId !== 'S4-2') return;
    if (isPrintMode) {
      onMlpPhaseChange?.('combined');
      return;
    }
    if (userLockedMlp) return;

    onMlpPhaseChange?.('weight');
    const t1 = window.setTimeout(() => onMlpPhaseChange?.('activation'), 1600);
    const t2 = window.setTimeout(() => onMlpPhaseChange?.('backprop'), 3200);
    const t3 = window.setTimeout(() => onMlpPhaseChange?.('combined'), 4800);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [stepId, replayKey, isPrintMode, userLockedMlp, onMlpPhaseChange]);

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
      { title: '有線導體與光纖', tag: '導波技術', color: 'border-wired/45 text-wired bg-wiredSoft/45' },
      { title: '無線電磁波', tag: '空間輻射', color: 'border-wireless/45 text-wireless bg-wirelessSoft/45' },
      { title: '前沿新媒介', tag: 'HBC · 量子 · BCI', color: 'border-slate-400 text-slate-700 bg-slate-100' },
    ];

    return (
      <div className="flex h-full flex-col justify-between px-[80px] pt-[74px] pb-[72px]">
        <div>
          <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
            TOOLS EVOLVE · ESSENCE REMAINS
          </span>
          <h2 className="mt-1 text-[50px] font-bold text-ink">
            技術與媒介，是當下知識條件裡最合適的抉擇
          </h2>
        </div>

        {/* Open Frameless Whitespace Composition */}
        <div className="my-auto flex flex-col items-center">
          <p className="mb-6 font-mono text-[20px] font-semibold tracking-wide text-slate-600">
            隨時代更迭的工具外殼與傳輸媒介
          </p>

          <div className="grid w-full max-w-[1520px] grid-cols-3 gap-10">
            {toolShells.map((shell, idx) => (
              <motion.div
                key={`${shell.title}-${replayKey}`}
                {...anim(0.1 * idx)}
                className={`flex flex-col items-center rounded-3xl border-2 px-8 py-9 text-center shadow-sm ${shell.color}`}
              >
                <span className="font-mono text-[18px] font-bold">{shell.tag}</span>
                <span className="mt-3 text-[32px] font-bold text-ink">{shell.title}</span>
              </motion.div>
            ))}
          </div>

          {/* Convergence Connectors */}
          <svg width="1120" height="86" viewBox="0 0 1120 86" fill="none" className="my-2">
            <line x1="160" y1="6" x2="560" y2="78" stroke="#0D9488" strokeWidth="3" strokeDasharray="6 6" />
            <line x1="560" y1="6" x2="560" y2="78" stroke="#0D9488" strokeWidth="3.5" />
            <line x1="960" y1="6" x2="560" y2="78" stroke="#0D9488" strokeWidth="3" strokeDasharray="6 6" />
          </svg>

          {/* Lower Steady Teal Essence Axis */}
          <div className="relative flex w-full max-w-[1520px] items-center justify-between rounded-3xl border-2 border-link bg-linkSoft px-12 py-8 shadow-sm">
            <div className="w-12 shrink-0" aria-hidden="true" />
            <motion.div
              key={`s41-line-${replayKey}`}
              initial={isPrintMode ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              style={{ transformOrigin: 'left' }}
              className="h-2.5 flex-1 rounded-full bg-link"
            />
            <span className="mx-10 whitespace-nowrap text-[34px] font-bold text-link">
              始終不變的核心本質：建立「連結」
            </span>
            <span className="h-5 w-5 shrink-0 rounded-full bg-link" />
          </div>
        </div>

        <div>
          <p className="text-[22px] font-medium text-slate-600">
            工具每隔幾年就會翻新一次，最終仍回到「連結」本身
          </p>
        </div>
      </div>
    );
  }

  if (stepId === 'S4-2') {
    // Fully-connected MLP 3 -> 4 -> 4 -> 2
    const layers = [
      [
        { x: 140, y: 80 },
        { x: 140, y: 170 },
        { x: 140, y: 260 },
      ],
      [
        { x: 380, y: 55 },
        { x: 380, y: 132 },
        { x: 380, y: 208 },
        { x: 380, y: 285 },
      ],
      [
        { x: 640, y: 55 },
        { x: 640, y: 132 },
        { x: 640, y: 208 },
        { x: 640, y: 285 },
      ],
      [
        { x: 880, y: 120 },
        { x: 880, y: 220 },
      ],
    ];

    const isWeightFocus = mlpPhase === 'weight' || mlpPhase === 'combined';
    const isActFocus = mlpPhase === 'activation' || mlpPhase === 'combined';
    const isBackFocus = mlpPhase === 'backprop' || mlpPhase === 'combined';

    const firedNodes = new Set(['1-0', '1-2', '2-1', '2-2', '3-0']);

    const cards: Array<{
      key: Exclude<MlpPhase, 'combined'>;
      num: string;
      title: string;
      bio: string;
      math: string;
    }> = [
      {
        key: 'weight',
        num: '01',
        title: '權重 Weight',
        bio: '生物突觸連結強弱',
        math: 'w_{ij}',
      },
      {
        key: 'activation',
        num: '02',
        title: '激勵函數 Activation Function',
        bio: '跨過門檻點火反應',
        math: '\\sigma(\\Sigma w_i x_i + b)',
      },
      {
        key: 'backprop',
        num: '03',
        title: '反傳遞 Backpropagation',
        bio: '從結果誤差回頭修正',
        math: '\\nabla \\mathcal{L}',
      },
    ];

    return (
      <div className="flex h-full flex-col justify-between px-[80px] pt-[66px] pb-[58px]">
        <div>
          <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
            HUMAN OBSERVATION &amp; IMAGINATION
          </span>
          <h2 className="mt-1 text-[48px] font-bold text-ink">
            人的觀察與思考，為生物與數學之間建立連結
          </h2>
        </div>

        {/* Open Frameless MLP Centerpiece */}
        <div className="my-auto flex flex-col items-center">
          <div className="grid w-full max-w-[1620px] grid-cols-12 items-center gap-6">
            {/* Left Anchor: Biological Observation */}
            <div className="col-span-2 flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-wired bg-wiredSoft">
                <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
                  <circle cx="22" cy="22" r="7" fill="#2563EB" />
                  <path d="M8 10 L17 18 M8 34 L17 26 M36 12 L27 19 M36 32 L27 25" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" />
                </svg>
              </div>
              <p className="mt-3 text-[23px] font-bold text-wired">生物神經觀察</p>
              <p className="mt-1 text-[17px] text-slate-600">突觸、門檻與經驗學習</p>
            </div>

            {/* Centerpiece: 3 -> 4 -> 4 -> 2 Fully-Connected MLP */}
            <div className="col-span-8 flex flex-col items-center">
              <svg width="1020" height="340" viewBox="0 0 1020 340" fill="none">
                {/* Fully-Connected Edges */}
                {layers.slice(0, -1).map((layer, lIdx) =>
                  layer.map((src, sIdx) =>
                    layers[lIdx + 1].map((dst, dIdx) => {
                      const weightVal = ((lIdx + sIdx * 2 + dIdx) % 3) + 1;
                      const strokeW = isWeightFocus ? 1.5 + weightVal * 1.45 : 2;
                      const isStrong = weightVal === 3;
                      const color =
                        mlpPhase === 'backprop'
                          ? '#EA580C'
                          : isStrong && isWeightFocus
                            ? '#0D9488'
                            : '#94A3B8';
                      return (
                        <g key={`e-${lIdx}-${sIdx}-${dIdx}`}>
                          <motion.line
                            x1={src.x}
                            y1={src.y}
                            x2={dst.x}
                            y2={dst.y}
                            animate={{
                              stroke: color,
                              strokeWidth: strokeW,
                              strokeOpacity: isStrong || mlpPhase === 'backprop' ? 0.88 : 0.42,
                            }}
                            transition={{ duration: 0.45 }}
                          />
                          {/* Coral-orange Backprop reverse gradient wave */}
                          {isBackFocus && isStrong && !isPrintMode && (
                            <motion.circle
                              cx={0}
                              cy={0}
                              r="5"
                              fill="#EA580C"
                              initial={{ x: dst.x, y: dst.y, opacity: 0.95 }}
                              animate={{
                                x: [dst.x, src.x],
                                y: [dst.y, src.y],
                                opacity: [0.95, 0.2],
                              }}
                              transition={{
                                duration: 1.25,
                                delay: (2 - lIdx) * 0.28,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }}
                            />
                          )}
                        </g>
                      );
                    }),
                  ),
                )}

                {/* Neurons */}
                {layers.map((layer, lIdx) =>
                  layer.map((node, nIdx) => {
                    const id = `${lIdx}-${nIdx}`;
                    const fired = firedNodes.has(id);
                    const highlightAct = isActFocus && fired;
                    const fill =
                      lIdx === 0
                        ? '#EFF6FF'
                        : lIdx === layers.length - 1
                          ? '#FFF7ED'
                          : highlightAct
                            ? '#0D9488'
                            : '#FFFFFF';
                    const stroke =
                      lIdx === 0
                        ? '#2563EB'
                        : lIdx === layers.length - 1
                          ? '#EA580C'
                          : highlightAct
                            ? '#0D9488'
                            : '#64748B';
                    return (
                      <g key={id}>
                        {highlightAct && (
                          <motion.circle
                            cx={node.x}
                            cy={node.y}
                            r="29"
                            fill="#0D9488"
                            fillOpacity="0.2"
                            style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                            animate={isPrintMode ? undefined : { scale: [0.95, 1.15, 0.95] }}
                            transition={{ duration: 1.4, repeat: Infinity }}
                          />
                        )}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r="20"
                          fill={fill}
                          stroke={stroke}
                          strokeWidth="3.5"
                        />
                        {highlightAct && lIdx > 0 && lIdx < layers.length - 1 && (
                          <path
                            d={`M ${node.x - 8} ${node.y + 6} Q ${node.x} ${node.y + 4}, ${node.x + 8} ${node.y - 6}`}
                            stroke="#FFFFFF"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            fill="none"
                          />
                        )}
                      </g>
                    );
                  }),
                )}

                {/* Backprop Direction Indicator */}
                {isBackFocus && (
                  <g>
                    <path
                      d="M 860 326 L 160 326"
                      stroke="#EA580C"
                      strokeWidth="3.5"
                      strokeDasharray="8 6"
                    />
                    <polygon points="150,326 168,318 168,334" fill="#EA580C" />
                    <text
                      x="510"
                      y="316"
                      textAnchor="middle"
                      fill="#EA580C"
                      fontSize="16"
                      fontWeight="700"
                      fontFamily="Inter, Noto Sans TC, sans-serif"
                    >
                      ← 反傳遞誤差梯度修正權重
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Right Anchor: Mathematical Model */}
            <div className="col-span-2 flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-wireless bg-wirelessSoft font-mono text-[28px] font-bold text-wireless">
                f(x)
              </div>
              <p className="mt-3 text-[23px] font-bold text-wireless">數學模型抽象</p>
              <p className="mt-1 text-[17px] text-slate-600">矩陣、函數與最佳化</p>
            </div>
          </div>

          {/* 3 Clickable Mechanism Cards */}
          <div className="mt-4 grid w-full max-w-[1620px] grid-cols-3 gap-7">
            {cards.map((c) => {
              const active = mlpPhase === c.key || mlpPhase === 'combined';
              const isSelected = mlpPhase === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  data-testid={`mlp-card-${c.key}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setUserLockedMlp(true);
                    onMlpPhaseChange?.(isSelected ? 'combined' : c.key);
                  }}
                  className={`flex cursor-pointer flex-col justify-between rounded-2xl border-2 px-7 py-5 text-left transition-all ${
                    isSelected
                      ? 'border-link bg-linkSoft shadow-md'
                      : active
                        ? 'border-link/45 bg-white shadow-sm'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-link/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[16px] font-bold text-link">{c.num}</span>
                    <MathFormula tex={c.math} className="text-[20px] text-ink" />
                  </div>
                  <h3 className="mt-2 text-[26px] font-bold text-ink">{c.title}</h3>
                  <p className="mt-1 text-[19px] font-medium text-slate-600">{c.bio}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-[21px] font-medium text-slate-600">
            自然規律與數學工具一直都在，真正賦予意義、建立連結的，是人的觀察與想像
          </p>
        </div>
      </div>
    );
  }

  // S4-3: Controllable 2-Beat Zoom-Out ("尚未建立連結")
  const outerNodes = [
    { x: 210, y: 120, label: '尚未對話的領域' },
    { x: 750, y: 82, label: '跨學科的新交集' },
    { x: 1290, y: 120, label: '人與自然環境' },
    { x: 210, y: 460, label: '被忽略的微小訊號' },
    { x: 750, y: 498, label: '日常經驗與數學' },
    { x: 1290, y: 460, label: '待發掘的新連結' },
  ];

  return (
    <div className="flex h-full flex-col justify-between px-[80px] pt-[66px] pb-[60px]">
      <div>
        <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
          STEP BEYOND THE FRAME
        </span>
        <h2 className="mt-1 text-[50px] font-bold text-ink">
          抬起頭看見目前還處於 <MathFormula tex={String.raw`I = 0`} className="text-[46px] text-link" /> 的世界
        </h2>
      </div>

      {/* Controllable 2-Beat Zoom-out Canvas */}
      <div
        onClick={(e) => {
          if (!isPrintMode && !s43Expanded) {
            e.stopPropagation();
            onS43Expand?.();
          }
        }}
        className={`relative my-auto flex h-[600px] items-center justify-center overflow-hidden rounded-3xl border border-border bg-surface ${
          !s43Expanded && !isPrintMode ? 'cursor-pointer' : ''
        }`}
      >
        <svg className="h-full w-full" viewBox="0 0 1500 580" fill="none">
          {/* Outer "尚未建立連結" nodes revealed on Beat 2 */}
          {outerNodes.map((node, idx) => (
            <motion.g
              key={`${node.label}-${replayKey}`}
              data-testid={`s43-outer-node-${idx}`}
              initial={false}
              animate={{
                opacity: s43Expanded ? 1 : 0,
                scale: s43Expanded ? 1 : 0.72,
              }}
              transition={{ duration: 0.6, delay: s43Expanded ? 0.1 + idx * 0.06 : 0 }}
              style={{ transformOrigin: `${node.x}px ${node.y}px` }}
            >
              <line
                x1="750"
                y1="290"
                x2={node.x}
                y2={node.y}
                stroke="#0D9488"
                strokeWidth="3.5"
                strokeDasharray="9 7"
              />
              <rect
                x={node.x - 122}
                y={node.y - 46}
                width="244"
                height="92"
                rx="20"
                fill="#FFFFFF"
                stroke="#0D9488"
                strokeWidth="2.8"
              />
              <rect
                x={node.x - 84}
                y={node.y - 34}
                width="168"
                height="30"
                rx="8"
                fill="#F0FDFA"
              />
              <text
                x={node.x}
                y={node.y - 13}
                textAnchor="middle"
                fill="#0D9488"
                fontSize="17"
                fontWeight="700"
                fontFamily="Inter, Noto Sans TC, sans-serif"
              >
                尚未建立連結
              </text>
              <text
                x={node.x}
                y={node.y + 24}
                textAnchor="middle"
                fill="#0F172A"
                fontSize="22"
                fontWeight="700"
                fontFamily="Inter, Noto Sans TC, sans-serif"
              >
                {node.label}
              </text>
            </motion.g>
          ))}

          {/* Central Tool Frame (Zooms out cleanly on Beat 2) */}
          <motion.g
            data-testid="s43-center-frame"
            initial={false}
            animate={{
              scale: s43Expanded ? 0.74 : 1.32,
              opacity: 1,
            }}
            transition={{ duration: 0.75, ease: 'easeInOut' }}
            style={{ transformOrigin: '750px 290px' }}
          >
            <rect
              x="510"
              y="205"
              width="480"
              height="170"
              rx="24"
              fill="#FFFFFF"
              stroke={s43Expanded ? '#64748B' : '#0F172A'}
              strokeWidth="4.5"
            />
            <text
              x="750"
              y="274"
              textAnchor="middle"
              fill={s43Expanded ? '#334155' : '#0F172A'}
              fontSize="30"
              fontWeight="700"
              fontFamily="Inter, Noto Sans TC, sans-serif"
            >
              既有工具與規格
            </text>
            <text
              x="750"
              y="320"
              textAnchor="middle"
              fill="#475569"
              fontSize="22"
              fontWeight="600"
              fontFamily="Inter, Noto Sans TC, sans-serif"
            >
              更快 · 更穩 · 更低延遲
            </text>
          </motion.g>
        </svg>
      </div>

      <div>
        <p className="text-[24px] font-bold text-link">
          跳脫既有的工具與分類，手中的技術就有了更寬廣的想像空間
        </p>
      </div>
    </div>
  );
};
