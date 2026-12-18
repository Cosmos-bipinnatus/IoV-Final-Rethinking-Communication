# 03 互動式網頁簡報規格書

> 狀態：**操控、講稿抽屜與跨裝置響應式細修定稿**（2026-12-18｜依據 `D36–D48` 同步更新 `02-script.md`、`manual_script.md`、`slides-web/` 與 `AGENTS.md`）
> 正式部署網址：`https://rethinking-communication.vercel.app`（固定於 `slides-web/src/config/site.ts`，`IS_PLACEHOLDER_DEPLOY_URL = false`）

本簡報**不是傳統投影片**，而是**以串流式網頁為底的互動式簡報**：採 100% 純淨無介面雜訊的 `1920×1080` 置中放大舞台，透過鍵盤／簡報筆步進控制與可控雙拍節奏，搭配交疊式轉場與全場貫穿主角「引路訊號節點（Morphing Guide Node）」，串聯起完整 19 步進敘事流。

---

## 1. 形式與技術決策

> 本節決策已由使用者確認並同步回寫 `AGENTS.md` §3（`D36–D48`）。

| 項目 | 決定 | 理由與細節 |
|---|---|---|
| 呈現形式 | **混合式**：步進控制為主，場景間以交疊連續轉場與跨步進主角串成一條流 | 移除 `<AnimatePresence mode="wait">`，改以絕對定位舞台交疊轉場，消除換頁白屏空窗 |
| 純淨舞台與隱藏控制列（D44、D47） | **預設 100% 純淨無雜訊＋底部自動隱藏控制列** | 預設隱藏底部控制列與右側講稿以維持全淨投影舞台；滑鼠移至下緣 40px（2 秒閒置自動隱藏）、點擊行動端底部膠囊或按 `B` 可展開 `BottomControlDock`（含 19 步進分段進度條、跳頁選單、上一步／下一步／重播、10:00 排練計時器、講稿切換、全螢幕、PDF 匯出與釘選） |
| 講稿抽屜（D47、D48） | **可展開／收合講稿面板（桌機右側／手機直向底部）** | 按 `N` 或控制列「講稿」按鈕展開 `ScriptDrawer`：桌機與橫向視窗於右側並列並重算主舞台縮放（零遮擋）；手機直向（`<768px`）自動切換上下雙欄（上方全寬 16:9 簡報、下方可捲動講稿）；提供「當前步進（含下一步預覽）」與「全篇講稿（點擊跳頁＋自動跟隨捲動）」及「標準／大字」切換 |
| 前端框架與建置 | **React 18+ + Vite + TypeScript + Tailwind CSS** | `vite.config.ts` 設 `base: './'`，兼顧 Vercel 部署與離線運行 |
| 動畫方式 | **Framer Motion** ＋ **自製 Flat SVG** | 由步進驅動流暢動畫（支援 `R` 重播），並針對 `S1-2`、`S3-3`、`S4-2`、`S4-3` 提供低負擔、不干擾簡報筆操作的高價值互動 |
| 公式渲染 | **KaTeX**（本地打包 `.woff2` 字型） | 離線零網路依賴、數學排版嚴謹清晰 |
| 字型瘦身與雙軌離線（D46） | **Unicode 子集過濾＋純 `.woff2`** ＋ **雙輸出** | 建置期過濾未用到之 `noto-sans-tc` 分片、僅保留 `latin` 字集與 `.woff2`（並以 `subset-font` 執行二進位子集化，KaTeX 僅保留 `.woff2`），使 `dist/` 控制於 `< 1.5 MB`；另提供 `npm run build:offline` 產生單檔自包含 `dist-offline/slides-offline.html` |
| QR Code 生成 | **純前端本地 SVG（`qrcode.react`）** | 讀取 `src/config/site.ts` 的 `DEPLOY_URL`，單行完整顯示不腰斬 |
| 跨裝置與多模態操控（D48） | **鍵盤／簡報筆＋邊緣點擊＋滑鼠滾輪＋行動滑動** | 前進：`ArrowRight`、`ArrowDown`、`Space`、`PageDown`、滾輪向下、行動端右向中心滑動、右側透明點擊區；後退：`ArrowLeft`、`ArrowUp`、`PageUp`、滾輪向上、行動端左向中心滑動、左側透明點擊區；首尾：`Home`/`End`；全螢幕：`F`；重播：`R`；控制列：`B`；講稿：`N`；關閉彈窗／面板：`Escape`；`S4-3` 雙拍完整支援鍵盤、滾輪與滑動操控 |

### 1.1 視覺系統與排版規範（Flat Design × Minimalism）

- **畫布尺寸與縮放**：`1920 × 1080`（16:9）邏輯畫布，外層依視窗等比縮放置中。
- **統一色彩系統（純白底 `#FFFFFF`＋三色語意）**：
  - 中性色：背景 `#FFFFFF`、卡片表面 `#F8FAFC`、細邊框 `#E2E8F0`、主文字 `#0F172A`、輔助文字 `#64748B`。
  - **鈷藍 `#2563EB`**（淺底 `#EFF6FF`）：有線通訊、導波（Guided Wave）、熵集合 `H(A)`。
  - **珊瑚橘 `#EA580C`**（淺底 `#FFF7ED`）：無線通訊、自由空間輻射（Radiation）、熵集合 `H(B)`、反傳遞梯度波。
  - **青綠 `#0D9488`**（淺底 `#F0FDFA`）：互資訊交集 $I(A;B) > 0$、「連結」本質、核心金句與主角「引路訊號節點」。
- **金句條統一樣式（`QuoteBanner.tsx`）**：採圓角細邊框（`rounded-2xl border border-link/25 bg-linkSoft`）搭配左側內縮膠囊色條（`w-1.5 rounded-full bg-link`），徹底消除 `border-l-4` 搭 `rounded-*` 的左緣彎鉤毛邊。

### 1.2 專案目錄結構（`slides-web/`）

```text
slides-web/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts                   # base: './' + slimFontsPlugin（Unicode/woff2 瘦身）+ IIFE 離線相容
├── scripts/
│   ├── subset-dist-fonts.mjs        # 二進位子集化 dist/assets/*.woff2 至 < 1.5 MB
│   ├── build-offline-single.mjs     # 產生單檔自包含 dist-offline/slides-offline.html
│   └── verify-deck.mjs              # 系統 Chrome + Playwright 19 步進與幾何/數學/離線自動化驗收
└── src/
    ├── main.tsx
    ├── App.tsx                      # 純淨舞台、響應式縮放、滾輪/滑動手勢、S4-3 雙拍狀態機、?print=1
    ├── index.css
    ├── config/site.ts               # DEPLOY_URL 常數（正式 Vercel 網址）
    ├── data/
    │   ├── steps.ts                 # 19 步進定義（含主角座標、尺寸、expressive/signal 模式）
    │   └── scriptNotes.ts           # 19 步進結構化講稿、呼吸斷句提示與下一步預覽
    ├── components/
    │   ├── BottomControlDock.tsx    # 下方自動隱藏控制列（進度條、跳頁、計時器、快捷操作）
    │   ├── MathFormula.tsx
    │   ├── ProtagonistStage.tsx     # C0：全場貫穿引路訊號節點（Morphing Guide Node）
    │   ├── QuoteBanner.tsx          # 無彎鉤毛邊統一金句橫幅
    │   ├── QrCodeCard.tsx           # C6：單行完整網址本地 QR Code 卡片
    │   └── ScriptDrawer.tsx         # 響應式講稿抽屜（桌面右側／行動直向底部）
    └── scenes/
        ├── Scene1Intro.tsx          # S1.1–S1.6
        ├── Scene2Physics.tsx        # S2.1–S2.3
        ├── Scene3Link.tsx           # S3.1–S3.5
        ├── Scene4Reframe.tsx        # S4.1–S4.3（含 MLP 互動與雙拍破框）
        └── Scene5Outro.tsx          # S5.1–S5.2
```

---

## 2. 場景與步驟規格（19 步進完全對齊 `02-script.md`）

### S1：開場：破題（`0:00–1:15`）

| 步驟 | 畫面變化與動畫規格 | 主角「引路訊號節點」演出 |
|---|---|---|
| `S1.1` | 置中放大純白封面：「**重新思考通訊的本質**」，下方藍—綠—橘連結分隔線留白承接主角。 | `expressive`（`greeting`）：誕生於主標下方分隔線正中央呼吸微笑。 |
| `S1.2` | 標題「傳一則 LINE Message，算無線通訊嗎？」＋扁平手機；下方「無線 Wireless」與「有線 Wired」改為**可點擊互動按鈕**，點擊後顯示對應短回饋並於 `0.65s` 自動順勢進 `S1.3`（亦可直接按鍵跳過）。 | `expressive`（`curious`）：跳入手機旁側傾首好奇注視按鈕，點擊時切換 `aha`。 |
| `S1.3` | **對稱 6 站跨海路徑**（`你的手機 [無線]` → `本地 Wi-Fi / 基地台 [無線]` → `陸地光纖骨幹 [有線]` → `海底光纖電纜 [有線]` → `對方基地台 / Wi-Fi [無線]` → `對方手機 [無線]`），採 1:1 SVG 比例尺確保封包正圓，附極簡 Flat Icon、比例橫條與 `99%` TeleGeography 註腳。 | `signal`：淡出表情化為青綠封包光點，親自沿 6 站路徑完成一次跨海旅程。 |
| `S1.4` | 標題「「光通訊」算是有線，還是無線？」＋純淨青綠光束條（移除劇透副標，強化中文字重與對比）。 | `expressive`（`curious`）：停駐於待發光束左端源頭好奇蓄勢。 |
| `S1.5` | 左「光纖」vs 右「Li-Fi／Starlink 衛星雷射鏈路」，統一雙卡片標題高度使圖示水平對齊，放大卡片說明與圖內文字，移除左下重複膠囊。 | `signal`：自頂部分岔點**一分為二**，同步沿左側光纖全反射與右側雷射鏈路射出。 |
| `S1.6` | 左「紙杯傳聲筒（肯定標記：**有線通訊**）」vs 右「面對面講話（**無線通訊？**）」，中央浮現「它們之間真的存在明顯的界線嗎？」。 | `expressive`（`thinking`）：懸停於中央問號上方微微歪頭思索界線。 |

### S2：第一幕：不同媒介，共同物理基礎（`1:15–3:20`）

| 步驟 | 畫面變化與動畫規格 | 主角「引路訊號節點」演出 |
|---|---|---|
| `S2.1` | 放大四條 Maxwell 方程式組；左「導波 Guided Wave」持續流暢推進正弦波，右「輻射 Radiation」天線中心對齊且波前約束於上下邊界內永不裁切、持續向外擴散。 | `signal`：同時化為左側管道波源與右側自由空間天線波源同步驅動波動。 |
| `S2.2` | **Shannon (1948) 5 方塊圖**：`資訊來源 (A)`（`Information Source`）→ `Transmitter` → `Channel`（上方預留空間置放 `Noise Source`，不壓線）→ `Receiver` → `Destination / 接收端 (B)`；青綠訊號橫跨 100% 軌道完整走至終點；下方顯示 $C = B \log_2(1 + S/N)$，明確註記 `S / N` 為線性功率比。 | `signal`：親自從 `資訊來源 (A)` 出發穿越編碼、雜訊通道與解碼直抵 `Destination (B)`。 |
| `S2.3` | **嚴格對數座標 `B–SNR` 圖**：橫軸 `1 MHz–10 THz` 以統一 `log10(f)` 嚴格等距繪製，背景繪出 `10 Mbps / 1 Gbps / 1 Tbps` 三條 Shannon–Hartley 等容量曲線；標出 `Bluetooth`、`Wi-Fi` 與 `單模光纖 C-band DWDM (~4.4–4.8 THz)` 真實區間與中心點；放大單頻道 vs C-band 基準註記；底部 `<QuoteBanner>` 呈現「當我們不再執著於連結的形式，就能開始看見連結本身。」。 | `signal`：依序點亮 Bluetooth、Wi-Fi、單模光纖三技術點後落定於底部核心句左側前端。 |

### S3：第二幕：重新理解連結（`3:20–6:40`）

| 步驟 | 畫面變化與動畫規格 | 主角「引路訊號節點」演出 |
|---|---|---|
| `S3.1` | **平滑循環 I-diagram 文氏圖**：兩圓分別標註熵集合 $H(A)$、$H(B)$，於「分離（$I(A;B) = 0$ · 不確定性集合無交集、彼此獨立）」與「重疊（$I(A;B) > 0$ · 知道 A 能對 B 少一點不確定）」間從容循環往復（`?print=1` 停在重疊終態）；中央交集區以高對比膠囊清晰標註 `I(A;B)` 與 `交集`。 | `signal`：與文氏圖節奏完全同步——分離時隱於中軸待機，兩圓交會瞬間凝聚發光為交集核心。 |
| `S3.2` | 修復貓眼重疊並於左側 SVG 精準呈現 I-diagram 雙圓分離距（中心距 `150px`），清晰標示 `H(A)`、`H(B)`、`I(A;B)` 與右月牙 `H(B|A)`，直接對照右側 $I(A;B) > 0$ 與 $I(A;B) = H(B) - H(B \mid A)$；底部 `<QuoteBanner>`。 | `signal`：穩駐於左圖中央青綠交集透鏡 `I(A;B)` 內呼吸脈動。 |
| `S3.3` | **互動 Graph $G = (V, E)$**：左側特性 01 精簡為五類媒介短標籤；右側邊線加深對比，下方 **`Vertex`、`Edge`、`Topology`、`Protocol`** 4 鈕皆可點擊切換專屬動畫（節點放大光環／邊上雙向對稱脈衝／Mesh ↔ 星環拓樸位移／`SYN-ACK-DATA` 協定封包接力）。 | `signal`：化身 Graph 內核心訊號粒子，依所選模式於節點、邊與路徑間演繹運作。 |
| `S3.4` | **社會鏈（尺度漸進）**：`01 神經元` → `02 人與人`（高辨識雙人頭肩剪影交換對話波）→ `03 人與社會` → `04 人與世界`，卡片尺度與視覺密度由微觀向宏觀遞增。 | `signal`：沿 4 張社會尺度卡片從左向右逐站躍遷點亮。 |
| `S3.5` | **科技鏈（前沿併入主軸）**：`電 → 電晶體 → 電腦 → Internet → AI`（各附 Flat Icon）向右分岔串入三大前沿技術（`Human Body Communication` / `Quantum Network` / `Brain-Computer Interface`，各附 Flat Icon）再匯聚至 `未來…`；底部 `<QuoteBanner>` 確保零孤字換行。 | `signal`：沿科技演進主軸飛越 `AI` 與三項前沿技術匯向未來。 |

### S4：第三幕：跳脫框架，為萬物建立連結（`6:40–8:45`）

| 步驟 | 畫面變化與動畫規格 | 主角「引路訊號節點」演出 |
|---|---|---|
| `S4.1` | **去框留白雙層對照**：上方擺脫白卡疲勞呈現三代演進媒介圖卡（有線導波 → 無線輻射 → 前沿新媒介），以收斂導線匯入下方「始終不變的核心本質：建立『連結』」青綠主軸，語意與用語一致。 | `expressive`（`thinking`）：停於下方核心本質主軸前段穩定向前行進。 |
| `S4.2` | **全新設計：類神經網路全連接 MLP（`3 → 4 → 4 → 2`）**：去灰框留白舞台，橋接「生物神經與學習觀察」與「數學模型抽象」，自動輪播並可點擊下方三張核心卡片切換高亮：① **`01 權重 Weight`**（突觸連結強弱 ↔ 邊權重粗細）② **`02 激勵函數 Activation Function`**（跨過門檻點火 ↔ 非線性門檻發光）③ **`03 反傳遞 Backpropagation`**（誤差回頭修正 ↔ 珊瑚橘反向梯度波由右向左調權重）。 | `expressive`（`connecting`）：化為連接生物與數學之間的引路光點並協同點亮 MLP 核心層。 |
| `S4.3` | **可控雙拍破框 Zoom-out**：第 1 拍停在放大的「既有工具與規格（更快・更穩・更低延遲）」方框；講者再按一次前進（或點擊方框）進入第 2 拍，方框縮小退遠並浮現 6 顆高對比外圍節點，皆標示「**尚未建立連結**」（移除淡色 `I = 0`）。 | `expressive`（`curious`）：第 1 拍於框內張望邊緣，第 2 拍率先衝出方框牽引外圍探索線。 |

### S5：收尾（`8:45–10:00`）

| 步驟 | 畫面變化與動畫規格 | 主角「引路訊號節點」演出 |
|---|---|---|
| `S5.1` | **置中放大三層收束階梯**：① 不執著於形式 → 看見連結本身 ② 只要兩件事物產生交集 → 彼此之間就建立了連結 ③ 以觀察與思考跨越規格工具 → 開啟萬物間原本不存在的可能。 | `expressive`（`observing`）：停駐於三層階梯上方節奏中心溫和指引。 |
| `S5.2` | **雙欄壓軸謝幕**：左欄主標強制在「——」後自然換行（不讓破折號撞行首）＋「謝謝大家」；右欄 **C6 本地 QR Code 卡片**保留正式 Vercel 網址且單行完整顯示不換行折斷。 | `expressive`（`celebrating`）：移至左欄「謝謝大家」右側，與新出現的夥伴節點連起溫暖青綠弧線謝幕。 |

---

## 3. 現場備援、列印與多子代理驗收規範

- **雙軌離線交付**：
  1. `npm run build`：產出 `< 1.5 MB` 精簡 `dist/`（含 `base: './'`、零 `.woff`/`.ttf` 冗餘字型、保留 Vercel `DEPLOY_URL`）。
  2. `npm run build:offline`：產出單一自包含 `dist-offline/slides-offline.html`（CSS、JS 與 `.woff2` Base64 全數內嵌，`file://` 雙擊即開且無 `replaceState` 例外）。
- **列印 PDF 備援（`?print=1`）**：包覆 `<MotionConfig reducedMotion="always">`，停用重複 `layoutId`，於頁面最上方顯示 `print:hidden` 匯出工具列（含一鍵呼叫 `window.print()`），19 頁皆渲染清晰終態。
- **自動化測試掛鉤**：保留 `data-testid="slide-stage"`、`data-testid="step-S1-1"`～`S5-2`、`data-testid="pedagogical-agent"`、`data-testid="qr-code-card"`、`#step=X-Y`（空 hash 自動回退 `S1-1`）與動態 getter `window.__DECK__`（含 `subStep` 狀態以供檢查 `S4-3` 雙拍）。
