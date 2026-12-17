import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distAssetsDir = path.join(rootDir, 'dist', 'assets');

function collectSubsetText() {
  const chars = new Set();

  for (let cp = 0x20; cp <= 0x7e; cp++) chars.add(String.fromCodePoint(cp));
  for (let cp = 0xa0; cp <= 0xff; cp++) chars.add(String.fromCodePoint(cp));
  for (const ch of '·—–…「」『』（）【】《》：；，。、？！｜×−→←↑↓↔≥≤≠∅∩∈∞σ∇ρεμ∂') {
    chars.add(ch);
  }

  const scanDir = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name.startsWith('dist')) continue;
        scanDir(full);
      } else if (/\.(ts|tsx|js|jsx|html|css)$/i.test(entry.name)) {
        const text = fs.readFileSync(full, 'utf8');
        for (const ch of text) chars.add(ch);
      }
    }
  };

  scanDir(path.join(rootDir, 'src'));
  const indexHtml = path.join(rootDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    for (const ch of fs.readFileSync(indexHtml, 'utf8')) chars.add(ch);
  }

  return Array.from(chars).join('');
}

async function main() {
  if (!fs.existsSync(distAssetsDir)) {
    console.error('dist/assets not found.');
    process.exit(1);
  }

  const subsetText = collectSubsetText();
  const files = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.woff2'));

  let savedBytes = 0;
  let subsetCount = 0;

  for (const file of files) {
    // Keep KaTeX fonts intact (math/PUA glyph mapping); subset Noto Sans TC, Inter, JetBrains Mono
    if (/^KaTeX_/i.test(file)) continue;

    const fullPath = path.join(distAssetsDir, file);
    const origBuf = fs.readFileSync(fullPath);
    try {
      const subBuf = await subsetFont(origBuf, subsetText, { targetFormat: 'woff2' });
      if (subBuf && subBuf.length > 0 && subBuf.length < origBuf.length) {
        fs.writeFileSync(fullPath, subBuf);
        savedBytes += origBuf.length - subBuf.length;
        subsetCount++;
      }
    } catch (err) {
      console.warn(`Warning: skipped subsetting ${file}: ${err?.message || err}`);
    }
  }

  const allDistFiles = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) walk(p);
      else allDistFiles.push(p);
    }
  };
  walk(path.join(rootDir, 'dist'));
  const totalBytes = allDistFiles.reduce((a, f) => a + fs.statSync(f).size, 0);

  console.log(
    `Subsetted ${subsetCount} .woff2 files (saved ${(savedBytes / 1024).toFixed(1)} KB). Total dist/: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

