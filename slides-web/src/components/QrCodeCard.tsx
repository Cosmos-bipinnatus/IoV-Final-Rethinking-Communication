import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { DEPLOY_URL, IS_PLACEHOLDER_DEPLOY_URL } from '../config/site';

export const QrCodeCard: React.FC = () => {
  return (
    <div
      data-testid="qr-code-card"
      className="flex flex-col items-center rounded-3xl border border-border bg-surface p-8 text-center shadow-sm"
    >
      <div className="rounded-2xl border border-border bg-white p-5">
        <QRCodeSVG
          value={DEPLOY_URL}
          size={232}
          bgColor="#FFFFFF"
          fgColor="#0F172A"
          level="M"
        />
      </div>

      <p className="mt-5 text-[25px] font-bold text-ink">掃描開啟本互動簡報</p>

      {IS_PLACEHOLDER_DEPLOY_URL ? (
        <p className="mt-2 rounded-lg border border-border bg-white px-3 py-1.5 font-mono text-[14px] text-muted">
          部署後請更新 src/config/site.ts
        </p>
      ) : (
        <p
          data-testid="qr-deploy-url"
          className="mt-3 whitespace-nowrap rounded-lg border border-link/20 bg-white px-4 py-1.5 font-mono text-[15px] font-medium text-link"
        >
          {DEPLOY_URL}
        </p>
      )}
    </div>
  );
};
