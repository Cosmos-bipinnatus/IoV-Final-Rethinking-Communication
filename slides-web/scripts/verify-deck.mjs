import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const offlineHtml = path.join(rootDir, 'dist-offline', 'slides-offline.html');
const artifactsDir = path.join(rootDir, '..', '.verify-artifacts');

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

function findBrowser() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No Chromium/Chrome/Edge executable found on system.');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
};

function startStaticServer(dir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(dir, urlPath === '/' ? 'index.html' : urlPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(dir, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function getAllFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...getAllFiles(full));
    else out.push(full);
  }
  return out;
}

function assert(cond, msg, report) {
  if (!cond) {
    report.failures.push(msg);
    console.error(`[FAIL] ${msg}`);
  } else {
    report.passes.push(msg);
  }
}

async function main() {
  fs.mkdirSync(path.join(artifactsDir, '1080p'), { recursive: true });
  fs.mkdirSync(path.join(artifactsDir, '720p'), { recursive: true });

  const report = {
    bundle: {},
    passes: [],
    failures: [],
    consoleErrors: [],
    pageErrors: [],
    externalRequests: [],
    failedRequests: [],
    steps: {},
  };

  // 1. Bundle audit
  const distFiles = getAllFiles(distDir);
  const totalBytes = distFiles.reduce((acc, f) => acc + fs.statSync(f).size, 0);
  const woffTtfFiles = distFiles.filter((f) => /\.(woff|ttf)$/i.test(f));
  const offlineExists = fs.existsSync(offlineHtml);
  const offlineMB = offlineExists ? +(fs.statSync(offlineHtml).size / (1024 * 1024)).toFixed(2) : 0;

  report.bundle = {
    distFileCount: distFiles.length,
    distMB: +(totalBytes / (1024 * 1024)).toFixed(2),
    woffTtfCount: woffTtfFiles.length,
    offlineExists,
    offlineMB,
  };

  assert(woffTtfFiles.length === 0, `dist/ has 0 .woff/.ttf files (found ${woffTtfFiles.length})`, report);
  assert(report.bundle.distMB < 1.5, `dist/ total size < 1.5 MB (got ${report.bundle.distMB} MB)`, report);
  assert(offlineExists, 'dist-offline/slides-offline.html exists', report);

  const browserPath = findBrowser();
  const browser = await chromium.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  const { server, baseUrl } = await startStaticServer(distDir);

  try {
    // 2. 1920x1080 full 19-step walkthrough + interactive + geometry checks
    const ctx1080 = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const page = await ctx1080.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') report.consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      report.pageErrors.push(String(err));
    });
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith(baseUrl) && !url.startsWith('data:') && !url.startsWith('file:')) {
        report.externalRequests.push(url);
      }
    });
    page.on('requestfailed', (req) => {
      report.failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
    });

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    // Check pure canvas: no top header or bottom progress bar
    const hasProgress = await page.locator('[data-testid="progress-bar"]').count();
    assert(hasProgress === 0, 'Pure stage: progress bar removed', report);

    const stepIds = [
      'S1-1', 'S1-2', 'S1-3', 'S1-4', 'S1-5', 'S1-6',
      'S2-1', 'S2-2', 'S2-3',
      'S3-1', 'S3-2', 'S3-3', 'S3-4', 'S3-5',
      'S4-1', 'S4-2', 'S4-3',
      'S5-1', 'S5-2',
    ];

    for (let i = 0; i < stepIds.length; i++) {
      const id = stepIds[i];
      await page.evaluate((target) => window.__DECK__?.goTo(target), id);
      await page.waitForTimeout(1150);

      const deckInfo = await page.evaluate(() => ({
        id: window.__DECK__?.currentStepId,
        idx: window.__DECK__?.stepIndex,
        subStep: window.__DECK__?.subStep,
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        scrollH: document.documentElement.scrollHeight,
        innerH: window.innerHeight,
      }));

      assert(deckInfo.id === id, `window.__DECK__ live getter reports ${id} (got ${deckInfo.id})`, report);
      assert(deckInfo.scrollW <= deckInfo.innerW && deckInfo.scrollH <= deckInfo.innerH, `${id} no viewport overflow`, report);

      const agentCount = await page.locator('[data-testid="pedagogical-agent"]').count();
      assert(agentCount === 1, `${id} ProtagonistStage mounted`, report);

      await page.screenshot({ path: path.join(artifactsDir, '1080p', `${String(i + 1).padStart(2, '0')}-${id}.png`) });
    }

    // Specific geometric & mathematical audits
    // P3 (S1-3) circle aspect ratio (in print mode or check SVG viewBox/nodes)
    await page.evaluate(() => window.__DECK__?.goTo('S1-3'));
    await page.waitForTimeout(500);
    const s13Stations = await page.locator('[data-testid="step-S1-3"] span:has-text("對方基地台")').count();
    assert(s13Stations === 1, 'S1-3 has symmetric 6th station (對方基地台 / Wi-Fi)', report);

    // P9 (S2-3) logarithmic X tick spacing + optical fiber coordinate
    await page.evaluate(() => window.__DECK__?.goTo('S2-3'));
    await page.waitForTimeout(600);
    const fiberCenterX = await page.locator('[data-testid="s23-tech-2"]').getAttribute('data-center-x');
    const fiberNum = Number(fiberCenterX);
    assert(fiberNum > 1390 && fiberNum < 1440, `S2-3 Optical Fiber center X at ~4.6 THz = ${fiberCenterX} (expected ~1421)`, report);

    // P11 (S3-2) I-diagram circle centers separation (no cat-eye collapse)
    await page.evaluate(() => window.__DECK__?.goTo('S3-2'));
    await page.waitForTimeout(500);
    const boxA = await page.locator('[data-testid="s32-circle-a"]').boundingBox();
    const boxB = await page.locator('[data-testid="s32-circle-b"]').boundingBox();
    const sep = boxA && boxB ? Math.abs((boxB.x + boxB.width / 2) - (boxA.x + boxA.width / 2)) : 0;
    const ratioA = boxA ? boxA.width / boxA.height : 0;
    assert(sep >= 130, `S3-2 I-diagram circles separated by ${sep.toFixed(1)}px (>= 130px)`, report);
    assert(Math.abs(ratioA - 1) < 0.03, `S3-2 Circle A is round (w/h = ${ratioA.toFixed(3)})`, report);

    // P2 (S1-2) clickable Wireless button feedback + auto-advance to S1-3
    await page.evaluate(() => window.__DECK__?.goTo('S1-2'));
    await page.waitForTimeout(450);
    await page.locator('[data-testid="p2-btn-wireless"]').click();
    await page.waitForTimeout(200);
    const fbCount = await page.locator('[data-testid="p2-feedback"]').count();
    assert(fbCount === 1, 'S1-2 clicking Wireless displays feedback badge', report);
    await page.waitForTimeout(700);
    const afterP2Click = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterP2Click === 'S1-3', `S1-2 auto-advances to S1-3 after click (got ${afterP2Click})`, report);

    // P12 (S3-3) 4 interactive Graph modes + non-collapsed node geometry
    await page.evaluate(() => window.__DECK__?.goTo('S3-3'));
    await page.waitForTimeout(550);
    const s33BoxA = await page.locator('[data-testid="s33-node-A"]').boundingBox();
    const s33BoxB = await page.locator('[data-testid="s33-node-B"]').boundingBox();
    const s33Dist = s33BoxA && s33BoxB ? Math.abs(s33BoxB.x - s33BoxA.x) : 0;
    assert(s33Dist >= 180, `S3-3 Graph nodes A & B properly separated (${s33Dist.toFixed(1)}px >= 180px)`, report);
    for (const mode of ['Vertex', 'Edge', 'Topology', 'Protocol']) {
      await page.locator(`[data-testid="graph-btn-${mode}"]`).click();
      await page.waitForTimeout(250);
      const pressed = await page.locator(`[data-testid="graph-btn-${mode}"]`).getAttribute('aria-pressed');
      const hintText = await page.locator('[data-testid="graph-mode-hint"]').textContent();
      assert(pressed === 'true' && Boolean(hintText?.trim()), `S3-3 ${mode} interactive mode toggles cleanly`, report);
    }
    await page.screenshot({ path: path.join(artifactsDir, '1080p', '12b-S3-3-Protocol.png') });

    // P16 (S4-2) MLP 3 interactive cards
    await page.evaluate(() => window.__DECK__?.goTo('S4-2'));
    await page.waitForTimeout(450);
    for (const phase of ['weight', 'activation', 'backprop']) {
      await page.locator(`[data-testid="mlp-card-${phase}"]`).click();
      await page.waitForTimeout(220);
    }
    await page.screenshot({ path: path.join(artifactsDir, '1080p', '16b-S4-2-backprop.png') });

    // P17 (S4-3) 2-Beat Zoom-out keyboard control
    await page.evaluate(() => window.__DECK__?.goTo('S4-3'));
    await page.waitForTimeout(450);
    const beat1Opacity = await page.locator('[data-testid="s43-outer-node-0"]').evaluate((el) => getComputedStyle(el).opacity);
    assert(Number(beat1Opacity) < 0.1, `S4-3 Beat 1 hides outer nodes before 2nd press (opacity=${beat1Opacity})`, report);
    await page.screenshot({ path: path.join(artifactsDir, '1080p', '17a-S4-3-beat1.png') });

    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(900);
    const beat2Info = await page.evaluate(() => ({
      id: window.__DECK__?.currentStepId,
      sub: window.__DECK__?.subStep,
    }));
    const beat2Opacity = await page.locator('[data-testid="s43-outer-node-0"]').evaluate((el) => getComputedStyle(el).opacity);
    assert(beat2Info.id === 'S4-3' && beat2Info.sub === 1 && Number(beat2Opacity) > 0.9, 'S4-3 Beat 2 triggers zoom-out on first ArrowRight', report);
    await page.screenshot({ path: path.join(artifactsDir, '1080p', '17b-S4-3-beat2.png') });

    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(450);
    const afterBeat2 = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterBeat2 === 'S5-1', `S4-3 second ArrowRight advances to S5-1 (got ${afterBeat2})`, report);

    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(600);
    const backToS43 = await page.evaluate(() => ({
      id: window.__DECK__?.currentStepId,
      sub: window.__DECK__?.subStep,
    }));
    assert(backToS43.id === 'S4-3' && backToS43.sub === 1, 'ArrowLeft from S5-1 returns cleanly to S4-3 Beat 2', report);

    // P19 (S5-2) QR URL single-line & DEPLOY_URL check
    await page.evaluate(() => window.__DECK__?.goTo('S5-2'));
    await page.waitForTimeout(550);
    const urlText = await page.locator('[data-testid="qr-deploy-url"]').textContent();
    const urlBox = await page.locator('[data-testid="qr-deploy-url"]').boundingBox();
    assert(urlText?.trim() === 'https://rethinking-communication.vercel.app', `S5-2 DEPLOY_URL intact (${urlText})`, report);
    assert(urlBox !== null && urlBox.height < 48, `S5-2 DEPLOY_URL fits on single line (height=${urlBox?.height?.toFixed(1)}px)`, report);

    // Empty hash reset check
    await page.evaluate(() => {
      window.location.hash = '';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    await page.waitForTimeout(300);
    const afterEmptyHash = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterEmptyHash === 'S1-1', `Empty hash resets cleanly to S1-1 (got ${afterEmptyHash})`, report);

    // 3. 1280x720 scaling check on key slides
    const ctx720 = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page720 = await ctx720.newPage();
    await page720.goto(`${baseUrl}#step=2-3`, { waitUntil: 'networkidle' });
    await page720.evaluate(() => document.fonts.ready);
    await page720.waitForTimeout(500);
    await page720.screenshot({ path: path.join(artifactsDir, '720p', '09-S2-3.png') });
    await page720.evaluate(() => window.__DECK__?.goTo('S4-2'));
    await page720.waitForTimeout(1900);
    await page720.screenshot({ path: path.join(artifactsDir, '720p', '16-S4-2.png') });
    await page720.evaluate(() => window.__DECK__?.goTo('S5-2'));
    await page720.waitForTimeout(550);
    await page720.screenshot({ path: path.join(artifactsDir, '720p', '19-S5-2.png') });

    // 4. Print mode (?print=1) check
    const printPage = await ctx1080.newPage();
    await printPage.goto(`${baseUrl}?print=1`, { waitUntil: 'networkidle' });
    await printPage.evaluate(() => document.fonts.ready);
    await printPage.waitForTimeout(500);
    const printSlideCount = await printPage.locator('.print-slide-page').count();
    const printToolbarCount = await printPage.locator('[data-testid="print-toolbar"]').count();
    const printOverflow = await printPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert(printSlideCount === 19, `?print=1 renders all 19 slides (got ${printSlideCount})`, report);
    assert(printToolbarCount === 1, '?print=1 renders print:hidden toolbar', report);
    assert(!printOverflow, '?print=1 has zero horizontal overflow', report);

    // 5. Offline single-HTML (file://) check
    const fileUrl = pathToFileURL(offlineHtml).href;
    const offlinePage = await ctx1080.newPage();
    const offlineErrors = [];
    offlinePage.on('console', (m) => { if (m.type() === 'error') offlineErrors.push(m.text()); });
    offlinePage.on('pageerror', (e) => offlineErrors.push(String(e)));
    await offlinePage.goto(fileUrl, { waitUntil: 'load' });
    await offlinePage.evaluate(() => document.fonts.ready);
    await offlinePage.waitForTimeout(450);
    await offlinePage.keyboard.press('ArrowRight');
    await offlinePage.waitForTimeout(350);
    const offlineStep = await offlinePage.evaluate(() => window.__DECK__?.currentStepId);
    assert(offlineStep === 'S1-2' && offlineErrors.length === 0, `Offline file:// slides-offline.html runs cleanly with 0 errors (step=${offlineStep})`, report);
  } finally {
    await browser.close();
    server.close();
  }

  assert(report.consoleErrors.length === 0, `0 console errors (got ${report.consoleErrors.length})`, report);
  assert(report.pageErrors.length === 0, `0 page errors (got ${report.pageErrors.length})`, report);
  assert(report.externalRequests.length === 0, `0 external requests (got ${report.externalRequests.length})`, report);
  assert(report.failedRequests.length === 0, `0 failed requests (got ${report.failedRequests.length})`, report);

  fs.writeFileSync(path.join(artifactsDir, 'verify-report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log('\n=== VERIFY SUMMARY ===');
  console.log('Bundle:', JSON.stringify(report.bundle));
  console.log(`Passes: ${report.passes.length}, Failures: ${report.failures.length}`);
  if (report.failures.length > 0) {
    console.error('Failures:', report.failures);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
