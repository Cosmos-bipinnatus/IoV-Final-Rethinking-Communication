import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { StepId } from '../data/steps';

interface SceneProps {
  stepId: StepId;
  replayKey: number;
  isPrintMode?: boolean;
  p2Choice?: 'wireless' | 'wired' | null;
  onP2Select?: (choice: 'wireless' | 'wired') => void;
  onAdvanceNext?: () => void;
}

export const Scene1Intro: React.FC<SceneProps> = ({
  stepId,
  replayKey,
  isPrintMode = false,
  p2Choice = null,
  onP2Select,
  onAdvanceNext,
}) => {
  const autoAdvanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
    };
  }, [stepId, replayKey]);

  const handleP2Click = (e: React.MouseEvent, choice: 'wireless' | 'wired') => {
    e.stopPropagation();
    if (isPrintMode || !onP2Select) return;
    onP2Select(choice);
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
    }
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      autoAdvanceTimerRef.current = null;
      onAdvanceNext?.();
    }, 650);
  };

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
          className="font-mono text-[22px] font-semibold uppercase tracking-[0.24em] text-link"
        >
          Rethinking the Essence of Communication
        </motion.p>

        <motion.h1
          key={`s11-title-${replayKey}`}
          {...anim(0.08)}
          className="mt-7 text-[84px] font-bold tracking-tight text-ink"
        >
          重新思考通訊的本質
        </motion.h1>

        {/* Divider with central 120px space reserved for ProtagonistStage at (960, 586) */}
        <motion.div
          key={`s11-bar-${replayKey}`}
          initial={isPrintMode ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.2 }}
          className="mt-16 flex items-center gap-16"
        >
          <span className="h-[4px] w-44 rounded-full bg-wired/45" />
          <span className="w-14" aria-hidden="true" />
          <span className="h-[4px] w-44 rounded-full bg-wireless/45" />
        </motion.div>

        <motion.p
          key={`s11-sub-${replayKey}`}
          {...anim(0.28)}
          className="mt-14 text-[28px] font-medium text-muted"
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
          className="rounded-full border border-link/30 bg-linkSoft px-6 py-1.5 font-mono text-[20px] font-semibold text-link"
        >
          Question 01
        </motion.span>

        <motion.h2
          key={`s12-title-${replayKey}`}
          {...anim(0.08)}
          className="mt-6 text-center text-[64px] font-bold text-ink"
        >
          傳一則 LINE Message，算無線通訊嗎？
        </motion.h2>

        <motion.div
          key={`s12-phone-${replayKey}`}
          {...anim(0.16)}
          className="mt-10 flex items-center justify-center"
        >
          <svg width="360" height="246" viewBox="0 0 360 246" fill="none">
            <rect
              x="102"
              y="18"
              width="124"
              height="204"
              rx="22"
              fill="#F8FAFC"
              stroke="#0F172A"
              strokeWidth="4"
            />
            <rect
              x="116"
              y="44"
              width="96"
              height="146"
              rx="10"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="2"
            />
            <circle cx="164" cy="204" r="6" fill="#CBD5E1" />
            <motion.g
              initial={isPrintMode ? false : { scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.25 }}
            >
              <rect x="132" y="78" width="104" height="48" rx="12" fill="#0D9488" />
              <path d="M142 124 L132 138 L156 124 Z" fill="#0D9488" />
              <circle cx="162" cy="102" r="4.5" fill="#FFFFFF" />
              <circle cx="184" cy="102" r="4.5" fill="#FFFFFF" />
              <circle cx="206" cy="102" r="4.5" fill="#FFFFFF" />
            </motion.g>
            <motion.g
              initial={isPrintMode ? false : { opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.35 }}
            >
              <path d="M248 84 C262 96, 262 118, 248 130" stroke="#EA580C" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M266 68 C286 90, 286 124, 266 146" stroke="#EA580C" strokeWidth="4.5" strokeLinecap="round" strokeOpacity="0.65" />
              <path d="M284 52 C310 84, 310 130, 284 162" stroke="#EA580C" strokeWidth="4.5" strokeLinecap="round" strokeOpacity="0.35" />
            </motion.g>
          </svg>
        </motion.div>

        {/* Interactive Wired / Wireless Buttons */}
        <motion.div
          key={`s12-options-${replayKey}`}
          {...anim(0.22)}
          className="mt-10 flex items-center gap-10"
        >
          <button
            type="button"
            data-testid="p2-btn-wireless"
            aria-pressed={p2Choice === 'wireless'}
            onClick={(e) => handleP2Click(e, 'wireless')}
            className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 px-11 py-5 transition-all duration-200 hover:scale-[1.03] focus:outline-none focus-visible:ring-4 focus-visible:ring-wireless/30 ${
              p2Choice === 'wireless'
                ? 'border-wireless bg-wireless text-white shadow-md'
                : 'border-wireless bg-wirelessSoft text-wireless hover:bg-wireless/15'
            }`}
          >
            <span
              className={`h-4 w-4 rounded-full ${
                p2Choice === 'wireless' ? 'bg-white' : 'bg-wireless'
              }`}
            />
            <span className="text-[32px] font-bold">無線 Wireless</span>
          </button>

          <span className="font-mono text-[26px] font-medium text-muted">vs</span>

          <button
            type="button"
            data-testid="p2-btn-wired"
            aria-pressed={p2Choice === 'wired'}
            onClick={(e) => handleP2Click(e, 'wired')}
            className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 px-11 py-5 transition-all duration-200 hover:scale-[1.03] focus:outline-none focus-visible:ring-4 focus-visible:ring-wired/30 ${
              p2Choice === 'wired'
                ? 'border-wired bg-wired text-white shadow-md'
                : 'border-wired bg-wiredSoft text-wired hover:bg-wired/15'
            }`}
          >
            <span
              className={`h-4 w-4 rounded-full ${
                p2Choice === 'wired' ? 'bg-white' : 'bg-wired'
              }`}
            />
            <span className="text-[32px] font-bold">有線 Wired</span>
          </button>
        </motion.div>

        {/* Feedback Pill */}
        <div className="mt-7 flex h-[48px] items-center justify-center">
          {p2Choice && (
            <motion.div
              data-testid="p2-feedback"
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`rounded-full border px-6 py-2 text-[22px] font-bold shadow-sm ${
                p2Choice === 'wireless'
                  ? 'border-wireless/40 bg-wirelessSoft text-wireless'
                  : 'border-wired/40 bg-wiredSoft text-wired'
              }`}
            >
              {p2Choice === 'wireless'
                ? '直覺選它！真是全無線嗎？'
                : '很敏銳！拆開路徑看看'}
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  if (stepId === 'S1-3') {
    const nodes = [
      { label: '你的手機', sub: '無線端點', kind: 'wireless' as const, icon: 'phone' as const },
      { label: '本地 Wi-Fi / 基地台', sub: '最後一哩無線', kind: 'wireless' as const, icon: 'tower' as const },
      { label: '陸地光纖骨幹', sub: '長距離導波傳輸', kind: 'wired' as const, icon: 'fiber' as const },
      { label: '海底光纖電纜', sub: '跨洲主骨幹', kind: 'wired' as const, icon: 'subsea' as const },
      { label: '對方基地台 / Wi-Fi', sub: '接收端無線接入', kind: 'wireless' as const, icon: 'tower' as const },
      { label: '對方手機', sub: '無線端點', kind: 'wireless' as const, icon: 'phone' as const },
    ];

    const renderStationIcon = (icon: 'phone' | 'tower' | 'fiber' | 'subsea', stroke: string) => {
      switch (icon) {
        case 'phone':
          return (
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
              <rect x="16" y="7" width="24" height="42" rx="5" stroke={stroke} strokeWidth="3.2" fill="#FFFFFF" />
              <line x1="23" y1="42" x2="33" y2="42" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
              <path d="M44 18 C48 23, 48 31, 44 36" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          );
        case 'tower':
          return (
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
              <path d="M28 22 L19 46 H37 Z" stroke={stroke} strokeWidth="3" strokeLinejoin="round" fill="#FFFFFF" />
              <circle cx="28" cy="18" r="4" fill={stroke} />
              <path d="M16 14 C12 19, 12 27, 16 32" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
              <path d="M40 14 C44 19, 44 27, 40 32" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          );
        case 'fiber':
          return (
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
              <rect x="7" y="18" width="42" height="20" rx="6" stroke={stroke} strokeWidth="3" fill="#FFFFFF" />
              <polyline points="11,28 20,21 29,35 38,21 45,28" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          );
        case 'subsea':
          return (
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
              <path d="M7 18 Q17 12, 28 18 T49 18" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" fill="none" />
              <path d="M7 27 Q17 21, 28 27 T49 27" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeOpacity="0.65" fill="none" />
              <line x1="9" y1="40" x2="47" y2="40" stroke={stroke} strokeWidth="5.5" strokeLinecap="round" />
            </svg>
          );
      }
    };

    return (
      <div className="flex h-full flex-col justify-between px-[80px] pt-[74px] pb-[68px]">
        <div>
          <motion.span
            key={`s13-tag-${replayKey}`}
            {...anim(0)}
            className="inline-block rounded-full border border-link/30 bg-linkSoft px-5 py-1.5 font-mono text-[18px] font-semibold text-link"
          >
            Answer 01 · 真實路徑拆解
          </motion.span>
          <motion.h2
            key={`s13-h2-${replayKey}`}
            {...anim(0.06)}
            className="mt-4 text-[54px] font-bold text-ink"
          >
            只有頭尾兩小段是無線，中間幾乎全是有線
          </motion.h2>
        </div>

        {/* C1 Symmetric 6-Station Path (1:1 SVG coordinate aspect ratio, no stretch!) */}
        <div className="relative my-auto rounded-3xl border border-border bg-surface px-10 py-14">
          <div className="relative flex items-start justify-between gap-2">
            {/* True 1:1 Track SVG */}
            <svg
              className="pointer-events-none absolute left-[110px] top-[40px] h-[44px] w-[1460px]"
              viewBox="0 0 1460 44"
              fill="none"
            >
              {/* Segment 1: Phone -> Local AP (Wireless) */}
              <line x1="0" y1="22" x2="292" y2="22" stroke="#EA580C" strokeWidth="5" strokeDasharray="10 8" />
              {/* Segment 2: Local AP -> Land Fiber (Wired transition) */}
              <line x1="292" y1="22" x2="584" y2="22" stroke="#2563EB" strokeWidth="7" />
              {/* Segment 3: Land Fiber -> Subsea Cable (Wired backbone) */}
              <line x1="584" y1="22" x2="876" y2="22" stroke="#2563EB" strokeWidth="9" />
              {/* Segment 4: Subsea Cable -> Remote AP (Wired backbone) */}
              <line x1="876" y1="22" x2="1168" y2="22" stroke="#2563EB" strokeWidth="7" />
              {/* Segment 5: Remote AP -> Remote Phone (Wireless) */}
              <line x1="1168" y1="22" x2="1460" y2="22" stroke="#EA580C" strokeWidth="5" strokeDasharray="10 8" />
            </svg>

            {nodes.map((node, idx) => {
              const isWired = node.kind === 'wired';
              const stroke = isWired ? '#2563EB' : '#EA580C';
              return (
                <motion.div
                  key={`${node.label}-${replayKey}`}
                  initial={isPrintMode ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.1 * idx }}
                  className="relative z-10 flex w-[236px] flex-col items-center text-center"
                >
                  <div
                    className={`flex h-[120px] w-[120px] flex-col items-center justify-center rounded-2xl border-2 bg-white shadow-sm ${
                      isWired ? 'border-wired' : 'border-wireless'
                    }`}
                  >
                    {renderStationIcon(node.icon, stroke)}
                    <span
                      className={`mt-1 font-mono text-[14px] font-bold ${
                        isWired ? 'text-wired' : 'text-wireless'
                      }`}
                    >
                      {isWired ? '有線' : '無線'}
                    </span>
                  </div>
                  <span className="mt-5 text-[24px] font-bold leading-snug text-ink">{node.label}</span>
                  <span
                    className={`mt-1.5 text-[18px] font-semibold ${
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
          <div className="mt-14">
            <div className="mb-3 flex items-center justify-between text-[20px] font-semibold">
              <span className="text-wireless">頭段無線</span>
              <span className="text-wired">骨幹有線（陸地光纖＋海底電纜）佔絕大多數距離</span>
              <span className="text-wireless">尾段無線</span>
            </div>
            <div className="flex h-6 w-full overflow-hidden rounded-full bg-border">
              <div className="h-full w-[8%] bg-wireless" />
              <motion.div
                key={`s13-prop-${replayKey}`}
                initial={isPrintMode ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, delay: 0.15 }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-[84%] bg-wired"
              />
              <div className="h-full w-[8%] bg-wireless" />
            </div>
          </div>
        </div>

        <div>
          <p className="text-[20px] font-medium text-slate-600">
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
          className="rounded-full border border-link/30 bg-linkSoft px-6 py-1.5 font-mono text-[20px] font-semibold text-link"
        >
          Question 02
        </motion.span>

        <motion.h2
          key={`s14-title-${replayKey}`}
          {...anim(0.08)}
          className="mt-7 text-center text-[66px] font-bold tracking-tight text-ink"
        >
          「光通訊」算是有線，還是無線？
        </motion.h2>

        <div className="mt-16 flex w-full max-w-[1260px] items-center justify-center">
          <svg width="1200" height="160" viewBox="0 0 1200 160" fill="none">
            <rect x="60" y="60" width="1080" height="40" rx="20" fill="#F0FDFA" />
            <motion.line
              key={`s14-beam-${replayKey}`}
              x1="84"
              y1="80"
              x2="1120"
              y2="80"
              stroke="#0D9488"
              strokeWidth="9"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              initial={isPrintMode ? false : { strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
            {!isPrintMode && (
              <motion.line
                key={`s14-flow-${replayKey}`}
                x1="84"
                y1="80"
                x2="1120"
                y2="80"
                stroke="#FFFFFF"
                strokeOpacity="0.65"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="24 36"
                initial={{ opacity: 0, strokeDashoffset: 0 }}
                animate={{ opacity: 1, strokeDashoffset: -60 }}
                transition={{
                  opacity: { duration: 0.35, delay: 0.75 },
                  strokeDashoffset: { duration: 0.9, repeat: Infinity, ease: 'linear' },
                }}
              />
            )}
            <circle cx="84" cy="80" r="16" fill="#0D9488" />
            <motion.circle
              key={`s14-pulse-${replayKey}`}
              cx={0}
              cy={80}
              r="12"
              fill="#FFFFFF"
              stroke="#0D9488"
              strokeWidth="5"
              initial={isPrintMode ? { x: 1120, opacity: 1 } : { x: 110, opacity: 0 }}
              animate={
                isPrintMode ? { x: 1120, opacity: 1 } : { x: [110, 1120], opacity: [0, 1, 1, 0] }
              }
              transition={{ duration: 1.8, delay: 0.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            {!isPrintMode && (
              <motion.circle
                key={`s14-pulse-2-${replayKey}`}
                cx={0}
                cy={80}
                r="7"
                fill="#FFFFFF"
                stroke="#0D9488"
                strokeWidth="3.5"
                initial={{ x: 110, opacity: 0 }}
                animate={{ x: [110, 1120], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.8, delay: 1.1, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
          </svg>
        </div>

        <motion.p
          key={`s14-hint-${replayKey}`}
          {...anim(0.28)}
          className="mt-8 font-mono text-[24px] font-semibold tracking-wider text-slate-600"
        >
          Optical Communication
        </motion.p>
      </div>
    );
  }

  if (stepId === 'S1-5') {
    return (
      <div className="flex h-full flex-col justify-between px-[80px] pt-[74px] pb-[72px]">
        <div className="text-center">
          <motion.span
            key={`s15-tag-${replayKey}`}
            {...anim(0)}
            className="inline-block rounded-full border border-link/30 bg-linkSoft px-5 py-1.5 font-mono text-[18px] font-semibold text-link"
          >
            Answer 02 · 一分為二的形式
          </motion.span>
          <motion.h2
            key={`s15-h2-${replayKey}`}
            {...anim(0.06)}
            className="mt-4 text-[54px] font-bold text-ink"
          >
            有線與無線，背後用的是同一種光
          </motion.h2>
        </div>

        {/* Bifurcation SVG + Dual Horizontally Aligned Cards */}
        <div className="my-auto flex flex-col items-center">
          <svg width="960" height="96" viewBox="0 0 960 96" fill="none">
            <motion.path
              key={`s15-left-path-${replayKey}`}
              d="M480 28 C480 64, 240 46, 240 92"
              stroke="#2563EB"
              strokeWidth="4.5"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              initial={isPrintMode ? false : { strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.6 }}
            />
            <motion.path
              key={`s15-right-path-${replayKey}`}
              d="M480 28 C480 64, 720 46, 720 92"
              stroke="#EA580C"
              strokeWidth="4.5"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              initial={isPrintMode ? false : { strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.6 }}
            />
          </svg>

          <div className="grid w-full max-w-[1620px] grid-cols-2 gap-12">
            {/* Wired Fiber */}
            <motion.div
              key={`s15-left-${replayKey}`}
              {...anim(0.14)}
              className="flex flex-col items-center rounded-3xl border-2 border-wired bg-wiredSoft/45 p-11 text-center"
            >
              <span className="rounded-full bg-wired px-5 py-1.5 font-mono text-[18px] font-bold text-white">
                有線 · 導波
              </span>
              <h3 className="mt-6 flex h-[100px] items-center justify-center text-[42px] font-bold text-ink">
                光纖（Optical Fiber）
              </h3>
              <svg className="my-6" width="440" height="132" viewBox="0 0 440 132" fill="none">
                <rect x="20" y="24" width="400" height="72" rx="16" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3.5" />
                <polyline
                  points="36,60 110,32 198,88 286,32 374,80 406,60"
                  stroke="#2563EB"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
              <p className="text-[26px] font-medium text-slate-700">全反射將光限制在纖芯中長距離傳遞</p>
            </motion.div>

            {/* Wireless Optical */}
            <motion.div
              key={`s15-right-${replayKey}`}
              {...anim(0.2)}
              className="flex flex-col items-center rounded-3xl border-2 border-wireless bg-wirelessSoft/55 p-11 text-center"
            >
              <span className="rounded-full bg-wireless px-5 py-1.5 font-mono text-[18px] font-bold text-white">
                無線 · 自由空間
              </span>
              <h3 className="mt-6 flex h-[100px] items-center justify-center text-[36px] font-bold leading-snug text-ink">
                <span>
                  Li-Fi（IEEE 802.11bb）／
                  <br />
                  Starlink 衛星雷射鏈路
                </span>
              </h3>
              <svg className="my-6" width="440" height="132" viewBox="0 0 440 132" fill="none">
                <circle cx="105" cy="24" r="11" fill="#EA580C" />
                <polygon points="105,36 52,98 158,98" fill="#EA580C" fillOpacity="0.18" />
                <rect x="242" y="38" width="28" height="18" rx="4" fill="#0F172A" />
                <rect x="368" y="38" width="28" height="18" rx="4" fill="#0F172A" />
                <line x1="270" y1="47" x2="368" y2="47" stroke="#EA580C" strokeWidth="4.5" strokeDasharray="7 5" />
                <text x="105" y="122" textAnchor="middle" fill="#475569" fontSize="17" fontWeight="600" fontFamily="Inter, sans-serif">
                  Indoor Li-Fi
                </text>
                <text x="319" y="92" textAnchor="middle" fill="#475569" fontSize="17" fontWeight="600" fontFamily="Inter, sans-serif">
                  Space Laser Link
                </text>
              </svg>
              <p className="text-[26px] font-medium text-slate-700">室內可見光／紅外線與太空雷射皆無實體線材</p>
            </motion.div>
          </div>
        </div>

        <div className="h-4" />
      </div>
    );
  }

  // S1-6
  return (
    <div className="flex h-full flex-col items-center justify-center px-[84px]">
      <div className="grid w-full max-w-[1640px] grid-cols-11 items-center gap-8">
        {/* Tin-can phone: Affirmative Wired Communication */}
        <motion.div
          key={`s16-left-${replayKey}`}
          {...anim(0)}
          className="col-span-4 flex flex-col items-center rounded-3xl border-2 border-wired/35 bg-wiredSoft/45 p-12 text-center"
        >
          <svg width="300" height="164" viewBox="0 0 300 164" fill="none">
            <polygon points="36,48 84,56 84,108 36,116" fill="#FFFFFF" stroke="#2563EB" strokeWidth="4.5" />
            <polygon points="264,48 216,56 216,108 264,116" fill="#FFFFFF" stroke="#2563EB" strokeWidth="4.5" />
            <line x1="84" y1="82" x2="216" y2="82" stroke="#2563EB" strokeWidth="4.5" />
            <circle cx="150" cy="82" r="6" fill="#2563EB" />
          </svg>
          <span className="mt-5 rounded-full bg-wired/15 px-5 py-1.5 text-[22px] font-bold text-wired">
            有線通訊
          </span>
          <h3 className="mt-4 text-[42px] font-bold text-ink">紙杯傳聲筒</h3>
        </motion.div>

        {/* Center Question */}
        <motion.div
          key={`s16-mid-${replayKey}`}
          {...anim(0.18)}
          className="col-span-3 flex flex-col items-center pt-10 text-center"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-link bg-linkSoft font-mono text-[32px] font-bold text-link">
            ?
          </div>
          <p className="mt-8 text-[38px] font-bold leading-snug text-ink">
            它們之間真的存在
            <br />
            <span className="text-link">明顯的界線</span>嗎？
          </p>
        </motion.div>

        {/* Face-to-face talking */}
        <motion.div
          key={`s16-right-${replayKey}`}
          {...anim(0.1)}
          className="col-span-4 flex flex-col items-center rounded-3xl border-2 border-wireless/35 bg-wirelessSoft/55 p-12 text-center"
        >
          <svg width="300" height="164" viewBox="0 0 300 164" fill="none">
            <circle cx="72" cy="60" r="22" fill="#FFFFFF" stroke="#EA580C" strokeWidth="4.5" />
            <path d="M40 124 C40 98, 104 98, 104 124" stroke="#EA580C" strokeWidth="4.5" strokeLinecap="round" fill="#FFFFFF" />
            <circle cx="228" cy="60" r="22" fill="#FFFFFF" stroke="#EA580C" strokeWidth="4.5" />
            <path d="M196 124 C196 98, 260 98, 260 124" stroke="#EA580C" strokeWidth="4.5" strokeLinecap="round" fill="#FFFFFF" />
            <path d="M122 60 C134 70, 134 90, 122 100" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
            <path d="M140 48 C156 64, 156 96, 140 112" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.65" />
            <path d="M158 38 C178 58, 178 102, 158 122" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.35" />
          </svg>
          <span className="mt-5 rounded-full bg-wireless/15 px-5 py-1.5 text-[22px] font-bold text-wireless">
            無線通訊？
          </span>
          <h3 className="mt-4 text-[42px] font-bold text-ink">面對面講話</h3>
        </motion.div>
      </div>
    </div>
  );
};
