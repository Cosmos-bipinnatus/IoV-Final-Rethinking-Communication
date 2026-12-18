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

    // Check pure canvas by default: dock hidden & script drawer closed
    const dockOpenAttr = await page.locator('[data-testid="bottom-dock"]').getAttribute('data-open');
    const drawerCountInit = await page.locator('[data-testid="script-drawer"]').count();
    assert(dockOpenAttr === 'false', `Pure stage: bottom-dock hidden by default (data-open=${dockOpenAttr})`, report);
    assert(drawerCountInit === 0, 'Pure stage: script-drawer closed by default', report);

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
    await page.keyboard.press('Space');
    await page.waitForTimeout(300);
    const afterMlpSpace = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterMlpSpace === 'S4-3', `Space after pointer-clicking S4-2 MLP card advances to S4-3 (got ${afterMlpSpace})`, report);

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

    // 2b. Bottom Dock tests (hover reveal, progress bar jump, step picker, timer, focus-vs-Space)
    await page.mouse.move(960, 1070);
    await page.waitForTimeout(250);
    const dockOpenedOnHover = await page.locator('[data-testid="bottom-dock"]').getAttribute('data-open');
    assert(dockOpenedOnHover === 'true', 'Bottom dock reveals when mouse hovers bottom edge', report);

    await page.locator('[data-testid="dock-pin"]').click();
    await page.locator('[data-testid="dock-progress-seg-S2-3"]').click();
    await page.waitForTimeout(300);
    const afterSegJump = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterSegJump === 'S2-3', `Dock progress segment jumps to S2-3 (got ${afterSegJump})`, report);

    // Focus-trap regression: click dock button then press Space -> should advance slide, NOT re-click button
    await page.locator('[data-testid="dock-step-picker-btn"]').click();
    await page.waitForTimeout(150);
    const pickerVisible = await page.locator('[data-testid="dock-step-picker"]').count();
    assert(pickerVisible === 1, 'Dock step picker popover opens', report);
    await page.locator('[data-testid="dock-picker-item-S1-1"]').click();
    await page.waitForTimeout(250);
    await page.locator('[data-testid="dock-timer-toggle"]').click();
    await page.waitForTimeout(1200);
    const timerText = await page.locator('[data-testid="dock-timer-display"]').textContent();
    assert(timerText !== '00:00', `Rehearsal timer increments cleanly (${timerText})`, report);

    await page.keyboard.press('Space');
    await page.waitForTimeout(250);
    const afterSpaceFromButton = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterSpaceFromButton === 'S1-2', `Space after dock click advances to S1-2 without re-triggering button (got ${afterSpaceFromButton})`, report);

    // 2c. Script Drawer tests (desktop right dock, zero overlap, S1-2 sync, all-mode scroll & wheel isolation)
    await page.keyboard.press('n');
    await page.waitForTimeout(350);
    const drawerBox = await page.locator('[data-testid="script-drawer"]').boundingBox();
    const stageBox = await page.locator('[data-testid="slide-stage"]').boundingBox();
    assert(drawerBox !== null && stageBox !== null, 'Desktop script drawer and slide stage both render', report);
    assert(
      drawerBox !== null && stageBox !== null && stageBox.x + stageBox.width <= drawerBox.x + 1,
      `Stage and right script drawer do not overlap (stageRight=${stageBox ? (stageBox.x + stageBox.width).toFixed(1) : '?'} <= drawerLeft=${drawerBox ? drawerBox.x.toFixed(1) : '?'})`,
      report,
    );
    const s12ScriptText = await page.locator('[data-testid="script-drawer-body"]').textContent();
    assert(
      Boolean(s12ScriptText) && !s12ScriptText.includes('覺得算無線的可以幫我舉個手'),
      'S1-2 script excludes struck-through hand-raise line',
      report,
    );
    await page.screenshot({ path: path.join(artifactsDir, '1080p', '20-desktop-dock-and-script.png') });

    await page.locator('[data-testid="script-mode-all"]').click();
    await page.waitForTimeout(250);
    const allCardsCount = await page.locator('[data-testid^="script-card-"]').count();
    assert(allCardsCount === 19, `Script drawer "全篇講稿" renders all 19 cards (got ${allCardsCount})`, report);

    // CDP font verification with all 19 script cards mounted
    const cdp = await ctx1080.newCDPSession(page);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const docNode = await cdp.send('DOM.getDocument', { depth: -1 });
    const rootIds = await cdp.send('DOM.querySelectorAll', {
      nodeId: docNode.root.nodeId,
      selector: '[data-testid="slide-stage"] *, [data-testid="script-drawer"] *',
    });
    const fallbackFonts = new Set();
    for (const nid of rootIds.nodeIds.slice(0, 400)) {
      try {
        const res = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: nid });
        for (const f of res.fonts || []) {
          if (!/Inter|Noto Sans TC|JetBrains Mono|KaTeX/i.test(f.familyName)) {
            fallbackFonts.add(f.familyName);
          }
        }
      } catch {
        // ignore detached/non-text nodes
      }
    }
    assert(
      fallbackFonts.size === 0,
      `0 system font fallbacks across stage + script drawer (found: ${Array.from(fallbackFonts).join(', ') || 'none'})`,
      report,
    );

    // Wheel inside script drawer must NOT advance slide
    const drawerBodyBox = await page.locator('[data-testid="script-drawer-body"]').boundingBox();
    if (drawerBodyBox) {
      await page.mouse.move(drawerBodyBox.x + drawerBodyBox.width / 2, drawerBodyBox.y + 80);
      await page.mouse.wheel(0, 220);
      await page.waitForTimeout(250);
    }
    const stepAfterDrawerWheel = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(stepAfterDrawerWheel === 'S1-2', `Wheel inside script drawer does not advance slide (got ${stepAfterDrawerWheel})`, report);

    // Close drawer, test Escape closes picker while pinned, then unpin
    await page.keyboard.press('n');
    await page.locator('[data-testid="dock-step-picker-btn"]').click();
    await page.waitForTimeout(150);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    const pickerAfterEsc = await page.locator('[data-testid="dock-step-picker"]').count();
    assert(pickerAfterEsc === 0, 'Escape closes dock-step-picker even when dock is pinned', report);
    await page.locator('[data-testid="dock-pin"]').click();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);

    // 2d. Mouse wheel navigation on stage + inertia burst guard + S4-3 2-beat wheel
    await page.evaluate(() => window.__DECK__?.goTo('S1-1'));
    await page.waitForTimeout(350);
    await page.mouse.move(960, 540);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(200);
    const afterWheelDown = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterWheelDown === 'S1-2', `Stage wheel down advances S1-1 -> S1-2 (got ${afterWheelDown})`, report);

    // Inertia burst: 8 rapid 60Hz wheel ticks within ~120ms should advance only 1 step
    await page.waitForTimeout(450);
    await page.evaluate(async () => {
      for (let k = 0; k < 8; k++) {
        window.dispatchEvent(new WheelEvent('wheel', { deltaY: 50, bubbles: true, cancelable: true }));
        await new Promise((r) => setTimeout(r, 16));
      }
    });
    await page.waitForTimeout(200);
    const afterBurst = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterBurst === 'S1-3', `Rapid trackpad inertia burst advances only 1 step to S1-3 (got ${afterBurst})`, report);

    // Wheel up reverses cleanly
    await page.waitForTimeout(450);
    await page.mouse.wheel(0, -120);
    await page.waitForTimeout(200);
    const afterWheelUp = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterWheelUp === 'S1-2', `Stage wheel up returns S1-3 -> S1-2 (got ${afterWheelUp})`, report);

    // Wheel on S4-3 advances Beat 1 -> Beat 2 -> S5-1
    await page.evaluate(() => window.__DECK__?.goTo('S4-3'));
    await page.waitForTimeout(450);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(250);
    const s43WheelBeat2 = await page.evaluate(() => ({ id: window.__DECK__?.currentStepId, sub: window.__DECK__?.subStep }));
    assert(s43WheelBeat2.id === 'S4-3' && s43WheelBeat2.sub === 1, `Wheel down on S4-3 triggers Beat 2 (id=${s43WheelBeat2.id}, sub=${s43WheelBeat2.sub})`, report);
    await page.waitForTimeout(450);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(250);
    const s43WheelNext = await page.evaluate(() => window.__DECK__?.currentStepId);
    assert(s43WheelNext === 'S5-1', `Second wheel down on S4-3 advances to S5-1 (got ${s43WheelNext})`, report);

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

    // 1280x720 dual-open dock + script drawer must not overlap
    await page720.keyboard.press('b');
    await page720.keyboard.press('n');
    await page720.waitForTimeout(350);
    const toolbar720 = await page720.locator('[data-testid="bottom-dock"] [role="toolbar"]').boundingBox();
    const drawer720 = await page720.locator('[data-testid="script-drawer"]').boundingBox();
    assert(
      toolbar720 !== null && drawer720 !== null && toolbar720.x + toolbar720.width <= drawer720.x + 1,
      `1280x720 dock toolbar does not overlap right script drawer (toolbarRight=${toolbar720 ? (toolbar720.x + toolbar720.width).toFixed(1) : '?'} <= drawerLeft=${drawer720 ? drawer720.x.toFixed(1) : '?'})`,
      report,
    );
    await page720.screenshot({ path: path.join(artifactsDir, '720p', '1280-dock-and-script.png') });

    // 3b. Mobile Portrait (390x844, touch) & Mobile Landscape (844x390, touch)
    const ctxMobilePortrait = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const mPage = await ctxMobilePortrait.newPage();
    mPage.on('console', (m) => { if (m.type() === 'error') report.consoleErrors.push(`[mobile] ${m.text()}`); });
    mPage.on('pageerror', (e) => report.pageErrors.push(`[mobile] ${String(e)}`));
    await mPage.goto(baseUrl, { waitUntil: 'networkidle' });
    await mPage.evaluate(() => document.fonts.ready);
    await mPage.waitForTimeout(450);

    const mOverflow = await mPage.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
      sh: document.documentElement.scrollHeight,
      ih: window.innerHeight,
    }));
    assert(mOverflow.sw <= mOverflow.iw && mOverflow.sh <= mOverflow.ih, `Mobile portrait 390x844 no overflow (${mOverflow.sw}x${mOverflow.sh})`, report);

    // Helper for synthetic touch swipe via pointer/touch dispatch
    const swipe = async (targetPage, x1, y1, x2, y2) => {
      await targetPage.evaluate(async ({ sx, sy, ex, ey }) => {
        const el = document.querySelector('[data-testid="stage-viewport"]');
        if (!el) return;
        const makeTouch = (x, y) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y, pageX: x, pageY: y });
        el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [makeTouch(sx, sy)], changedTouches: [makeTouch(sx, sy)] }));
        await new Promise((r) => setTimeout(r, 40));
        el.dispatchEvent(new TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: [makeTouch(ex, ey)], changedTouches: [makeTouch(ex, ey)] }));
        await new Promise((r) => setTimeout(r, 40));
        el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [makeTouch(ex, ey)] }));
      }, { sx: x1, sy: y1, ex: x2, ey: y2 });
    };

    // Swipe from right toward center -> next (S1-1 -> S1-2)
    await swipe(mPage, 360, 420, 170, 425);
    await mPage.waitForTimeout(300);
    const afterRightSwipe = await mPage.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterRightSwipe === 'S1-2', `Mobile right-to-center swipe advances S1-1 -> S1-2 (got ${afterRightSwipe})`, report);

    // Swipe from left toward center -> prev (S1-2 -> S1-1)
    await swipe(mPage, 20, 420, 210, 422);
    await mPage.waitForTimeout(350);
    const afterLeftSwipe = await mPage.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterLeftSwipe === 'S1-1', `Mobile left-to-center swipe returns S1-2 -> S1-1 (got ${afterLeftSwipe})`, report);

    // Edge tap on mobile still works
    await mPage.locator('[data-testid="edge-next"]').tap();
    await mPage.waitForTimeout(350);
    const afterEdgeTap = await mPage.evaluate(() => window.__DECK__?.currentStepId);
    assert(afterEdgeTap === 'S1-2', `Mobile edge-next tap advances S1-1 -> S1-2 (got ${afterEdgeTap})`, report);

    // Mobile trigger pill -> open dock -> open script drawer (top-bottom split)
    await mPage.locator('[data-testid="dock-trigger-pill"]').tap();
    await mPage.waitForTimeout(250);
    await mPage.locator('[data-testid="dock-script-toggle"]').tap();
    await mPage.waitForTimeout(350);
    const mLayout = await mPage.locator('[data-testid="script-drawer"]').getAttribute('data-layout');
    const mStageBox = await mPage.locator('[data-testid="slide-stage"]').boundingBox();
    const mDrawerBox = await mPage.locator('[data-testid="script-drawer"]').boundingBox();
    assert(mLayout === 'bottom', `Mobile portrait script drawer uses bottom split (got ${mLayout})`, report);
    assert(
      mStageBox !== null && mDrawerBox !== null && mStageBox.width >= 360 && mStageBox.y + mStageBox.height <= mDrawerBox.y + 1,
      `Mobile top-bottom split has full-width slide (${mStageBox?.width?.toFixed(0)}px) and zero overlap`,
      report,
    );
    await mPage.screenshot({ path: path.join(artifactsDir, '720p', 'mobile-portrait-split.png') });
    await mPage.locator('[data-testid="dock-pin"]').tap();
    await mPage.waitForTimeout(150);
    const mobileScrollClear = await mPage.evaluate(() => {
      const body = document.querySelector('[data-testid="script-drawer-body"]');
      const toolbar = document.querySelector('[data-testid="bottom-dock"] [role="toolbar"]');
      if (!body || !toolbar) return { ok: false, reason: 'missing' };
      body.scrollTop = body.scrollHeight;
      const lastCard = body.lastElementChild?.lastElementChild;
      if (!lastCard) return { ok: false, reason: 'no card' };
      const cardBottom = lastCard.getBoundingClientRect().bottom;
      const toolbarTop = toolbar.getBoundingClientRect().top;
      return { ok: cardBottom <= toolbarTop + 2, cardBottom, toolbarTop };
    });
    assert(
      mobileScrollClear.ok,
      `Mobile portrait script drawer scrolls clear above open dock (cardBottom=${mobileScrollClear.cardBottom?.toFixed(1)}, toolbarTop=${mobileScrollClear.toolbarTop?.toFixed(1)})`,
      report,
    );

    const ctxMobileLand = await browser.newContext({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
    });
    const mlPage = await ctxMobileLand.newPage();
    await mlPage.goto(baseUrl, { waitUntil: 'networkidle' });
    await mlPage.evaluate(() => document.fonts.ready);
    await mlPage.keyboard.press('n');
    await mlPage.waitForTimeout(350);
    const mlLayout = await mlPage.locator('[data-testid="script-drawer"]').getAttribute('data-layout');
    assert(mlLayout === 'right', `Mobile landscape 844x390 docks script drawer on right (got ${mlLayout})`, report);
    await mlPage.screenshot({ path: path.join(artifactsDir, '720p', 'mobile-landscape-split.png') });

    // 4. Print mode (?print=1) check
    const printPage = await ctx1080.newPage();
    await printPage.goto(`${baseUrl}?print=1`, { waitUntil: 'networkidle' });
    await printPage.evaluate(() => document.fonts.ready);
    await printPage.waitForTimeout(500);
    const printSlideCount = await printPage.locator('.print-slide-page').count();
    const printToolbarCount = await printPage.locator('[data-testid="print-toolbar"]').count();
    const printDockCount = await printPage.locator('[data-testid="bottom-dock"]').count();
    const printDrawerCount = await printPage.locator('[data-testid="script-drawer"]').count();
    const printOverflow = await printPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert(printSlideCount === 19, `?print=1 renders all 19 slides (got ${printSlideCount})`, report);
    assert(printToolbarCount === 1, '?print=1 renders print:hidden toolbar', report);
    assert(printDockCount === 0 && printDrawerCount === 0, '?print=1 excludes bottom-dock and script-drawer', report);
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
