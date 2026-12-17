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
├── service-worker.js   # 離線快取 Service Worker（目前版本：tea-inventory-v61）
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


---

## 四、完整 `Code.gs` 程式碼（可直接複製貼入 Google Apps Script）

```javascript
/**
 * 茶室藏珍｜Notion 三表雙向同步橋樑 (Google Apps Script)
 * 對應資料庫：茶品庫 (TEA_DB_ID)、購買記錄 (PURCHASE_DB_ID)、飲茶報告 (BREW_DB_ID)
 */
const CONFIG = {
  NOTION_TOKEN: 'secret_請替換為您的Notion_Token',
  TEA_DB_ID: '請替換為茶品庫_32位_Database_ID',
  PURCHASE_DB_ID: '請替換為購買記錄_32位_Database_ID',
  BREW_DB_ID: '請替換為飲茶報告_32位_Database_ID',
  SYNC_PIN: '1234'
};

const NOTION_VERSION = '2022-06-28';

function getCleanConfig() {
  return {
    token: String(CONFIG.NOTION_TOKEN || '').trim(),
    teaDbId: cleanDatabaseId(CONFIG.TEA_DB_ID),
    purchaseDbId: cleanDatabaseId(CONFIG.PURCHASE_DB_ID),
    brewDbId: cleanDatabaseId(CONFIG.BREW_DB_ID),
    pin: String(CONFIG.SYNC_PIN || '').trim()
  };
}

function cleanDatabaseId(raw) {
  const s = String(raw || '').trim();
  if (!s || s.indexOf('請替換') !== -1) return '';
  const match = s.match(/([a-f0-9]{32})/i);
  if (match) return match[1];
  return s.replace(/-/g, '');
}

function doGet(e) {
  const callback = (e && e.parameter && e.parameter.callback) ? String(e.parameter.callback).trim() : '';
  try {
    const cfg = getCleanConfig();
    const pin = (e && e.parameter && e.parameter.pin) ? String(e.parameter.pin).trim() : '';

    if (!cfg.pin || pin !== cfg.pin) {
      return respondOutput({ ok: false, error: '安全驗證碼 (PIN) 錯誤，請確認與 Code.gs 中的 SYNC_PIN 一致。' }, callback);
    }
    if (!cfg.token || cfg.token.indexOf('請替換') !== -1) {
      return respondOutput({ ok: false, error: '尚未在 Code.gs 填入有效的 NOTION_TOKEN。' }, callback);
    }
    if (!cfg.teaDbId) {
      return respondOutput({ ok: false, error: '尚未在 Code.gs 填入茶品庫資料庫 ID (TEA_DB_ID)。' }, callback);
    }

    const masters = queryAllPages(cfg.teaDbId, cfg.token).map(formatTeaMasterPage);
    const purchases = cfg.purchaseDbId ? queryAllPages(cfg.purchaseDbId, cfg.token).map(formatGenericPage) : [];
    const diaries = cfg.brewDbId ? queryAllPages(cfg.brewDbId, cfg.token).map(formatGenericPage) : [];

    return respondOutput({
      ok: true,
      syncedAt: new Date().toISOString(),
      counts: {
        masters: masters.length,
        purchases: purchases.length,
        diaries: diaries.length
      },
      masters: masters,
      purchases: purchases,
      diaries: diaries
    }, callback);
  } catch (err) {
    return respondOutput({ ok: false, error: err.message || String(err) }, callback);
  }
}

function respondOutput(obj, callback) {
  const safeCb = String(callback || '').replace(/[^a-zA-Z0-9_.$]/g, '');
  if (safeCb) {
    return ContentService
      .createTextOutput(safeCb + '(' + JSON.stringify(obj) + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return jsonResponse(obj);
}

function doPost(e) {
  try {
    const cfg = getCleanConfig();
    const rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(rawBody);

    if (!cfg.pin || String(body.pin || '').trim() !== cfg.pin) {
      return jsonResponse({ ok: false, error: '安全驗證碼 (PIN) 錯誤，無法回寫 Notion。' });
    }
    if (!cfg.token || cfg.token.indexOf('請替換') !== -1) {
      return jsonResponse({ ok: false, error: '尚未在 Code.gs 設定 NOTION_TOKEN。' });
    }

    if (body.action === 'add_brew') {
      if (!cfg.brewDbId) {
        return jsonResponse({ ok: false, error: '尚未在 Code.gs 設定飲茶報告資料庫 ID (BREW_DB_ID)。' });
      }
      const created = createBrewDiaryPage(cfg.brewDbId, cfg.token, body);
      return jsonResponse({ ok: true, pageId: created.id });
    }

    return jsonResponse({ ok: false, error: '不支援的操作類型' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

function queryAllPages(databaseId, token) {
  if (!databaseId) return [];
  const results = [];
  let hasMore = true;
  let startCursor = null;

  while (hasMore) {
    const payload = { page_size: 100 };
    if (startCursor) payload.start_cursor = startCursor;

    const res = notionFetch('/databases/' + databaseId + '/query', 'post', payload, token);
    if (Array.isArray(res.results)) {
      Array.prototype.push.apply(results, res.results);
    }
    hasMore = Boolean(res.has_more);
    startCursor = res.next_cursor || null;
  }
  return results;
}

function formatTeaMasterPage(page) {
  const base = formatGenericPage(page);
  base.coverUrl = extractCoverUrl(page);
  return base;
}

function formatGenericPage(page) {
  const props = {};
  const relations = [];
  const relationMap = {};
  const rawProps = page.properties || {};

  Object.keys(rawProps).forEach(function (key) {
    const prop = rawProps[key];
    props[key] = extractPropValue(prop);
    if (prop && prop.type === 'relation' && Array.isArray(prop.relation)) {
      const ids = [];
      prop.relation.forEach(function (rel) {
        if (rel && rel.id) {
          ids.push(rel.id);
          if (relations.indexOf(rel.id) === -1) relations.push(rel.id);
        }
      });
      relationMap[key] = ids;
    }
  });

  return {
    id: page.id,
    createdTime: page.created_time || '',
    lastEditedTime: page.last_edited_time || '',
    relations: relations,
    relationMap: relationMap,
    properties: props
  };
}

function extractCoverUrl(page) {
  if (page && page.cover) {
    if (page.cover.type === 'external' && page.cover.external && page.cover.external.url) {
      return page.cover.external.url;
    }
    if (page.cover.type === 'file' && page.cover.file && page.cover.file.url) {
      return page.cover.file.url;
    }
  }
  const rawProps = (page && page.properties) ? page.properties : {};
  const keys = Object.keys(rawProps);
  for (var i = 0; i < keys.length; i++) {
    const prop = rawProps[keys[i]];
    if (prop && prop.type === 'files' && Array.isArray(prop.files) && prop.files.length > 0) {
      const f = prop.files[0];
      if (f.type === 'external' && f.external && f.external.url) return f.external.url;
      if (f.type === 'file' && f.file && f.file.url) return f.file.url;
    }
  }
  return '';
}

function extractPropValue(prop) {
  if (!prop || !prop.type) return '';
  switch (prop.type) {
    case 'title':
      return (prop.title || []).map(function (t) { return t.plain_text; }).join('').trim();
    case 'rich_text':
      return (prop.rich_text || []).map(function (t) { return t.plain_text; }).join('').trim();
    case 'select':
      return prop.select ? prop.select.name : '';
    case 'status':
      return prop.status ? prop.status.name : '';
    case 'multi_select':
      return (prop.multi_select || []).map(function (s) { return s.name; }).join(', ');
    case 'number':
      return prop.number !== null && prop.number !== undefined ? prop.number : '';
    case 'date':
      return prop.date && prop.date.start ? prop.date.start : '';
    case 'url':
      return prop.url || '';
    case 'checkbox':
      return prop.checkbox ? 'true' : 'false';
    case 'formula':
      if (!prop.formula) return '';
      return prop.formula[prop.formula.type] !== undefined ? prop.formula[prop.formula.type] : '';
    case 'rollup':
      if (!prop.rollup) return '';
      if (prop.rollup.type === 'number') {
        return prop.rollup.number !== null && prop.rollup.number !== undefined ? prop.rollup.number : '';
      }
      if (prop.rollup.type === 'array') {
        return (prop.rollup.array || []).map(extractPropValue).join(', ');
      }
      return '';
    default:
      return '';
  }
}

function createBrewDiaryPage(brewDbId, token, body) {
  const db = notionFetch('/databases/' + brewDbId, 'get', null, token);
  const schema = db.properties || {};
  const properties = {};

  Object.keys(schema).forEach(function (name) {
    const def = schema[name];
    const lower = name.toLowerCase();
    if (def.type === 'title') {
      properties[name] = { title: [{ text: { content: String(body.teaName || '茶室沖泡') } }] };
    } else if (def.type === 'relation' && body.teaPageId && (/所泡茶品|茶品庫|茶葉|tea/.test(lower) || !properties[name])) {
      properties[name] = { relation: [{ id: body.teaPageId }] };
    } else if (def.type === 'date' && body.date) {
      properties[name] = { date: { start: String(body.date).slice(0, 10) } };
    } else if (def.type === 'number' && /消耗茶量|dose|weight|amount|克|份量|投茶/.test(lower)) {
      properties[name] = { number: Number(body.dose) || 5 };
    } else if (/茶具|teaware/.test(lower) && body.teaware) {
      if (def.type === 'select') properties[name] = { select: { name: String(body.teaware) } };
      else if (def.type === 'rich_text') properties[name] = { rich_text: [{ text: { content: String(body.teaware) } }] };
    } else if (/選取|包裝|selection|pack/.test(lower) && body.selection) {
      if (def.type === 'select') properties[name] = { select: { name: String(body.selection) } };
      else if (def.type === 'multi_select') properties[name] = { multi_select: [{ name: String(body.selection) }] };
      else if (def.type === 'rich_text') properties[name] = { rich_text: [{ text: { content: String(body.selection) } }] };
    } else if (def.type === 'rich_text' && /note|comment|筆記|心得|備註/.test(lower)) {
      properties[name] = { rich_text: [{ text: { content: String(body.notes || 'App 快速泡茶紀錄') } }] };
    }
  });

  return notionFetch('/pages', 'post', {
    parent: { database_id: brewDbId },
    properties: properties
  }, token);
}

function notionFetch(path, method, payload, token) {
  const options = {
    method: method,
    headers: {
      'Authorization': 'Bearer ' + token,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json'
    },
    muteHttpExceptions: true
  };
  if (payload) options.payload = JSON.stringify(payload);

  const response = UrlFetchApp.fetch('https://api.notion.com/v61' + path, options);
  const code = response.getResponseCode();
  const data = JSON.parse(response.getContentText() || '{}');

  if (code === 401) throw new Error('Notion API 驗證失敗 (401)：請檢查 NOTION_TOKEN 是否正確。');
  if (code === 404) throw new Error('找不到 Notion 資料庫 (404)：請確認 Database ID 正確，且已在該資料庫右上角「Connections」加入您的 Integration。');
  if (code >= 400) throw new Error('Notion API 錯誤 (' + code + ')：' + (data.message || '未知錯誤'));
  return data;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```
