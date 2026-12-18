# 重新思考通訊的本質｜互動式網頁簡報 (`slides-web`)

以串流式網頁為底的 10 分鐘課堂互動簡報（React 18 + Vite + TypeScript + Tailwind CSS + Framer Motion + KaTeX），支援靜態部署（Vercel）與 100% 離線播放。

## 操控方式（講者完全掌控節奏）

- **前進（含 `S4-3` 雙拍破框）**：`ArrowRight`、`ArrowDown`、`Space`、`PageDown`、滑鼠滾輪向下、手機由右向中心滑動、右側透明點擊區
- **後退**：`ArrowLeft`、`ArrowUp`、`PageUp`、滑鼠滾輪向上、手機由左向中心滑動、左側透明點擊區
- **首頁／尾頁**：`Home` / `End`
- **重播當前動畫**：`R`
- **全螢幕切換**：`F`
- **下方自動隱藏控制列**：滑鼠移至螢幕最下方（離開 2 秒自動隱藏）、點擊底部膠囊或按 `B`（內含 19 步進進度條、快速跳頁選單、上／下一步、重播、`10:00` 排練計時器、講稿切換、全螢幕、PDF 匯出與釘選）
- **展開／隱藏講稿抽屜**：按 `N` 或控制列「講稿」按鈕（桌面與橫向停靠右側並等比縮放舞台不遮擋；手機直向自動切換上下雙欄；支援「當前步進／全篇講稿」與「標準／大字」切換）
- **關閉跳頁選單／未釘選控制列／講稿面板**：`Escape`
- **頁內互動**：
  - `S1-2`（P2）：點擊「無線 Wireless」或「有線 Wired」顯示回饋並於 `0.65s` 自動進入 `S1-3`
  - `S3-3`（P12）：點擊 `Vertex`、`Edge`、`Topology`、`Protocol` 切換專屬動態
  - `S4-2`（P16）：點擊 3 張類神經網路機制卡片切換高亮階段
  - `S4-3`（P17）：第 1 拍停在「既有工具與規格」方框，第 2 拍（按前進或點擊方框）Zoom-out 揭曉外圍「尚未建立連結」節點

## 開發、建置與離線備援

```powershell
# 1. 安裝相依套件
npm install

# 2. 本地開發伺服器
npm run dev

# 3. 產出 Vercel 靜態部署與本機資料夾版（dist/，< 1.5 MB，純 .woff2 子集字型）
npm run build

# 4. 產出單一自包含離線 HTML（隨身碟單檔雙擊即開，無需網路與資料夾）
npm run build:offline
# 輸出：slides-web/dist-offline/slides-offline.html
```

## 列印 / PDF 靜態備援

- 開啟 `?print=1`（例如 `dist/index.html?print=1` 或 `dist-offline/slides-offline.html?print=1`）
- 點擊上方「列印 / 另存為 PDF」按鈕即可匯出 19 頁 `1920×1080` 靜態 PDF。

## 正式網址設定

- 位於 [src/config/site.ts](src/config/site.ts) 的 `DEPLOY_URL`（目前已固定為 `https://rethinking-communication.vercel.app`），供最後一頁 `S5-2` 本地繪製 QR Code。

## 自動化實機驗收

```powershell
npm run test:verify
```

使用本機 Chrome 與 `playwright-core` 執行 19 步進實機截圖（`1920×1080` 與 `1280×720`）、幾何／對數座標校驗、互動驗收、離線 `file://` 與 `?print=1` 模式檢查。

