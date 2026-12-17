import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

function collectCodepoints(): Set<number> {
  const cps = new Set<number>();

  // Base ranges: ASCII + essential punctuation/math symbols actually used in slides
  const baseRanges: Array<[number, number]> = [
    [0x0020, 0x007e],
    [0x00a0, 0x00ff],
  ];
  for (const [start, end] of baseRanges) {
    for (let cp = start; cp <= end; cp++) cps.add(cp);
  }

  const addText = (text: string) => {
    for (const ch of text) {
      const cp = ch.codePointAt(0);
      if (cp !== undefined) cps.add(cp);
    }
  };

  // Extra UI/math punctuation & Greek symbols just in case
  addText('·—–…「」『』（）【】《》：；，。、？！｜×−→←↑↓↔≥≤≠∅∩∈∞σ∇ρεμ∂');

  const scanDir = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name.startsWith('dist')) continue;
        scanDir(full);
      } else if (/\.(ts|tsx|js|jsx|html|css)$/i.test(entry.name)) {
        addText(fs.readFileSync(full, 'utf8'));
      }
    }
  };

  scanDir(path.resolve(__dirname, 'src'));
  const indexHtml = path.resolve(__dirname, 'index.html');
  if (fs.existsSync(indexHtml)) addText(fs.readFileSync(indexHtml, 'utf8'));

  return cps;
}

function parseUnicodeRangeOverlap(rangeSpec: string, cps: Set<number>): boolean {
  const tokens = rangeSpec.split(',');
  for (const raw of tokens) {
    const token = raw.trim().toUpperCase();
    if (!token.startsWith('U+')) continue;
    const body = token.slice(2);
    if (body.includes('-')) {
      const [aStr, bStr] = body.split('-');
      const start = Number.parseInt(aStr, 16);
      const end = Number.parseInt(bStr, 16);
      if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
      for (const cp of cps) {
        if (cp >= start && cp <= end) return true;
      }
    } else if (body.includes('?')) {
      const minVal = Number.parseInt(body.replace(/\?/g, '0'), 16);
      const maxVal = Number.parseInt(body.replace(/\?/g, 'F'), 16);
      for (const cp of cps) {
        if (cp >= minVal && cp <= maxVal) return true;
      }
    } else {
      const cp = Number.parseInt(body, 16);
      if (cps.has(cp)) return true;
    }
  }
  return false;
}

function slimFontsPlugin(): Plugin {
  const cps = collectCodepoints();

  return {
    name: 'slim-fonts-woff2',
    enforce: 'pre',
    transform(code, id) {
      const normId = id.replace(/\\/g, '/').split('?')[0];

      if (normId.includes('node_modules/katex/dist/katex.min.css')) {
        // Keep only woff2 sources and drop unused font families (Fraktur, Script, Typewriter, SansSerif)
        let slimmed = code.replace(
          /,url\(fonts\/[^)]+\.woff\)\s*format\("woff"\),url\(fonts\/[^)]+\.ttf\)\s*format\("truetype"\)/g,
          '',
        );
        slimmed = slimmed.replace(
          /@font-face\{[^}]*KaTeX_(?:Fraktur|Script|Typewriter|SansSerif)[^}]*\}/g,
          '',
        );
        return { code: slimmed, map: null };
      }

      if (normId.includes('node_modules/@fontsource/')) {
        const isNoto = normId.includes('@fontsource/noto-sans-tc/');
        const isLatinFont =
          normId.includes('@fontsource/inter/') || normId.includes('@fontsource/jetbrains-mono/');
        if (!isNoto && !isLatinFont) return null;

        const blockRegex = /(\/\*[^*]*\*\/\s*)?@font-face\s*\{[^}]*\}/g;
        const keptBlocks: string[] = [];
        let match: RegExpExecArray | null;

        while ((match = blockRegex.exec(code)) !== null) {
          const block = match[0];
          if (isLatinFont) {
            const comment = (match[1] || '').toLowerCase();
            if (!/-(latin)-\d+/.test(comment)) {
              continue;
            }
          } else if (isNoto) {
            const rangeMatch = block.match(/unicode-range:\s*([^;]+);/i);
            if (!rangeMatch || !parseUnicodeRangeOverlap(rangeMatch[1], cps)) {
              continue;
            }
          }

          // Strip legacy .woff fallback so only .woff2 is bundled
          const woff2Only = block.replace(
            /,\s*url\([^)]+\.woff\)\s*format\(['"]woff['"]\)/g,
            '',
          );
          keptBlocks.push(woff2Only);
        }

        return { code: keptBlocks.join('\n'), map: null };
      }

      return null;
    },
  };
}

function offlineFileCompatPlugin(): Plugin {
  return {
    name: 'offline-file-compat',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        .replace(
          /<script type="module" crossorigin src="([^"]+)"><\/script>/g,
          '<script defer src="$1"></script>',
        )
        .replace(
          /<link rel="stylesheet" crossorigin href="([^"]+)">/g,
          '<link rel="stylesheet" href="$1">',
        );
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [slimFontsPlugin(), react(), offlineFileCompatPlugin()],
  build: {
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        name: 'SlidesDeckApp',
        inlineDynamicImports: true,
      },
    },
  },
});
