import React from 'react';
import { motion } from 'framer-motion';
import type { StepId } from '../data/steps';
import { QrCodeCard } from '../components/QrCodeCard';

interface SceneProps {
  stepId: StepId;
  replayKey: number;
  isPrintMode?: boolean;
}

export const Scene5Outro: React.FC<SceneProps> = ({
  stepId,
  replayKey,
  isPrintMode = false,
}) => {
  const anim = (delay = 0, duration = 0.5) =>
    isPrintMode
      ? { initial: false as const, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration, delay, ease: 'easeOut' as const },
        };

  if (stepId === 'S5-1') {
    const tiers = [
      {
        num: '01',
        text: '不執著於形式 → 看見連結本身',
        style: 'border-link/30 bg-linkSoft/55 text-ink',
        badge: 'bg-link/15 text-link',
      },
      {
        num: '02',
        text: '只要兩件事物產生交集 → 彼此之間就建立了連結',
        style: 'border-link/50 bg-linkSoft text-ink',
        badge: 'bg-link/25 text-link',
      },
      {
        num: '03',
        text: '以觀察與思考跨越規格工具 → 開啟萬物間原本不存在的可能',
        style: 'border-link bg-link text-white shadow-sm',
        badge: 'bg-white/20 text-white',
      },
    ];

    return (
      <div className="flex h-full flex-col justify-between px-[88px] pt-[80px] pb-[76px]">
        <div className="text-center">
          <motion.p
            key={`s51-sub-${replayKey}`}
            {...anim(0)}
            className="text-[26px] font-medium text-slate-600"
          >
            每個人心裡，或許都會有屬於自己的答案
          </motion.p>
          <motion.h2
            key={`s51-h2-${replayKey}`}
            {...anim(0.08)}
            className="mt-4 text-[60px] font-bold text-ink"
          >
            重新思考通訊的本質
          </motion.h2>
        </div>

        <div className="mx-auto my-auto flex w-full max-w-[1580px] flex-col gap-7">
          {tiers.map((tier, idx) => (
            <motion.div
              key={`${tier.num}-${replayKey}`}
              {...anim(0.16 + idx * 0.14)}
              className={`flex items-center gap-7 rounded-2xl border-2 px-10 py-8 ${tier.style}`}
            >
              <span
                className={`rounded-xl px-5 py-2 font-mono text-[22px] font-bold ${tier.badge}`}
              >
                {tier.num}
              </span>
              <p className="text-[32px] font-bold leading-snug">{tier.text}</p>
            </motion.div>
          ))}
        </div>

        <div className="h-4" />
      </div>
    );
  }

  // S5-2: Two-column Finale with clean dash line-break and single-line QR URL
  return (
    <div className="flex h-full items-center justify-between px-[88px]">
      <div className="grid w-full grid-cols-12 items-center gap-12">
        {/* Left Column */}
        <motion.div
          key={`s52-left-${replayKey}`}
          {...anim(0)}
          className="col-span-8 flex flex-col justify-center pr-4"
        >
          <span className="inline-block w-fit rounded-full border border-link/30 bg-linkSoft px-5 py-1.5 font-mono text-[18px] font-semibold text-link">
            TO FUTURE ENGINEERS
          </span>

          <h2 className="mt-8 text-[50px] font-bold leading-[1.46] tracking-tight text-ink">
            <span className="block">身為未來的工程師，</span>
            <span className="block">我們有幸能為世界牽起這些交集——</span>
            <span className="mt-2 block text-link">
              期許我們都能善用科技的力量，
              <br />
              締造人們與世界更多的連結。
            </span>
          </h2>

          <div className="mt-12 flex items-center gap-5">
            <span className="h-[4px] w-16 rounded-full bg-link" />
            <p className="text-[40px] font-bold text-ink">謝謝大家</p>
          </div>
        </motion.div>

        {/* Right Column */}
        <motion.div
          key={`s52-right-${replayKey}`}
          {...anim(0.18)}
          className="col-span-4 flex justify-end"
        >
          <QrCodeCard />
        </motion.div>
      </div>
    </div>
  );
};
