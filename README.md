# 茶室藏珍｜個人茶葉庫存管理 PWA

純原生 HTML5 + CSS3 + Canvas + Vanilla JavaScript 開發的單頁式漸進式網頁應用程式（PWA），採用現代清新水彩插畫風格，資料完全儲存於本機瀏覽器 `localStorage`，可雙擊 `index.html` 直接使用，或部署至任何靜態網站託管服務安裝為手機／桌面 App。

---

## 目錄結構

```text
tea-inventory-pwa/
├── index.html          # 主頁面、語意化結構與彈窗（新增/詳情/抽籤/Notion三表精靈）
├── style.css           # 霧藍白卡片層次、兩行分類膠囊、CSS 貓咪漫步動畫與 RWD
├── app.js              # 水彩茶室場景、Open-Meteo 天氣換裝、Notion 三表關聯匯入與 CRUD
├── manifest.json       # PWA 安裝設定檔
├── service-worker.js   # 離線快取 Service Worker（支援離線瀏覽與安裝）
├── icon.svg            # 向量應用程式圖示
├── assets/             # 自訂水彩圖檔放置區（未放入時自動啟用內建水彩備用插畫）
│   └── README.txt      # 預設圖檔命名對照說明
└── README.md           # 專案說明文件
```

---

## 核心功能特色

1. **動態水彩茶室與天氣穿搭系統**：
   - 支援在 `assets/` 放入水彩背景 `tearoom-bg.png` 與透明去背貓咪立繪，或於左側選單一鍵上傳自訂圖片；若無外部圖檔則自動以內建多層手繪水彩 Canvas 渲染。
   - 串接免金鑰 **Open-Meteo Weather API**（預設香港，可點擊定位更新）與裝置時間，動態切換日出、正午、黃昏、夜晚光影（夜晚自動套用 `mix-blend-mode: soft-light` 暖黃光暈）與晴／陰／雨特效。
   - **氣溫與時段自動換裝**：
     - 日間（10:00–21:59）：`≤10°C`（`cat_winter.png`）、`11–20°C`（依每日 10:00 種子於 `cat_default.png` / `cat_sherlock.png` / `cat_wizard.png` 隨機切換）、`21–30°C`（`cat_zen.png`）、`>30°C`（`cat_summer.png` 納涼大葵扇）。
     - 夜間（22:00–09:59）：`≥26°C`（`cat_pajama_summer.png`）、`≤25.9°C`（`cat_pajama.png`）。
   - **「今天喝什麼茶？」互動抽籤**：點擊茶貓或氣泡後，從尚有庫存的茶類中推薦 3 種茶類，茶貓隨即漫步至左側茶櫃隨機抽出今日茶籤。

2. **Notion 三表關聯 CSV 無痛匯入精靈**：
   - 支援完整解析含引號、逗號、換行與 UTF-8 BOM 的 Notion 匯出 CSV。
   - 自動清理 Notion 關聯頁面連結括號（例如 `鳳凰單叢 (https://www.notion.so/xxxx)` 自動轉為 `鳳凰單叢`）。
   - 依序匯入 **1. 茶葉主表** → **2. 購買記錄（自動累加份量與金額）** → **3. 沖泡日記（可選自動扣減歷史投茶量，並同步月度飲茶報告）**。

3. **庫存管理與數據視覺化**：
   - 兩行置中茶類膠囊篩選列、12 個月竹綠色飲茶報告柱狀圖（支援切換年份）、底部四格核心數據卡。
   - 每款茶品均支援一鍵「泡茶 -5g」（附 4.5 秒復原提示）、點擊開啟購買明細與沖泡日記時間軸，以及完整 JSON 匯出／還原備份。

---

## 本機執行與自訂 `assets/` 圖檔

1. 解壓縮本 ZIP 檔案。
2. 如欲使用自己的手繪／AI 去背水彩圖檔，請將圖片依下列檔名放入 `assets/` 資料夾（或於網頁左上角 `≡` 選單直接上傳）：
   - `assets/tearoom-bg.png`（茶室背景）
   - `assets/cat_default.png`（日常外套，亦用於頂部圓形頭像）
   - `assets/cat_sherlock.png`（福爾摩斯偵探）
   - `assets/cat_wizard.png`（學院長袍）
   - `assets/cat_zen.png`（清新禪師）
   - `assets/cat_winter.png`（冬裝冷帽頸巾）
   - `assets/cat_summer.png`（納涼大葵扇）
   - `assets/cat_pajama.png`（毛絨睡衣）
   - `assets/cat_pajama_summer.png`（純棉夏季睡衣）
3. 直接雙擊 `index.html` 即可在瀏覽器離線執行；若需啟用 PWA 安裝與 Service Worker 快取，請使用本地伺服器（如 `npx serve` 或 `python3 -m http.server`）或上傳至 HTTPS 空間。

---

## 免費部署至手機（PWA 安裝）

- **Netlify Drop**：前往 [app.netlify.com/drop](https://app.netlify.com/drop)，將整個解壓縮後的資料夾拖曳上傳即可獲得 HTTPS 網址。
- **GitHub Pages**：將所有檔案推送至 GitHub Repository 並於 `Settings → Pages` 啟用靜態部署。
- **加入主畫面**：於 iOS Safari 點擊「分享 → 加入主畫面」，或於 Android Chrome 點擊「安裝應用程式」即可全螢幕獨立使用。
