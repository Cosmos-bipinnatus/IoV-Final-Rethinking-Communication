import React from 'react';
import { motion } from 'framer-motion';
import type { StepId } from '../data/steps';
import { MathFormula } from '../components/MathFormula';
import { QuoteBanner } from '../components/QuoteBanner';

interface SceneProps {
  stepId: StepId;
  replayKey: number;
  isPrintMode?: boolean;
}

// Strict logarithmic X mapping (1 MHz = 1e6 Hz -> 10 THz = 1e13 Hz across 7 equal decades)
const X_LEFT = 155;
const X_RIGHT = 1485; // width = 1330px -> 190px per decade
const Y_TOP = 64;
const Y_BOTTOM = 384; // height = 320px across 0..45 dB

function xOfHz(freqHz: number): number {
  return X_LEFT + ((Math.log10(freqHz) - 6) / 7) * (X_RIGHT - X_LEFT);
}

function yOfDb(snrDb: number): number {
  return Y_BOTTOM - (snrDb / 45) * (Y_BOTTOM - Y_TOP);
}

function buildIsoCapacityPath(capacityBps: number): string {
  const fMin = 1e6;
  const fMax = 1e13;
  // Exact intersections with top (45 dB) and bottom (0 dB) plot bounds
  const bAt45dB = capacityBps / Math.log2(1 + Math.pow(10, 4.5));
  const bAt0dB = capacityBps; // since 2^1 - 1 = 1 = 0 dB
  const startF = Math.max(fMin, Math.min(fMax, bAt45dB));
  const endF = Math.max(fMin, Math.min(fMax, bAt0dB));
  if (endF <= startF) return '';

  const points: string[] = [];
  const steps = 100;
  for (let i = 0; i <= steps; i++) {
    const bw = startF * Math.pow(endF / startF, i / steps);
    const ratio = capacityBps / bw;
    if (ratio > 20) continue;
    const snrLinear = Math.max(1e-9, Math.pow(2, ratio) - 1);
    const snrDb = Math.max(0, Math.min(45, 10 * Math.log10(snrLinear)));
    const x = xOfHz(bw).toFixed(1);
    const y = yOfDb(snrDb).toFixed(1);
    points.push(`${points.length === 0 ? 'M' : 'L'} ${x} ${y}`);
  }
  return points.join(' ');
}

function buildCosineWavePath(
  xStart: number,
  xEnd: number,
  centerY: number,
  amplitude: number,
  periods: number,
): string {
  const span = xEnd - xStart;
  const pts: string[] = [];
  for (let x = xStart; x <= xEnd; x += 4) {
    const y = centerY - amplitude * Math.cos((2 * Math.PI * periods * (x - xStart)) / span);
    pts.push(`${pts.length === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export const Scene2Physics: React.FC<SceneProps> = ({
  stepId,
  replayKey,
  isPrintMode = false,
}) => {
  const anim = (delay = 0, duration = 0.45) =>
    isPrintMode
      ? { initial: false as const, animate: { opacity: 1, y: 0, scale: 1 } }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration, delay, ease: 'easeOut' as const },
        };

  if (stepId === 'S2-1') {
    const guidedCosinePos = buildCosineWavePath(44, 676, 130, 48, 4);
    const guidedCosineNeg = buildCosineWavePath(44, 676, 130, -48, 4);

    const radiationArcs = [1, 2, 3, 4, 5, 6];

    return (
      <div className="flex h-full flex-col justify-between px-[80px] pt-[68px] pb-[64px]">
        <div className="flex items-end justify-between">
          <div>
            <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
              ELECTRONICS & PHOTONICS
            </span>
            <h2 className="mt-1 text-[50px] font-bold text-ink">
              電子與光通訊的共同物理基礎
            </h2>
          </div>
          <span className="rounded-full border border-border bg-surface px-5 py-2 text-[22px] font-semibold text-ink">
            Maxwell 方程式組
          </span>
        </div>

        {/* Enlarged 4 Maxwell Equations for crisp rear-row readability */}
        <motion.div
          key={`s21-maxwell-${replayKey}`}
          {...anim(0.05)}
          className="grid grid-cols-4 gap-5 rounded-2xl border border-border bg-surface px-8 py-6 text-center shadow-sm"
        >
          <div className="flex flex-col items-center justify-center border-r border-border pr-4">
            <MathFormula
              tex={String.raw`\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}`}
              className="text-[31px] text-ink"
            />
          </div>
          <div className="flex flex-col items-center justify-center border-r border-border pr-4">
            <MathFormula
              tex={String.raw`\nabla \cdot \mathbf{B} = 0`}
              className="text-[31px] text-ink"
            />
          </div>
          <div className="flex flex-col items-center justify-center border-r border-border pr-4">
            <MathFormula
              tex={String.raw`\nabla \times \mathbf{E} = -\frac{\partial \mathbf{B}}{\partial t}`}
              className="text-[31px] text-ink"
            />
          </div>
          <div className="flex flex-col items-center justify-center">
            <MathFormula
              tex={String.raw`\nabla \times \mathbf{B} = \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}`}
              className="text-[30px] text-ink"
            />
          </div>
        </motion.div>

        {/* Guided Wave vs Radiation Side-by-Side (Continuous Dynamic Waves + Zero Clipping) */}
        <div className="grid grid-cols-2 gap-10">
          {/* Guided Wave */}
          <motion.div
            key={`s21-guided-${replayKey}`}
            {...anim(0.12)}
            className="rounded-3xl border-2 border-wired/45 bg-wiredSoft/35 p-9"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-wired px-5 py-1.5 font-mono text-[18px] font-bold text-white">
                有線 · 導波 Guided Wave
              </span>
              <span className="text-[22px] font-bold text-wired">有實體邊界牆</span>
            </div>

            <svg className="mt-6 w-full" viewBox="0 0 720 260" fill="none">
              <defs>
                <clipPath id="s21-guided-clip">
                  <rect x="44" y="64" width="632" height="132" />
                </clipPath>
              </defs>
              <rect x="16" y="16" width="688" height="228" rx="18" fill="#FFFFFF" />
              {/* Top & bottom boundary walls */}
              <line x1="42" y1="62" x2="678" y2="62" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" />
              <line x1="42" y1="198" x2="678" y2="198" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" />
              <text
                x="56"
                y="46"
                fill="#2563EB"
                fontSize="16"
                fontWeight="700"
                fontFamily="Inter, Noto Sans TC, sans-serif"
              >
                導體 / 光纖邊界 Boundary
              </text>

              <g clipPath="url(#s21-guided-clip)">
                <motion.path
                  key={`s21-cos-ref-${replayKey}`}
                  d={guidedCosineNeg}
                  stroke="#2563EB"
                  strokeOpacity="0.22"
                  strokeWidth="3"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                  fill="none"
                  animate={
                    isPrintMode ? undefined : { d: [guidedCosineNeg, guidedCosinePos, guidedCosineNeg] }
                  }
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.path
                  key={`s21-cos-main-${replayKey}`}
                  d={guidedCosinePos}
                  stroke="#2563EB"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  fill="none"
                  animate={
                    isPrintMode ? undefined : { d: [guidedCosinePos, guidedCosineNeg, guidedCosinePos] }
                  }
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </g>
            </svg>

            <p className="mt-4 text-[25px] font-semibold text-ink">
              將能量留在管道內，引導波穩定向前傳遞
            </p>
          </motion.div>

          {/* Radiation */}
          <motion.div
            key={`s21-rad-${replayKey}`}
            {...anim(0.18)}
            className="rounded-3xl border-2 border-wireless/45 bg-wirelessSoft/45 p-9"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-wireless px-5 py-1.5 font-mono text-[18px] font-bold text-white">
                無線 · 輻射 Radiation
              </span>
              <span className="text-[22px] font-bold text-wireless">拿掉邊界牆</span>
            </div>

            <svg className="mt-6 w-full" viewBox="0 0 720 260" fill="none">
              <defs>
                <clipPath id="s21-rad-clip">
                  <rect x="24" y="24" width="672" height="212" rx="14" />
                </clipPath>
              </defs>
              <rect x="16" y="16" width="688" height="228" rx="18" fill="#FFFFFF" />
              <g clipPath="url(#s21-rad-clip)">
                {/* Antenna source centered vertically */}
                <line x1="86" y1="204" x2="86" y2="132" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" />
                <circle cx="86" cy="130" r="10" fill="#EA580C" />

                {/* Continuous outward propagating wavefront arcs bounded cleanly within +-22 deg */}
                {radiationArcs.map((idx) => {
                  const baseR = idx * 84;
                  const halfSpan = Math.min(72, baseR * 0.31);
                  const xEdge = 86 + Math.sqrt(Math.max(0, baseR * baseR - halfSpan * halfSpan));
                  const d = `M ${xEdge.toFixed(1)} ${(130 - halfSpan).toFixed(1)} A ${baseR} ${baseR} 0 0 1 ${xEdge.toFixed(1)} ${(130 + halfSpan).toFixed(1)}`;
                  return (
                    <motion.path
                      key={`rad-arc-${idx}-${replayKey}`}
                      d={d}
                      stroke="#EA580C"
                      strokeWidth="5"
                      strokeLinecap="round"
                      fill="none"
                      initial={isPrintMode ? { opacity: Math.max(0.38, 1 - idx * 0.1) } : { opacity: 0.4, x: -24 }}
                      animate={
                        isPrintMode
                          ? undefined
                          : {
                              x: [-24, 56],
                              opacity: [0.42, 0.95, 0.38],
                            }
                      }
                      transition={{
                        duration: 2.2,
                        delay: idx * 0.32,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                    />
                  );
                })}
              </g>
              <text
                x="664"
                y="48"
                textAnchor="end"
                fill="#EA580C"
                fontSize="16"
                fontWeight="700"
                fontFamily="Inter, Noto Sans TC, sans-serif"
              >
                自由空間 Free Space
              </text>
            </svg>

            <p className="mt-4 text-[25px] font-semibold text-ink">
              移除實體牆面，讓波在自由空間中向外擴散
            </p>
          </motion.div>
        </div>

        <QuoteBanner className="w-fit">同一組方程式 × 不同邊界條件</QuoteBanner>
      </div>
    );
  }

  if (stepId === 'S2-2') {
    return (
      <div className="flex h-full flex-col justify-between px-[80px] pt-[70px] pb-[64px]">
        <div>
          <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
            SYSTEM MODEL · SHANNON (1948)
          </span>
          <h2 className="mt-1 text-[50px] font-bold text-ink">
            不論媒介為何，通訊系統都遵循同一個模型
          </h2>
        </div>

        {/* C3a Shannon 5-Block Diagram with reserved space for Noise Source above Channel */}
        <div className="relative rounded-3xl border border-border bg-surface px-11 pt-24 pb-10">
          <div className="relative flex items-center justify-between gap-4">
            <motion.div
              layoutId={isPrintMode ? undefined : 'node-a'}
              className="flex h-[126px] w-[262px] flex-col items-center justify-center rounded-2xl border-2 border-wired bg-wiredSoft px-4 text-center shadow-sm"
            >
              <span className="font-mono text-[19px] font-bold text-wired">Information</span>
              <span className="font-mono text-[19px] font-bold text-wired">Source</span>
              <span className="mt-1.5 text-[18px] font-bold text-ink">資訊來源 (A)</span>
            </motion.div>

            <span className="font-mono text-[28px] font-bold text-slate-500">→</span>

            <div className="flex h-[116px] w-[232px] flex-col items-center justify-center rounded-2xl border-2 border-slate-400 bg-white px-4 text-center shadow-sm">
              <span className="font-mono text-[20px] font-bold text-ink">Transmitter</span>
              <span className="mt-1.5 text-[17px] font-medium text-slate-600">編碼與調變</span>
            </div>

            <span className="font-mono text-[28px] font-bold text-slate-500">→</span>

            {/* Channel + Noise Source cleanly inside top padding */}
            <div className="relative flex flex-col items-center">
              <div className="absolute -top-[78px] flex flex-col items-center">
                <div className="rounded-xl border-2 border-wireless/50 bg-wirelessSoft px-4 py-1.5 font-mono text-[16px] font-bold text-wireless shadow-sm">
                  Noise Source
                </div>
                <span className="font-mono text-[20px] font-bold leading-none text-wireless">↓</span>
              </div>
              <div className="flex h-[116px] w-[252px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-link bg-linkSoft/70 px-4 text-center">
                <span className="font-mono text-[21px] font-bold text-link">Channel</span>
                <span className="mt-1.5 text-[17px] font-medium text-slate-700">有線 / 無線媒介</span>
              </div>
            </div>

            <span className="font-mono text-[28px] font-bold text-slate-500">→</span>

            <div className="flex h-[116px] w-[232px] flex-col items-center justify-center rounded-2xl border-2 border-slate-400 bg-white px-4 text-center shadow-sm">
              <span className="font-mono text-[20px] font-bold text-ink">Receiver</span>
              <span className="mt-1.5 text-[17px] font-medium text-slate-600">解調與解碼</span>
            </div>

            <span className="font-mono text-[28px] font-bold text-slate-500">→</span>

            <motion.div
              layoutId={isPrintMode ? undefined : 'node-b'}
              className="flex h-[126px] w-[262px] flex-col items-center justify-center rounded-2xl border-2 border-wireless bg-wirelessSoft px-4 text-center shadow-sm"
            >
              <span className="font-mono text-[19px] font-bold text-wireless">Destination</span>
              <span className="mt-1.5 text-[18px] font-bold text-ink">接收端 (B)</span>
            </motion.div>
          </div>

          {/* Full-width Animated Signal Travel Track (fixes old 18% relative x bug!) */}
          <div className="relative mt-8 h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <motion.div
              key={`s22-sig-${replayKey}`}
              initial={isPrintMode ? { left: '38%' } : { left: '-18%' }}
              animate={isPrintMode ? undefined : { left: '100%' }}
              transition={{ duration: 2.1, repeat: Infinity, repeatDelay: 0.35, ease: 'easeInOut' }}
              className="absolute top-0 bottom-0 w-[18%] rounded-full bg-link"
            />
          </div>
        </div>

        {/* Single Core Formula */}
        <motion.div
          key={`s22-formula-${replayKey}`}
          {...anim(0.14)}
          className="flex flex-col items-center rounded-3xl border border-border bg-white py-9 shadow-sm"
        >
          <MathFormula
            tex={String.raw`C = B \log_2\left(1 + \frac{S}{N}\right)`}
            displayMode
            className="text-[54px] text-ink"
            ariaLabel="C equals B log2 of (1 plus S over N)"
          />
          <div className="mt-4 flex flex-wrap items-center justify-center gap-12 text-[24px]">
            <span>
              <strong className="font-mono text-wired">B</strong>：Bandwidth（頻寬）
            </span>
            <span>
              <strong className="font-mono text-wireless">S / N</strong>：SNR（訊號雜訊比，線性功率比）
            </span>
          </div>
        </motion.div>

        <div>
          <p className="text-[19px] font-medium text-slate-600">
            Shannon (1948), AWGN Channel Capacity Model（加性高斯白雜訊通道容量模型）
          </p>
        </div>
      </div>
    );
  }

  // S2-3: Exact log-scale B-SNR chart + Iso-capacity curves
  const xTicks = [
    { label: '1 MHz', freq: 1e6 },
    { label: '10 MHz', freq: 1e7 },
    { label: '100 MHz', freq: 1e8 },
    { label: '1 GHz', freq: 1e9 },
    { label: '10 GHz', freq: 1e10 },
    { label: '100 GHz', freq: 1e11 },
    { label: '1 THz', freq: 1e12 },
    { label: '10 THz', freq: 1e13 },
  ];

  const yTicks = [0, 15, 30, 45];

  const isoCurves = [
    { label: 'C = 10 Mbps', bps: 1e7, lx: xOfHz(6.2e6), ly: yOfDb(6.8), w: 122 },
    { label: 'C = 1 Gbps', bps: 1e9, lx: xOfHz(6.5e8), ly: yOfDb(8.0), w: 112 },
    { label: 'C = 1 Tbps', bps: 1e12, lx: xOfHz(5.8e11), ly: yOfDb(8.0), w: 112 },
  ];

  const techRanges = [
    {
      name: 'Bluetooth',
      fMin: 1e6,
      fMax: 2e6,
      fCenter: Math.sqrt(1e6 * 2e6),
      snrMin: 10,
      snrMax: 20,
      snrCenter: 15,
      color: '#EA580C',
      bg: '#FFF7ED',
      spec: '1–2 MHz · 10–20 dB',
      labelDx: 44,
      labelDy: -8,
      anchor: 'start' as const,
      pillW: 224,
    },
    {
      name: 'Wi-Fi',
      fMin: 2e7,
      fMax: 3.2e8,
      fCenter: Math.sqrt(2e7 * 3.2e8), // ~80 MHz geometric mean
      snrMin: 15,
      snrMax: 40,
      snrCenter: 27.5,
      color: '#EA580C',
      bg: '#FFF7ED',
      spec: '20–320 MHz · 15–40 dB',
      labelDx: 136,
      labelDy: -8,
      anchor: 'start' as const,
      pillW: 244,
    },
    {
      name: '單模光纖 (C-band DWDM)',
      fMin: 4.4e12,
      fMax: 4.8e12,
      fCenter: 4.6e12, // ~4.6 THz -> log10(4.6e12) = 12.663 (66.3% between 1 THz and 10 THz)
      snrMin: 20,
      snrMax: 33,
      snrCenter: 26.5,
      color: '#2563EB',
      bg: '#EFF6FF',
      spec: '~4.4–4.8 THz · 20–33 dB',
      labelDx: -36,
      labelDy: -8,
      anchor: 'end' as const,
      pillW: 288,
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between px-[80px] pt-[62px] pb-[60px]">
      <div className="flex items-center justify-between gap-6">
        <div>
          <span className="font-mono text-[18px] font-semibold tracking-wider text-link">
            PRACTICAL TRADE-OFF
          </span>
          <h2 className="mt-1 text-[48px] font-bold text-ink">
            有線與無線，只是不同情境下的 B–SNR 取捨
          </h2>
        </div>

        {/* Compact top-right Shannon thumbnail preserving layoutId="node-a" & "node-b" */}
        <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-surface px-5 py-3">
          <motion.div
            layoutId={isPrintMode ? undefined : 'node-a'}
            className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-wired bg-wiredSoft font-mono text-[16px] font-bold text-wired"
          >
            A
          </motion.div>
          <span className="font-mono text-[15px] font-semibold text-muted">→ Tx → Ch → Rx →</span>
          <motion.div
            layoutId={isPrintMode ? undefined : 'node-b'}
            className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-wireless bg-wirelessSoft font-mono text-[16px] font-bold text-wireless"
          >
            B
          </motion.div>
        </div>
      </div>

      {/* Log-scale B-SNR Chart */}
      <div className="rounded-3xl border border-border bg-surface px-8 pt-6 pb-5">
        <svg className="w-full" viewBox="0 0 1560 448" fill="none">
          <defs>
            <clipPath id="s23-plot-clip">
              <rect x={X_LEFT} y={Y_TOP} width={X_RIGHT - X_LEFT} height={Y_BOTTOM - Y_TOP} />
            </clipPath>
          </defs>

          {/* Horizontal Y grid */}
          {yTicks.map((db) => {
            const y = yOfDb(db);
            return (
              <g key={db}>
                <line x1={X_LEFT} y1={y} x2={X_RIGHT} y2={y} stroke="#CBD5E1" strokeWidth="1.5" />
                <text
                  x={X_LEFT - 16}
                  y={y + 6}
                  textAnchor="end"
                  fill="#475569"
                  fontSize="18"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {db} dB
                </text>
              </g>
            );
          })}

          {/* Strictly Equidistant Logarithmic X Grid */}
          {xTicks.map((t) => {
            const x = xOfHz(t.freq);
            return (
              <g key={t.label}>
                <line
                  x1={x}
                  y1={Y_TOP}
                  x2={x}
                  y2={Y_BOTTOM}
                  stroke="#CBD5E1"
                  strokeWidth="1.4"
                  strokeDasharray="5 5"
                />
                <text
                  x={x}
                  y={Y_BOTTOM + 32}
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="17"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {t.label}
                </text>
              </g>
            );
          })}

          {/* Subtle Shannon-Hartley Iso-Capacity Curves */}
          <g clipPath="url(#s23-plot-clip)">
            {isoCurves.map((iso) => (
              <path
                key={iso.label}
                d={buildIsoCapacityPath(iso.bps)}
                stroke="#0D9488"
                strokeWidth="2.2"
                strokeOpacity="0.34"
                strokeDasharray="7 6"
                fill="none"
              />
            ))}
          </g>
          {isoCurves.map((iso) => (
            <g key={`lbl-${iso.label}`}>
              <rect
                x={iso.lx - 6}
                y={iso.ly - 17}
                width={iso.w}
                height="24"
                rx="6"
                fill="#F8FAFC"
                fillOpacity="0.95"
              />
              <text
                x={iso.lx}
                y={iso.ly}
                fill="#0D9488"
                fontSize="15"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {iso.label}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line x1={X_LEFT} y1={Y_TOP - 14} x2={X_LEFT} y2={Y_BOTTOM} stroke="#0F172A" strokeWidth="2.8" />
          <line x1={X_LEFT} y1={Y_BOTTOM} x2={X_RIGHT + 14} y2={Y_BOTTOM} stroke="#0F172A" strokeWidth="2.8" />
          <text
            x={X_RIGHT + 10}
            y={Y_BOTTOM + 56}
            textAnchor="end"
            fill="#0F172A"
            fontSize="18"
            fontWeight="700"
            fontFamily="Inter, Noto Sans TC, sans-serif"
          >
            Bandwidth (嚴格對數刻度) →
          </text>
          <text
            x={X_LEFT + 14}
            y={Y_TOP - 22}
            fill="#0F172A"
            fontSize="18"
            fontWeight="700"
            fontFamily="Inter, Noto Sans TC, sans-serif"
          >
            ↑ SNR (dB)
          </text>

          {/* Plotted Technologies (exact operating boxes + center point) */}
          {techRanges.map((pt, i) => {
            const x1 = xOfHz(pt.fMin);
            const x2 = xOfHz(pt.fMax);
            const y1 = yOfDb(pt.snrMax);
            const y2 = yOfDb(pt.snrMin);
            const cx = xOfHz(pt.fCenter);
            const cy = yOfDb(pt.snrCenter);
            const boxW = Math.max(24, x2 - x1);
            const boxX = Math.min(x1, cx - boxW / 2);

            return (
              <motion.g
                key={`${pt.name}-${replayKey}`}
                data-testid={`s23-tech-${i}`}
                data-center-x={cx.toFixed(1)}
                initial={isPrintMode ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1 * (i + 1) }}
              >
                <rect
                  x={boxX}
                  y={y1}
                  width={boxW}
                  height={y2 - y1}
                  rx="12"
                  fill={pt.bg}
                  fillOpacity="0.88"
                  stroke={pt.color}
                  strokeWidth="3.2"
                />
                <circle cx={cx} cy={cy} r="9" fill={pt.color} stroke="#FFFFFF" strokeWidth="2.5" />
                <rect
                  x={pt.anchor === 'start' ? cx + pt.labelDx - 10 : cx + pt.labelDx - pt.pillW + 10}
                  y={cy + pt.labelDy - 24}
                  width={pt.pillW}
                  height="62"
                  rx="10"
                  fill="#F8FAFC"
                  fillOpacity="0.94"
                />
                <text
                  x={cx + pt.labelDx}
                  y={cy + pt.labelDy}
                  textAnchor={pt.anchor}
                  fill="#0F172A"
                  fontSize="23"
                  fontWeight="700"
                  fontFamily="Inter, Noto Sans TC, sans-serif"
                >
                  {pt.name}
                </text>
                <text
                  x={cx + pt.labelDx}
                  y={cy + pt.labelDy + 28}
                  textAnchor={pt.anchor}
                  fill={pt.color}
                  fontSize="17"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {pt.spec}
                </text>
              </motion.g>
            );
          })}
        </svg>

        <p className="mt-2 text-[20px] font-semibold text-slate-700">
          註：Bluetooth／Wi-Fi 為單頻道頻寬；單模光纖為 C-band DWDM 總可用頻譜（ITU-T G.694.1）｜虛線為 Shannon–Hartley 等容量線
        </p>
      </div>

      {/* Bottom Core Quote leaving left margin for ProtagonistStage at (90, 942) */}
      <motion.div
        key={`s23-quote-${replayKey}`}
        {...anim(0.35)}
        className="ml-16"
      >
        <QuoteBanner>當我們不再執著於連結的形式，就能開始看見連結本身。</QuoteBanner>
      </motion.div>
    </div>
  );
};
