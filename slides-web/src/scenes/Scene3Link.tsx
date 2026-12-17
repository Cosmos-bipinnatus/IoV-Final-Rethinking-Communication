import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { StepId } from '../data/steps';
import { MathFormula } from '../components/MathFormula';

interface SceneProps {
  stepId: StepId;
  replayKey: number;
  isPrintMode?: boolean;
}

export const Scene3Link: React.FC<SceneProps> = ({
  stepId,
  replayKey,
  isPrintMode = false,
}) => {
  // S3-1 two-beat automatic sequence: Beat 1 (disjoint I=0) -> Beat 2 (overlapping I>0)
  const [vennOverlapped, setVennOverlapped] = useState(isPrintMode);

  useEffect(() => {
    if (stepId !== 'S3-1') return;
    if (isPrintMode) {
      setVennOverlapped(true);
      return;
    }
    setVennOverlapped(false);
    const timer = window.setTimeout(() => {
      setVennOverlapped(true);
    }, 950);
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

  if (stepId === 'S3-1') {
    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[120px] pb-[118px]">
        <div className="flex items-end justify-between">
          <div>
            <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
              STRIP AWAY THE MEDIUM
            </span>
            <h2 className="mt-1 text-[44px] font-bold text-ink">
              把中間媒介抽掉，只看左右兩端
            </h2>
          </div>

          <div className="flex items-center gap-4 text-[18px] font-medium">
            <span
              className={`rounded-full border px-4 py-1.5 transition-colors ${
                !vennOverlapped
                  ? 'border-ink bg-surface font-bold text-ink'
                  : 'border-border bg-white text-muted'
              }`}
            >
              ① 空集合 · 彼此獨立 (I = 0)
            </span>
            <span
              className={`rounded-full border px-4 py-1.5 transition-colors ${
                vennOverlapped
                  ? 'border-link bg-linkSoft font-bold text-link'
                  : 'border-border bg-white text-muted'
              }`}
            >
              ② 產生交集 · I &gt; 0
            </span>
          </div>
        </div>

        {/* Morphing stage */}
        <div className="relative my-auto flex h-[540px] flex-col items-center justify-center rounded-3xl border border-border bg-surface">
          {/* Ghost fading medium pills */}
          {!isPrintMode && (
            <motion.div
              key={`s31-ghost-${replayKey}`}
              initial={{ opacity: 0.75, scale: 1 }}
              animate={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.65 }}
              className="pointer-events-none absolute top-10 flex items-center gap-3 font-mono text-[16px] text-muted"
            >
              <span className="rounded-lg border border-border bg-white px-3 py-1">Transmitter</span>
              <span>·</span>
              <span className="rounded-lg border border-border bg-white px-3 py-1">Channel</span>
              <span>·</span>
              <span className="rounded-lg border border-border bg-white px-3 py-1">Receiver</span>
            </motion.div>
          )}

          {/* Two Circles Morphing from layoutId="node-a" and "node-b" */}
          <div className="relative flex h-[340px] w-[760px] items-center justify-center">
            <motion.div
              layoutId="node-a"
              animate={{
                x: vennOverlapped ? -88 : -180,
              }}
              transition={{ duration: 0.85, ease: 'easeInOut' }}
              className="absolute flex h-[300px] w-[300px] items-center justify-center rounded-full border-4 border-wired bg-wired/15"
            >
              <div className=" -translate-x-10 text-center">
                <p className="font-mono text-[38px] font-bold text-wired">A</p>
                <p className="text-[18px] font-semibold text-wired">A 的不確定性</p>
              </div>
            </motion.div>

            <motion.div
              layoutId="node-b"
              animate={{
                x: vennOverlapped ? 88 : 180,
              }}
              transition={{ duration: 0.85, ease: 'easeInOut' }}
              className="absolute flex h-[300px] w-[300px] items-center justify-center rounded-full border-4 border-wireless bg-wireless/15"
            >
              <div className="translate-x-10 text-center">
                <p className="font-mono text-[38px] font-bold text-wireless">B</p>
                <p className="text-[18px] font-semibold text-wireless">B 的不確定性</p>
              </div>
            </motion.div>

            {/* Exact Teal Intersection Lens */}
            <motion.svg
              width="124"
              height="240"
              viewBox="0 0 124 240"
              className="pointer-events-none relative z-10"
              initial={false}
              animate={{
                opacity: vennOverlapped ? 1 : 0,
                scale: vennOverlapped ? 1 : 0.6,
              }}
              transition={{ duration: 0.45, delay: vennOverlapped ? 0.25 : 0 }}
            >
              <path
                d="M 62 0 A 150 150 0 0 1 62 240 A 150 150 0 0 1 62 0 Z"
                fill="#0D9488"
                fillOpacity="0.34"
                stroke="#0D9488"
                strokeWidth="3.5"
              />
              <text
                x="62"
                y="112"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="26"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                I
              </text>
              <text
                x="62"
                y="138"
                textAnchor="middle"
                fill="#0D9488"
                fontSize="14"
                fontWeight="700"
                fontFamily="Inter, Noto Sans TC, sans-serif"
              >
                交集
              </text>
            </motion.svg>
          </div>

          {/* Caption state indicator */}
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-border bg-white px-7 py-3 shadow-sm">
            {vennOverlapped ? (
              <>
                <span className="h-3.5 w-3.5 rounded-full bg-link" />
                <span className="text-[24px] font-bold text-link">
                  Mutual Information (I)：知道 A，就能對 B 少一點不確定、多一點了解
                </span>
              </>
            ) : (
              <>
                <MathFormula tex={String.raw`A \cap B = \emptyset`} className="text-[22px] text-ink" />
                <span className="text-[23px] font-semibold text-muted">
                  交集是空集合 · 彼此完全獨立（I = 0）
                </span>
              </>
            )}
          </div>
        </div>

        <div className="max-w-[1440px]">
          <p className="text-[20px] text-muted">
            以集合的「交集」直觀理解兩端之間是否建立關聯
          </p>
        </div>
      </div>
    );
  }

  if (stepId === 'S3-2') {
    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[120px] pb-[106px]">
        <div>
          <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
            MATHEMATICAL DEFINITION
          </span>
          <h2 className="mt-1 text-[44px] font-bold text-ink">
            連結的數學定義
          </h2>
        </div>

        <div className="grid grid-cols-12 items-center gap-10">
          {/* Left Venn Visual Memory */}
          <div className="col-span-5 flex flex-col items-center justify-center rounded-3xl border border-border bg-surface py-12">
            <div className="relative flex h-[270px] w-[460px] items-center justify-center">
              <motion.div
                layoutId="node-a"
                className="absolute -translate-x-[82px] flex h-[220px] w-[220px] items-center justify-center rounded-full border-4 border-wired bg-wired/15"
              >
                <span className="-translate-x-10 font-mono text-[32px] font-bold text-wired">A</span>
              </motion.div>
              <motion.div
                layoutId="node-b"
                className="absolute translate-x-[82px] flex h-[220px] w-[220px] items-center justify-center rounded-full border-4 border-wireless bg-wireless/15"
              >
                <span className="translate-x-10 font-mono text-[32px] font-bold text-wireless">B</span>
              </motion.div>
              <svg width="70" height="148" viewBox="0 0 70 148" className="relative z-10">
                <path
                  d="M 35 0 A 110 110 0 0 1 35 148 A 110 110 0 0 1 35 0 Z"
                  fill="#0D9488"
                  fillOpacity="0.34"
                  stroke="#0D9488"
                  strokeWidth="3"
                />
                <text x="35" y="80" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  I
                </text>
              </svg>
            </div>
            <p className="mt-4 text-[20px] font-semibold text-muted">非空交集即連結</p>
          </div>

          {/* Right Formula Card */}
          <motion.div
            key={`s32-math-${replayKey}`}
            {...anim(0.08)}
            className="col-span-7 flex flex-col justify-center rounded-3xl border border-border bg-white p-12 shadow-sm"
          >
            <div className="flex items-center justify-center rounded-2xl border border-link/30 bg-linkSoft/60 py-8">
              <MathFormula
                tex={String.raw`I(A;B) > 0`}
                displayMode
                className="text-[64px] font-bold text-ink"
                ariaLabel="I of A and B greater than zero"
              />
            </div>

            <div className="mt-8 flex flex-col items-center gap-2 border-t border-border pt-7 text-center">
              <MathFormula
                tex={String.raw`I(A;B) = H(B) - H(B \mid A)`}
                className="text-[32px] text-ink"
              />
              <p className="mt-2 text-[22px] text-muted">
                原本對 B 的不確定性 − 知道 A 後剩下的不確定性
              </p>
            </div>
          </motion.div>
        </div>

        <motion.div
          key={`s32-quote-${replayKey}`}
          {...anim(0.2)}
          className="max-w-[1440px] rounded-2xl border-l-4 border-link bg-linkSoft px-8 py-4"
        >
          <p className="text-[30px] font-bold text-link">
            只要兩件事物之間產生了交集，兩者之間就建立起了連結。
          </p>
        </motion.div>
      </div>
    );
  }

  if (stepId === 'S3-3') {
    const graphNodes = [
      { id: 'A', x: 260, y: 205, r: 22, color: '#2563EB', label: 'A' },
      { id: 'B', x: 430, y: 205, r: 22, color: '#EA580C', label: 'B' },
      { id: '3', x: 130, y: 120, r: 14, color: '#0D9488' },
      { id: '4', x: 120, y: 295, r: 14, color: '#0D9488' },
      { id: '5', x: 270, y: 78, r: 14, color: '#0D9488' },
      { id: '6', x: 435, y: 82, r: 14, color: '#0D9488' },
      { id: '7', x: 585, y: 128, r: 15, color: '#0D9488' },
      { id: '8', x: 575, y: 292, r: 15, color: '#0D9488' },
      { id: '9', x: 350, y: 332, r: 15, color: '#0D9488' },
      { id: '10', x: 215, y: 350, r: 12, color: '#64748B' },
      { id: '11', x: 500, y: 358, r: 12, color: '#64748B' },
      { id: '12', x: 650, y: 210, r: 12, color: '#64748B' },
    ];

    const edges: Array<[number, number, boolean?]> = [
      [0, 1, true],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 5],
      [1, 6],
      [1, 7],
      [0, 8],
      [1, 8],
      [2, 4],
      [4, 5],
      [5, 6],
      [3, 9],
      [9, 8],
      [8, 10],
      [10, 7],
      [6, 11],
      [11, 7],
    ];

    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[120px] pb-[118px]">
        <div className="flex items-end justify-between">
          <div>
            <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
              FROM ONE EDGE TO A GRAPH
            </span>
            <h2 className="mt-1 text-[44px] font-bold text-ink">
              從單一連結展開成 Graph
            </h2>
          </div>
          <MathFormula tex={String.raw`G = (V, E)`} className="rounded-xl border border-border bg-surface px-5 py-2 text-[28px] text-ink" />
        </div>

        <div className="my-auto grid grid-cols-12 items-center gap-10">
          {/* Left 2 property cards */}
          <div className="col-span-5 flex flex-col gap-6">
            <motion.div
              key={`s33-p1-${replayKey}`}
              {...anim(0.06)}
              className="rounded-3xl border border-border bg-surface p-8"
            >
              <span className="rounded-full bg-linkSoft px-3.5 py-1 font-mono text-[15px] font-bold text-link">
                特性 01
              </span>
              <h3 className="mt-3 text-[32px] font-bold text-ink">完全不挑媒介</h3>
              <p className="mt-3 text-[22px] leading-relaxed text-muted">
                銅線、光纖、電波、感測器捕捉到的環境變化，甚至日常的一句對話，都能建立連結
              </p>
            </motion.div>

            <motion.div
              key={`s33-p2-${replayKey}`}
              {...anim(0.14)}
              className="rounded-3xl border border-border bg-surface p-8"
            >
              <span className="rounded-full bg-linkSoft px-3.5 py-1 font-mono text-[15px] font-bold text-link">
                特性 02
              </span>
              <h3 className="mt-3 text-[32px] font-bold text-ink">交集具有對稱性</h3>
              <div className="mt-3 flex items-center gap-4">
                <MathFormula tex={String.raw`I(A;B) = I(B;A)`} className="text-[26px] text-ink" />
              </div>
              <p className="mt-2 text-[21px] text-muted">
                在關聯的視角下，就像無向圖裡連接兩顆節點的一條邊
              </p>
            </motion.div>
          </div>

          {/* Right Graph Blooming SVG */}
          <div className="col-span-7 flex flex-col items-center rounded-3xl border border-border bg-white p-6 shadow-sm">
            <svg width="740" height="410" viewBox="0 0 740 410" fill="none">
              {/* Edges */}
              {edges.map(([u, v, isCore], idx) => {
                const n1 = graphNodes[u];
                const n2 = graphNodes[v];
                return (
                  <motion.line
                    key={`e-${u}-${v}-${replayKey}`}
                    x1={n1.x}
                    y1={n1.y}
                    x2={n2.x}
                    y2={n2.y}
                    stroke={isCore ? '#0D9488' : '#94A3B8'}
                    strokeWidth={isCore ? 5 : 2.5}
                    strokeOpacity={isCore ? 1 : 0.55}
                    pathLength={1}
                    strokeDasharray="1"
                    initial={isPrintMode ? false : { strokeDashoffset: 1, opacity: 0 }}
                    animate={{ strokeDashoffset: 0, opacity: isCore ? 1 : 0.55 }}
                    transition={{ duration: 0.45, delay: isCore ? 0.05 : 0.25 + idx * 0.03 }}
                  />
                );
              })}

              {/* Nodes */}
              {graphNodes.map((n, idx) => (
                <motion.g
                  key={`n-${n.id}-${replayKey}`}
                  initial={isPrintMode ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35, delay: idx < 2 ? 0 : 0.3 + idx * 0.04 }}
                >
                  <circle cx={n.x} cy={n.y} r={n.r} fill={n.color} stroke="#FFFFFF" strokeWidth="3" />
                  {n.label && (
                    <text
                      x={n.x}
                      y={n.y + 6}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="16"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {n.label}
                    </text>
                  )}
                </motion.g>
              ))}

              {/* Clean Edge & Vertex labels */}
              <rect x="308" y="168" width="74" height="26" rx="6" fill="#F0FDFA" stroke="#0D9488" strokeWidth="1.5" />
              <text x="345" y="186" textAnchor="middle" fill="#0D9488" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                Edge
              </text>
            </svg>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
              {['Vertex', 'Edge', 'Topology', 'Protocol'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-border bg-surface px-4 py-1 font-mono text-[17px] font-semibold text-ink"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-[1440px]">
          <p className="text-[20px] text-muted">
            萬事萬物作為 Vertex，因 I &gt; 0 連起一條條 Edge，延伸成複雜交織的 Graph
          </p>
        </div>
      </div>
    );
  }

  if (stepId === 'S3-4') {
    const stations = [
      {
        num: '01',
        title: '神經元',
        desc: '腦海裡閃過一個念頭',
        sub: '神經元彼此連結',
      },
      {
        num: '02',
        title: '人與人',
        desc: '生活中互相溝通交流',
        sub: '形成人際連結',
      },
      {
        num: '03',
        title: '人與社會',
        desc: '無數互動疊加交織',
        sub: '構成整個社會網路',
      },
      {
        num: '04',
        title: '人與世界',
        desc: '觀察自然、感知環境',
        sub: '回應萬物的連結',
      },
    ];

    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[124px] pb-[124px]">
        <div>
          <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
            SOCIAL SCALE · 社會鏈
          </span>
          <h2 className="mt-1 text-[46px] font-bold text-ink">
            回到我們自己身上：連結的尺度擴張
          </h2>
        </div>

        <div className="my-auto flex items-center justify-between gap-4">
          {stations.map((st, idx) => (
            <React.Fragment key={st.num}>
              <motion.div
                key={`s34-${st.num}-${replayKey}`}
                {...anim(0.14 * idx)}
                className="flex h-[390px] w-[365px] flex-col justify-between rounded-3xl border border-border bg-surface p-8 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[20px] font-bold text-link">{st.num}</span>
                  <span className="h-3 w-3 rounded-full bg-link" />
                </div>

                {/* Bespoke minimalist geometric SVG per station */}
                <div className="flex h-[150px] items-center justify-center rounded-2xl border border-border bg-white">
                  {idx === 0 && (
                    <svg width="180" height="110" viewBox="0 0 180 110" fill="none">
                      <line x1="40" y1="32" x2="90" y2="55" stroke="#0D9488" strokeWidth="2.5" />
                      <line x1="42" y1="80" x2="90" y2="55" stroke="#0D9488" strokeWidth="2.5" />
                      <line x1="90" y1="55" x2="142" y2="34" stroke="#0D9488" strokeWidth="2.5" />
                      <line x1="90" y1="55" x2="140" y2="82" stroke="#0D9488" strokeWidth="2.5" />
                      <circle cx="90" cy="55" r="10" fill="#0D9488" />
                      <circle cx="40" cy="32" r="6" fill="#2563EB" />
                      <circle cx="42" cy="80" r="6" fill="#2563EB" />
                      <circle cx="142" cy="34" r="6" fill="#EA580C" />
                      <circle cx="140" cy="82" r="6" fill="#EA580C" />
                    </svg>
                  )}
                  {idx === 1 && (
                    <svg width="180" height="110" viewBox="0 0 180 110" fill="none">
                      <circle cx="52" cy="55" r="16" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3" />
                      <circle cx="128" cy="55" r="16" fill="#FFF7ED" stroke="#EA580C" strokeWidth="3" />
                      <path d="M 68 46 Q 90 26 112 46" stroke="#0D9488" strokeWidth="3" fill="none" />
                      <path d="M 68 64 Q 90 84 112 64" stroke="#0D9488" strokeWidth="3" fill="none" />
                    </svg>
                  )}
                  {idx === 2 && (
                    <svg width="180" height="110" viewBox="0 0 180 110" fill="none">
                      {[
                        [90, 22],
                        [46, 52],
                        [134, 52],
                        [62, 88],
                        [118, 88],
                      ].map(([cx, cy], i, arr) => (
                        <g key={i}>
                          {arr.slice(i + 1).map(([tx, ty], j) => (
                            <line
                              key={j}
                              x1={cx}
                              y1={cy}
                              x2={tx}
                              y2={ty}
                              stroke="#0D9488"
                              strokeWidth="2"
                              strokeOpacity="0.45"
                            />
                          ))}
                          <circle cx={cx} cy={cy} r="7" fill="#0D9488" />
                        </g>
                      ))}
                    </svg>
                  )}
                  {idx === 3 && (
                    <svg width="180" height="110" viewBox="0 0 180 110" fill="none">
                      <circle cx="90" cy="55" r="36" stroke="#0D9488" strokeWidth="2.5" strokeDasharray="5 4" />
                      <circle cx="90" cy="55" r="14" fill="#0D9488" />
                      <circle cx="38" cy="30" r="6" fill="#2563EB" />
                      <circle cx="144" cy="32" r="6" fill="#EA580C" />
                      <circle cx="140" cy="86" r="6" fill="#2563EB" />
                      <circle cx="42" cy="84" r="6" fill="#EA580C" />
                      <line x1="44" y1="34" x2="78" y2="49" stroke="#0D9488" strokeWidth="2" />
                      <line x1="138" y1="36" x2="102" y2="49" stroke="#0D9488" strokeWidth="2" />
                      <line x1="134" y1="82" x2="102" y2="62" stroke="#0D9488" strokeWidth="2" />
                      <line x1="48" y1="80" x2="78" y2="62" stroke="#0D9488" strokeWidth="2" />
                    </svg>
                  )}
                </div>

                <div>
                  <h3 className="text-[32px] font-bold text-ink">{st.title}</h3>
                  <p className="mt-2 text-[21px] font-medium text-ink">{st.desc}</p>
                  <p className="mt-1 text-[18px] text-muted">{st.sub}</p>
                </div>
              </motion.div>

              {idx < stations.length - 1 && (
                <motion.span
                  key={`s34-arr-${idx}-${replayKey}`}
                  initial={isPrintMode ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.14 * idx + 0.1 }}
                  className="font-mono text-[30px] font-bold text-link"
                >
                  →
                </motion.span>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="max-w-[1440px]">
          <p className="text-[20px] text-muted">
            從一個念頭到感知世界，每一層都是「連結」的展開
          </p>
        </div>
      </div>
    );
  }

  // S3-5: Tech Chain
  const eras = ['電', '電晶體', '電腦', 'Internet', 'AI'];
  const frontiers = [
    {
      name: 'Human Body Communication',
      tag: 'IEEE 802.15.6',
      desc: '以人體作為微弱電場傳輸通道',
    },
    {
      name: 'Quantum Network',
      tag: 'Entanglement',
      desc: '透過量子糾纏建立連結',
    },
    {
      name: 'Brain-Computer Interface',
      tag: 'BCI',
      desc: '大腦神經元直連外部設備',
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between px-[96px] pt-[118px] pb-[106px]">
      <div>
        <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
          TECH EVOLUTION · 科技鏈
        </span>
        <h2 className="mt-1 text-[44px] font-bold text-ink">
          形式一直在改變，背後始終在建立連結
        </h2>
      </div>

      {/* Horizontal Era Timeline -> Frontier Badges -> Future */}
      <div className="my-auto flex flex-col gap-9 rounded-3xl border border-border bg-surface p-10">
        {/* Era Spine */}
        <div className="flex items-center justify-between gap-2">
          {eras.map((era, idx) => (
            <React.Fragment key={era}>
              <motion.div
                key={`era-${era}-${replayKey}`}
                {...anim(0.08 * idx)}
                className="flex h-[84px] min-w-[180px] items-center justify-center rounded-2xl border-2 border-wired/40 bg-white px-6 shadow-sm"
              >
                <span className="text-[26px] font-bold text-ink">{era}</span>
              </motion.div>
              <span className="font-mono text-[26px] font-bold text-link">→</span>
            </React.Fragment>
          ))}
          <motion.div
            key={`era-future-${replayKey}`}
            {...anim(0.45)}
            className="flex h-[84px] min-w-[170px] items-center justify-center rounded-2xl border-2 border-dashed border-link bg-linkSoft/50 px-6"
          >
            <span className="text-[24px] font-bold text-link">未來…</span>
          </motion.div>
        </div>

        {/* 3 Frontier Badges */}
        <div>
          <p className="mb-4 font-mono text-[17px] font-semibold text-muted">
            持續拓寬的媒介想像（前沿研究）
          </p>
          <div className="grid grid-cols-3 gap-6">
            {frontiers.map((f, idx) => (
              <motion.div
                key={`frontier-${f.name}-${replayKey}`}
                {...anim(0.32 + idx * 0.1)}
                className="flex flex-col justify-between rounded-2xl border-2 border-link/40 bg-white p-7 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-linkSoft px-3.5 py-1 font-mono text-[15px] font-bold text-link">
                    {f.tag}
                  </span>
                  <span className="h-3 w-3 rounded-full bg-link" />
                </div>
                <h3 className="mt-4 text-[25px] font-bold text-ink">{f.name}</h3>
                <p className="mt-2 text-[20px] text-muted">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Core Quote */}
      <motion.div
        key={`s35-quote-${replayKey}`}
        {...anim(0.48)}
        className="max-w-[1440px] rounded-2xl border-l-4 border-link bg-linkSoft px-8 py-4"
      >
        <p className="text-[26px] font-bold leading-snug text-link">
          當我們開始用連結的角度理解世界，科技就不再侷限於通訊技術的細節，而在於締造連結之後，萬物之間展開的無限可能。
        </p>
      </motion.div>
    </div>
  );
};
