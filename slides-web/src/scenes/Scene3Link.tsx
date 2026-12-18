import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { StepId } from '../data/steps';
import type { GraphInteractMode } from '../components/ProtagonistStage';
import { MathFormula } from '../components/MathFormula';
import { QuoteBanner } from '../components/QuoteBanner';

interface SceneProps {
  stepId: StepId;
  replayKey: number;
  isPrintMode?: boolean;
  onS31OverlapChange?: (overlapped: boolean) => void;
  graphMode?: GraphInteractMode;
  onGraphModeChange?: (mode: GraphInteractMode) => void;
}

export const Scene3Link: React.FC<SceneProps> = ({
  stepId,
  replayKey,
  isPrintMode = false,
  onS31OverlapChange,
  graphMode = 'default',
  onGraphModeChange,
}) => {
  // S3-1 smooth looping I-diagram cycle (disjoint <-> overlapped)
  const [vennOverlapped, setVennOverlapped] = useState(isPrintMode);

  useEffect(() => {
    if (stepId !== 'S3-1') return;
    if (isPrintMode) {
      setVennOverlapped(true);
      onS31OverlapChange?.(true);
      return;
    }

    setVennOverlapped(false);
    onS31OverlapChange?.(false);

    let active = true;
    const timers: number[] = [];

    const runCycle = (initialDelay: number) => {
      const t1 = window.setTimeout(() => {
        if (!active) return;
        setVennOverlapped(true);
        onS31OverlapChange?.(true);
        const t2 = window.setTimeout(() => {
          if (!active) return;
          setVennOverlapped(false);
          onS31OverlapChange?.(false);
          runCycle(1900);
        }, 3100);
        timers.push(t2);
      }, initialDelay);
      timers.push(t1);
    };

    runCycle(950);

    return () => {
      active = false;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [stepId, replayKey, isPrintMode, onS31OverlapChange]);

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
      <div className="flex h-full flex-col justify-between px-[80px] pt-[70px] pb-[64px]">
        <div className="flex items-end justify-between">
          <div>
            <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
              STRIP AWAY THE MEDIUM
            </span>
            <h2 className="mt-1 text-[50px] font-bold text-ink">
              把中間媒介抽掉，只看左右兩端
            </h2>
          </div>

          <div className="flex items-center gap-4 text-[19px] font-medium">
            <span
              className={`rounded-full border px-5 py-2 transition-colors ${
                !vennOverlapped
                  ? 'border-ink bg-surface font-bold text-ink'
                  : 'border-slate-300 bg-white text-slate-600'
              }`}
            >
              ① 無交集 · 彼此獨立 (I = 0)
            </span>
            <span
              className={`rounded-full border px-5 py-2 transition-colors ${
                vennOverlapped
                  ? 'border-link bg-linkSoft font-bold text-link'
                  : 'border-slate-300 bg-white text-slate-600'
              }`}
            >
              ② 產生交集 · I &gt; 0
            </span>
          </div>
        </div>

        {/* Morphing I-diagram stage */}
        <div className="relative my-auto flex h-[620px] flex-col items-center justify-center rounded-3xl border border-border bg-surface">
          {!isPrintMode && (
            <motion.div
              key={`s31-ghost-${replayKey}`}
              initial={{ opacity: 0.8, scale: 1 }}
              animate={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.7 }}
              className="pointer-events-none absolute top-9 flex items-center gap-3 font-mono text-[17px] text-muted"
            >
              <span className="rounded-lg border border-border bg-white px-3.5 py-1">Transmitter</span>
              <span>·</span>
              <span className="rounded-lg border border-border bg-white px-3.5 py-1">Channel</span>
              <span>·</span>
              <span className="rounded-lg border border-border bg-white px-3.5 py-1">Receiver</span>
            </motion.div>
          )}

          <div className="relative flex h-[380px] w-[860px] items-center justify-center">
            <motion.div
              key={`s31-a-${replayKey}`}
              data-testid="s31-circle-a"
              initial={isPrintMode ? { x: -98, opacity: 1 } : { x: -200, opacity: 0 }}
              animate={{
                x: vennOverlapped ? -98 : -200,
                opacity: 1,
              }}
              transition={{
                x: { duration: 0.95, ease: 'easeInOut' },
                opacity: { duration: 0.45, ease: 'easeOut' },
              }}
              className="absolute flex h-[330px] w-[330px] items-center justify-center rounded-full border-4 border-wired bg-wired/12"
            >
              <motion.div
                initial={false}
                animate={{ x: vennOverlapped ? -28 : 0 }}
                transition={{ duration: 0.95, ease: 'easeInOut' }}
                className="text-center"
              >
                <p className="font-mono text-[38px] font-bold text-wired">H(A)</p>
                <p className="mt-1 text-[20px] font-semibold text-wired">A 的不確定性</p>
              </motion.div>
            </motion.div>

            <motion.div
              key={`s31-b-${replayKey}`}
              data-testid="s31-circle-b"
              initial={isPrintMode ? { x: 98, opacity: 1 } : { x: 200, opacity: 0 }}
              animate={{
                x: vennOverlapped ? 98 : 200,
                opacity: 1,
              }}
              transition={{
                x: { duration: 0.95, ease: 'easeInOut' },
                opacity: { duration: 0.45, ease: 'easeOut' },
              }}
              className="absolute flex h-[330px] w-[330px] items-center justify-center rounded-full border-4 border-wireless bg-wireless/12"
            >
              <motion.div
                initial={false}
                animate={{ x: vennOverlapped ? 28 : 0 }}
                transition={{ duration: 0.95, ease: 'easeInOut' }}
                className="text-center"
              >
                <p className="font-mono text-[38px] font-bold text-wireless">H(B)</p>
                <p className="mt-1 text-[20px] font-semibold text-wireless">B 的不確定性</p>
              </motion.div>
            </motion.div>

            {/* Exact Teal Intersection Lens with High-Contrast Pill */}
            <motion.svg
              width="136"
              height="264"
              viewBox="0 0 136 264"
              className="pointer-events-none relative z-10"
              initial={false}
              animate={{
                opacity: vennOverlapped ? 1 : 0,
                scale: vennOverlapped ? 1 : 0.65,
              }}
              transition={{ duration: 0.45, delay: vennOverlapped ? 0.25 : 0 }}
            >
              <path
                d="M 68 0 A 165 165 0 0 1 68 264 A 165 165 0 0 1 68 0 Z"
                fill="#0D9488"
                fillOpacity="0.34"
                stroke="#0D9488"
                strokeWidth="3.5"
              />
              <rect x="20" y="96" width="96" height="62" rx="14" fill="#FFFFFF" fillOpacity="0.94" stroke="#0D9488" strokeWidth="2" />
              <text
                x="68"
                y="124"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="21"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                I(A;B)
              </text>
              <text
                x="68"
                y="148"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="16"
                fontWeight="700"
                fontFamily="Inter, Noto Sans TC, sans-serif"
              >
                交集
              </text>
            </motion.svg>
          </div>

          {/* Rigorous State Indicator (No A ∩ B = ∅) */}
          <div
            data-testid="s31-state-badge"
            className="mt-8 flex items-center gap-3 rounded-2xl border border-border bg-white px-8 py-4 shadow-sm"
          >
            {vennOverlapped ? (
              <>
                <span className="h-3.5 w-3.5 rounded-full bg-link" />
                <span className="text-[25px] font-bold text-link">
                  I(A;B) &gt; 0 · Mutual Information：知道 A，就能對 B 少一點不確定、多一點了解
                </span>
              </>
            ) : (
              <>
                <span className="h-3.5 w-3.5 rounded-full bg-slate-400" />
                <span className="text-[25px] font-semibold text-slate-700">
                  I(A;B) = 0 · 不確定性集合無交集、彼此獨立
                </span>
              </>
            )}
          </div>
        </div>

        <div>
          <p className="text-[21px] font-medium text-slate-600">
            以資訊圖（I-diagram）的「交集」直觀理解兩端之間是否建立關聯
          </p>
        </div>
      </div>
    );
  }

  if (stepId === 'S3-2') {
    return (
      <div className="flex h-full flex-col justify-between px-[80px] pt-[70px] pb-[64px]">
        <div>
          <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
            MATHEMATICAL DEFINITION
          </span>
          <h2 className="mt-1 text-[50px] font-bold text-ink">連結的數學定義</h2>
        </div>

        <div className="grid grid-cols-12 items-center gap-10">
          {/* Left I-Diagram in Pure SVG Coordinates (Zero Tailwind translate-x conflict!) */}
          <div className="col-span-5 flex flex-col items-center justify-center rounded-3xl border border-border bg-surface py-10">
            <svg width="560" height="320" viewBox="0 0 560 320" fill="none">
              <defs>
                <clipPath id="s32-clip-a">
                  <circle cx="205" cy="160" r="120" />
                </clipPath>
              </defs>

              {/* Circle H(A) */}
              <circle
                data-testid="s32-circle-a"
                cx="205"
                cy="160"
                r="120"
                fill="#2563EB"
                fillOpacity="0.14"
                stroke="#2563EB"
                strokeWidth="4"
              />
              {/* Circle H(B) */}
              <circle
                data-testid="s32-circle-b"
                cx="355"
                cy="160"
                r="120"
                fill="#EA580C"
                fillOpacity="0.14"
                stroke="#EA580C"
                strokeWidth="4"
              />

              {/* Clear Information Theory Labels */}
              <text
                x="205"
                y="26"
                textAnchor="middle"
                fill="#2563EB"
                fontSize="22"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                H(A)
              </text>
              <text
                x="148"
                y="168"
                textAnchor="middle"
                fill="#2563EB"
                fontSize="26"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                H(A|B)
              </text>
              <text
                x="412"
                y="152"
                textAnchor="middle"
                fill="#EA580C"
                fontSize="26"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                H(B|A)
              </text>
              <text
                x="412"
                y="184"
                textAnchor="middle"
                fill="#9A3412"
                fontSize="16"
                fontWeight="600"
                fontFamily="Inter, Noto Sans TC, sans-serif"
              >
                剩餘不確定
              </text>

              <text
                x="355"
                y="26"
                textAnchor="middle"
                fill="#EA580C"
                fontSize="22"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                H(B)
              </text>

              {/* Exact Intersection Lens H(A) ∩ H(B) synced with ProtagonistStage fade-out */}
              <motion.g
                key={`s32-inter-${replayKey}`}
                style={{ transformOrigin: '280px 160px' }}
                initial={isPrintMode ? false : { opacity: 0, scale: 0.72 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: isPrintMode ? 0 : 0.48, ease: 'easeOut' }}
              >
                <circle
                  cx="355"
                  cy="160"
                  r="120"
                  clipPath="url(#s32-clip-a)"
                  fill="#0D9488"
                  fillOpacity="0.32"
                />
                <path
                  d="M 280 67.1 A 120 120 0 0 1 280 252.9 A 120 120 0 0 1 280 67.1 Z"
                  fill="none"
                  stroke="#0D9488"
                  strokeWidth="3.5"
                />
                <rect x="235" y="138" width="90" height="44" rx="10" fill="#FFFFFF" fillOpacity="0.94" stroke="#0D9488" strokeWidth="2" />
                <text
                  x="280"
                  y="168"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="20"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  I(A;B)
                </text>
              </motion.g>
            </svg>
            <p className="mt-2 text-[22px] font-semibold text-slate-700">
              I-diagram：非空交集即連結
            </p>
          </div>

          {/* Right Formula Card */}
          <motion.div
            key={`s32-math-${replayKey}`}
            {...anim(0.08)}
            className="col-span-7 flex flex-col justify-center rounded-3xl border border-border bg-white p-12 shadow-sm"
          >
            <div className="flex items-center justify-center rounded-2xl border border-link/30 bg-linkSoft/65 py-9">
              <MathFormula
                tex={String.raw`I(A;B) > 0`}
                displayMode
                className="text-[70px] font-bold text-ink"
                ariaLabel="I of A and B greater than zero"
              />
            </div>

            <div className="mt-9 flex flex-col items-center gap-3 border-t border-border pt-8 text-center">
              <MathFormula
                tex={String.raw`I(A;B) = H(B) - H(B \mid A)`}
                className="text-[38px] text-ink"
              />
              <p className="mt-2 text-[24px] font-medium text-slate-600">
                原本對 B 的不確定性 − 知道 A 後剩下的不確定性
              </p>
            </div>
          </motion.div>
        </div>

        <motion.div key={`s32-quote-${replayKey}`} {...anim(0.2)}>
          <QuoteBanner>只要兩件事物之間產生了交集，兩者之間就建立起了連結。</QuoteBanner>
        </motion.div>
      </div>
    );
  }

  if (stepId === 'S3-3') {
    const isTopology = graphMode === 'Topology';
    const isVertex = graphMode === 'Vertex';
    const isEdge = graphMode === 'Edge';
    const isProtocol = graphMode === 'Protocol';

    const meshNodes = [
      { id: 'A', x: 255, y: 208, r: 24, color: '#2563EB', label: 'A' },
      { id: 'B', x: 485, y: 208, r: 24, color: '#EA580C', label: 'B' },
      { id: '3', x: 120, y: 120, r: 15, color: '#0D9488' },
      { id: '4', x: 118, y: 298, r: 15, color: '#0D9488' },
      { id: '5', x: 290, y: 74, r: 15, color: '#0D9488' },
      { id: '6', x: 455, y: 78, r: 15, color: '#0D9488' },
      { id: '7', x: 625, y: 126, r: 16, color: '#0D9488' },
      { id: '8', x: 612, y: 298, r: 16, color: '#0D9488' },
      { id: '9', x: 370, y: 342, r: 16, color: '#0D9488' },
      { id: '10', x: 222, y: 360, r: 13, color: '#475569' },
      { id: '11', x: 522, y: 362, r: 13, color: '#475569' },
      { id: '12', x: 690, y: 210, r: 13, color: '#475569' },
    ];

    // Hub-Ring Topology coordinates when user clicks "Topology"
    const ringNodes = [
      { id: 'A', x: 185, y: 210, r: 24, color: '#2563EB', label: 'A' },
      { id: 'B', x: 555, y: 210, r: 24, color: '#EA580C', label: 'B' },
      { id: '3', x: 110, y: 110, r: 15, color: '#0D9488' },
      { id: '4', x: 110, y: 310, r: 15, color: '#0D9488' },
      { id: '5', x: 295, y: 70, r: 15, color: '#0D9488' },
      { id: '6', x: 445, y: 70, r: 15, color: '#0D9488' },
      { id: '7', x: 630, y: 110, r: 16, color: '#0D9488' },
      { id: '8', x: 630, y: 310, r: 16, color: '#0D9488' },
      { id: '9', x: 370, y: 210, r: 19, color: '#0D9488' }, // Central Hub
      { id: '10', x: 270, y: 355, r: 13, color: '#475569' },
      { id: '11', x: 470, y: 355, r: 13, color: '#475569' },
      { id: '12', x: 685, y: 210, r: 13, color: '#475569' },
    ];

    const graphNodes = isTopology ? ringNodes : meshNodes;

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

    const protocolPathEdges = new Set(['0-4', '4-5', '5-1']);

    const modeItems: Array<{ key: Exclude<GraphInteractMode, 'default'>; hint: string }> = [
      { key: 'Vertex', hint: '萬物節點同時發光' },
      { key: 'Edge', hint: '雙向對稱資訊脈衝' },
      { key: 'Topology', hint: 'Mesh ↔ 星環拓樸切換' },
      { key: 'Protocol', hint: '依協定沿路徑傳遞封包（DATA）' },
    ];

    const activeHint = modeItems.find((m) => m.key === graphMode)?.hint;

    return (
      <div className="flex h-full flex-col justify-between px-[80px] pt-[68px] pb-[64px]">
        <div className="flex items-end justify-between">
          <div>
            <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
              FROM ONE EDGE TO A GRAPH
            </span>
            <h2 className="mt-1 text-[50px] font-bold text-ink">
              從單一連結展開成 Graph
            </h2>
          </div>
          <MathFormula
            tex={String.raw`G = (V, E)`}
            className="rounded-xl border border-border bg-surface px-6 py-2.5 text-[32px] text-ink"
          />
        </div>

        <div className="my-auto grid grid-cols-12 items-center gap-10">
          {/* Left 2 property cards (condensed tags for Property 01) */}
          <div className="col-span-5 flex flex-col gap-7">
            <motion.div
              key={`s33-p1-${replayKey}`}
              {...anim(0.06)}
              className="rounded-3xl border border-border bg-surface p-9"
            >
              <span className="rounded-full bg-linkSoft px-4 py-1 font-mono text-[16px] font-bold text-link">
                特性 01
              </span>
              <h3 className="mt-3 text-[34px] font-bold text-ink">完全不挑媒介</h3>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {['銅線', '光纖', '電波', '環境感測', '日常對話'].map((m) => (
                  <span
                    key={m}
                    className="rounded-xl border border-border bg-white px-4 py-1.5 text-[20px] font-semibold text-ink"
                  >
                    {m}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-[21px] font-medium text-slate-600">
                只要能讓兩端少一點不確定，就構成連結
              </p>
            </motion.div>

            <motion.div
              key={`s33-p2-${replayKey}`}
              {...anim(0.14)}
              className="rounded-3xl border border-border bg-surface p-9"
            >
              <span className="rounded-full bg-linkSoft px-4 py-1 font-mono text-[16px] font-bold text-link">
                特性 02
              </span>
              <h3 className="mt-3 text-[34px] font-bold text-ink">交集具有對稱性</h3>
              <div className="mt-3 flex items-center gap-4">
                <MathFormula tex={String.raw`I(A;B) = I(B;A)`} className="text-[28px] text-ink" />
              </div>
              <p className="mt-2.5 text-[21px] font-medium text-slate-600">
                在關聯的視角下，就像無向圖裡連接兩顆節點的一條邊
              </p>
            </motion.div>
          </div>

          {/* Right Interactive Graph Card */}
          <div className="col-span-7 flex flex-col items-center rounded-3xl border border-border bg-white p-7 shadow-sm">
            <svg width="780" height="430" viewBox="0 0 780 430" fill="none">
              {/* Edges with heightened classroom contrast */}
              {edges.map(([u, v, isCore], idx) => {
                const n1 = graphNodes[u];
                const n2 = graphNodes[v];
                const edgeKey = `${u}-${v}`;
                const isProto = isProtocol && protocolPathEdges.has(edgeKey);
                const strokeColor = isProto
                  ? '#EA580C'
                  : isEdge
                    ? '#0D9488'
                    : isCore
                      ? '#0D9488'
                      : '#64748B';
                return (
                  <g key={`eg-${u}-${v}`}>
                    <motion.line
                      initial={false}
                      x1={n1.x}
                      y1={n1.y}
                      x2={n2.x}
                      y2={n2.y}
                      animate={{
                        x1: n1.x,
                        y1: n1.y,
                        x2: n2.x,
                        y2: n2.y,
                        stroke: strokeColor,
                        strokeWidth: isProto ? 5.5 : isEdge ? 4 : isCore ? 5.5 : 2.8,
                        strokeOpacity: isProto || isEdge || isCore ? 1 : 0.82,
                      }}
                      transition={{ duration: 0.55, ease: 'easeInOut' }}
                    />
                    {isEdge && !isPrintMode && (
                      <motion.circle
                        cx={0}
                        cy={0}
                        r="5.5"
                        fill="#0D9488"
                        initial={{ x: n1.x, y: n1.y }}
                        animate={{
                          x: [n1.x, n2.x, n1.x],
                          y: [n1.y, n2.y, n1.y],
                        }}
                        transition={{
                          duration: 1.5,
                          delay: (idx % 4) * 0.2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      />
                    )}
                  </g>
                );
              })}

              {/* Protocol Packet Hopping along A -> 5 -> 6 -> B inside single motion.g */}
              {isProtocol && !isPrintMode && (
                <motion.g
                  initial={{ x: graphNodes[0].x, y: graphNodes[0].y }}
                  animate={{
                    x: [graphNodes[0].x, graphNodes[4].x, graphNodes[5].x, graphNodes[1].x],
                    y: [graphNodes[0].y, graphNodes[4].y, graphNodes[5].y, graphNodes[1].y],
                  }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <circle cx={0} cy={0} r="11" fill="#EA580C" stroke="#FFFFFF" strokeWidth="3" />
                  <rect x="-26" y="-36" width="52" height="22" rx="6" fill="#0F172A" />
                  <text
                    x="0"
                    y="-21"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, Inter, sans-serif"
                  >
                    DATA
                  </text>
                </motion.g>
              )}

              {/* Nodes (native cx/cy/x/y so SVG coordinates never collapse to 0,0) */}
              {graphNodes.map((n, idx) => (
                <g key={`n-${n.id}`} data-testid={`s33-node-${n.id}`}>
                  {isVertex && (
                    <motion.circle
                      initial={false}
                      cx={n.x}
                      cy={n.y}
                      r={n.r + 10}
                      fill="#0D9488"
                      fillOpacity="0.22"
                      stroke="#0D9488"
                      strokeWidth="2"
                      animate={{ cx: n.x, cy: n.y }}
                      transition={{ duration: 0.55, delay: idx * 0.015, ease: 'easeInOut' }}
                    />
                  )}
                  <motion.circle
                    initial={false}
                    cx={n.x}
                    cy={n.y}
                    r={n.r}
                    fill={n.color}
                    stroke="#FFFFFF"
                    strokeWidth="3"
                    animate={{
                      cx: n.x,
                      cy: n.y,
                      r: isVertex ? n.r * 1.22 : n.r,
                    }}
                    transition={{ duration: 0.55, delay: idx * 0.015, ease: 'easeInOut' }}
                  />
                  {n.label && (
                    <motion.text
                      initial={false}
                      x={n.x}
                      y={n.y + 6}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="17"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                      animate={{
                        x: n.x,
                        y: n.y + 6,
                      }}
                      transition={{ duration: 0.55, delay: idx * 0.015, ease: 'easeInOut' }}
                    >
                      {n.label}
                    </motion.text>
                  )}
                </g>
              ))}

              {/* Edge label near core */}
              <rect x="330" y="168" width="78" height="28" rx="7" fill="#F0FDFA" stroke="#0D9488" strokeWidth="1.8" />
              <text
                x="369"
                y="187"
                textAnchor="middle"
                fill="#0D9488"
                fontSize="15"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                Edge
              </text>
            </svg>

            {/* 4 Interactive Element Buttons (Vertex, Edge, Topology, Protocol) */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
              {modeItems.map(({ key }) => {
                const active = graphMode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    data-testid={`graph-btn-${key}`}
                    aria-pressed={active}
                    onClick={(e) => {
                      e.stopPropagation();
                      onGraphModeChange?.(active ? 'default' : key);
                    }}
                    className={`cursor-pointer rounded-xl border-2 px-5 py-2 font-mono text-[18px] font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-link ${
                      active
                        ? 'border-link bg-link text-white shadow-sm'
                        : 'border-border bg-surface text-ink hover:border-link hover:text-link'
                    }`}
                  >
                    {key}
                  </button>
                );
              })}
            </div>

            <div className="mt-2 h-[26px]" data-testid="graph-mode-hint">
              {activeHint && (
                <span className="font-mono text-[16px] font-semibold text-link">
                  ▶ {activeHint}
                </span>
              )}
            </div>
          </div>
        </div>

        <div>
          <p className="text-[21px] font-medium text-slate-600">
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
        cardH: 'h-[350px]',
        scaleBadge: (
          <>
            微觀 · 10<sup>-6</sup> m
          </>
        ),
      },
      {
        num: '02',
        title: '人與人',
        desc: '生活中互相溝通交流',
        sub: '形成人際連結',
        cardH: 'h-[395px]',
        scaleBadge: (
          <>
            人際 · 10<sup>0</sup> m
          </>
        ),
      },
      {
        num: '03',
        title: '人與社會',
        desc: '無數互動疊加交織',
        sub: '構成整個社會網路',
        cardH: 'h-[440px]',
        scaleBadge: (
          <>
            群體 · 10<sup>4</sup> m
          </>
        ),
      },
      {
        num: '04',
        title: '人與世界',
        desc: '觀察自然、感知環境',
        sub: '回應萬物的連結',
        cardH: 'h-[485px]',
        scaleBadge: (
          <>
            宏觀 · 10<sup>7</sup> m+
          </>
        ),
      },
    ];

    return (
      <div className="flex h-full flex-col justify-between px-[80px] pt-[70px] pb-[64px]">
        <div>
          <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
            SOCIAL SCALE · 社會鏈
          </span>
          <h2 className="mt-1 text-[52px] font-bold text-ink">
            回到我們自己身上：連結的尺度擴張
          </h2>
        </div>

        {/* Progressive Rising Scale Cards */}
        <div className="my-auto flex items-end justify-between gap-4">
          {stations.map((st, idx) => (
            <React.Fragment key={st.num}>
              <motion.div
                key={`s34-${st.num}-${replayKey}`}
                {...anim(0.14 * idx)}
                className={`flex ${st.cardH} w-[385px] flex-col justify-between rounded-3xl border border-border bg-surface p-8 shadow-sm`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[22px] font-bold text-link">{st.num}</span>
                  <span className="rounded-full bg-linkSoft px-3.5 py-1 font-mono text-[15px] font-bold text-link">
                    {st.scaleBadge}
                  </span>
                </div>

                {/* Bespoke minimalist geometric SVG per station */}
                <div className="flex flex-1 items-center justify-center my-4 rounded-2xl border border-border bg-white">
                  {idx === 0 && (
                    <svg width="180" height="110" viewBox="0 0 180 110" fill="none">
                      <line x1="44" y1="34" x2="90" y2="55" stroke="#0D9488" strokeWidth="2.5" />
                      <line x1="46" y1="78" x2="90" y2="55" stroke="#0D9488" strokeWidth="2.5" />
                      <line x1="90" y1="55" x2="138" y2="34" stroke="#0D9488" strokeWidth="2.5" />
                      <line x1="90" y1="55" x2="136" y2="80" stroke="#0D9488" strokeWidth="2.5" />
                      <circle cx="90" cy="55" r="9" fill="#0D9488" />
                      <circle cx="44" cy="34" r="5.5" fill="#2563EB" />
                      <circle cx="46" cy="78" r="5.5" fill="#2563EB" />
                      <circle cx="138" cy="34" r="5.5" fill="#EA580C" />
                      <circle cx="136" cy="80" r="5.5" fill="#EA580C" />
                    </svg>
                  )}
                  {idx === 1 && (
                    /* Clear, immediately recognizable two human head+shoulder silhouettes exchanging speech arcs */
                    <svg width="210" height="126" viewBox="0 0 210 126" fill="none">
                      {/* Left person */}
                      <circle cx="52" cy="44" r="14" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3.2" />
                      <path d="M28 98 C28 74, 76 74, 76 98" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3.2" strokeLinecap="round" />
                      {/* Right person */}
                      <circle cx="158" cy="44" r="14" fill="#FFF7ED" stroke="#EA580C" strokeWidth="3.2" />
                      <path d="M134 98 C134 74, 182 74, 182 98" fill="#FFF7ED" stroke="#EA580C" strokeWidth="3.2" strokeLinecap="round" />
                      {/* Bidirectional conversation bubbles/arcs */}
                      <path d="M84 42 Q105 24 126 42" stroke="#0D9488" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                      <path d="M126 62 Q105 80 84 62" stroke="#0D9488" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                      <circle cx="105" cy="52" r="4.5" fill="#0D9488" />
                    </svg>
                  )}
                  {idx === 2 && (
                    <svg width="220" height="136" viewBox="0 0 220 136" fill="none">
                      {[
                        [110, 22],
                        [52, 54],
                        [168, 54],
                        [44, 102],
                        [110, 114],
                        [176, 102],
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
                              strokeWidth="2.2"
                              strokeOpacity="0.52"
                            />
                          ))}
                          <circle cx={cx} cy={cy} r="7.5" fill="#0D9488" />
                        </g>
                      ))}
                    </svg>
                  )}
                  {idx === 3 && (
                    <svg width="240" height="156" viewBox="0 0 240 156" fill="none">
                      <circle cx="120" cy="78" r="56" stroke="#0D9488" strokeWidth="2.8" strokeDasharray="6 5" />
                      <circle cx="120" cy="78" r="34" stroke="#0D9488" strokeWidth="2" strokeOpacity="0.45" />
                      <circle cx="120" cy="78" r="16" fill="#0D9488" />
                      <circle cx="52" cy="34" r="7" fill="#2563EB" />
                      <circle cx="190" cy="36" r="7" fill="#EA580C" />
                      <circle cx="186" cy="122" r="7" fill="#2563EB" />
                      <circle cx="54" cy="120" r="7" fill="#EA580C" />
                      <circle cx="120" cy="16" r="6" fill="#0D9488" />
                      <line x1="58" y1="38" x2="106" y2="69" stroke="#0D9488" strokeWidth="2.2" />
                      <line x1="184" y1="40" x2="134" y2="69" stroke="#0D9488" strokeWidth="2.2" />
                      <line x1="180" y1="118" x2="134" y2="87" stroke="#0D9488" strokeWidth="2.2" />
                      <line x1="60" y1="116" x2="106" y2="87" stroke="#0D9488" strokeWidth="2.2" />
                      <line x1="120" y1="22" x2="120" y2="62" stroke="#0D9488" strokeWidth="2.2" />
                    </svg>
                  )}
                </div>

                <div>
                  <h3 className="text-[34px] font-bold text-ink">{st.title}</h3>
                  <p className="mt-2 text-[22px] font-semibold text-ink">{st.desc}</p>
                  <p className="mt-1 text-[19px] font-medium text-slate-600">{st.sub}</p>
                </div>
              </motion.div>

              {idx < stations.length - 1 && (
                <motion.span
                  key={`s34-arr-${idx}-${replayKey}`}
                  initial={isPrintMode ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.14 * idx + 0.1 }}
                  className="mb-[180px] font-mono text-[32px] font-bold text-link"
                >
                  →
                </motion.span>
              )}
            </React.Fragment>
          ))}
        </div>

        <div>
          <p className="text-[21px] font-medium text-slate-600">
            從一個念頭到感知世界，每一層都是「連結」的展開
          </p>
        </div>
      </div>
    );
  }

  // S3-5: Tech Chain with integrated AI -> [3 Frontier Branches] -> Future...
  const eras = [
    { name: '電', icon: 'bolt' as const },
    { name: '電晶體', icon: 'transistor' as const },
    { name: '電腦', icon: 'computer' as const },
    { name: 'Internet', icon: 'globe' as const },
    { name: 'AI', icon: 'ai' as const },
  ];

  const frontiers = [
    {
      name: 'Human Body Communication',
      tag: 'IEEE 802.15.6',
      desc: '以人體作為微弱電場傳輸通道',
      icon: 'body' as const,
    },
    {
      name: 'Quantum Network',
      tag: 'Entanglement',
      desc: '透過量子糾纏建立連結',
      icon: 'quantum' as const,
    },
    {
      name: 'Brain-Computer Interface',
      tag: 'BCI',
      desc: '大腦神經元直連外部設備',
      icon: 'bci' as const,
    },
  ];

  const renderEraIcon = (icon: 'bolt' | 'transistor' | 'computer' | 'globe' | 'ai') => {
    switch (icon) {
      case 'bolt':
        return (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M13 2 L4 14 H11 L10 22 L20 10 H13 Z" stroke="#2563EB" strokeWidth="2.2" strokeLinejoin="round" />
          </svg>
        );
      case 'transistor':
        return (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <rect x="6" y="6" width="12" height="12" rx="2" stroke="#2563EB" strokeWidth="2.2" />
            <path d="M9 2 V6 M15 2 V6 M9 18 V22 M15 18 V22 M2 12 H6 M18 12 H22" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'computer':
        return (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="4" width="18" height="12" rx="2" stroke="#2563EB" strokeWidth="2.2" />
            <path d="M8 20 H16 M12 16 V20" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        );
      case 'globe':
        return (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="#2563EB" strokeWidth="2.2" />
            <ellipse cx="12" cy="12" rx="4" ry="9" stroke="#2563EB" strokeWidth="1.8" />
            <line x1="3" y1="12" x2="21" y2="12" stroke="#2563EB" strokeWidth="1.8" />
          </svg>
        );
      case 'ai':
        return (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <circle cx="6" cy="7" r="2.2" fill="#0D9488" />
            <circle cx="6" cy="17" r="2.2" fill="#0D9488" />
            <circle cx="18" cy="12" r="2.5" fill="#0D9488" />
            <path d="M8 8 L16 12 M8 16 L16 12" stroke="#0D9488" strokeWidth="2.2" />
          </svg>
        );
    }
  };

  const renderFrontierIcon = (icon: 'body' | 'quantum' | 'bci') => {
    switch (icon) {
      case 'body':
        return (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="5" r="2.5" stroke="#0D9488" strokeWidth="2.2" />
            <path d="M7 11 H17 M12 8 V16 M9 22 L12 16 L15 22" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        );
      case 'quantum':
        return (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <circle cx="8" cy="12" r="3" fill="#0D9488" />
            <circle cx="16" cy="12" r="3" fill="#0D9488" />
            <path d="M8 7 C11 3, 13 21, 16 17" stroke="#0D9488" strokeWidth="2" strokeDasharray="3 2" />
          </svg>
        );
      case 'bci':
        return (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="12" r="6" stroke="#0D9488" strokeWidth="2.2" />
            <path d="M17 12 H22 M19 9 L22 12 L19 15" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
    }
  };

  return (
    <div className="flex h-full flex-col justify-between px-[80px] pt-[66px] pb-[60px]">
      <div>
        <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
          TECH EVOLUTION · 科技鏈
        </span>
        <h2 className="mt-1 text-[50px] font-bold text-ink">
          形式一直在改變，背後始終在建立連結
        </h2>
      </div>

      {/* Unified Horizontal Path: [電 -> 電晶體 -> 電腦 -> Internet -> AI] -> [3 Frontier Branches] -> [未來…] */}
      <div className="my-auto rounded-3xl border border-border bg-surface px-10 py-11">
        <div className="flex items-center justify-between gap-4">
          {/* Spine 5 Eras */}
          <div className="flex items-center gap-2.5">
            {eras.map((era, idx) => (
              <React.Fragment key={era.name}>
                <motion.div
                  key={`era-${era.name}-${replayKey}`}
                  {...anim(0.06 * idx)}
                  className="flex h-[96px] min-w-[136px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-wired/40 bg-white px-4 shadow-sm"
                >
                  {renderEraIcon(era.icon)}
                  <span className="text-[22px] font-bold text-ink">{era.name}</span>
                </motion.div>
                <span className="font-mono text-[24px] font-bold text-link">→</span>
              </React.Fragment>
            ))}
          </div>

          {/* 3 Frontier Technologies stacked vertically INSIDE the main path */}
          <div className="flex w-[476px] flex-col gap-3.5">
            {frontiers.map((f, idx) => (
              <motion.div
                key={`frontier-${f.name}-${replayKey}`}
                {...anim(0.32 + idx * 0.1)}
                className="flex items-center justify-between gap-3 rounded-2xl border-2 border-link/45 bg-white px-5 py-3.5 shadow-sm"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linkSoft">
                    {renderFrontierIcon(f.icon)}
                  </div>
                  <div>
                    <h3 className="text-[20px] font-bold leading-tight text-ink">{f.name}</h3>
                    <p className="mt-0.5 text-[16px] font-medium text-slate-600">{f.desc}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-linkSoft px-3 py-1 font-mono text-[13px] font-bold text-link">
                  {f.tag}
                </span>
              </motion.div>
            ))}
          </div>

          <span className="font-mono text-[28px] font-bold text-link">→</span>

          {/* Future Node */}
          <motion.div
            key={`era-future-${replayKey}`}
            {...anim(0.62)}
            className="flex h-[112px] min-w-[164px] items-center justify-center rounded-2xl border-2 border-dashed border-link bg-linkSoft/70 px-6"
          >
            <span className="text-[26px] font-bold text-link">未來…</span>
          </motion.div>
        </div>
      </div>

      {/* Bottom Core Quote tuned to prevent single-character orphan wrap */}
      <motion.div key={`s35-quote-${replayKey}`} {...anim(0.5)}>
        <QuoteBanner>
          <span className="text-[26px]">
            當我們開始用連結的角度理解世界，科技就不再侷限於通訊技術的細節，而在於締造連結之後，萬物之間展開的無限可能。
          </span>
        </QuoteBanner>
      </motion.div>
    </div>
  );
};
