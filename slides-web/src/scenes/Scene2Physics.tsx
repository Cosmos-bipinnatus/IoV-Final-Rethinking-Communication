import React from 'react';
import { motion } from 'framer-motion';
import type { StepId } from '../data/steps';
import { MathFormula } from '../components/MathFormula';

interface SceneProps {
  stepId: StepId;
  replayKey: number;
  isPrintMode?: boolean;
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
    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[118px] pb-[118px]">
        <div className="flex items-end justify-between">
          <div>
            <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
              ELECTRONICS & PHOTONICS
            </span>
            <h2 className="mt-1 text-[44px] font-bold text-ink">
              電子與光通訊的共同物理基礎
            </h2>
          </div>
          <span className="rounded-full border border-border bg-surface px-4 py-1.5 text-[20px] font-medium text-muted">
            Maxwell 方程式組
          </span>
        </div>

        {/* 4 Maxwell Equations in a single clean formula card */}
        <motion.div
          key={`s21-maxwell-${replayKey}`}
          {...anim(0.05)}
          className="grid grid-cols-4 gap-5 rounded-2xl border border-border bg-surface px-8 py-5 text-center"
        >
          <div className="flex flex-col items-center justify-center border-r border-border pr-4">
            <MathFormula
              tex={String.raw`\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}`}
              className="text-[24px] text-ink"
            />
          </div>
          <div className="flex flex-col items-center justify-center border-r border-border pr-4">
            <MathFormula
              tex={String.raw`\nabla \cdot \mathbf{B} = 0`}
              className="text-[24px] text-ink"
            />
          </div>
          <div className="flex flex-col items-center justify-center border-r border-border pr-4">
            <MathFormula
              tex={String.raw`\nabla \times \mathbf{E} = -\frac{\partial \mathbf{B}}{\partial t}`}
              className="text-[24px] text-ink"
            />
          </div>
          <div className="flex flex-col items-center justify-center">
            <MathFormula
              tex={String.raw`\nabla \times \mathbf{B} = \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}`}
              className="text-[24px] text-ink"
            />
          </div>
        </motion.div>

        {/* Guided Wave vs Radiation Side-by-Side */}
        <div className="grid grid-cols-2 gap-10">
          {/* Guided Wave */}
          <motion.div
            key={`s21-guided-${replayKey}`}
            {...anim(0.12)}
            className="rounded-3xl border-2 border-wired/40 bg-wiredSoft/35 p-8"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-wired px-4 py-1 font-mono text-[16px] font-bold text-white">
                有線 · 導波 Guided Wave
              </span>
              <span className="text-[20px] font-semibold text-wired">有實體邊界牆</span>
            </div>

            <svg className="mt-5 w-full" viewBox="0 0 640 220" fill="none">
              <rect x="20" y="20" width="600" height="180" rx="16" fill="#FFFFFF" />
              {/* Top & bottom boundary walls */}
              <line x1="40" y1="54" x2="600" y2="54" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" />
              <line x1="40" y1="166" x2="600" y2="166" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" />
              <text x="58" y="42" fill="#2563EB" fontSize="14" fontWeight="600" fontFamily="Inter, Noto Sans TC, sans-serif">
                導體 / 光纖邊界 Boundary
              </text>
              {/* Sine wave confined inside */}
              <motion.path
                key={`s21-wave-in-${replayKey}`}
                d="M 55 110 Q 95 66, 135 110 T 215 110 T 295 110 T 375 110 T 455 110 T 535 110 T 590 110"
                stroke="#2563EB"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
                pathLength={1}
                strokeDasharray="1"
                initial={isPrintMode ? false : { strokeDashoffset: 1 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 1.0, ease: 'easeOut' }}
              />
            </svg>
            <p className="mt-3 text-[23px] font-medium text-ink">
              將能量留在管道內，引導波穩定向前傳遞
            </p>
          </motion.div>

          {/* Radiation */}
          <motion.div
            key={`s21-rad-${replayKey}`}
            {...anim(0.18)}
            className="rounded-3xl border-2 border-wireless/40 bg-wirelessSoft/45 p-8"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-wireless px-4 py-1 font-mono text-[16px] font-bold text-white">
                無線 · 輻射 Radiation
              </span>
              <span className="text-[20px] font-semibold text-wireless">拿掉邊界牆</span>
            </div>

            <svg className="mt-5 w-full" viewBox="0 0 640 220" fill="none">
              <defs>
                <clipPath id="s21-rad-clip">
                  <rect x="20" y="20" width="600" height="180" rx="16" />
                </clipPath>
              </defs>
              <rect x="20" y="20" width="600" height="180" rx="16" fill="#FFFFFF" />
              <g clipPath="url(#s21-rad-clip)">
                {/* Antenna source */}
                <line x1="90" y1="158" x2="90" y2="96" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
                <circle cx="90" cy="92" r="9" fill="#EA580C" />
                {/* Expanding wavefront arcs */}
                {[1, 2, 3, 4, 5].map((ring) => (
                  <motion.path
                    key={`ring-${ring}-${replayKey}`}
                    d={`M ${90 + ring * 68} ${92 - ring * 20} A ${ring * 72} ${ring * 72} 0 0 1 ${90 + ring * 68} ${92 + ring * 20}`}
                    stroke="#EA580C"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeOpacity={1 - ring * 0.14}
                    fill="none"
                    initial={isPrintMode ? false : { opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1 - ring * 0.14, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.14 * ring }}
                  />
                ))}
              </g>
              <text x="480" y="46" fill="#EA580C" fontSize="14" fontWeight="600" fontFamily="Inter, Noto Sans TC, sans-serif">
                自由空間 Free Space
              </text>
            </svg>
            <p className="mt-3 text-[23px] font-medium text-ink">
              移除實體牆面，讓波在自由空間中向外擴散
            </p>
          </motion.div>
        </div>

        <div className="max-w-[1440px]">
          <div className="inline-flex items-center gap-3 rounded-xl border border-link/30 bg-linkSoft px-6 py-3">
            <span className="h-3 w-3 rounded-full bg-link" />
            <span className="text-[24px] font-bold text-link">
              同一組方程式 × 不同邊界條件
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (stepId === 'S2-2') {
    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[122px] pb-[118px]">
        <div>
          <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
            SYSTEM MODEL · SHANNON (1948)
          </span>
          <h2 className="mt-1 text-[44px] font-bold text-ink">
            不論媒介為何，通訊系統都遵循同一個模型
          </h2>
        </div>

        {/* C3a Shannon 5-Block Diagram with layoutId endpoints */}
        <div className="relative rounded-3xl border border-border bg-surface px-10 py-11">
          <div className="relative flex items-center justify-between gap-4">
            <motion.div
              layoutId="node-a"
              className="flex h-[112px] w-[236px] flex-col items-center justify-center rounded-2xl border-2 border-wired bg-wiredSoft px-4 text-center shadow-sm"
            >
              <span className="font-mono text-[18px] font-bold text-wired">Information</span>
              <span className="font-mono text-[18px] font-bold text-wired">Source</span>
              <span className="mt-1 text-[16px] font-semibold text-ink">發送端 (A)</span>
            </motion.div>

            <span className="font-mono text-[26px] font-bold text-muted">→</span>

            <div className="flex h-[104px] w-[210px] flex-col items-center justify-center rounded-2xl border border-border bg-white px-4 text-center">
              <span className="font-mono text-[18px] font-bold text-ink">Transmitter</span>
              <span className="mt-1 text-[15px] text-muted">編碼與調變</span>
            </div>

            <span className="font-mono text-[26px] font-bold text-muted">→</span>

            {/* Channel + Noise Source above */}
            <div className="relative flex flex-col items-center">
              <div className="absolute -top-[82px] flex flex-col items-center">
                <div className="rounded-xl border border-wireless/40 bg-wirelessSoft px-4 py-1.5 font-mono text-[15px] font-bold text-wireless">
                  Noise Source
                </div>
                <span className="font-mono text-[18px] font-bold text-wireless">↓</span>
              </div>
              <div className="flex h-[104px] w-[230px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-link bg-linkSoft/60 px-4 text-center">
                <span className="font-mono text-[19px] font-bold text-link">Channel</span>
                <span className="mt-1 text-[15px] text-muted">有線 / 無線媒介</span>
              </div>
            </div>

            <span className="font-mono text-[26px] font-bold text-muted">→</span>

            <div className="flex h-[104px] w-[210px] flex-col items-center justify-center rounded-2xl border border-border bg-white px-4 text-center">
              <span className="font-mono text-[18px] font-bold text-ink">Receiver</span>
              <span className="mt-1 text-[15px] text-muted">解調與解碼</span>
            </div>

            <span className="font-mono text-[26px] font-bold text-muted">→</span>

            <motion.div
              layoutId="node-b"
              className="flex h-[112px] w-[236px] flex-col items-center justify-center rounded-2xl border-2 border-wireless bg-wirelessSoft px-4 text-center shadow-sm"
            >
              <span className="font-mono text-[18px] font-bold text-wireless">Destination</span>
              <span className="mt-1 text-[16px] font-semibold text-ink">接收端 (B)</span>
            </motion.div>
          </div>

          {/* Animated signal travel track */}
          <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-border/60">
            <motion.div
              key={`s22-sig-${replayKey}`}
              initial={isPrintMode ? false : { x: '-10%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
              className="h-full w-[18%] rounded-full bg-link"
            />
          </div>
        </div>

        {/* Single Core Formula */}
        <motion.div
          key={`s22-formula-${replayKey}`}
          {...anim(0.14)}
          className="flex flex-col items-center rounded-3xl border border-border bg-white py-8 shadow-sm"
        >
          <MathFormula
            tex={String.raw`C = B \log_2\left(1 + \frac{S}{N}\right)`}
            displayMode
            className="text-[48px] text-ink"
            ariaLabel="C equals B log2 of (1 plus S over N)"
          />
          <div className="mt-3 flex items-center gap-10 text-[22px]">
            <span>
              <strong className="font-mono text-wired">B</strong>：Bandwidth（頻寬）
            </span>
            <span>
              <strong className="font-mono text-wireless">S / N</strong>：SNR（訊號雜訊比）
            </span>
          </div>
        </motion.div>

        <div className="max-w-[1440px]">
          <p className="text-[18px] text-muted">
            Shannon (1948), AWGN Channel Capacity Model（加性高斯白雜訊通道容量模型）
          </p>
        </div>
      </div>
    );
  }

  // S2-3: B-SNR log-scale trade-off chart + compact Shannon thumbnail + core quote
  const chartPoints = [
    {
      name: 'Bluetooth',
      x: 210, // ~1.5 MHz
      y: 265, // ~15 dB
      r: 30,
      color: '#EA580C',
      bg: '#FFF7ED',
      spec: '1–2 MHz · 10–20 dB',
      labelDx: 44,
      labelDy: -6,
    },
    {
      name: 'Wi-Fi',
      x: 520, // ~80-160 MHz
      y: 165, // ~27 dB
      r: 42,
      color: '#EA580C',
      bg: '#FFF7ED',
      spec: '20–320 MHz · 15–40 dB',
      labelDx: 56,
      labelDy: -8,
    },
    {
      name: '單模光纖 (C-band DWDM)',
      x: 1120, // ~4.6 THz
      y: 175, // ~26 dB
      r: 44,
      color: '#2563EB',
      bg: '#EFF6FF',
      spec: '~4.4–4.8 THz · 20–33 dB',
      labelDx: -320,
      labelDy: -10,
    },
  ];

  const xTicks = [
    { label: '1 MHz', x: 180 },
    { label: '10 MHz', x: 340 },
    { label: '100 MHz', x: 500 },
    { label: '1 GHz', x: 660 },
    { label: '10 GHz', x: 820 },
    { label: '100 GHz', x: 980 },
    { label: '1 THz', x: 1100 },
    { label: '10 THz', x: 1220 },
  ];

  const yTicks = [
    { label: '45 dB', y: 55 },
    { label: '30 dB', y: 155 },
    { label: '15 dB', y: 255 },
    { label: '0 dB', y: 355 },
  ];

  return (
    <div className="flex h-full flex-col justify-between px-[96px] pt-[110px] pb-[106px]">
      {/* Header row + compact Shannon thumbnail preserving layoutId */}
      <div className="flex items-center justify-between gap-6">
        <div>
          <span className="font-mono text-[16px] font-semibold tracking-wider text-link">
            PRACTICAL TRADE-OFF
          </span>
          <h2 className="mt-1 text-[42px] font-bold text-ink">
            有線與無線，只是不同情境下的 B–SNR 取捨
          </h2>
        </div>

        {/* Compact top-right Shannon thumbnail preserving layoutId="node-a" & "node-b" */}
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-2.5">
          <motion.div
            layoutId="node-a"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-wired bg-wiredSoft font-mono text-[14px] font-bold text-wired"
          >
            A
          </motion.div>
          <span className="font-mono text-[14px] text-muted">→ Tx → Ch → Rx →</span>
          <motion.div
            layoutId="node-b"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-wireless bg-wirelessSoft font-mono text-[14px] font-bold text-wireless"
          >
            B
          </motion.div>
        </div>
      </div>

      {/* Log-scale B-SNR Chart */}
      <div className="rounded-3xl border border-border bg-surface px-8 py-6">
        <svg className="w-full" viewBox="0 0 1380 415" fill="none">
          {/* Grid lines */}
          {yTicks.map((t) => (
            <g key={t.label}>
              <line x1="120" y1={t.y} x2="1280" y2={t.y} stroke="#E2E8F0" strokeWidth="1.5" />
              <text x="104" y={t.y + 6} textAnchor="end" fill="#64748B" fontSize="16" fontFamily="JetBrains Mono, monospace">
                {t.label}
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <g key={t.label}>
              <line x1={t.x} y1="55" x2={t.x} y2="355" stroke="#E2E8F0" strokeWidth="1.2" strokeDasharray="4 4" />
              <text x={t.x} y="384" textAnchor="middle" fill="#64748B" fontSize="16" fontFamily="JetBrains Mono, monospace">
                {t.label}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line x1="120" y1="45" x2="120" y2="355" stroke="#0F172A" strokeWidth="2.5" />
          <line x1="120" y1="355" x2="1290" y2="355" stroke="#0F172A" strokeWidth="2.5" />
          <text x="1285" y="408" textAnchor="end" fill="#0F172A" fontSize="17" fontWeight="700" fontFamily="Inter, Noto Sans TC, sans-serif">
            Bandwidth (對數刻度) →
          </text>
          <text x="134" y="42" fill="#0F172A" fontSize="17" fontWeight="700" fontFamily="Inter, Noto Sans TC, sans-serif">
            ↑ SNR (dB)
          </text>

          {/* Plotted Technologies */}
          {chartPoints.map((pt, i) => (
            <motion.g
              key={`${pt.name}-${replayKey}`}
              initial={isPrintMode ? false : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.2 * (i + 1) }}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={pt.r}
                fill={pt.bg}
                stroke={pt.color}
                strokeWidth="3.5"
              />
              <circle cx={pt.x} cy={pt.y} r="7" fill={pt.color} />
              <text
                x={pt.x + pt.labelDx}
                y={pt.y + pt.labelDy}
                fill="#0F172A"
                fontSize="21"
                fontWeight="700"
                fontFamily="Inter, Noto Sans TC, sans-serif"
              >
                {pt.name}
              </text>
              <text
                x={pt.x + pt.labelDx}
                y={pt.y + pt.labelDy + 26}
                fill={pt.color}
                fontSize="16"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                {pt.spec}
              </text>
            </motion.g>
          ))}
        </svg>

        <p className="mt-1 text-[16px] text-muted">
          註：Bluetooth／Wi-Fi 為單頻道頻寬；單模光纖為 C-band DWDM 總可用頻譜（ITU-T G.694.1）
        </p>
      </div>

      {/* Bottom Core Quote */}
      <motion.div
        key={`s23-quote-${replayKey}`}
        {...anim(0.35)}
        className="max-w-[1440px] rounded-2xl border-l-4 border-link bg-linkSoft px-8 py-4"
      >
        <p className="text-[30px] font-bold text-link">
          當我們不再執著於連結的形式，就能開始看見連結本身。
        </p>
      </motion.div>
    </div>
  );
};
