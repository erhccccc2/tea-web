(() => {
  'use strict';

  const STORAGE_KEY = 'tea_inventory_v2';
  const BREW_LOGS_KEY = 'tea_brew_logs_v2';
  const ASSETS_KEY = 'tea_custom_assets_v2';
  const DEFAULT_COORDS = { lat: 22.3193, lon: 114.1694, label: '香港（預設）' };

  const CATEGORY_META = [
    { name: '綠茶', color: '#48BB78' },
    { name: '白茶', color: '#CBD5E0' },
    { name: '黃茶', color: '#ECC94B' },
    { name: '青茶／烏龍', color: '#4FD1C5' },
    { name: '紅茶', color: '#ED8936' },
    { name: '黑茶／普洱', color: '#805AD5' }
  ];

  const OUTFIT_SLOTS = {
    default: {
      name: '日常外套',
      mode: 'day',
      themeKey: 'office',
      hasCoat: 'thick',
      hasHat: false,
      hasScarf: false,
      hasFan: false,
      palette: { coat: '#4A5568', accent: '#5C7A67', hat: '#3D4756', scarf: '#8B4D4D' }
    },
    sherlock: {
      name: '福爾摩斯',
      mode: 'day',
      themeKey: 'holmes',
      hasCoat: 'thick',
      hasHat: true,
      hasScarf: false,
      hasFan: false,
      palette: { coat: '#6E5A4F', accent: '#9E8570', hat: '#7B6556', scarf: '#A65E4E' }
    },
    wizard: {
      name: '學院袍',
      mode: 'day',
      themeKey: 'potter',
      hasCoat: 'thick',
      hasHat: false,
      hasScarf: true,
      hasFan: false,
      palette: { coat: '#33363B', accent: '#8C3B3B', hat: '#2A2C30', scarf: '#B54B45' }
    },
    zen: {
      name: '禪師',
      mode: 'day',
      themeKey: 'zen',
      hasCoat: 'light',
      hasHat: false,
      hasScarf: false,
      hasFan: false,
      palette: { coat: '#C6B89E', accent: '#8E7D63', hat: '#B8A88A', scarf: '#766750' }
    },
    winter: {
      name: '冬裝冷帽',
      mode: 'day',
      themeKey: 'office',
      hasCoat: 'thick',
      hasHat: true,
      hasScarf: true,
      hasFan: false,
      palette: { coat: '#545B6E', accent: '#838CA0', hat: '#62697D', scarf: '#B37464' }
    },
    summer: {
      name: '納涼大葵扇',
      mode: 'day',
      themeKey: 'zen',
      hasCoat: 'none',
      hasHat: false,
      hasScarf: false,
      hasFan: true,
      palette: { coat: '#C6B89E', accent: '#8E7D63', hat: '#B8A88A', scarf: '#766750' }
    },
    pajama: {
      name: '毛絨睡衣',
      mode: 'pajama',
      sub: 'plush',
      hasCoat: 'light',
      hasHat: true,
      hasScarf: false,
      hasFan: false,
      palette: { main: '#E4D5C7', trim: '#C9A88D', cap: '#C9A88D' }
    },
    pajama_summer: {
      name: '純棉睡衣',
      mode: 'pajama',
      sub: 'cotton',
      hasCoat: 'light',
      hasHat: false,
      hasScarf: false,
      hasFan: false,
      palette: { main: '#A8C3B2', trim: '#FFFFFF', cap: '#8BA896' }
    }
  };

  // Notion 三表匯入欄位定義
  const WIZARD_FIELD_DEFS = {
    master: [
      { key: 'name', label: '茶葉名稱（必填）', aliases: ['name', 'tea', 'teaname', 'title', '茶葉名稱', '茶名', '名稱', '品名'] },
      { key: 'category', label: '茶類／品種', aliases: ['type', 'category', 'variety', 'teatype', '茶類', '品種', '茶類／品種', '分類'] },
      { key: 'year', label: '年份', aliases: ['year', 'vintage', '年份', '產年', '製作年份'] },
      { key: 'notes', label: '基礎備註', aliases: ['notes', 'note', 'memo', 'description', '備註', '筆記', '簡介'] }
    ],
    purchases: [
      { key: 'teaName', label: '關聯茶葉名稱（必填）', aliases: ['tea', 'teaname', 'name', '茶葉', '關聯茶葉', '茶葉名稱', '茶名'] },
      { key: 'date', label: '購買時間', aliases: ['date', 'purchasedate', 'boughtdate', '購買時間', '購買日期', '日期'] },
      { key: 'shop', label: '購買店舖', aliases: ['shop', 'store', 'vendor', 'source', '購買店舖', '店舖', '商店', '商家'] },
      { key: 'weight', label: '購買份量（自動拆數值與單位）', aliases: ['weight', 'amount', 'quantity', 'qty', '份量', '購買份量', '重量', '克數'] },
      { key: 'price', label: '購買金額 (HKD)', aliases: ['price', 'cost', 'hkd', 'amountpaid', '購買價錢', '價錢', '價格', '金額'] }
    ],
    diaries: [
      { key: 'teaName', label: '關聯茶葉名稱（必填）', aliases: ['tea', 'teaname', 'name', '茶葉', '關聯茶葉', '茶葉名稱', '茶名'] },
      { key: 'date', label: '沖泡日期', aliases: ['date', 'brewdate', '日期', '沖泡日期', '時間'] },
      { key: 'dose', label: '投茶量（未標明預設扣 5g）', aliases: ['dose', 'weight', 'amount', '投茶量', '克數', '份量'] },
      { key: 'temp', label: '水溫', aliases: ['temp', 'temperature', '水溫', '溫度'] },
      { key: 'time', label: '沖泡時間', aliases: ['time', 'duration', '時間', '出湯時間', '秒數'] },
      { key: 'notes', label: '口感筆記', aliases: ['notes', 'note', 'tasting', 'comment', '口感筆記', '心得', '筆記', '備註'] }
    ]
  };

  const DEMO_TEAS = [
    {
      id: 'demo-1',
      name: '福鼎荒野老壽眉（茶餅）',
      category: '白茶',
      year: 2019,
      purchaseDate: '2026-01-18',
      shop: '上環文華茶莊',
      weight: 285,
      unit: 'g',
      price: 680,
      notes: '棗香與藥香明顯，耐泡度極高，建議 95°C 沸水悶泡。',
      purchases: [{ date: '2026-01-18', shop: '上環文華茶莊', weight: 300, unit: 'g', price: 680 }],
      diaries: [
        { date: '2026-02-10', dose: 5, temp: '95°C', time: '15秒', notes: '前兩泡棗香清甜，第三泡湯感轉醇厚。' },
        { date: '2026-03-04', dose: 5, temp: '98°C', time: '20秒', notes: '冬日煮飲亦佳，尾韻甘潤。' }
      ],
      updatedAt: Date.now() - 86400000 * 3
    },
    {
      id: 'demo-2',
      name: '鳳凰單叢・鴨屎香',
      category: '青茶／烏龍',
      year: 2024,
      purchaseDate: '2026-02-05',
      shop: '九龍城潮州茶室',
      weight: 95,
      unit: 'g',
      price: 420,
      notes: '中輕焙火，銀花香清揚，宜用蓋碗快出水（首泡 6 秒）。',
      purchases: [{ date: '2026-02-05', shop: '九龍城潮州茶室', weight: 100, unit: 'g', price: 420 }],
      diaries: [{ date: '2026-02-20', dose: 5, temp: '95°C', time: '6秒', notes: '山韻足，冷杯香極持久。' }],
      updatedAt: Date.now() - 86400000 * 2
    },
    {
      id: 'demo-3',
      name: '西湖明前龍井',
      category: '綠茶',
      year: 2025,
      purchaseDate: '2026-04-12',
      shop: '中環茗茶軒',
      weight: 50,
      unit: 'g',
      price: 540,
      notes: '豆香清鮮甘甜，80°C–85°C 低溫沖泡避免燙熟嫩芽。',
      purchases: [{ date: '2026-04-12', shop: '中環茗茶軒', weight: 50, unit: 'g', price: 540 }],
      diaries: [],
      updatedAt: Date.now() - 86400000
    },
    {
      id: 'demo-4',
      name: '雲南勐海宮廷熟普',
      category: '黑茶／普洱',
      year: 2018,
      purchaseDate: '2026-03-20',
      shop: '灣仔老茶行',
      weight: 1,
      unit: '餅',
      price: 880,
      notes: '湯色紅濃透亮，陳香醇厚無堆味，適合秋冬暖胃。',
      purchases: [{ date: '2026-03-20', shop: '灣仔老茶行', weight: 1, unit: '餅', price: 880 }],
      diaries: [],
      updatedAt: Date.now() - 86400000 * 4
    }
  ];

  let teas = [];
  let brewLogs = [];
  let activeCategory = '';
  let activeStatFilter = 'instock';
  let reportYear = 2026;

  let customAssets = { bgDataUrl: '', catSlots: {} };
  let probedAssets = { bgImg: null, catUrls: {} };
  let customBgImg = null;
  let lastAppliedCatSrc = '';
  let lastAppliedCatSlot = '';

  let wizardState = {
    step: 'master',
    headers: [],
    rows: [],
    mapping: {},
    fileName: ''
  };

  const el = {
    navAvatarImg: document.getElementById('nav-avatar-img'),
    navAvatarFallback: document.getElementById('nav-avatar-fallback'),
    sceneStage: document.getElementById('scene-stage'),
    canvas: document.getElementById('tearoom-canvas'),
    nightWarmOverlay: document.getElementById('night-warm-overlay'),
    hotspotCabinet: document.getElementById('hotspot-cabinet'),
    hotspotWindow: document.getElementById('hotspot-window'),
    hotspotTable: document.getElementById('hotspot-table'),
    hotspotChair: document.getElementById('hotspot-chair'),
    catActor: document.getElementById('cat-actor'),
    catMiniBubble: document.getElementById('cat-mini-bubble'),
    catImg: document.getElementById('cat-img'),
    catFallbackCanvas: document.getElementById('cat-fallback-canvas'),
    envStatusBtn: document.getElementById('btn-scene-env'),
    envStatusDot: document.getElementById('env-status-dot'),
    envStatusText: document.getElementById('env-status-text'),
    envDrawer: document.getElementById('env-drawer'),
    timeModeGroup: document.getElementById('time-mode-group'),
    weatherModeGroup: document.getElementById('weather-mode-group'),
    tempModeGroup: document.getElementById('temp-mode-group'),
    themeModeGroup: document.getElementById('theme-mode-group'),
    btnZoomOut: document.getElementById('btn-scene-zoom-out'),
    btnZoomIn: document.getElementById('btn-scene-zoom-in'),
    btnCatBubble: document.getElementById('btn-cat-bubble'),
    catBubbleText: document.getElementById('cat-bubble-text'),
    categoryPills: document.getElementById('category-pills'),
    reportSummary: document.getElementById('report-summary'),
    reportYearLabel: document.getElementById('report-year-label'),
    btnYearPrev: document.getElementById('btn-year-prev'),
    btnYearNext: document.getElementById('btn-year-next'),
    monthlyBarChart: document.getElementById('monthly-bar-chart'),
    statInstockCount: document.getElementById('stat-instock-count'),
    statTotalGrams: document.getElementById('stat-total-grams'),
    statTotalValue: document.getElementById('stat-total-value'),
    statDepletedCount: document.getElementById('stat-depleted-count'),
    statCards: document.querySelectorAll('.mini-stat-card'),
    searchInput: document.getElementById('search-input'),
    filterYear: document.getElementById('filter-year'),
    sortBy: document.getElementById('sort-by'),
    teaGrid: document.getElementById('tea-grid'),
    emptyState: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptyDesc: document.getElementById('empty-desc'),
    emptyActions: document.getElementById('empty-actions'),
    btnOpenMenu: document.getElementById('btn-open-menu'),
    btnCloseMenu: document.getElementById('btn-close-menu'),
    menuDrawer: document.getElementById('menu-drawer'),
    menuNotionWizard: document.getElementById('menu-notion-wizard'),
    menuExportJson: document.getElementById('menu-export-json'),
    menuImportJson: document.getElementById('menu-import-json'),
    menuLoadDemo: document.getElementById('menu-load-demo'),
    menuUploadBg: document.getElementById('menu-upload-bg'),
    uploadCatSlot: document.getElementById('upload-cat-slot'),
    menuUploadCat: document.getElementById('menu-upload-cat'),
    menuResetAssets: document.getElementById('menu-reset-assets'),
    menuToggleEnv: document.getElementById('menu-toggle-env'),
    menuRefreshGeo: document.getElementById('menu-refresh-geo'),
    weatherLocationNote: document.getElementById('weather-location-note'),
    outfitStatusNote: document.getElementById('outfit-status-note'),
    customBgInput: document.getElementById('custom-bg-input'),
    customCatInput: document.getElementById('custom-cat-input'),
    jsonFileInput: document.getElementById('json-file-input'),
    oracleModal: document.getElementById('oracle-modal'),
    oracleSubtitle: document.getElementById('oracle-subtitle'),
    oracleBody: document.getElementById('oracle-body'),
    detailModal: document.getElementById('detail-modal'),
    detailModalTitle: document.getElementById('detail-modal-title'),
    detailModalSubtitle: document.getElementById('detail-modal-subtitle'),
    detailModalBody: document.getElementById('detail-modal-body'),
    btnAddTea: document.getElementById('btn-add-tea'),
    btnEmptyAdd: document.getElementById('btn-empty-add'),
    btnEmptyDemo: document.getElementById('btn-empty-demo'),
    teaModal: document.getElementById('tea-modal'),
    teaModalTitle: document.getElementById('tea-modal-title'),
    teaForm: document.getElementById('tea-form'),
    teaId: document.getElementById('tea-id'),
    teaName: document.getElementById('tea-name'),
    teaCategory: document.getElementById('tea-category'),
    teaYear: document.getElementById('tea-year'),
    teaPurchaseDate: document.getElementById('tea-purchase-date'),
    teaShop: document.getElementById('tea-shop'),
    teaWeight: document.getElementById('tea-weight'),
    teaUnit: document.getElementById('tea-unit'),
    teaPrice: document.getElementById('tea-price'),
    teaNotes: document.getElementById('tea-notes'),
    teaFormError: document.getElementById('tea-form-error'),
    notionWizardModal: document.getElementById('notion-wizard-modal'),
    wizardTabs: document.querySelectorAll('.wizard-tab'),
    wizardCsvInput: document.getElementById('wizard-csv-input'),
    btnWizardChooseFile: document.getElementById('btn-wizard-choose-file'),
    wizardFileStatus: document.getElementById('wizard-file-status'),
    wizardMappingArea: document.getElementById('wizard-mapping-area'),
    wizardMappingGrid: document.getElementById('wizard-mapping-grid'),
    wizardStepOptions: document.getElementById('wizard-step-options'),
    wizardPreviewTable: document.getElementById('wizard-preview-table'),
    btnWizardImport: document.getElementById('btn-wizard-import'),
    toastContainer: document.getElementById('toast-container')
  };

  // =========================================================
  // 1. 多層水彩茶室合成引擎 + CSS 茶貓動畫 + 天氣穿搭
  // =========================================================
  const scene = {
    ctx: null,
    paperPattern: null,
    width: 640,
    height: 400,
    timeMode: 'auto',
    weatherMode: 'auto',
    tempMode: 'auto',
    themeMode: 'auto',
    liveWeather: { code: 0, temp: 22, type: 'clear' },
    locationLabel: DEFAULT_COORDS.label,
    targetZoom: 1,
    bubbleTimer: null,
    catActionTimer: null,
    catWanderTimer: null,
    cat: {
      xPct: 42,
      state: 'idle',
      dir: 1
    },
    particles: {
      rain: Array.from({ length: 44 }, () => ({ x: Math.random(), y: Math.random(), len: 8 + Math.random() * 10, speed: 0.013 + Math.random() * 0.01 })),
      clouds: [
        { x: 0.34, y: 0.24, s: 1.0, speed: 0.00018 },
        { x: 0.54, y: 0.20, s: 0.85, speed: 0.00013 },
        { x: 0.44, y: 0.30, s: 1.15, speed: 0.00015 }
      ],
      steam: Array.from({ length: 8 }, (_, i) => ({ offset: i / 8, drift: (Math.random() - 0.5) * 8 })),
      sunMotes: Array.from({ length: 14 }, () => ({ x: 0.3 + Math.random() * 0.45, y: 0.25 + Math.random() * 0.55, r: 1.5 + Math.random() * 2.5, phase: Math.random() * Math.PI * 2 }))
    }
  };

  function createPaperNoisePattern(ctx) {
    const off = document.createElement('canvas');
    off.width = 160;
    off.height = 160;
    const octx = off.getContext('2d');
    const imgData = octx.createImageData(off.width, off.height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const grain = (Math.random() - 0.5) * 42;
      const base = 244 + grain;
      data[i] = Math.min(255, Math.max(0, base));
      data[i + 1] = Math.min(255, Math.max(0, base - 2));
      data[i + 2] = Math.min(255, Math.max(0, base - 6));
      data[i + 3] = 20;
    }
    octx.putImageData(imgData, 0, 0);

    octx.strokeStyle = 'rgba(130, 120, 102, 0.06)';
    octx.lineWidth = 0.7;
    for (let f = 0; f < 22; f++) {
      const fx = Math.random() * off.width;
      const fy = Math.random() * off.height;
      const angle = Math.random() * Math.PI * 2;
      const len = 5 + Math.random() * 10;
      octx.beginPath();
      octx.moveTo(fx, fy);
      octx.lineTo(fx + Math.cos(angle) * len, fy + Math.sin(angle) * len);
      octx.stroke();
    }
    return ctx.createPattern(off, 'repeat');
  }

  function initCanvas() {
    scene.ctx = el.canvas.getContext('2d');
    scene.paperPattern = createPaperNoisePattern(scene.ctx);
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    syncCatVisuals();
    scheduleCatWander();
    requestAnimationFrame(animateScene);
    fetchWeather(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon, DEFAULT_COORDS.label);
  }

  function resizeCanvas() {
    const rect = el.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scene.width = Math.max(300, rect.width);
    scene.height = Math.max(220, rect.height);
    el.canvas.width = Math.round(scene.width * dpr);
    el.canvas.height = Math.round(scene.height * dpr);
    scene.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getEffectiveHour() {
    if (scene.timeMode === 'dawn') return 6;
    if (scene.timeMode === 'noon') return 14;
    if (scene.timeMode === 'dusk') return 18;
    if (scene.timeMode === 'night') return 23;
    return new Date().getHours();
  }

  function getEffectiveTimeOfDay() {
    const h = getEffectiveHour();
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 17) return 'noon';
    if (h >= 17 && h < 19) return 'dusk';
    return 'night';
  }

  function getEffectiveWeather() {
    if (scene.weatherMode !== 'auto') return scene.weatherMode;
    return scene.liveWeather.type;
  }

  function getEffectiveTemp() {
    if (scene.tempMode !== 'auto') return Number(scene.tempMode);
    return scene.liveWeather.temp !== null ? scene.liveWeather.temp : 22;
  }

  function getDailySeed10AM() {
    const d = new Date();
    if (d.getHours() < 10) d.setDate(d.getDate() - 1);
    const str = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash);
  }

  function resolveAutoOutfitSlot() {
    const hour = getEffectiveHour();
    const temp = getEffectiveTemp();
    const seed = getDailySeed10AM();
    const isNightPajama = hour >= 22 || hour < 10;

    if (isNightPajama) {
      return temp >= 26 ? 'pajama_summer' : 'pajama';
    }
    if (temp <= 10) return 'winter';
    if (temp <= 20) {
      const pool = ['default', 'sherlock', 'wizard'];
      return pool[seed % pool.length];
    }
    if (temp <= 30) return 'zen';
    return 'summer';
  }

  function getOutfitConfig() {
    const slot = scene.themeMode === 'auto' ? resolveAutoOutfitSlot() : scene.themeMode;
    const base = OUTFIT_SLOTS[slot] || OUTFIT_SLOTS.default;
    return { slot, label: base.name, ...base };
  }

  function resolveCatImageUrl(slot) {
    if (customAssets.catSlots && customAssets.catSlots[slot]) {
      return customAssets.catSlots[slot];
    }
    if (probedAssets.catUrls[slot]) {
      return probedAssets.catUrls[slot];
    }
    if (slot === 'pajama_summer' && probedAssets.catUrls.pajama) {
      return probedAssets.catUrls.pajama;
    }
    if (customAssets.catSlots && customAssets.catSlots.default) {
      return customAssets.catSlots.default;
    }
    if (probedAssets.catUrls.default) {
      return probedAssets.catUrls.default;
    }
    return '';
  }

  function syncCatVisuals() {
    const outfit = getOutfitConfig();
    const imgSrc = resolveCatImageUrl(outfit.slot);

    if (imgSrc) {
      if (lastAppliedCatSrc !== imgSrc) {
        el.catImg.src = imgSrc;
        lastAppliedCatSrc = imgSrc;
      }
      el.catImg.hidden = false;
      el.catFallbackCanvas.hidden = true;
    } else {
      el.catImg.hidden = true;
      el.catFallbackCanvas.hidden = false;
      if (lastAppliedCatSlot !== outfit.slot || lastAppliedCatSrc !== '') {
        lastAppliedCatSrc = '';
        lastAppliedCatSlot = outfit.slot;
        renderFallbackCatCanvas(outfit);
      }
    }
  }

  function renderFallbackCatCanvas(outfit) {
    const canvas = el.catFallbackCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    drawTeaCat(ctx, W * 0.5, H * 0.64, 92, { state: 'idle', dir: 1, walkPhase: 0, brewPhase: 0 }, outfit);
  }

  function updateEnvStatusBadge() {
    const tod = getEffectiveTimeOfDay();
    const wType = getEffectiveWeather();
    const temp = Math.round(getEffectiveTemp());
    const outfit = getOutfitConfig();
    const todMap = { dawn: '日出', noon: '正午', dusk: '黃昏', night: '夜晚' };
    const wMap = { clear: '晴', cloudy: '陰', rain: '雨' };

    el.envStatusText.textContent = `${scene.locationLabel}・${todMap[tod]}・${wMap[wType]} ${temp}°C・${outfit.label}`;
    el.outfitStatusNote.textContent = `穿搭：${outfit.label}`;
    el.envStatusDot.style.backgroundColor = tod === 'night' ? '#D4B46A' : (wType === 'rain' ? '#6B8E9B' : '#7C9070');
    el.nightWarmOverlay.hidden = !(tod === 'night' || tod === 'dusk');
    syncCatVisuals();
    refreshCatPoseBubble();
  }

  async function fetchWeather(lat, lon, label) {
    scene.locationLabel = label;
    el.weatherLocationNote.textContent = `地區：${label}`;
    updateEnvStatusBadge();

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,temperature_2m`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather API failed');
      const data = await res.json();
      const code = data?.current?.weather_code ?? 0;
      const temp = data?.current?.temperature_2m ?? 22;
      let type = 'clear';
      if (code >= 51) type = 'rain';
      else if (code >= 2) type = 'cloudy';
      scene.liveWeather = { code, temp, type };
      updateEnvStatusBadge();
    } catch (err) {
      updateEnvStatusBadge();
    }
  }

  function requestUserGeolocation() {
    if (!navigator.geolocation) { showToast('瀏覽器不支援定位，將維持香港預設天氣。'); return; }
    showToast('正在取得裝置位置以更新茶室天氣⋯');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeather(pos.coords.latitude.toFixed(4), pos.coords.longitude.toFixed(4), '目前位置');
        showToast('已更新為您所在位置的即時天氣。');
      },
      () => showToast('未取得定位權限，維持香港預設天氣。'),
      { timeout: 8000 }
    );
  }

  function setCatBubbleText(text, autoReset = true) {
    el.catBubbleText.textContent = text;
    clearTimeout(scene.bubbleTimer);
    if (autoReset) {
      scene.bubbleTimer = setTimeout(() => { el.catBubbleText.textContent = '今天喝什麼茶？'; }, 4200);
    }
  }

  const SPOT_CONFIG = {
    walk: { yPct: 82, scale: 1 },
    brewing: { xPct: 49, yPct: 74, scale: 0.92 },
    window: { xPct: 48, yPct: 56, scale: 0.72 },
    chair: { xPct: 73, yPct: 66, scale: 0.82 },
    cabinet: { xPct: 21, yPct: 78, scale: 0.94 }
  };

  function getWindowWeatherBubble() {
    const tod = getEffectiveTimeOfDay();
    const weather = getEffectiveWeather();
    if (tod === 'night') return '🌙 夜色靜謐';
    if (weather === 'rain') return '🌧️ 聽雨品茗';
    if (weather === 'cloudy') return '☁️ 雲朵漫步';
    return '☀️ 晴朗賞景';
  }

  function refreshCatPoseBubble() {
    if (!el.catMiniBubble) return;
    if (scene.cat.state === 'brewing') {
      el.catMiniBubble.textContent = '🍵 正在泡茶...';
      el.catMiniBubble.hidden = false;
    } else if (scene.cat.state === 'window') {
      el.catMiniBubble.textContent = getWindowWeatherBubble();
      el.catMiniBubble.hidden = false;
    } else if (scene.cat.state === 'chair') {
      el.catMiniBubble.textContent = '🪑 吊椅晃呀晃～';
      el.catMiniBubble.hidden = false;
    } else {
      el.catMiniBubble.hidden = true;
    }
  }

  function moveCatToSpot(spotName, customX = null, durationMs = 2200, onArrive = null) {
    const cfg = SPOT_CONFIG[spotName] || SPOT_CONFIG.walk;
    const targetX = spotName === 'walk'
      ? Math.max(25, Math.min(68, customX !== null ? customX : (25 + Math.random() * 43)))
      : cfg.xPct;
    const targetY = cfg.yPct;
    const targetScale = cfg.scale;

    const dx = targetX - scene.cat.xPct;
    if (Math.abs(dx) > 0.5) scene.cat.dir = dx >= 0 ? 1 : -1;
    scene.cat.xPct = targetX;
    scene.cat.state = spotName === 'cabinet' ? 'picking' : 'walking';

    el.catActor.classList.toggle('is-facing-left', scene.cat.dir < 0);
    el.catActor.classList.toggle('is-picking', spotName === 'cabinet');
    el.catActor.classList.add('is-walking');
    el.catActor.classList.remove('is-brewing', 'is-window', 'is-chair');
    if (el.catMiniBubble) el.catMiniBubble.hidden = true;

    el.catActor.style.left = `${targetX.toFixed(1)}%`;
    el.catActor.style.top = `${targetY}%`;
    el.catActor.style.setProperty('--cat-scale', String(targetScale));

    clearTimeout(scene.catActionTimer);
    scene.catActionTimer = setTimeout(() => {
      el.catActor.classList.remove('is-walking', 'is-picking');
      scene.cat.state = spotName === 'cabinet' ? 'idle' : spotName;

      if (spotName === 'brewing') el.catActor.classList.add('is-brewing');
      else if (spotName === 'window') {
        el.catActor.classList.add('is-window');
        el.catActor.classList.toggle('is-facing-left', true);
      } else if (spotName === 'chair') {
        el.catActor.classList.add('is-chair');
        el.catActor.classList.toggle('is-facing-left', true);
      }

      refreshCatPoseBubble();
      if (typeof onArrive === 'function') onArrive();
    }, durationMs);
  }

  function scheduleCatWander() {
    clearTimeout(scene.catWanderTimer);
    const delay = 10000 + Math.random() * 5000;
    scene.catWanderTimer = setTimeout(() => {
      if (scene.cat.state !== 'picking') {
        const spots = ['walk', 'brewing', 'window', 'chair'];
        const candidates = spots.filter((s) => s === 'walk' || s !== scene.cat.state);
        const nextSpot = candidates[Math.floor(Math.random() * candidates.length)];
        moveCatToSpot(nextSpot);
      }
      scheduleCatWander();
    }, delay);
  }

  function triggerCatBrew(teaName = '') {
    if (teaName) setCatBubbleText(`正在溫壺沖泡「${teaName}」⋯⋯`);
    moveCatToSpot('brewing', null, 1900);
    scheduleCatWander();
  }

  function triggerCatPickTea(onPicked) {
    setCatBubbleText('正在左側茶櫃挑選好茶⋯⋯', false);
    moveCatToSpot('cabinet', null, 1300, () => {
      if (typeof onPicked === 'function') onPicked();
    });
    scheduleCatWander();
  }

  function animateScene() {
    drawTearoom();
    requestAnimationFrame(animateScene);
  }

  function drawTearoom() {
    const ctx = scene.ctx;
    const W = scene.width;
    const H = scene.height;
    const tod = getEffectiveTimeOfDay();
    const weather = getEffectiveWeather();
    const isNight = tod === 'night';
    const isDusk = tod === 'dusk';

    ctx.clearRect(0, 0, W, H);
    ctx.save();

    const winX = W * 0.31;
    const winY = H * 0.09;
    const winW = W * 0.35;
    const winH = H * 0.44;

    // 1. 動態窗外天空與天氣
    drawWindowSkyAndWeather(ctx, winX, winY, winW, winH, tod, weather);

    // 2. 背景圖層：自訂上傳圖 > assets/tearoom-bg.png > 內建多層水彩茶室
    const bgSource = customBgImg || probedAssets.bgImg;
    if (bgSource) {
      drawCoverImage(ctx, bgSource, 0, 0, W, H);
    } else {
      drawHighDetailWatercolorRoom(ctx, W, H, winX, winY, winW, winH, tod, isNight, isDusk);
    }

    // 3. 功夫茶具水蒸氣（當貓咪在茶桌前沖泡時）
    if (scene.cat.state === 'brewing') {
      drawTeaSteam(ctx, W * 0.49, H * 0.69);
    }

    // 4. 晴天室內陽光光束
    if (weather === 'clear' && !isNight) {
      drawSunbeams(ctx, W, H, winX, winY, winW, winH, tod);
    }

    // 5. 夜晚環境微暗層（搭配 DOM 的 mix-blend-mode: soft-light 暖黃光暈）
    if (isNight) {
      ctx.fillStyle = 'rgba(20, 28, 45, 0.16)';
      ctx.fillRect(0, 0, W, H);
    }

    // 6. 宣紙纖維噪點質感圖層
    if (scene.paperPattern) {
      ctx.fillStyle = scene.paperPattern;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  function drawCoverImage(ctx, img, x, y, w, h) {
    const scale = Math.max(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function drawHighDetailWatercolorRoom(ctx, W, H, wx, wy, ww, wh, tod, isNight, isDusk) {
    const wallGrad = ctx.createLinearGradient(0, 0, 0, H * 0.68);
    wallGrad.addColorStop(0, isNight ? '#CFD7DF' : '#E7EEF4');
    wallGrad.addColorStop(1, isNight ? '#DCE1E6' : '#F4F7FA');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, wy);
    ctx.fillRect(0, wy, wx, H * 0.68 - wy);
    ctx.fillRect(wx + ww, wy, W - (wx + ww), H * 0.68 - wy);
    ctx.fillRect(wx, wy + wh, ww, H * 0.68 - (wy + wh));

    ctx.fillStyle = isNight ? '#CFC5B4' : '#E8DFD1';
    ctx.fillRect(0, 0, W, H * 0.045);

    const floorGrad = ctx.createLinearGradient(0, H * 0.68, 0, H);
    floorGrad.addColorStop(0, isNight ? '#C2B097' : '#DFCDB4');
    floorGrad.addColorStop(1, isNight ? '#B29E82' : '#D0BA9B');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, H * 0.68, W, H * 0.32);

    ctx.strokeStyle = 'rgba(130, 108, 82, 0.16)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 6; i++) {
      const fy = H * (0.68 + i * 0.052);
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(W, fy); ctx.stroke();
    }

    drawFrenchWindowAndWindowSeat(ctx, wx, wy, ww, wh, isNight);

    const inStockCount = teas.filter((t) => (Number(t.weight) || 0) > 0).length;
    drawDetailedTeaCabinet(ctx, W * 0.04, H * 0.14, W * 0.21, H * 0.62, Math.max(4, Math.min(18, inStockCount + 3)), isNight);

    drawSofaAndLamp(ctx, W * 0.77, H * 0.50, W * 0.21, H * 0.24, isNight || isDusk);
    drawHangingRattanChair(ctx, W * 0.70, H * 0.045, H * 0.54, isNight);

    ctx.save();
    const rugGrad = ctx.createRadialGradient(W * 0.50, H * 0.78, 10, W * 0.50, H * 0.78, W * 0.22);
    rugGrad.addColorStop(0, '#EFECE4');
    rugGrad.addColorStop(1, '#DDD7C8');
    ctx.fillStyle = rugGrad;
    ctx.strokeStyle = '#C4BCAB';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(W * 0.50, H * 0.78, W * 0.22, H * 0.095, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawPottedPlant(ctx, W * 0.275, H * 0.66, H * 0.13);
    drawGongfuTeaTable(ctx, W * 0.50, H * 0.74, W * 0.19, H * 0.10);
  }

  function drawFrenchWindowAndWindowSeat(ctx, x, y, w, h, isNight) {
    ctx.save();
    ctx.strokeStyle = '#877058';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);

    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.28, y); ctx.lineTo(x + w * 0.28, y + h);
    ctx.moveTo(x + w * 0.72, y); ctx.lineTo(x + w * 0.72, y + h);
    ctx.moveTo(x, y + h * 0.45); ctx.lineTo(x + w, y + h * 0.45);
    ctx.stroke();

    ctx.fillStyle = isNight ? '#D1C8B4' : '#F4EBD7';
    ctx.strokeStyle = '#BBAE97';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 3);
    ctx.lineTo(x + w * 0.15, y - 3);
    ctx.quadraticCurveTo(x + w * 0.09, y + h * 0.55, x + w * 0.14, y + h + 14);
    ctx.lineTo(x - 6, y + h + 14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + w + 6, y - 3);
    ctx.lineTo(x + w * 0.85, y - 3);
    ctx.quadraticCurveTo(x + w * 0.91, y + h * 0.55, x + w * 0.86, y + h + 14);
    ctx.lineTo(x + w + 6, y + h + 14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    const seatY = y + h;
    ctx.fillStyle = '#D8CCB8';
    ctx.strokeStyle = '#877058';
    ctx.lineWidth = 1.5;
    ctx.fillRect(x - 6, seatY, w + 12, 22);
    ctx.strokeRect(x - 6, seatY, w + 12, 22);

    ctx.fillStyle = '#EBF0F5';
    ctx.beginPath(); ctx.roundRect(x - 2, seatY - 7, w + 4, 10, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B8C9BA';
    ctx.beginPath(); ctx.roundRect(x + 10, seatY - 17, 22, 13, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E6D6B8';
    ctx.beginPath(); ctx.roundRect(x + w - 34, seatY - 16, 20, 12, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawDetailedTeaCabinet(ctx, x, y, w, h, jarCount, isNight) {
    ctx.save();
    ctx.fillStyle = isNight ? '#B89B78' : '#D4B692';
    ctx.strokeStyle = '#7A6044';
    ctx.lineWidth = 1.8;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = isNight ? '#9C8162' : '#BE9E79';
    ctx.fillRect(x + 5, y + 5, w - 10, h - 10);

    const rows = 4;
    const rowH = (h - 10) / rows;
    const jarColors = ['#7C9070', '#8E704D', '#CBD5E0', '#ED8936', '#805AD5', '#4FD1C5'];
    let drawn = 0;

    for (let r = 0; r < rows; r++) {
      const shelfY = y + 5 + (r + 1) * rowH;
      ctx.fillStyle = '#D4B692';
      ctx.fillRect(x + 3, shelfY - 4, w - 6, 4);

      if (r === rows - 1) {
        for (let c = 0; c < 3; c++) {
          const cx = x + 16 + c * ((w - 28) / 3);
          const cy = shelfY - 15;
          ctx.fillStyle = c % 2 === 0 ? '#E8DEC8' : '#D5C7AC';
          ctx.strokeStyle = '#5E4D3B';
          ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#805AD5';
          ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        continue;
      }

      const cols = 3;
      const cellW = (w - 18) / cols;
      for (let c = 0; c < cols; c++) {
        if (drawn >= jarCount) break;
        const jx = x + 9 + c * cellW;
        const jw = Math.max(10, cellW - 5);
        const jh = rowH * 0.58;
        const jy = shelfY - 4 - jh;

        ctx.fillStyle = jarColors[(r + c) % jarColors.length];
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(jx, jy, jw, jh, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(jx + 1, jy - 2, jw - 2, 3);
        drawn++;
      }
    }
    ctx.restore();
  }

  function drawHangingRattanChair(ctx, cx, topY, bottomY, isNight) {
    ctx.save();
    ctx.strokeStyle = '#8B7355';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx, bottomY - 46); ctx.stroke();

    ctx.fillStyle = isNight ? 'rgba(195, 165, 125, 0.4)' : 'rgba(218, 190, 148, 0.45)';
    ctx.strokeStyle = '#8B6F4E';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(cx, bottomY - 18, 22, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(139, 111, 78, 0.45)';
    ctx.beginPath();
    ctx.moveTo(cx - 14, bottomY - 34); ctx.lineTo(cx + 14, bottomY - 4);
    ctx.moveTo(cx + 14, bottomY - 34); ctx.lineTo(cx - 14, bottomY - 4);
    ctx.stroke();

    ctx.fillStyle = '#DCE6EE';
    ctx.beginPath(); ctx.ellipse(cx, bottomY - 8, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawSofaAndLamp(ctx, x, y, w, h, lit) {
    ctx.save();
    const lx = x + w * 0.25;
    const ly = y - 22;
    ctx.strokeStyle = '#735B43';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(lx, y + 10); ctx.lineTo(lx, ly); ctx.stroke();

    ctx.fillStyle = lit ? '#FFF3C4' : '#F4EFE4';
    ctx.strokeStyle = '#8C7B65';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(lx - 11, ly); ctx.lineTo(lx + 11, ly);
    ctx.lineTo(lx + 7, ly - 16); ctx.lineTo(lx - 7, ly - 16);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ECEFF2';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(x, y, w, h * 0.72, 8); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath(); ctx.roundRect(x + 6, y + h * 0.34, w - 12, h * 0.36, 5); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#C9D8C5';
    ctx.beginPath(); ctx.roundRect(x + 10, y + 6, 18, 16, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawGongfuTeaTable(ctx, cx, cy, w, h) {
    ctx.save();
    ctx.fillStyle = '#8E6D4B';
    ctx.fillRect(cx - w * 0.36, cy + h * 0.2, 6, h * 0.75);
    ctx.fillRect(cx + w * 0.36 - 6, cy + h * 0.2, 6, h * 0.75);

    ctx.fillStyle = '#C9A479';
    ctx.strokeStyle = '#73573B';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.5, h * 0.36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    const potX = cx - 14;
    const potY = cy - 6;
    ctx.fillStyle = '#7C5D4B';
    ctx.strokeStyle = '#2C302E';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(potX, potY, 9.5, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(potX + 8, potY - 1); ctx.lineTo(potX + 14, potY - 6); ctx.stroke();

    ctx.fillStyle = 'rgba(226, 240, 248, 0.85)';
    ctx.beginPath(); ctx.roundRect(cx + 2, cy - 8, 9, 8, 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(cx + 15, cy - 6, 6, 5, 2);
    ctx.roundRect(cx + 23, cy - 4, 6, 5, 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawTeaSteam(ctx, potX, potY) {
    ctx.save();
    const t = Date.now() * 0.0012;
    scene.particles.steam.forEach((s) => {
      const p = (t + s.offset) % 1;
      const sx = potX + Math.sin(p * 6 + s.offset * 10) * 4 + s.drift * p;
      const sy = potY - 14 - p * 34;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - p) * 0.82})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(sx, sy, 2.5 + p * 3, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();
  }

  function drawWindowSkyAndWeather(ctx, x, y, w, h, tod, weather) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    if (tod === 'dawn') {
      grad.addColorStop(0, '#9BB7CC'); grad.addColorStop(0.55, '#EBD2BC'); grad.addColorStop(1, '#F8E7C8');
    } else if (tod === 'noon') {
      grad.addColorStop(0, weather === 'rain' ? '#9CB0BC' : '#95C3DF');
      grad.addColorStop(0.6, weather === 'cloudy' ? '#CFDADF' : '#D5E9F5');
      grad.addColorStop(1, '#EEF5F0');
    } else if (tod === 'dusk') {
      grad.addColorStop(0, '#5F6D94'); grad.addColorStop(0.5, '#D48C72'); grad.addColorStop(1, '#F5C98B');
    } else {
      grad.addColorStop(0, '#1B273B'); grad.addColorStop(0.6, '#2D3F5A'); grad.addColorStop(1, '#435872');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    if (tod === 'night') {
      ctx.fillStyle = '#F7E9B8';
      ctx.beginPath(); ctx.arc(x + w * 0.74, y + h * 0.25, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#243247';
      ctx.beginPath(); ctx.arc(x + w * 0.77, y + h * 0.23, 10, 0, Math.PI * 2); ctx.fill();
    } else if (weather === 'clear') {
      ctx.fillStyle = tod === 'dusk' ? 'rgba(255, 214, 135, 0.75)' : 'rgba(255, 248, 214, 0.8)';
      ctx.beginPath(); ctx.arc(x + w * 0.28, y + h * 0.25, 15, 0, Math.PI * 2); ctx.fill();
    }

    if (weather === 'cloudy' || weather === 'clear') {
      const cloudAlpha = weather === 'cloudy' ? 0.82 : 0.45;
      ctx.fillStyle = tod === 'night' ? 'rgba(180, 195, 215, 0.25)' : `rgba(255, 253, 248, ${cloudAlpha})`;
      scene.particles.clouds.forEach((c) => {
        c.x += c.speed;
        if (c.x > 0.78) c.x = 0.24;
        const cx = x + (c.x - 0.3) * w * 1.4;
        const cy = y + c.y * h * 1.1;
        const r = 13 * c.s;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.9, cy - 3, r * 0.8, 0, Math.PI * 2);
        ctx.arc(cx - r * 0.8, cy + 2, r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.fillStyle = tod === 'night' ? '#2A3B36' : (tod === 'dusk' ? '#798572' : '#9EB59B');
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w * 0.25, y + h * 0.62, x + w * 0.55, y + h * 0.76);
    ctx.quadraticCurveTo(x + w * 0.80, y + h * 0.64, x + w, y + h * 0.80);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    if (weather === 'rain') {
      ctx.strokeStyle = 'rgba(230, 240, 248, 0.68)';
      ctx.lineWidth = 1.2;
      scene.particles.rain.forEach((drop) => {
        drop.y += drop.speed;
        drop.x -= drop.speed * 0.18;
        if (drop.y > 1) { drop.y = 0; drop.x = Math.random(); }
        const rx = x + drop.x * w;
        const ry = y + drop.y * h;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2.5, ry + drop.len); ctx.stroke();
      });
    }
    ctx.restore();
  }

  function drawPottedPlant(ctx, x, y, h) {
    ctx.save();
    ctx.fillStyle = '#B87A5C';
    ctx.strokeStyle = '#5E4335';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y); ctx.lineTo(x + 9, y + h * 0.4); ctx.lineTo(x - 9, y + h * 0.4);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#7C9070';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 6, y - h * 0.4, x - 12, y - h * 0.65);
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - h * 0.45, x + 10, y - h * 0.72);
    ctx.moveTo(x, y); ctx.lineTo(x, y - h * 0.78);
    ctx.stroke();

    ctx.fillStyle = '#7C9070';
    [[-12, -0.65, -0.4], [10, -0.72, 0.4], [0, -0.78, 0.1]].forEach(([lx, ly, rot]) => {
      ctx.save(); ctx.translate(x + lx, y + h * ly); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawTeaCat(ctx, x, y, size, cat, outfit) {
    ctx.save();
    ctx.translate(x, y);
    const s = size / 60;
    ctx.scale(s, s);

    ctx.strokeStyle = '#6E6C67';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, 10);
    ctx.quadraticCurveTo(-28, 4, -24, -10);
    ctx.stroke();

    ctx.strokeStyle = '#2C302E';
    ctx.lineWidth = 1.8;

    if (outfit.mode === 'pajama') {
      ctx.fillStyle = outfit.palette.main;
      ctx.beginPath(); ctx.roundRect(-14, -8, 28, 26, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = outfit.palette.trim;
      ctx.beginPath(); ctx.roundRect(-8, -8, 16, 5, 2); ctx.fill();
      if (outfit.sub === 'plush') {
        ctx.beginPath(); ctx.arc(-11, 16, 4, 0, Math.PI * 2); ctx.arc(0, 17, 4, 0, Math.PI * 2); ctx.arc(11, 16, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (outfit.hasCoat === 'none') {
      ctx.fillStyle = '#B8B5AE';
      ctx.beginPath(); ctx.roundRect(-13, -8, 26, 25, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath(); ctx.ellipse(2, 4, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      const width = outfit.hasCoat === 'thick' ? 30 : 26;
      ctx.fillStyle = outfit.palette.coat;
      ctx.beginPath(); ctx.roundRect(-width / 2, -8, width, 26, 9); ctx.fill(); ctx.stroke();

      if (outfit.themeKey === 'office') {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(4, -8); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = outfit.palette.scarf;
        ctx.fillRect(-1.5, -3, 3, 12);
      } else if (outfit.themeKey === 'zen') {
        ctx.fillStyle = '#73573B';
        for (let b = -6; b <= 6; b += 3) { ctx.beginPath(); ctx.arc(b, -4 + Math.abs(b) * 0.35, 1.8, 0, Math.PI * 2); ctx.fill(); }
      } else if (outfit.themeKey === 'holmes') {
        ctx.fillStyle = outfit.palette.accent;
        ctx.beginPath(); ctx.roundRect(-15, -8, 30, 10, 5); ctx.fill(); ctx.stroke();
      }
    }

    ctx.fillStyle = '#A6A39D';
    ctx.beginPath();
    ctx.ellipse(-6, 20, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(6, 20, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    if (outfit.hasFan) {
      ctx.save();
      ctx.translate(15, 2);
      ctx.strokeStyle = '#7C6245'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -4); ctx.stroke();
      ctx.fillStyle = '#C8B87E'; ctx.strokeStyle = '#6D623B'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(0, -14, 12, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    if (outfit.hasScarf) {
      ctx.fillStyle = outfit.palette.scarf;
      ctx.strokeStyle = '#2C302E'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-13, -10, 26, 7, 3); ctx.fill(); ctx.stroke();
      ctx.fillRect(4, -5, 6, 13); ctx.strokeRect(4, -5, 6, 13);
    }

    ctx.fillStyle = '#A6A39D'; ctx.strokeStyle = '#2C302E'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, -20, 15, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, -27); ctx.lineTo(-15, -39); ctx.lineTo(-4, -32); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -27); ctx.lineTo(15, -39); ctx.lineTo(4, -32); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath(); ctx.ellipse(2, -16, 8, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2C302E'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-4, -20, 4.2, 0, Math.PI * 2); ctx.arc(6, -20, 4.2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2C302E';
    ctx.beginPath(); ctx.arc(-3.5, -20, 1.4, 0, Math.PI * 2); ctx.arc(6.5, -20, 1.4, 0, Math.PI * 2); ctx.fill();

    if (outfit.mode === 'pajama' && outfit.hasHat) {
      ctx.fillStyle = outfit.palette.cap; ctx.strokeStyle = '#2C302E'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-13, -27); ctx.quadraticCurveTo(0, -48, 16, -34); ctx.lineTo(12, -27); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(17, -34, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (outfit.mode === 'day' && outfit.hasHat) {
      ctx.fillStyle = outfit.palette.hat; ctx.strokeStyle = '#2C302E'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, -28, 13, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -42, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawSunbeams(ctx, W, H, wx, wy, ww, wh, tod) {
    ctx.save();
    const alpha = tod === 'dusk' ? 0.14 : 0.11;
    ctx.fillStyle = tod === 'dusk' ? `rgba(255, 200, 120, ${alpha})` : `rgba(255, 250, 224, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(wx, wy + wh * 0.3);
    ctx.lineTo(wx + ww, wy + wh * 0.2);
    ctx.lineTo(wx + ww + W * 0.14, H * 0.92);
    ctx.lineTo(wx - W * 0.04, H * 0.92);
    ctx.closePath();
    ctx.fill();

    const t = Date.now() * 0.001;
    scene.particles.sunMotes.forEach((m) => {
      const mx = m.x * W + Math.sin(t + m.phase) * 6;
      const my = m.y * H + Math.cos(t * 0.8 + m.phase) * 4;
      ctx.fillStyle = 'rgba(255, 252, 232, 0.45)';
      ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  // =========================================================
  // 2. 「今天喝什麼茶？」抽籤互動
  // =========================================================
  function openTeaOracle() {
    const inStockTeas = teas.filter((t) => (Number(t.weight) || 0) > 0);
    if (inStockTeas.length === 0) {
      el.oracleSubtitle.textContent = '目前茶櫃空空如也';
      el.oracleBody.innerHTML = `
        <p class="oracle-prompt">茶罐目前都喝光囉，先新增茶葉或載入示範茶品吧！</p>
        <div class="oracle-ticket-actions">
          <button type="button" class="btn btn-primary" id="oracle-add-btn">新增茶葉</button>
          <button type="button" class="btn btn-ghost" id="oracle-demo-btn">載入示範資料</button>
        </div>
      `;
      document.getElementById('oracle-add-btn').addEventListener('click', () => { closeModal('oracle-modal'); openTeaModal(); });
      document.getElementById('oracle-demo-btn').addEventListener('click', () => { closeModal('oracle-modal'); loadDemoData(); });
      openModal('oracle-modal');
      return;
    }

    const availableCategories = [...new Set(inStockTeas.map((t) => t.category || '其他茶品'))];
    const shuffled = availableCategories.sort(() => Math.random() - 0.5).slice(0, 3);

    el.oracleSubtitle.textContent = '從目前尚有庫存的茶類中隨機推薦';
    el.oracleBody.innerHTML = `
      <p class="oracle-prompt">「今天想喝什麼茶呢？」</p>
      <div class="oracle-choices">
        ${shuffled.map((cat) => {
          const count = inStockTeas.filter((t) => (t.category || '其他茶品') === cat).length;
          return `
            <button type="button" class="oracle-choice-btn" data-oracle-cat="${escapeHtml(cat)}">
              <span>${escapeHtml(cat)}</span>
              <span style="font-size:0.8rem;color:#7C9070">${count} 款在庫 →</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    el.oracleBody.querySelectorAll('button[data-oracle-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosenCat = btn.getAttribute('data-oracle-cat');
        closeModal('oracle-modal');
        triggerCatPickTea(() => showOracleResult(chosenCat));
      });
    });

    openModal('oracle-modal');
  }

  function showOracleResult(category, excludeId = '') {
    const pool = teas.filter((t) => (Number(t.weight) || 0) > 0 && (t.category || '其他茶品') === category);
    if (pool.length === 0) return;

    const candidates = pool.length > 1 && excludeId ? pool.filter((t) => t.id !== excludeId) : pool;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    const step = getBrewStep(picked.unit).amount;

    el.oracleSubtitle.textContent = `茶貓從「${category}」茶櫃為您取出`;
    el.oracleBody.innerHTML = `
      <div class="oracle-ticket">
        <div class="oracle-ticket-title">${escapeHtml(picked.name)}</div>
        <div class="oracle-ticket-meta">
          <span>${picked.year ? `${picked.year} 年` : '年份未記'}</span>
          <span>·</span>
          <span>剩餘 ${picked.weight} ${escapeHtml(picked.unit)}</span>
          ${picked.shop ? `<span>·</span><span>${escapeHtml(picked.shop)}</span>` : ''}
        </div>
        ${picked.notes ? `<p class="oracle-ticket-notes">${escapeHtml(picked.notes)}</p>` : ''}
      </div>
      <div class="oracle-ticket-actions">
        <button type="button" class="btn btn-primary" id="btn-oracle-brew">就泡這款 (-${step}${escapeHtml(picked.unit)})</button>
        <button type="button" class="btn btn-ghost" id="btn-oracle-reroll">換一罐</button>
      </div>
    `;

    document.getElementById('btn-oracle-brew').addEventListener('click', () => { closeModal('oracle-modal'); quickBrew(picked.id); });
    document.getElementById('btn-oracle-reroll').addEventListener('click', () => {
      closeModal('oracle-modal');
      triggerCatPickTea(() => showOracleResult(category, picked.id));
    });
    openModal('oracle-modal');
  }

  // =========================================================
  // 3. 初始化、儲存、assets/ 探測、自訂上傳與事件綁定
  // =========================================================
  function init() {
    loadFromStorage();
    loadCustomAssets();
    probeDefaultAssets();
    bindNavAvatarFallback();
    bindEvents();
    initCanvas();
    renderAll();
    registerServiceWorker();
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js').catch(() => {});
      });
    }
  }

  function bindNavAvatarFallback() {
    if (!el.navAvatarImg || !el.navAvatarFallback) return;
    el.navAvatarImg.addEventListener('error', () => {
      el.navAvatarImg.hidden = true;
      el.navAvatarFallback.hidden = false;
    });
    el.navAvatarImg.addEventListener('load', () => {
      el.navAvatarImg.hidden = false;
      el.navAvatarFallback.hidden = true;
    });
    if (customAssets.catSlots && customAssets.catSlots.default) {
      el.navAvatarImg.src = customAssets.catSlots.default;
    }
  }

  function probeDefaultAssets() {
    const bgProbe = new Image();
    bgProbe.onload = () => { probedAssets.bgImg = bgProbe; };
    bgProbe.src = 'assets/tearoom-bg.png';

    Object.keys(OUTFIT_SLOTS).forEach((slot) => {
      const url = `assets/cat_${slot}.png`;
      const img = new Image();
      img.onload = () => {
        probedAssets.catUrls[slot] = url;
        syncCatVisuals();
      };
      img.src = url;
    });
  }

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) teas = parsed.map(normalizeTeaRecord);
      }
      const rawLogs = localStorage.getItem(BREW_LOGS_KEY);
      if (rawLogs) {
        const parsedLogs = JSON.parse(rawLogs);
        if (Array.isArray(parsedLogs)) brewLogs = parsedLogs;
      }
    } catch (err) {
      teas = [];
      brewLogs = [];
    }
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(teas));
      localStorage.setItem(BREW_LOGS_KEY, JSON.stringify(brewLogs));
    } catch (err) {
      showToast('瀏覽器儲存空間不足。');
    }
  }

  function loadCustomAssets() {
    try {
      const raw = localStorage.getItem(ASSETS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        customAssets = {
          bgDataUrl: parsed?.bgDataUrl || '',
          catSlots: parsed?.catSlots && typeof parsed.catSlots === 'object' ? parsed.catSlots : {}
        };
        if (customAssets.bgDataUrl) {
          const img = new Image();
          img.onload = () => { customBgImg = img; };
          img.src = customAssets.bgDataUrl;
        }
      }
    } catch (err) {
      customAssets = { bgDataUrl: '', catSlots: {} };
    }
  }

  function handleCustomImageUpload(file, mode, slot = 'default') {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = mode === 'bg' ? 1200 : 600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const off = document.createElement('canvas');
        off.width = Math.round(img.width * scale);
        off.height = Math.round(img.height * scale);
        off.getContext('2d').drawImage(img, 0, 0, off.width, off.height);
        const dataUrl = mode === 'bg' ? off.toDataURL('image/jpeg', 0.85) : off.toDataURL('image/png');

        if (mode === 'bg') {
          customAssets.bgDataUrl = dataUrl;
          customBgImg = img;
        } else {
          customAssets.catSlots[slot] = dataUrl;
          if (slot === 'default' && el.navAvatarImg) {
            el.navAvatarImg.src = dataUrl;
          }
          syncCatVisuals();
        }
        try {
          localStorage.setItem(ASSETS_KEY, JSON.stringify(customAssets));
          showToast(mode === 'bg' ? '已更新自訂茶室背景圖。' : `已更新「${OUTFIT_SLOTS[slot]?.name || slot}」造型立繪。`);
        } catch (err) {
          showToast('圖片檔案過大，無法儲存於本機。');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function normalizeTeaRecord(item) {
    return {
      id: item.id || generateId(),
      name: String(item.name || '').trim(),
      category: String(item.category || '').trim(),
      year: item.year ? Number(item.year) || '' : '',
      purchaseDate: String(item.purchaseDate || '').trim(),
      shop: String(item.shop || '').trim(),
      weight: item.weight !== '' && item.weight !== null && item.weight !== undefined ? Math.max(0, Number(item.weight) || 0) : 0,
      unit: ['g', '兩', '餅'].includes(item.unit) ? item.unit : 'g',
      price: item.price !== '' && item.price !== null && item.price !== undefined ? Math.max(0, Number(item.price) || 0) : 0,
      notes: String(item.notes || '').trim(),
      purchases: Array.isArray(item.purchases) ? item.purchases : [],
      diaries: Array.isArray(item.diaries) ? item.diaries : [],
      updatedAt: Number(item.updatedAt) || Date.now()
    };
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return 'tea-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  }

  function bindEvents() {
    el.btnOpenMenu.addEventListener('click', () => { el.menuDrawer.hidden = false; });
    el.btnCloseMenu.addEventListener('click', () => { el.menuDrawer.hidden = true; });
    el.menuDrawer.addEventListener('click', (e) => { if (e.target === el.menuDrawer) el.menuDrawer.hidden = true; });

    el.menuNotionWizard.addEventListener('click', () => { el.menuDrawer.hidden = true; openNotionWizard(); });
    el.menuExportJson.addEventListener('click', () => { el.menuDrawer.hidden = true; exportJsonBackup(); });
    el.menuImportJson.addEventListener('click', () => {
      el.menuDrawer.hidden = true;
      el.jsonFileInput.value = '';
      el.jsonFileInput.click();
    });
    el.menuLoadDemo.addEventListener('click', () => { el.menuDrawer.hidden = true; loadDemoData(); });

    el.menuUploadBg.addEventListener('click', () => {
      el.menuDrawer.hidden = true;
      el.customBgInput.value = '';
      el.customBgInput.click();
    });
    el.menuUploadCat.addEventListener('click', () => {
      el.menuDrawer.hidden = true;
      el.customCatInput.value = '';
      el.customCatInput.click();
    });
    el.menuResetAssets.addEventListener('click', () => {
      el.menuDrawer.hidden = true;
      customAssets = { bgDataUrl: '', catSlots: {} };
      customBgImg = null;
      localStorage.removeItem(ASSETS_KEY);
      if (el.navAvatarImg) el.navAvatarImg.src = 'assets/cat_default.png';
      syncCatVisuals();
      showToast('已還原預設圖檔與手繪水彩插畫。');
    });

    el.customBgInput.addEventListener('change', (e) => handleCustomImageUpload(e.target.files[0], 'bg'));
    el.customCatInput.addEventListener('change', (e) => handleCustomImageUpload(e.target.files[0], 'cat', el.uploadCatSlot.value));

    el.menuToggleEnv.addEventListener('click', () => {
      el.menuDrawer.hidden = true;
      el.envDrawer.hidden = false;
    });
    el.menuRefreshGeo.addEventListener('click', () => { el.menuDrawer.hidden = true; requestUserGeolocation(); });

    el.btnAddTea.addEventListener('click', () => openTeaModal());
    el.btnEmptyAdd.addEventListener('click', () => openTeaModal());
    el.btnEmptyDemo.addEventListener('click', loadDemoData);
    el.jsonFileInput.addEventListener('change', handleJsonFileSelect);

    el.envStatusBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      el.envDrawer.hidden = !el.envDrawer.hidden;
    });

    [
      [el.timeModeGroup, 'data-time', 'timeMode'],
      [el.weatherModeGroup, 'data-weather', 'weatherMode'],
      [el.tempModeGroup, 'data-temp', 'tempMode'],
      [el.themeModeGroup, 'data-theme', 'themeMode']
    ].forEach(([group, attr, prop]) => {
      group.addEventListener('click', (e) => {
        const chip = e.target.closest(`button[${attr}]`);
        if (!chip) return;
        scene[prop] = chip.getAttribute(attr);
        group.querySelectorAll('.env-chip').forEach((b) => b.classList.toggle('active', b === chip));
        updateEnvStatusBadge();
      });
    });

    el.btnZoomIn.addEventListener('click', (e) => {
      e.stopPropagation();
      scene.targetZoom = Math.min(1.45, Number((scene.targetZoom + 0.15).toFixed(2)));
      el.sceneStage.style.transform = `scale(${scene.targetZoom})`;
    });
    el.btnZoomOut.addEventListener('click', (e) => {
      e.stopPropagation();
      scene.targetZoom = Math.max(0.95, Number((scene.targetZoom - 0.15).toFixed(2)));
      el.sceneStage.style.transform = `scale(${scene.targetZoom})`;
    });

    el.catActor.addEventListener('click', (e) => { e.stopPropagation(); openTeaOracle(); });
    el.catActor.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTeaOracle(); }
    });
    el.hotspotCabinet.addEventListener('click', (e) => { e.stopPropagation(); openTeaOracle(); });
    el.hotspotWindow.addEventListener('click', (e) => {
      e.stopPropagation();
      moveCatToSpot('window');
      scheduleCatWander();
      setCatBubbleText('貓咪跳上窗台吹風賞景～');
    });
    el.hotspotTable.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerCatBrew();
      setCatBubbleText('貓咪坐到茶桌準備泡茶囉！');
    });
    el.hotspotChair.addEventListener('click', (e) => {
      e.stopPropagation();
      moveCatToSpot('chair');
      scheduleCatWander();
      setCatBubbleText('貓咪窩進藤編吊椅晃晃休息～');
    });
    el.btnCatBubble.addEventListener('click', (e) => { e.stopPropagation(); openTeaOracle(); });

    el.categoryPills.addEventListener('click', (e) => {
      const pill = e.target.closest('button[data-category]');
      if (!pill) return;
      const cat = pill.getAttribute('data-category');
      activeCategory = activeCategory === cat ? '' : cat;
      renderCategoryPills();
      renderTeaList();
    });

    el.btnYearPrev.addEventListener('click', () => { reportYear -= 1; renderMonthlyReport(); });
    el.btnYearNext.addEventListener('click', () => { reportYear += 1; renderMonthlyReport(); });

    el.statCards.forEach((card) => {
      card.addEventListener('click', () => {
        activeStatFilter = card.getAttribute('data-stat-filter');
        if (activeStatFilter === 'value') el.sortBy.value = 'price-desc';
        el.statCards.forEach((c) => c.classList.toggle('is-active', c === card));
        renderTeaList();
        document.getElementById('tea-list-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    el.searchInput.addEventListener('input', renderTeaList);
    el.filterYear.addEventListener('change', renderTeaList);
    el.sortBy.addEventListener('change', renderTeaList);
    el.teaForm.addEventListener('submit', handleTeaFormSubmit);

    el.wizardTabs.forEach((tab) => {
      tab.addEventListener('click', () => switchWizardStep(tab.getAttribute('data-step')));
    });
    el.btnWizardChooseFile.addEventListener('click', () => {
      el.wizardCsvInput.value = '';
      el.wizardCsvInput.click();
    });
    el.wizardCsvInput.addEventListener('change', handleWizardCsvSelect);
    el.btnWizardImport.addEventListener('click', executeWizardStepImport);

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });
    [el.teaModal, el.notionWizardModal, el.oracleModal, el.detailModal].forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(backdrop.id); });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ['tea-modal', 'notion-wizard-modal', 'oracle-modal', 'detail-modal'].forEach(closeModal);
        el.menuDrawer.hidden = true;
      }
    });

    el.teaGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (btn) {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');
        if (action === 'brew') quickBrew(id);
        if (action === 'edit') openTeaModal(id);
        if (action === 'delete') deleteTea(id);
        return;
      }
      const card = e.target.closest('.tea-card[data-id]');
      if (card) openDetailModal(card.getAttribute('data-id'));
    });
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = true;
    if ([el.teaModal, el.notionWizardModal, el.oracleModal, el.detailModal].every((m) => m.hidden)) {
      document.body.style.overflow = '';
    }
  }

  // =========================================================
  // 4. 畫面渲染（膠囊、月報、四格數據、茶葉卡片與詳情時間軸）
  // =========================================================
  function renderAll() {
    renderCategoryPills();
    renderMonthlyReport();
    renderFourStats();
    renderYearFilter();
    renderTeaList();
  }

  function renderCategoryPills() {
    const counts = {};
    CATEGORY_META.forEach((m) => { counts[m.name] = 0; });
    teas.forEach((t) => {
      if ((Number(t.weight) || 0) <= 0) return;
      if (counts[t.category] !== undefined) counts[t.category] += 1;
    });

    el.categoryPills.innerHTML = CATEGORY_META.map((m) => {
      const isActive = activeCategory === m.name;
      return `
        <button type="button" class="cat-pill ${isActive ? 'active' : ''}" data-category="${escapeHtml(m.name)}">
          <span class="cat-dot" style="background-color: ${m.color}"></span>
          <span>${escapeHtml(m.name)} ${counts[m.name]}</span>
        </button>
      `;
    }).join('');
  }

  function renderMonthlyReport() {
    const currentMonth = new Date().getMonth();
    el.reportYearLabel.textContent = `${reportYear} 年`;

    const monthlyCounts = new Array(12).fill(0);
    brewLogs.forEach((ts) => {
      const d = new Date(ts);
      if (!Number.isNaN(d.getTime()) && d.getFullYear() === reportYear) {
        monthlyCounts[d.getMonth()] += 1;
      }
    });

    const total = monthlyCounts.reduce((a, b) => a + b, 0);
    const thisMonth = reportYear === new Date().getFullYear() ? monthlyCounts[currentMonth] : 0;
    el.reportSummary.innerHTML = `年度共沖泡 <strong>${total}</strong> 次 · 本月 <strong>${thisMonth}</strong> 次`;

    const maxVal = Math.max(1, ...monthlyCounts);
    el.monthlyBarChart.innerHTML = monthlyCounts.map((val, idx) => {
      const heightPct = val > 0 ? Math.max(14, Math.round((val / maxVal) * 100)) : 0;
      return `
        <div class="bar-col">
          <div class="bar-track">
            ${val > 0 ? `<span class="bar-val">${val}</span>` : ''}
            <div class="bar-fill ${val === 0 ? 'is-zero' : ''}" style="height: ${heightPct}%"></div>
          </div>
          <span class="bar-label">${idx + 1}月</span>
        </div>
      `;
    }).join('');
  }

  function renderFourStats() {
    const instockCount = teas.filter((t) => (Number(t.weight) || 0) > 0).length;
    const totalValue = teas.reduce((sum, t) => sum + (Number(t.price) || 0), 0);
    const depletedCount = teas.filter((t) => (Number(t.weight) || 0) <= 0).length;
    const totalGrams = teas.reduce((sum, t) => {
      const w = Number(t.weight) || 0;
      if (w <= 0) return sum;
      if (t.unit === '兩') return sum + w * 37.5;
      if (t.unit === '餅') return sum + w * 357;
      return sum + w;
    }, 0);

    el.statInstockCount.textContent = instockCount.toLocaleString('zh-Hant');
    el.statTotalGrams.innerHTML = `${Math.round(totalGrams).toLocaleString('zh-Hant')}<small>g</small>`;
    el.statTotalValue.innerHTML = `<small>HK$</small>${Math.round(totalValue).toLocaleString('zh-Hant')}`;
    el.statDepletedCount.textContent = depletedCount.toLocaleString('zh-Hant');
  }

  function renderYearFilter() {
    const currentYear = el.filterYear.value;
    const years = [...new Set(teas.map((t) => t.year).filter(Boolean))].sort((a, b) => Number(b) - Number(a));
    el.filterYear.innerHTML = '<option value="">全部年份</option>' +
      years.map((y) => `<option value="${escapeHtml(String(y))}">${escapeHtml(String(y))} 年</option>`).join('');
    if (years.map(String).includes(currentYear)) el.filterYear.value = currentYear;
  }

  function getFilteredAndSortedTeas() {
    const query = el.searchInput.value.trim().toLowerCase();
    const yearFilter = el.filterYear.value;
    const sortBy = el.sortBy.value;

    const filtered = teas.filter((t) => {
      if (activeCategory && t.category !== activeCategory) return false;
      if (activeStatFilter === 'instock' && (Number(t.weight) || 0) <= 0) return false;
      if (activeStatFilter === 'depleted' && (Number(t.weight) || 0) > 0) return false;
      if (yearFilter && String(t.year) !== yearFilter) return false;
      if (query) {
        const haystack = [t.name, t.category, t.shop, t.notes, String(t.year || '')].join(' ').toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc': return (b.purchaseDate || '').localeCompare(a.purchaseDate || '');
        case 'year-desc': return (Number(b.year) || 0) - (Number(a.year) || 0);
        case 'weight-asc': return (Number(a.weight) || 0) - (Number(b.weight) || 0);
        case 'price-desc': return (Number(b.price) || 0) - (Number(a.price) || 0);
        case 'updated-desc':
        default: return (b.updatedAt || 0) - (a.updatedAt || 0);
      }
    });
    return filtered;
  }

  function renderTeaList() {
    const list = getFilteredAndSortedTeas();
    if (list.length === 0) {
      el.teaGrid.innerHTML = '';
      el.emptyState.hidden = false;
      if (teas.length === 0) {
        el.emptyTitle.textContent = '茶架尚空，靜候佳茗';
        el.emptyDesc.textContent = '點擊右上角「＋」新增茶葉，或從左上選單開啟 Notion 3 表匯入精靈。';
        el.emptyActions.hidden = false;
      } else {
        el.emptyTitle.textContent = '找不到符合條件的茶葉';
        el.emptyDesc.textContent = '試試切換分類膠囊、清除搜尋關鍵字或點擊上方數據卡檢視全部茶品。';
        el.emptyActions.hidden = true;
      }
      return;
    }

    el.emptyState.hidden = true;
    el.teaGrid.innerHTML = list.map(createTeaCardHtml).join('');
  }

  function createTeaCardHtml(tea) {
    const weight = Number(tea.weight) || 0;
    const isDepleted = weight <= 0;
    const isLow = !isDepleted && ((tea.unit === 'g' && weight <= 15) || (tea.unit !== 'g' && weight <= 0.3));
    const formattedWeight = Number.isInteger(weight) ? weight : Number(weight.toFixed(2));
    const brewStep = getBrewStep(tea.unit);
    const brewLabel = `泡茶 -${brewStep.amount}${tea.unit}`;
    const weightClass = isDepleted ? 'is-zero' : (isLow ? 'is-low' : '');

    return `
      <article class="tea-card ${isDepleted ? 'is-depleted' : ''}" data-id="${escapeHtml(tea.id)}">
        <div class="tea-card-top">
          <div class="tea-badges">
            ${tea.category ? `<span class="badge badge-category">${escapeHtml(tea.category)}</span>` : ''}
            ${tea.year ? `<span class="badge badge-year">${escapeHtml(String(tea.year))} 年</span>` : ''}
            ${isDepleted ? '<span class="badge badge-depleted">已飲完</span>' : ''}
          </div>
          <div class="tea-card-actions">
            <button type="button" class="icon-btn" data-action="edit" data-id="${escapeHtml(tea.id)}" title="編輯" aria-label="編輯">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
            </button>
            <button type="button" class="icon-btn danger" data-action="delete" data-id="${escapeHtml(tea.id)}" title="刪除" aria-label="刪除">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
          </div>
        </div>

        <h3 class="tea-title">${escapeHtml(tea.name)}</h3>

        <div class="tea-meta-list">
          <div class="tea-meta-item">
            <span class="tea-meta-label">剩餘份量</span>
            <span class="tea-meta-value ${weightClass}">${formattedWeight} ${escapeHtml(tea.unit)}</span>
          </div>
          <div class="tea-meta-item">
            <span class="tea-meta-label">購買價錢</span>
            <span class="tea-meta-value">${tea.price > 0 ? `HK$ ${Number(tea.price).toLocaleString('zh-Hant')}` : '—'}</span>
          </div>
          <div class="tea-meta-item">
            <span class="tea-meta-label">購買店舖</span>
            <span class="tea-meta-value">${tea.shop ? escapeHtml(tea.shop) : '—'}</span>
          </div>
          <div class="tea-meta-item">
            <span class="tea-meta-label">購買時間</span>
            <span class="tea-meta-value">${tea.purchaseDate ? escapeHtml(tea.purchaseDate) : '—'}</span>
          </div>
        </div>

        ${tea.notes ? `<p class="tea-notes">${escapeHtml(tea.notes)}</p>` : ''}

        <div class="tea-card-footer">
          <button type="button" class="btn btn-brew" data-action="brew" data-id="${escapeHtml(tea.id)}" ${isDepleted ? 'disabled' : ''}>
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
              <line x1="6" y1="2" x2="6" y2="4" /><line x1="10" y1="2" x2="10" y2="4" /><line x1="14" y1="2" x2="14" y2="4" />
            </svg>
            <span>${isDepleted ? '已飲盡' : brewLabel}</span>
          </button>
        </div>
      </article>
    `;
  }

  function openDetailModal(id) {
    const tea = teas.find((t) => t.id === id);
    if (!tea) return;

    const purchases = tea.purchases || [];
    const diaries = tea.diaries || [];
    const step = getBrewStep(tea.unit).amount;

    el.detailModalTitle.textContent = tea.name;
    el.detailModalSubtitle.textContent = `${tea.category || '未分類'} · ${tea.year ? tea.year + ' 年' : '年份未記'} · 剩餘 ${tea.weight} ${tea.unit}`;

    el.detailModalBody.innerHTML = `
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" id="detail-brew-btn" ${tea.weight <= 0 ? 'disabled' : ''}>泡茶 -${step}${escapeHtml(tea.unit)}</button>
        <button type="button" class="btn btn-ghost" id="detail-edit-btn">編輯茶葉資料</button>
      </div>

      <div>
        <h3 class="detail-section-title">新增單篇沖泡筆記</h3>
        <form id="detail-diary-form" class="inline-diary-form">
          <div class="form-row">
            <div class="form-group">
              <label for="diary-date">沖泡日期</label>
              <input type="date" id="diary-date" value="${new Date().toISOString().slice(0, 10)}" />
            </div>
            <div class="form-group">
              <label for="diary-dose">投茶量 (g)</label>
              <input type="number" id="diary-dose" value="5" min="0" step="any" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="diary-temp">水溫</label>
              <input type="text" id="diary-temp" placeholder="例如：95°C" />
            </div>
            <div class="form-group">
              <label for="diary-time">出湯時間</label>
              <input type="text" id="diary-time" placeholder="例如：10秒" />
            </div>
          </div>
          <div class="form-group">
            <label for="diary-notes">口感筆記</label>
            <textarea id="diary-notes" rows="2" placeholder="記錄香氣、湯感與回甘表現⋯"></textarea>
          </div>
          <button type="submit" class="btn btn-primary">儲存筆記並扣減份量</button>
        </form>
      </div>

      <div>
        <h3 class="detail-section-title">購買記錄明細（${purchases.length} 筆）</h3>
        ${purchases.length === 0 ? '<p style="font-size:0.84rem;color:#94A3B8;margin:0;">暫無明細（可直接編輯或透過 Notion 購買記錄 CSV 匯入）。</p>' : `
          <div class="table-scroll">
            <table class="preview-table">
              <thead><tr><th>購買日期</th><th>店舖</th><th>份量</th><th>金額 (HKD)</th></tr></thead>
              <tbody>
                ${purchases.map((p) => `<tr><td>${escapeHtml(p.date || '—')}</td><td>${escapeHtml(p.shop || '—')}</td><td>${p.weight} ${escapeHtml(p.unit || 'g')}</td><td>${p.price ? 'HK$ ' + p.price : '—'}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <div>
        <h3 class="detail-section-title">沖泡日記時間軸（${diaries.length} 篇）</h3>
        ${diaries.length === 0 ? '<p style="font-size:0.84rem;color:#94A3B8;margin:0;">尚未記錄沖泡日記。</p>' : `
          <div class="timeline-list">
            ${diaries.map((d) => `
              <div class="timeline-item">
                <div class="timeline-date">${escapeHtml(d.date || '未記日期')} · 投茶 ${d.dose || 5}g ${d.temp ? '· ' + escapeHtml(d.temp) : ''} ${d.time ? '· ' + escapeHtml(d.time) : ''}</div>
                <div>${escapeHtml(d.notes || '（無文字筆記）')}</div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    document.getElementById('detail-brew-btn').addEventListener('click', () => {
      quickBrew(tea.id);
      openDetailModal(tea.id);
    });
    document.getElementById('detail-edit-btn').addEventListener('click', () => {
      closeModal('detail-modal');
      openTeaModal(tea.id);
    });
    document.getElementById('detail-diary-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const date = document.getElementById('diary-date').value || new Date().toISOString().slice(0, 10);
      const dose = Math.max(0, Number(document.getElementById('diary-dose').value) || 0);
      const temp = document.getElementById('diary-temp').value.trim();
      const time = document.getElementById('diary-time').value.trim();
      const notes = document.getElementById('diary-notes').value.trim();

      const idx = teas.findIndex((t) => t.id === tea.id);
      if (idx === -1) return;
      const target = teas[idx];
      const nextWeight = target.unit === 'g' ? Math.max(0, Number((target.weight - dose).toFixed(2))) : target.weight;
      target.diaries.unshift({ date, dose, temp, time, notes });
      target.weight = nextWeight;
      target.updatedAt = Date.now();

      const ts = new Date(date).getTime();
      if (!Number.isNaN(ts)) brewLogs.push(ts);
      saveToStorage();
      renderAll();
      triggerCatBrew(target.name);
      openDetailModal(tea.id);
      showToast('已新增沖泡日記並更新庫存。');
    });

    openModal('detail-modal');
  }

  function getBrewStep(unit) {
    if (unit === '兩' || unit === '餅') return { amount: 0.1 };
    return { amount: 5 };
  }

  function quickBrew(id) {
    const idx = teas.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const tea = teas[idx];
    const prevWeight = Number(tea.weight) || 0;
    if (prevWeight <= 0) return;

    const step = getBrewStep(tea.unit).amount;
    const nextWeight = Math.max(0, Number((prevWeight - step).toFixed(2)));
    teas[idx] = { ...tea, weight: nextWeight, updatedAt: Date.now() };
    const logTs = Date.now();
    brewLogs.push(logTs);
    saveToStorage();
    renderAll();

    triggerCatBrew(tea.name);

    showToast(`已沖泡「${tea.name}」，剩餘 ${nextWeight} ${tea.unit}`, () => {
      const undoIdx = teas.findIndex((t) => t.id === id);
      if (undoIdx !== -1) teas[undoIdx] = { ...teas[undoIdx], weight: prevWeight, updatedAt: Date.now() };
      const logIdx = brewLogs.lastIndexOf(logTs);
      if (logIdx !== -1) brewLogs.splice(logIdx, 1);
      saveToStorage();
      renderAll();
    });
  }

  // =========================================================
  // 5. CRUD、示範資料與 JSON 備份
  // =========================================================
  function openTeaModal(id = '') {
    el.teaFormError.hidden = true;
    if (id) {
      const tea = teas.find((t) => t.id === id);
      if (!tea) return;
      el.teaModalTitle.textContent = '編輯茶葉紀錄';
      el.teaId.value = tea.id;
      el.teaName.value = tea.name;
      el.teaCategory.value = tea.category;
      el.teaYear.value = tea.year || '';
      el.teaPurchaseDate.value = tea.purchaseDate || '';
      el.teaShop.value = tea.shop || '';
      el.teaWeight.value = tea.weight !== undefined ? tea.weight : '';
      el.teaUnit.value = tea.unit || 'g';
      el.teaPrice.value = tea.price !== undefined ? tea.price : '';
      el.teaNotes.value = tea.notes || '';
    } else {
      el.teaModalTitle.textContent = '新增茶葉紀錄';
      el.teaForm.reset();
      el.teaId.value = '';
      el.teaUnit.value = 'g';
      el.teaYear.value = new Date().getFullYear();
    }
    openModal('tea-modal');
    setTimeout(() => el.teaName.focus(), 50);
  }

  function handleTeaFormSubmit(e) {
    e.preventDefault();
    const name = el.teaName.value.trim();
    if (!name) {
      el.teaFormError.textContent = '請輸入茶葉名稱。';
      el.teaFormError.hidden = false;
      el.teaName.focus();
      return;
    }

    const id = el.teaId.value.trim();
    const existing = id ? teas.find((t) => t.id === id) : null;
    const record = normalizeTeaRecord({
      id: id || generateId(),
      name,
      category: el.teaCategory.value.trim(),
      year: el.teaYear.value.trim(),
      purchaseDate: el.teaPurchaseDate.value,
      shop: el.teaShop.value.trim(),
      weight: el.teaWeight.value,
      unit: el.teaUnit.value,
      price: el.teaPrice.value,
      notes: el.teaNotes.value.trim(),
      purchases: existing ? existing.purchases : (el.teaWeight.value || el.teaPrice.value ? [{ date: el.teaPurchaseDate.value, shop: el.teaShop.value.trim(), weight: Number(el.teaWeight.value) || 0, unit: el.teaUnit.value, price: Number(el.teaPrice.value) || 0 }] : []),
      diaries: existing ? existing.diaries : [],
      updatedAt: Date.now()
    });

    if (id) {
      const idx = teas.findIndex((t) => t.id === id);
      if (idx !== -1) teas[idx] = record;
      showToast(`已更新「${record.name}」`);
    } else {
      teas.unshift(record);
      showToast(`已新增「${record.name}」`);
    }

    saveToStorage();
    renderAll();
    closeModal('tea-modal');
  }

  function deleteTea(id) {
    const idx = teas.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const removed = teas[idx];
    if (!window.confirm(`確定要刪除「${removed.name}」嗎？`)) return;
    teas.splice(idx, 1);
    saveToStorage();
    renderAll();
    showToast(`已刪除「${removed.name}」`, () => {
      teas.splice(idx, 0, removed);
      saveToStorage();
      renderAll();
    });
  }

  function loadDemoData() {
    if (teas.length > 0 && !window.confirm('將把示範茶品加入現有庫存，確定繼續嗎？')) return;
    const existingNames = new Set(teas.map((t) => t.name));
    const additions = DEMO_TEAS
      .filter((d) => !existingNames.has(d.name))
      .map((d) => ({ ...d, id: generateId(), updatedAt: Date.now() }));
    if (additions.length === 0) { showToast('示範茶品已在您的庫存中。'); return; }
    teas = [...additions, ...teas];
    if (brewLogs.length === 0) {
      const now = new Date();
      brewLogs.push(now.getTime(), now.getTime() - 86400000 * 2);
    }
    saveToStorage();
    renderAll();
    showToast(`已載入 ${additions.length} 款示範茶品。`);
  }

  function exportJsonBackup() {
    const payload = { app: 'tea-inventory-pwa', version: 4, exportedAt: new Date().toISOString(), items: teas, brewLogs };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tea-inventory-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('已匯出完整 JSON 備份檔。');
  }

  function handleJsonFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.items) ? parsed.items : null);
        if (!list) { showToast('JSON 格式不正確。'); return; }
        const normalized = list.map(normalizeTeaRecord).filter((t) => t.name);
        if (!window.confirm(`即將還原 ${normalized.length} 筆茶葉資料（會覆蓋目前清單），確定繼續嗎？`)) return;
        teas = normalized;
        if (Array.isArray(parsed.brewLogs)) brewLogs = parsed.brewLogs;
        saveToStorage();
        renderAll();
        showToast(`已還原 ${normalized.length} 筆茶葉資料。`);
      } catch (err) {
        showToast('無法解析 JSON 檔案。');
      }
    };
    reader.readAsText(file, 'UTF-8');
  }

  // =========================================================
  // 6. Notion 三表關聯 CSV 無痛匯入精靈
  // =========================================================
  function openNotionWizard() {
    switchWizardStep('master');
    openModal('notion-wizard-modal');
  }

  function switchWizardStep(step) {
    wizardState = { step, headers: [], rows: [], mapping: {}, fileName: '' };
    el.wizardTabs.forEach((t) => t.classList.toggle('active', t.getAttribute('data-step') === step));
    el.wizardFileStatus.textContent = '尚未選擇檔案';
    el.wizardMappingArea.hidden = true;
    el.btnWizardImport.disabled = true;
  }

  // 自動清理 Notion 關聯字串，例如 "鳳凰單叢 (https://www.notion.so/xxxx)" -> "鳳凰單叢"
  function cleanNotionRelation(raw) {
    if (!raw) return '';
    return String(raw)
      .replace(/\s*\(https?:\/\/(?:www\.)?notion\.so\/[^)]+\)/gi, '')
      .trim();
  }

  function handleWizardCsvSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseCSV(String(reader.result || ''));
      if (parsed.length < 2) { showToast('CSV 檔案沒有足夠的資料列。'); return; }
      const headers = parsed[0].map((h) => h.trim());
      const rows = parsed.slice(1).filter((row) => row.some((cell) => cell.trim() !== ''));
      if (rows.length === 0) { showToast('CSV 檔案中沒有可匯入的資料列。'); return; }

      wizardState.headers = headers;
      wizardState.rows = rows;
      wizardState.fileName = file.name;
      wizardState.mapping = autoDetectMapping(headers, WIZARD_FIELD_DEFS[wizardState.step]);

      el.wizardFileStatus.textContent = `已讀取「${file.name}」（共 ${rows.length} 筆）`;
      el.wizardMappingArea.hidden = false;
      el.btnWizardImport.disabled = false;

      renderWizardMappingUI();
      renderWizardStepOptions();
      renderWizardPreview();
    };
    reader.readAsText(file, 'UTF-8');
  }

  function renderWizardMappingUI() {
    const defs = WIZARD_FIELD_DEFS[wizardState.step];
    el.wizardMappingGrid.innerHTML = defs.map((def) => {
      const opts = [
        `<option value="-1">— 不匯入 —</option>`,
        ...wizardState.headers.map((h, i) => `<option value="${i}" ${wizardState.mapping[def.key] === i ? 'selected' : ''}>${escapeHtml(h || `第 ${i + 1} 欄`)}</option>`)
      ].join('');
      return `
        <div class="mapping-item">
          <label for="wiz-map-${def.key}">${escapeHtml(def.label)}</label>
          <select id="wiz-map-${def.key}" data-wiz-key="${def.key}">${opts}</select>
        </div>
      `;
    }).join('');

    el.wizardMappingGrid.querySelectorAll('select[data-wiz-key]').forEach((sel) => {
      sel.addEventListener('change', () => {
        wizardState.mapping[sel.getAttribute('data-wiz-key')] = Number(sel.value);
        renderWizardPreview();
      });
    });
  }

  function renderWizardStepOptions() {
    if (wizardState.step === 'master') {
      el.wizardStepOptions.innerHTML = `
        <label class="radio-label"><input type="radio" name="wiz-master-mode" value="merge" checked /><span>合併／更新現有茶品</span></label>
        <label class="radio-label" style="margin-left:16px;"><input type="radio" name="wiz-master-mode" value="replace" /><span>取代全部現有茶葉</span></label>
      `;
    } else if (wizardState.step === 'purchases') {
      el.wizardStepOptions.innerHTML = `
        <label class="radio-label"><input type="checkbox" id="wiz-create-missing-tea" checked /><span>若找不到同名茶葉，自動建立基礎茶品</span></label>
      `;
    } else {
      el.wizardStepOptions.innerHTML = `
        <label class="radio-label"><input type="checkbox" id="wiz-deduct-diaries" checked /><span>自動從總購買份量中扣除歷史沖泡投茶量（未標明則每泡扣 5g）</span></label>
      `;
    }
  }

  function getWizardCell(row, key) {
    const idx = wizardState.mapping[key];
    if (idx === undefined || idx < 0 || idx >= row.length) return '';
    return cleanNotionRelation(row[idx]);
  }

  function renderWizardPreview() {
    const defs = WIZARD_FIELD_DEFS[wizardState.step];
    const thead = el.wizardPreviewTable.querySelector('thead');
    const tbody = el.wizardPreviewTable.querySelector('tbody');

    thead.innerHTML = `<tr>${defs.map((d) => `<th>${escapeHtml(d.label.split('（')[0])}</th>`).join('')}</tr>`;
    tbody.innerHTML = wizardState.rows.slice(0, 4).map((row) => `
      <tr>
        ${defs.map((d) => {
          let val = getWizardCell(row, d.key);
          if (d.key === 'weight' && val) {
            const parsed = parseWeightAndUnit(val);
            val = `${parsed.weight} ${parsed.unit}`;
          }
          return `<td>${escapeHtml(val || '—')}</td>`;
        }).join('')}
      </tr>
    `).join('');
  }

  function executeWizardStepImport() {
    const step = wizardState.step;
    if (step === 'master') {
      if (wizardState.mapping.name === -1) { showToast('請指定「茶葉名稱」欄位。'); return; }
      const mode = document.querySelector('input[name="wiz-master-mode"]:checked')?.value || 'merge';
      const incoming = wizardState.rows.map((row) => {
        const name = getWizardCell(row, 'name');
        if (!name) return null;
        const yearMatch = getWizardCell(row, 'year').match(/\d{4}/);
        return normalizeTeaRecord({
          name,
          category: getWizardCell(row, 'category'),
          year: yearMatch ? Number(yearMatch[0]) : '',
          notes: getWizardCell(row, 'notes'),
          updatedAt: Date.now()
        });
      }).filter(Boolean);

      if (mode === 'replace') {
        teas = incoming;
      } else {
        incoming.forEach((item) => {
          const idx = teas.findIndex((t) => t.name === item.name);
          if (idx !== -1) {
            teas[idx] = { ...teas[idx], category: item.category || teas[idx].category, year: item.year || teas[idx].year, notes: item.notes || teas[idx].notes, updatedAt: Date.now() };
          } else {
            teas.unshift(item);
          }
        });
      }
      saveToStorage();
      renderAll();
      showToast(`已完成第 1 步：匯入 ${incoming.length} 款茶葉主表資料。`);
      switchWizardStep('purchases');
    } else if (step === 'purchases') {
      if (wizardState.mapping.teaName === -1) { showToast('請指定「關聯茶葉名稱」欄位。'); return; }
      const createMissing = document.getElementById('wiz-create-missing-tea')?.checked;
      let matchedCount = 0;

      wizardState.rows.forEach((row) => {
        const teaName = getWizardCell(row, 'teaName');
        if (!teaName) return;
        let idx = teas.findIndex((t) => t.name === teaName);
        if (idx === -1 && createMissing) {
          teas.unshift(normalizeTeaRecord({ name: teaName }));
          idx = 0;
        }
        if (idx === -1) return;

        const { weight, unit } = parseWeightAndUnit(getWizardCell(row, 'weight'));
        const price = parsePrice(getWizardCell(row, 'price'));
        const date = parseDateString(getWizardCell(row, 'date'));
        const shop = getWizardCell(row, 'shop');

        const tea = teas[idx];
        tea.purchases.push({ date, shop, weight, unit, price });
        tea.price = Number(((Number(tea.price) || 0) + price).toFixed(2));
        if (date && (!tea.purchaseDate || date > tea.purchaseDate)) tea.purchaseDate = date;
        if (shop) tea.shop = shop;

        if (tea.unit === unit || (tea.weight === 0 && tea.purchases.length === 1)) {
          tea.unit = unit;
          tea.weight = Number(((Number(tea.weight) || 0) + weight).toFixed(2));
        } else if (tea.unit === 'g' && unit === '兩') {
          tea.weight = Number(((Number(tea.weight) || 0) + weight * 37.5).toFixed(2));
        } else if (tea.unit === 'g' && unit === '餅') {
          tea.weight = Number(((Number(tea.weight) || 0) + weight * 357).toFixed(2));
        }
        tea.updatedAt = Date.now();
        matchedCount++;
      });

      saveToStorage();
      renderAll();
      showToast(`已完成第 2 步：成功配對並累加 ${matchedCount} 筆購買記錄。`);
      switchWizardStep('diaries');
    } else if (step === 'diaries') {
      if (wizardState.mapping.teaName === -1) { showToast('請指定「關聯茶葉名稱」欄位。'); return; }
      const shouldDeduct = document.getElementById('wiz-deduct-diaries')?.checked;
      let matchedCount = 0;

      wizardState.rows.forEach((row) => {
        const teaName = getWizardCell(row, 'teaName');
        if (!teaName) return;
        const idx = teas.findIndex((t) => t.name === teaName);
        if (idx === -1) return;

        const date = parseDateString(getWizardCell(row, 'date'));
        const rawDose = getWizardCell(row, 'dose');
        const parsedDose = rawDose ? parseWeightAndUnit(rawDose).weight : 5;
        const dose = parsedDose > 0 ? parsedDose : 5;
        const temp = getWizardCell(row, 'temp');
        const time = getWizardCell(row, 'time');
        const notes = getWizardCell(row, 'notes');

        const tea = teas[idx];
        tea.diaries.push({ date, dose, temp, time, notes });

        if (shouldDeduct && tea.unit === 'g') {
          tea.weight = Math.max(0, Number(((Number(tea.weight) || 0) - dose).toFixed(2)));
        }
        if (date) {
          const ts = new Date(date).getTime();
          if (!Number.isNaN(ts)) brewLogs.push(ts);
        }
        tea.updatedAt = Date.now();
        matchedCount++;
      });

      saveToStorage();
      renderAll();
      closeModal('notion-wizard-modal');
      showToast(`已完成第 3 步：匯入 ${matchedCount} 篇沖泡日記並更新飲茶報告。`);
    }
  }

  function parseCSV(input) {
    const text = input.replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') { field += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else field += ch;
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ',') { row.push(field); field = ''; }
        else if (ch === '\r' && next === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; }
        else if (ch === '\n' || ch === '\r') { row.push(field); rows.push(row); row = []; field = ''; }
        else field += ch;
      }
    }
    if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
    return rows;
  }

  function autoDetectMapping(headers, defs) {
    const normalized = headers.map((h) => h.toLowerCase().replace(/[\s_\-()（）]/g, ''));
    const mapping = {};
    const used = new Set();

    defs.forEach((def) => {
      let matched = -1;
      for (let i = 0; i < normalized.length; i++) {
        if (used.has(i)) continue;
        if (def.aliases.some((a) => normalized[i] === a.toLowerCase().replace(/[\s_\-()（）]/g, ''))) { matched = i; break; }
      }
      if (matched === -1) {
        for (let i = 0; i < normalized.length; i++) {
          if (used.has(i)) continue;
          if (def.aliases.some((a) => normalized[i].includes(a.toLowerCase().replace(/[\s_\-()（）]/g, '')))) { matched = i; break; }
        }
      }
      mapping[def.key] = matched;
      if (matched !== -1) used.add(matched);
    });
    return mapping;
  }

  function parseWeightAndUnit(raw) {
    if (!raw) return { weight: 0, unit: 'g' };
    const cleaned = String(raw).replace(/,/g, '').trim();
    const numMatch = cleaned.match(/-?\d+(?:\.\d+)?/);
    const num = numMatch ? Math.max(0, parseFloat(numMatch[0])) : 0;
    if (/兩|liang|tael/i.test(cleaned)) return { weight: num, unit: '兩' };
    if (/餅|cake|bing/i.test(cleaned)) return { weight: num, unit: '餅' };
    if (/kg|公斤|千克/i.test(cleaned)) return { weight: Number((num * 1000).toFixed(2)), unit: 'g' };
    return { weight: num, unit: 'g' };
  }

  function parsePrice(raw) {
    if (!raw) return 0;
    const match = String(raw).replace(/,/g, '').match(/\d+(?:\.\d+)?/);
    return match ? Math.max(0, parseFloat(match[0])) : 0;
  }

  function parseDateString(raw) {
    if (!raw) return '';
    const trimmed = String(raw).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const m = trimmed.match(/^(\d{4})[\/年](\d{1,2})[\/月](\d{1,2})日?$/);
    if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    const parsed = new Date(trimmed);
    return !Number.isNaN(parsed.getTime()) ? parsed.toISOString().slice(0, 10) : '';
  }

  function showToast(message, onUndo = null) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    const span = document.createElement('span');
    span.textContent = message;
    toast.appendChild(span);

    if (typeof onUndo === 'function') {
      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'toast-undo';
      undoBtn.textContent = '復原';
      undoBtn.addEventListener('click', () => { onUndo(); toast.remove(); });
      toast.appendChild(undoBtn);
    }

    el.toastContainer.appendChild(toast);
    setTimeout(() => { if (toast.isConnected) toast.remove(); }, 4500);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  init();
})();
