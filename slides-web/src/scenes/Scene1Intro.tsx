import React from 'react';
import { motion } from 'framer-motion';
import type { StepId } from '../data/steps';

interface SceneProps {
  stepId: StepId;
  replayKey: number;
  isPrintMode?: boolean;
}

export const Scene1Intro: React.FC<SceneProps> = ({
  stepId,
  replayKey,
  isPrintMode = false,
}) => {
  const anim = (delay = 0, duration = 0.45) =>
    isPrintMode
      ? { initial: false as const, animate: { opacity: 1, y: 0, scale: 1 } }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration, delay, ease: 'easeOut' as const },
        };

  if (stepId === 'S1-1') {
    return (
      <div className="flex h-full flex-col items-center justify-center px-[96px] text-center">
        <motion.p
          key={`s11-eyebrow-${replayKey}`}
          {...anim(0)}
          className="font-mono text-[20px] font-medium uppercase tracking-[0.22em] text-link"
        >
          Rethinking the Essence of Communication
        </motion.p>

        <motion.h1
          key={`s11-title-${replayKey}`}
          {...anim(0.08)}
          className="mt-6 text-[72px] font-bold tracking-tight text-ink"
        >
          重新思考通訊的本質
        </motion.h1>

        <motion.div
          key={`s11-bar-${replayKey}`}
          initial={isPrintMode ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.2 }}
          className="mt-10 flex items-center gap-4"
        >
          <span className="h-[3px] w-24 rounded-full bg-wired/40" />
          <span className="h-3.5 w-3.5 rounded-full bg-link" />
          <span className="h-[3px] w-40 rounded-full bg-link" />
          <span className="h-3.5 w-3.5 rounded-full bg-link" />
          <span className="h-[3px] w-24 rounded-full bg-wireless/40" />
        </motion.div>

        <motion.p
          key={`s11-sub-${replayKey}`}
          {...anim(0.28)}
          className="mt-10 text-[26px] font-medium text-muted"
        >
          無線通訊期末分享 · CSIE
        </motion.p>
      </div>
    );
  }

  if (stepId === 'S1-2') {
    return (
      <div className="flex h-full flex-col items-center justify-center px-[96px]">
        <motion.span
          key={`s12-badge-${replayKey}`}
          {...anim(0)}
          className="rounded-full border border-link/30 bg-linkSoft px-5 py-1.5 font-mono text-[18px] font-semibold text-link"
        >
          Question 01
        </motion.span>

        <motion.h2
          key={`s12-title-${replayKey}`}
          {...anim(0.08)}
          className="mt-6 text-center text-[54px] font-bold text-ink"
        >
          傳一則 LINE Message，算無線通訊嗎？
        </motion.h2>

        <motion.div
          key={`s12-phone-${replayKey}`}
          {...anim(0.16)}
          className="mt-12 flex items-center justify-center"
        >
          <svg width="320" height="230" viewBox="0 0 320 230" fill="none">
            {/* Flat Phone */}
            <rect
              x="76"
              y="22"
              width="116"
              height="186"
              rx="20"
              fill="#F8FAFC"
              stroke="#0F172A"
              strokeWidth="4"
            />
            <rect x="90" y="46" width="88" height="132" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
            <circle cx="134" cy="193" r="6" fill="#CBD5E1" />
            {/* Chat Bubble */}
            <motion.g
              initial={isPrintMode ? false : { scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <rect x="104" y="76" width="96" height="44" rx="12" fill="#0D9488" />
              <path d="M114 118 L104 130 L126 118 Z" fill="#0D9488" />
              <circle cx="134" cy="98" r="4" fill="#FFFFFF" />
              <circle cx="152" cy="98" r="4" fill="#FFFFFF" />
              <circle cx="170" cy="98" r="4" fill="#FFFFFF" />
            </motion.g>
            {/* Wireless arcs */}
            <motion.g
              initial={isPrintMode ? false : { opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.4 }}
            >
              <path d="M214 82 C226 94, 226 114, 214 126" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
              <path d="M230 68 C248 88, 248 120, 230 140" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.65" />
              <path d="M246 54 C270 82, 270 126, 246 154" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.35" />
            </motion.g>
          </svg>
        </motion.div>

        <motion.div
          key={`s12-options-${replayKey}`}
          {...anim(0.24)}
          className="mt-10 flex items-center gap-10"
        >
          <div className="flex items-center gap-3.5 rounded-2xl border-2 border-wireless bg-wirelessSoft px-9 py-4">
            <span className="h-4 w-4 rounded-full bg-wireless" />
            <span className="text-[30px] font-bold text-wireless">無線 Wireless</span>
          </div>
          <span className="font-mono text-[24px] font-medium text-muted">vs</span>
          <div className="flex items-center gap-3.5 rounded-2xl border-2 border-wired bg-wiredSoft px-9 py-4">
            <span className="h-4 w-4 rounded-full bg-wired" />
            <span className="text-[30px] font-bold text-wired">有線 Wired</span>
          </div>
        </motion.div>
      </div>
    );
  }

  if (stepId === 'S1-3') {
    const nodes = [
      { label: '你的手機', sub: '無線端點', kind: 'wireless' as const },
      { label: 'Wi-Fi / 基地台', sub: '最後一哩無線', kind: 'wireless' as const },
      { label: '陸地光纖骨幹', sub: '長距離導波傳輸', kind: 'wired' as const },
      { label: '海底光纖電纜', sub: '跨洲主骨幹', kind: 'wired' as const },
      { label: '對方手機', sub: '無線端點', kind: 'wireless' as const },
    ];

    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[128px] pb-[118px]">
        <div>
          <motion.span
            key={`s13-tag-${replayKey}`}
            {...anim(0)}
            className="inline-block rounded-full border border-link/30 bg-linkSoft px-4 py-1 font-mono text-[16px] font-semibold text-link"
          >
            Answer 01 · 真實路徑拆解
          </motion.span>
          <motion.h2
            key={`s13-h2-${replayKey}`}
            {...anim(0.06)}
            className="mt-4 text-[48px] font-bold text-ink"
          >
            只有頭尾兩小段是無線，中間幾乎全是有線
          </motion.h2>
        </div>

        {/* C1 路徑流動動畫 */}
        <div className="relative my-auto rounded-3xl border border-border bg-surface px-10 py-12">
          <div className="relative flex items-center justify-between gap-3">
            {/* Base connecting track SVG */}
            <svg
              className="pointer-events-none absolute left-[8%] top-[54px] h-[36px] w-[84%]"
              viewBox="0 0 1200 36"
              preserveAspectRatio="none"
            >
              {/* Segment 1: Wireless */}
              <line x1="0" y1="18" x2="260" y2="18" stroke="#EA580C" strokeWidth="5" strokeDasharray="10 8" />
              {/* Segment 2: Transition to Wired */}
              <line x1="260" y1="18" x2="600" y2="18" stroke="#2563EB" strokeWidth="7" />
              {/* Segment 3: Wired backbone */}
              <line x1="600" y1="18" x2="940" y2="18" stroke="#2563EB" strokeWidth="9" />
              {/* Segment 4: Wireless endpoint */}
              <line x1="940" y1="18" x2="1200" y2="18" stroke="#EA580C" strokeWidth="5" strokeDasharray="10 8" />

              {/* Animated packet dot */}
              {isPrintMode ? (
                <circle cx="770" cy="18" r="11" fill="#0D9488" stroke="#FFFFFF" strokeWidth="3" />
              ) : (
                <motion.circle
                  key={`s13-packet-${replayKey}`}
                  cx={20}
                  cy="18"
                  r="11"
                  fill="#0D9488"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  initial={{ cx: 20, opacity: 1 }}
                  animate={{ cx: 1180, opacity: 1 }}
                  transition={{ duration: 1.45, ease: 'easeInOut' }}
                />
              )}
            </svg>

            {nodes.map((node, idx) => {
              const isWired = node.kind === 'wired';
              return (
                <motion.div
                  key={`${node.label}-${replayKey}`}
                  initial={isPrintMode ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.12 * idx }}
                  className="relative z-10 flex w-[230px] flex-col items-center text-center"
                >
                  <div
                    className={`flex h-[108px] w-[108px] items-center justify-center rounded-2xl border-2 bg-white shadow-sm ${
                      isWired ? 'border-wired' : 'border-wireless'
                    }`}
                  >
                    <span
                      className={`font-mono text-[22px] font-bold ${
                        isWired ? 'text-wired' : 'text-wireless'
                      }`}
                    >
                      {isWired ? '有線' : '無線'}
                    </span>
                  </div>
                  <span className="mt-5 text-[25px] font-bold text-ink">{node.label}</span>
                  <span
                    className={`mt-1 text-[18px] font-medium ${
                      isWired ? 'text-wired' : 'text-wireless'
                    }`}
                  >
                    {node.sub}
                  </span>
                </motion.div>
              );
            })}
          </div>

          {/* Proportion bar */}
          <div className="mt-12">
            <div className="mb-2 flex items-center justify-between text-[18px] font-semibold">
              <span className="text-wireless">頭段無線</span>
              <span className="text-wired">骨幹有線（光纖＋海底電纜）佔絕大多數距離</span>
              <span className="text-wireless">尾段無線</span>
            </div>
            <div className="flex h-5 w-full overflow-hidden rounded-full bg-border">
              <div className="h-full w-[8%] bg-wireless" />
              <motion.div
                key={`s13-prop-${replayKey}`}
                initial={isPrintMode ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, delay: 0.25 }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-[84%] bg-wired"
              />
              <div className="h-full w-[8%] bg-wireless" />
            </div>
          </div>
        </div>

        {/* Bottom footnote strictly within max-w-[1440px] so bottom-right Agent has clear room */}
        <div className="max-w-[1440px]">
          <p className="text-[18px] font-medium text-muted">
            約 <span className="font-mono font-bold text-wired">99%</span> 跨洲數據流量經海底光纖電纜傳輸｜來源：TeleGeography
          </p>
        </div>
      </div>
    );
  }

  if (stepId === 'S1-4') {
    return (
      <div className="flex h-full flex-col items-center justify-center px-[96px]">
        <motion.span
          key={`s14-badge-${replayKey}`}
          {...anim(0)}
          className="rounded-full border border-link/30 bg-linkSoft px-5 py-1.5 font-mono text-[18px] font-semibold text-link"
        >
          Question 02
        </motion.span>

        <motion.h2
          key={`s14-title-${replayKey}`}
          {...anim(0.08)}
          className="mt-6 text-center text-[56px] font-bold text-ink"
        >
          「光通訊」算是有線，還是無線？
        </motion.h2>

        <div className="mt-16 flex w-full max-w-[1160px] items-center justify-center">
          <svg width="1080" height="160" viewBox="0 0 1080 160" fill="none">
            <rect x="60" y="64" width="960" height="32" rx="16" fill="#F0FDFA" />
            <motion.line
              key={`s14-beam-${replayKey}`}
              x1="80"
              y1="80"
              x2="1000"
              y2="80"
              stroke="#0D9488"
              strokeWidth="8"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              initial={isPrintMode ? false : { strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
            <circle cx="80" cy="80" r="14" fill="#0D9488" />
            <motion.circle
              key={`s14-pulse-${replayKey}`}
              cx={100}
              cy="80"
              r="11"
              fill="#FFFFFF"
              stroke="#0D9488"
              strokeWidth="5"
              initial={isPrintMode ? false : { cx: 100 }}
              animate={{ cx: 1000 }}
              transition={{ duration: 1.15, delay: 0.25, ease: 'easeInOut' }}
            />
          </svg>
        </div>

        <motion.p
          key={`s14-hint-${replayKey}`}
          {...anim(0.3)}
          className="mt-6 font-mono text-[22px] tracking-wider text-muted"
        >
          Optical Communication · 同一個光載波
        </motion.p>
      </div>
    );
  }

  if (stepId === 'S1-5') {
    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[124px] pb-[118px]">
        <div className="text-center">
          <motion.span
            key={`s15-tag-${replayKey}`}
            {...anim(0)}
            className="inline-block rounded-full border border-link/30 bg-linkSoft px-4 py-1 font-mono text-[16px] font-semibold text-link"
          >
            Answer 02 · 一分為二的形式
          </motion.span>
          <motion.h2
            key={`s15-h2-${replayKey}`}
            {...anim(0.06)}
            className="mt-3 text-[48px] font-bold text-ink"
          >
            有線與無線，背後用的是同一種光
          </motion.h2>
        </div>

        {/* Bifurcation SVG + Dual Cards */}
        <div className="my-auto flex flex-col items-center">
          <svg width="860" height="86" viewBox="0 0 860 86" fill="none">
            <circle cx="430" cy="14" r="9" fill="#0D9488" />
            <motion.path
              key={`s15-left-path-${replayKey}`}
              d="M430 22 C430 56, 210 42, 210 82"
              stroke="#2563EB"
              strokeWidth="4"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              initial={isPrintMode ? false : { strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.6 }}
            />
            <motion.path
              key={`s15-right-path-${replayKey}`}
              d="M430 22 C430 56, 650 42, 650 82"
              stroke="#EA580C"
              strokeWidth="4"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              initial={isPrintMode ? false : { strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.6 }}
            />
          </svg>

          <div className="grid w-full max-w-[1440px] grid-cols-2 gap-10">
            {/* Wired Fiber */}
            <motion.div
              key={`s15-left-${replayKey}`}
              {...anim(0.14)}
              className="flex flex-col items-center rounded-3xl border-2 border-wired bg-wiredSoft/45 p-10 text-center"
            >
              <span className="rounded-full bg-wired px-4 py-1 font-mono text-[16px] font-bold text-white">
                有線 · 導波
              </span>
              <h3 className="mt-5 flex min-h-[88px] items-center justify-center text-[38px] font-bold text-ink">
                光纖（Optical Fiber）
              </h3>
              <svg className="my-6" width="380" height="110" viewBox="0 0 380 110" fill="none">
                <rect x="20" y="24" width="340" height="62" rx="14" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3" />
                <polyline
                  points="32,55 95,30 175,80 255,30 335,66"
                  stroke="#2563EB"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
              <p className="text-[24px] text-muted">全反射將光限制在纖芯中長距離傳遞</p>
            </motion.div>

            {/* Wireless Optical */}
            <motion.div
              key={`s15-right-${replayKey}`}
              {...anim(0.2)}
              className="flex flex-col items-center rounded-3xl border-2 border-wireless bg-wirelessSoft/55 p-10 text-center"
            >
              <span className="rounded-full bg-wireless px-4 py-1 font-mono text-[16px] font-bold text-white">
                無線 · 自由空間
              </span>
              <h3 className="mt-5 flex min-h-[88px] items-center justify-center text-[34px] font-bold text-ink">
                Li-Fi（IEEE 802.11bb）／ Starlink 衛星雷射鏈路
              </h3>
              <svg className="my-6" width="380" height="110" viewBox="0 0 380 110" fill="none">
                {/* Indoor Li-Fi cone */}
                <circle cx="90" cy="24" r="10" fill="#EA580C" />
                <polygon points="90,34 45,92 135,92" fill="#EA580C" fillOpacity="0.16" />
                {/* Satellite laser link */}
                <rect x="210" y="34" width="24" height="16" rx="4" fill="#0F172A" />
                <rect x="314" y="34" width="24" height="16" rx="4" fill="#0F172A" />
                <line x1="234" y1="42" x2="314" y2="42" stroke="#EA580C" strokeWidth="4" strokeDasharray="6 5" />
                <text x="90" y="106" textAnchor="middle" fill="#64748B" fontSize="14" fontFamily="Inter, sans-serif">
                  Indoor Li-Fi
                </text>
                <text x="274" y="82" textAnchor="middle" fill="#64748B" fontSize="14" fontFamily="Inter, sans-serif">
                  Space Laser Link
                </text>
              </svg>
              <p className="text-[24px] text-muted">室內可見光／紅外線與太空雷射皆無實體線材</p>
            </motion.div>
          </div>
        </div>

        <div className="max-w-[1440px]">
          <div className="inline-flex items-center gap-3 rounded-xl border border-link/30 bg-linkSoft px-6 py-3">
            <span className="h-3 w-3 rounded-full bg-link" />
            <span className="text-[24px] font-bold text-link">背後用的是同一種光</span>
          </div>
        </div>
      </div>
    );
  }

  // S1-6
  return (
    <div className="flex h-full flex-col items-center justify-center px-[96px]">
      <div className="grid w-full max-w-[1480px] grid-cols-11 items-center gap-6">
        {/* Tin-can phone */}
        <motion.div
          key={`s16-left-${replayKey}`}
          {...anim(0)}
          className="col-span-4 flex flex-col items-center rounded-3xl border border-wired/30 bg-wiredSoft/45 p-10 text-center"
        >
          <svg width="260" height="140" viewBox="0 0 260 140" fill="none">
            <polygon points="34,42 74,48 74,92 34,98" fill="#FFFFFF" stroke="#2563EB" strokeWidth="4" />
            <polygon points="226,42 186,48 186,92 226,98" fill="#FFFFFF" stroke="#2563EB" strokeWidth="4" />
            <line x1="74" y1="70" x2="186" y2="70" stroke="#2563EB" strokeWidth="4" />
            <circle cx="130" cy="70" r="5" fill="#2563EB" />
          </svg>
          <span className="mt-4 rounded-full bg-wired/10 px-4 py-1 text-[18px] font-bold text-wired">
            有線通訊？
          </span>
          <h3 className="mt-3 text-[36px] font-bold text-ink">紙杯傳聲筒</h3>
        </motion.div>

        {/* Center Question */}
        <motion.div
          key={`s16-mid-${replayKey}`}
          {...anim(0.18)}
          className="col-span-3 flex flex-col items-center text-center"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-link bg-linkSoft font-mono text-[26px] font-bold text-link">
            ?
          </div>
          <p className="mt-6 text-[32px] font-bold leading-snug text-ink">
            它們之間真的存在
            <br />
            <span className="text-link">明顯的界線</span>嗎？
          </p>
        </motion.div>

        {/* Face-to-face talking */}
        <motion.div
          key={`s16-right-${replayKey}`}
          {...anim(0.1)}
          className="col-span-4 flex flex-col items-center rounded-3xl border border-wireless/30 bg-wirelessSoft/55 p-10 text-center"
        >
          <svg width="260" height="140" viewBox="0 0 260 140" fill="none">
            <circle cx="64" cy="54" r="18" fill="#FFFFFF" stroke="#EA580C" strokeWidth="4" />
            <path d="M36 106 C36 86, 92 86, 92 106" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" fill="#FFFFFF" />
            <circle cx="196" cy="54" r="18" fill="#FFFFFF" stroke="#EA580C" strokeWidth="4" />
            <path d="M168 106 C168 86, 224 86, 224 106" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" fill="#FFFFFF" />
            <path d="M104 54 C114 62, 114 78, 104 86" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M120 44 C134 58, 134 82, 120 96" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.65" />
            <path d="M136 36 C154 54, 154 86, 136 104" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.35" />
          </svg>
          <span className="mt-4 rounded-full bg-wireless/10 px-4 py-1 text-[18px] font-bold text-wireless">
            無線通訊？
          </span>
          <h3 className="mt-3 text-[36px] font-bold text-ink">面對面講話</h3>
        </motion.div>
      </div>
    </div>
  );
};
