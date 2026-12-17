import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'dist-offline');
const outFile = path.join(outDir, 'slides-offline.html');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('Error: dist/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

let html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

// Inline CSS and embed every .woff2 asset referenced inside CSS as data:font/woff2;base64
html = html.replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/gi, (_m, href) => {
  const cleanHref = href.replace(/^\.\//, '').replace(/^\//, '');
  const cssPath = path.join(distDir, cleanHref);
  let css = fs.readFileSync(cssPath, 'utf8');
  const cssDir = path.dirname(cssPath);

  css = css.replace(/url\((['"]?)([^)'"]+\.woff2)\1\)/gi, (_u, _q, relUrl) => {
    const cleanRel = relUrl.replace(/^\.\//, '');
    // Vite outputs css in assets/ and fonts in assets/ or relative to dist/
    const candidate1 = path.resolve(cssDir, cleanRel);
    const candidate2 = path.resolve(distDir, cleanRel);
    const fontPath = fs.existsSync(candidate1) ? candidate1 : candidate2;
    if (!fs.existsSync(fontPath)) {
      throw new Error(`Missing woff2 font asset during offline inline: ${relUrl}`);
    }
    const b64 = fs.readFileSync(fontPath).toString('base64');
    return `url("data:font/woff2;base64,${b64}")`;
  });

  return `<style>\n${css}\n</style>`;
});

// Inline IIFE JS safely at end of <body> so #root exists when inline script executes
const inlinedScripts = [];
html = html.replace(/<script\s+defer\s+src="([^"]+)"\s*><\/script>/gi, (_m, src) => {
  const cleanSrc = src.replace(/^\.\//, '').replace(/^\//, '');
  const jsPath = path.join(distDir, cleanSrc);
  const js = fs.readFileSync(jsPath, 'utf8').replace(/<\/script/gi, '<\\/script');
  inlinedScripts.push(`<script>\n${js}\n</script>`);
  return '';
});

if (inlinedScripts.length > 0) {
  html = html.replace(/<\/body>/i, () => `${inlinedScripts.join('\n')}\n</body>`);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, html, 'utf8');

const sizeMB = (fs.statSync(outFile).size / (1024 * 1024)).toFixed(2);
console.log(`Generated standalone offline deck: ${outFile} (${sizeMB} MB)`);
