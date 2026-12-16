# 茶室藏珍｜個人茶葉庫存管理 PWA

純原生 HTML5 + CSS3 + Canvas + Vanilla JavaScript 開發的單頁式漸進式網頁應用程式（PWA），整合 Google Apps Script 橋樑實現 **Notion 三表即時雙向同步**、**12 個專屬茶類智慧模糊歸類**、**實拍封面圖自動快取**，以及 **5 大定點貓咪互動茶室**。

---

## 目錄結構

```text
tea-inventory-pwa/
├── index.html          # 主頁面、語意化結構與彈窗（同步設定/新增/詳情/抽籤/CSV精靈）
├── style.css           # 霧藍白卡片層次、12 類膠囊、貓咪局部微動與 RWD
├── app.js              # 水彩茶室、天氣穿搭、Notion API 雙向同步、模糊歸類與封面壓縮快取
├── Code.gs             # Google Apps Script 橋樑腳本（支援分頁、封面讀取與泡茶回寫）
├── manifest.json       # PWA 安裝設定檔
├── service-worker.js   # 離線快取 Service Worker（目前版本：tea-inventory-v16）
├── icon.svg            # 向量應用程式圖示
├── assets/             # 自訂水彩圖檔放置區
│   └── README.txt      # 預設圖檔命名對照說明
└── README.md           # 專案與 Notion 雙向同步教學文件
```

---

## 一、Notion API 即時雙向同步設定教學（Google Apps Script 橋樑）

1. **建立 Notion Integration 與取得 Token**：
   - 前往 [Notion Integrations](https://www.notion.so/my-integrations) 建立一個新的 Internal Integration，複製 `Internal Integration Token`（`secret_...`）。
   - 分別開啟您的三個 Notion 資料庫（茶葉主表、購買記錄、沖泡日記），點擊右上角 `••• → Connections`，將剛建立的 Integration 加入連線。
   - 從瀏覽器網址列取得三個資料庫的 Database ID（網址中 `notion.so/` 後方、`?v=` 前方的 32 位英數字串）。

2. **部署 Google Apps Script (`Code.gs`)**：
   - 前往 [script.google.com](https://script.google.com/) 建立新專案，將壓縮包內的 `Code.gs`（或 App 設定視窗內建的程式碼）完整貼入編輯器。
   - 修改頂部 `CONFIG` 區塊的 5 個參數：
     - `NOTION_TOKEN`：貼上您的 Notion Integration Token
     - `TEA_DB_ID`：茶葉主表 Database ID
     - `PURCHASE_DB_ID`：購買記錄 Database ID
     - `BREW_DB_ID`：沖泡日記 Database ID
     - `SYNC_PIN`：自訂一組安全驗證碼（例如 `1234`）
   - 點擊右上角 **「部署 → 新增部署作業 → 網頁應用程式 (Web app)」**：
     - 執行身分：**我**
     - 誰可以存取：**所有人**
   - 授權並完成部署後，複製取得的 **Web App URL**（`https://script.google.com/macros/s/.../exec`）。

3. **在茶貓 App 啟用雙向同步**：
   - 點擊左上角 `≡` 選單 → **「🔄 Notion API 即時同步設定」**，貼上 Web App URL 與安全驗證碼 (PIN)。
   - 可依需求勾選「每次開啟 App 時自動同步」與「點擊『泡茶 -5g』時自動回寫 Notion 沖泡日記」。
   - 若您的 Notion 欄位名稱較特別，可展開「⚙️ 自訂 Notion 欄位名稱對照」自由增減關鍵字（以逗號分隔）。
   - 支援自動處理超過 100 筆資料的分頁（`has_more`）、自動抓取 Notion 頁面封面圖（`page.cover`）並透過離屏 Canvas 壓縮快取於本機以防連結過期。

---

## 二、12 個專屬茶類與智慧模糊歸類對照

系統會依序顯示以下 12 個茶類膠囊，並在讀取 Notion 資料時自動進行關鍵字模糊歸類（同時於詳情頁保留原始品種名稱）：

- **福白**（`#90CDF4`）：福白、福鼎白茶、白毫銀針、白牡丹、貢眉、壽眉
- **雲白**（`#A3BFFA`）：雲白、雲南白茶、月光白
- **烏龍茶系**（`#F6AD55`）：烏龍茶系、烏龍、青茶、鐵觀音、高山茶、凍頂、東方美人、包種
- **鳳凰單欉**（`#ED8936`）：鳳凰單欉、鳳凰單叢、單欉、單叢、凤凰单丛
- **岩茶**（`#DD6B20`）：岩茶、武夷岩茶、水仙、肉桂、大紅袍
- **紅茶**（`#FEB2B2`）：紅茶、正山小種、金駿眉、祁門、滇紅、英紅、日月潭、阿薩姆、大吉嶺
- **熟茶**（`#C05621`）：熟茶、熟普、普洱熟茶、黑茶、六堡、安化、茯磚、老茶頭、柑普、小青柑
- **黃茶**（`#F6E05E`）：黃茶、君山銀針、蒙頂黃芽、霍山黃芽
- **綠茶**（`#68D391`）：綠茶、龍井、碧螺春、毛峰、瓜片、猴魁、抹茶、煎茶、玉露
- **樣品**（`#FBB6CE`）：樣品、茶樣、試飲
- **生茶**（`#9AE6B4`）：生茶、生普、普洱生茶、普洱茶
- **其他**（`#CBD5E0`）：其餘未命中上述關鍵字之品項

---

## 三、部署至手機（PWA 安裝）

將整個資料夾拖曳至 [Netlify Drop](https://app.netlify.com/drop) 或推送至 GitHub Pages 即可取得 HTTPS 網址，於 iOS Safari「加入主畫面」或 Android Chrome「安裝應用程式」即可全螢幕使用。
