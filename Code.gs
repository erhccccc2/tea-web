/**
 * 茶室藏珍｜Notion 雙向同步橋樑 (Google Apps Script)
 * 請將下方 5 個設定值替換為您的 Notion Integration Token、三個資料庫 ID 與自訂安全 PIN 碼
 */
const CONFIG = {
  NOTION_TOKEN: 'secret_請替換為您的Notion_Token',
  TEA_DB_ID: '請替換為茶葉主表_Database_ID',
  PURCHASE_DB_ID: '請替換為購買記錄_Database_ID',
  BREW_DB_ID: '請替換為沖泡日記_Database_ID',
  SYNC_PIN: '1234'
};

const NOTION_VERSION = '2022-06-28';

function doGet(e) {
  try {
    const pin = (e && e.parameter && e.parameter.pin) ? String(e.parameter.pin) : '';
    if (pin !== CONFIG.SYNC_PIN) {
      return jsonResponse({ ok: false, error: '安全驗證碼 (PIN) 錯誤' });
    }

    const masters = queryAllPages(CONFIG.TEA_DB_ID).map(formatTeaMasterPage);
    const purchases = CONFIG.PURCHASE_DB_ID ? queryAllPages(CONFIG.PURCHASE_DB_ID).map(formatGenericPage) : [];
    const diaries = CONFIG.BREW_DB_ID ? queryAllPages(CONFIG.BREW_DB_ID).map(formatGenericPage) : [];

    return jsonResponse({
      ok: true,
      syncedAt: new Date().toISOString(),
      masters: masters,
      purchases: purchases,
      diaries: diaries
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) ? e.postData.contents : '{}');
    if (String(body.pin || '') !== CONFIG.SYNC_PIN) {
      return jsonResponse({ ok: false, error: '安全驗證碼 (PIN) 錯誤' });
    }

    if (body.action === 'add_brew') {
      const created = createBrewDiaryPage(body);
      return jsonResponse({ ok: true, pageId: created.id });
    }

    return jsonResponse({ ok: false, error: '不支援的操作類型' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

function queryAllPages(databaseId) {
  if (!databaseId || databaseId.indexOf('請替換') !== -1) return [];
  const results = [];
  let hasMore = true;
  let startCursor = null;

  while (hasMore) {
    const payload = { page_size: 100 };
    if (startCursor) payload.start_cursor = startCursor;

    const res = notionFetch('/databases/' + databaseId + '/query', 'post', payload);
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
  const rawProps = page.properties || {};

  Object.keys(rawProps).forEach(function (key) {
    const prop = rawProps[key];
    props[key] = extractPropValue(prop);
    if (prop && prop.type === 'relation' && Array.isArray(prop.relation)) {
      prop.relation.forEach(function (rel) {
        if (rel && rel.id) relations.push(rel.id);
      });
    }
  });

  return {
    id: page.id,
    lastEditedTime: page.last_edited_time || '',
    relations: relations,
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
      if (prop.rollup.type === 'number') return prop.rollup.number;
      if (prop.rollup.type === 'array') return (prop.rollup.array || []).map(extractPropValue).join(', ');
      return '';
    default:
      return '';
  }
}

function createBrewDiaryPage(body) {
  const db = notionFetch('/databases/' + CONFIG.BREW_DB_ID, 'get', null);
  const schema = db.properties || {};
  const properties = {};

  Object.keys(schema).forEach(function (name) {
    const def = schema[name];
    const lower = name.toLowerCase();
    if (def.type === 'title') {
      properties[name] = { title: [{ text: { content: String(body.teaName || '茶室沖泡') } }] };
    } else if (def.type === 'relation' && body.teaPageId) {
      properties[name] = { relation: [{ id: body.teaPageId }] };
    } else if (def.type === 'date' && body.date) {
      properties[name] = { date: { start: String(body.date).slice(0, 10) } };
    } else if (def.type === 'number' && /dose|weight|amount|克|份量|投茶/.test(lower)) {
      properties[name] = { number: Number(body.dose) || 5 };
    } else if (def.type === 'rich_text' && /note|comment|筆記|心得|備註/.test(lower)) {
      properties[name] = { rich_text: [{ text: { content: String(body.notes || 'App 快速泡茶紀錄') } }] };
    }
  });

  return notionFetch('/pages', 'post', {
    parent: { database_id: CONFIG.BREW_DB_ID },
    properties: properties
  });
}

function notionFetch(path, method, payload) {
  const options = {
    method: method,
    headers: {
      'Authorization': 'Bearer ' + CONFIG.NOTION_TOKEN,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json'
    },
    muteHttpExceptions: true
  };
  if (payload) options.payload = JSON.stringify(payload);

  const response = UrlFetchApp.fetch('https://api.notion.com/v1' + path, options);
  const text = response.getContentText();
  const data = JSON.parse(text);
  if (response.getResponseCode() >= 400) {
    throw new Error(data.message || ('Notion API Error: ' + response.getResponseCode()));
  }
  return data;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
