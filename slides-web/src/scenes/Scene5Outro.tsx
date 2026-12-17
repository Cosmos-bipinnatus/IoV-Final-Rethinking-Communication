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
        style: 'border-link/25 bg-linkSoft/55 text-ink',
        badge: 'bg-link/15 text-link',
      },
      {
        num: '02',
        text: '只要兩件事物產生交集 → 彼此之間就建立了連結',
        style: 'border-link/45 bg-linkSoft text-ink',
        badge: 'bg-link/25 text-link',
      },
      {
        num: '03',
        text: '用這樣的視角觀察與思考 → 跨越單純的規格與工具，在萬物之間開啟更多原本不存在的可能',
        style: 'border-link bg-link text-white shadow-sm',
        badge: 'bg-white/20 text-white',
      },
    ];

    return (
      <div className="flex h-full flex-col justify-between px-[96px] pt-[128px] pb-[128px]">
        <div className="text-center">
          <motion.p
            key={`s51-sub-${replayKey}`}
            {...anim(0)}
            className="text-[24px] font-medium text-muted"
          >
            每個人心裡，或許都會有屬於自己的答案
          </motion.p>
          <motion.h2
            key={`s51-h2-${replayKey}`}
            {...anim(0.08)}
            className="mt-3 text-[54px] font-bold text-ink"
          >
            重新思考通訊的本質
          </motion.h2>
        </div>

        <div className="mx-auto my-auto flex w-full max-w-[1460px] flex-col gap-6">
          {tiers.map((tier, idx) => (
            <motion.div
              key={`${tier.num}-${replayKey}`}
              {...anim(0.16 + idx * 0.14)}
              className={`flex items-center gap-6 rounded-2xl border-2 px-9 py-7 ${tier.style}`}
            >
              <span
                className={`rounded-xl px-4 py-1.5 font-mono text-[20px] font-bold ${tier.badge}`}
              >
                {tier.num}
              </span>
              <p className="text-[29px] font-bold leading-snug">{tier.text}</p>
            </motion.div>
          ))}
        </div>

        <div className="h-6" />
      </div>
    );
  }

  // S5-2: Two-column Finale with C6 local QR Code Card
  return (
    <div className="flex h-full items-center justify-between px-[96px] pt-[100px] pb-[130px]">
      <div className="grid w-full grid-cols-12 items-center gap-14">
        {/* Left Column ~65% */}
        <motion.div
          key={`s52-left-${replayKey}`}
          {...anim(0)}
          className="col-span-8 flex flex-col justify-center pr-6"
        >
          <span className="inline-block w-fit rounded-full border border-link/30 bg-linkSoft px-4 py-1.5 font-mono text-[16px] font-semibold text-link">
            TO FUTURE ENGINEERS
          </span>

          <h2 className="mt-8 text-[48px] font-bold leading-[1.42] tracking-tight text-ink">
            身為未來的工程師，我們有幸能為世界牽起這些交集——
            <span className="text-link">
              期許我們都能善用科技的力量，締造人們與世界更多的連結。
            </span>
          </h2>

          <div className="mt-12 flex items-center gap-5">
            <span className="h-[3px] w-16 rounded-full bg-link" />
            <p className="text-[36px] font-bold text-ink">謝謝大家</p>
          </div>
        </motion.div>

        {/* Right Column ~30% */}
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
