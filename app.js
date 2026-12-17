(() => {
  'use strict';

  const STORAGE_KEY = 'tea_inventory_v2';
  const ASSET_VER = '49';
  let activeSofaLieSrc = 'assets/cat_sofa.png?v=49';
  const BREW_LOGS_KEY = 'tea_brew_logs_v2';
  const ASSETS_KEY = 'tea_custom_assets_v2';
  const DEFAULT_COORDS = { lat: 22.3193, lon: 114.1694, label: '香港（預設）' };

  const SYNC_CONFIG_KEY = 'tea_notion_sync_v1';

  const CATEGORY_META = [
    { name: '福白', color: '#90CDF4' },
    { name: '雲白', color: '#A3BFFA' },
    { name: '烏龍茶系', color: '#F6AD55' },
    { name: '鳳凰單欉', color: '#ED8936' },
    { name: '岩茶', color: '#DD6B20' },
    { name: '紅茶', color: '#FEB2B2' },
    { name: '熟茶', color: '#C05621' },
    { name: '黃茶', color: '#F6E05E' },
    { name: '綠茶', color: '#68D391' },
    { name: '樣品', color: '#FBB6CE' },
    { name: '生茶', color: '#9AE6B4' },
    { name: '其他', color: '#CBD5E0' }
  ];

  const CATEGORY_RULES = [
    { name: '福白', keywords: ['福白', '福鼎白茶', '白毫銀針', '白毫银针', '白牡丹', '貢眉', '贡眉', '壽眉', '寿眉'] },
    { name: '雲白', keywords: ['雲白', '云白', '雲南白茶', '云南白茶', '月光白'] },
    { name: '鳳凰單欉', keywords: ['鳳凰單欉', '鳳凰單叢', '單欉', '單叢', '凤凰单丛', '凤凰单枞', '单丛', '单枞', '鴨屎香', '鸭屎香'] },
    { name: '岩茶', keywords: ['岩茶', '武夷岩茶', '水仙', '肉桂', '大紅袍', '大红袍'] },
    { name: '烏龍茶系', keywords: ['烏龍茶系', '乌龙茶系', '烏龍', '乌龙', '青茶', '鐵觀音', '铁观音', '高山茶', '凍頂', '冻顶', '東方美人', '东方美人', '包種', '包种'] },
    { name: '紅茶', keywords: ['紅茶', '红茶', '正山小種', '正山小种', '金駿眉', '金骏眉', '祁門', '祁门', '滇紅', '滇红', '英紅', '英红', '日月潭', '阿薩姆', '阿萨姆', '大吉嶺', '大吉岭'] },
    { name: '熟茶', keywords: ['熟茶', '熟普', '普洱熟茶', '黑茶', '六堡', '安化', '茯磚', '茯砖', '老茶頭', '老茶头', '柑普', '小青柑'] },
    { name: '生茶', keywords: ['生茶', '生普', '普洱生茶', '普洱茶'] },
    { name: '黃茶', keywords: ['黃茶', '黄茶', '君山銀針', '君山银针', '蒙頂黃芽', '蒙顶黄芽', '霍山黃芽', '霍山黄芽'] },
    { name: '綠茶', keywords: ['綠茶', '绿茶', '龍井', '龙井', '碧螺春', '毛峰', '瓜片', '猴魁', '抹茶', '煎茶', '玉露'] },
    { name: '樣品', keywords: ['樣品', '样品', '茶樣', '茶样', '試飲', '试饮'] }
  ];

  const DEFAULT_SYNC_MAPPING = {
    name: '品名,Name,名稱,茶名,茶葉名稱',
    category: '茶類,Type,分類,品種',
    year: '年份,Year,產年',
    notes: '描述,備註,Notes,筆記,簡介',
    tea: '茶品庫,所泡茶品,Tea,茶葉,關聯茶葉,茶葉名稱,品名',
    date: '日期,Date,購買時間,購買日期,沖泡日期',
    shop: '店家,Shop,店舖,購買店舖,來源,商店',
    weight: '進貨重量(g),進貨重量,消耗茶量(g),消耗茶量,Weight,份量,購買份量,重量,克數,投茶量',
    price: '買入價格,Price,價錢,價格,金額',
    temp: '水溫,Temp,溫度',
    time: '沖泡時間,Time,時間,出湯時間',
    handy: '隨手可取,Handy',
    totalIn: '總進貨量',
    totalOut: '總消耗量',
    avgPrice: '平均單價,單價',
    batch: '購買批次,批次,開喝',
    pack: '包裝',
    status: '狀況',
    teaware: '茶具',
    selection: '選取'
  };

  function fuzzyNormalizeCategory(raw) {
    const val = String(raw || '').trim();
    if (!val) return '其他';
    const exact = CATEGORY_META.find((c) => c.name === val);
    if (exact) return exact.name;
    for (let i = 0; i < CATEGORY_RULES.length; i++) {
      const rule = CATEGORY_RULES[i];
      if (rule.keywords.some((kw) => val.includes(kw))) {
        return rule.name;
      }
    }
    return '其他';
  }

  function getCategoryColor(catName) {
    const found = CATEGORY_META.find((c) => c.name === catName);
    return found ? found.color : '#CBD5E0';
  }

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
    hiker: {
      name: '戶外旅人',
      mode: 'day',
      themeKey: 'hiker',
      hasCoat: 'thick',
      hasHat: false,
      hasScarf: true,
      hasFan: false,
      palette: { coat: '#5C7A67', accent: '#D08B5B', hat: '#486352', scarf: '#C97B4B' }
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
    },
    brewing: {
      name: '茶桌倒茶坐姿',
      mode: 'day',
      themeKey: 'zen',
      hasCoat: 'light',
      hasHat: false,
      hasScarf: false,
      hasFan: false,
      palette: { coat: '#C6B89E', accent: '#8E7D63', hat: '#B8A88A', scarf: '#766750' }
    },
    sitting: {
      name: '吊椅/地毯坐姿',
      mode: 'day',
      themeKey: 'zen',
      hasCoat: 'light',
      hasHat: false,
      hasScarf: false,
      hasFan: false,
      palette: { coat: '#C6B89E', accent: '#8E7D63', hat: '#B8A88A', scarf: '#766750' }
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
      category: '福白',
      rawCategory: '福鼎老白茶壽眉',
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
      category: '鳳凰單欉',
      rawCategory: '鳳凰單叢・鴨屎香',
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
      rawCategory: '西湖明前龍井',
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
      category: '熟茶',
      rawCategory: '雲南勐海宮廷熟普',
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
  let handyFilterOnly = false;
  let openedFilterOnly = false;
  let activeStatFilter = 'instock';
  let reportYear = 2026;
  let reportDrillMonth = new Date().getMonth() + 1;

  let customAssets = { bgDataUrl: '', catSlots: {} };
  let probedAssets = { bgImg: null, nightBgImg: null, catUrls: {} };
  let customBgImg = null;
  let lastAppliedCatSrc = '';
  let draftCoverDataUrl = '';
  let syncConfig = { gasUrl: '', pin: '', autoPull: false, autoPush: false, lastSyncedAt: '', mapping: { ...DEFAULT_SYNC_MAPPING } };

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
    hotspotSofa: document.getElementById('hotspot-sofa'),
    hotspotChair: document.getElementById('hotspot-chair'),
    hotspotRug: document.getElementById('hotspot-rug'),
    btnDayNight: document.getElementById('btn-scene-daynight'),
    cabinetModal: document.getElementById('cabinet-modal'),
    cabinetSearchInput: document.getElementById('cabinet-search-input'),
    cabinetCatPills: document.getElementById('cabinet-cat-pills'),
    cabinetTeaList: document.getElementById('cabinet-tea-list'),
    catActor: document.getElementById('cat-actor'),
    catMiniBubble: document.getElementById('cat-mini-bubble'),
    catImg: document.getElementById('cat-img'),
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
    reportCard: document.getElementById('report-card'),
    monthlyBarChart: document.getElementById('monthly-bar-chart'),
    reportDrilldown: document.getElementById('report-drilldown'),
    reportDrilldownTitle: document.getElementById('report-drilldown-title'),
    btnCloseDrilldown: document.getElementById('btn-close-drilldown'),
    btnShowFullYear: document.getElementById('btn-show-full-year'),
    reportInsightsGrid: document.getElementById('report-insights-grid'),
    reportDrilldownList: document.getElementById('report-drilldown-list'),
    statInstockCount: document.getElementById('stat-instock-count'),
    statTotalGrams: document.getElementById('stat-total-grams'),
    statOpenedCount: document.getElementById('stat-opened-count'),
    statDepletedCount: document.getElementById('stat-depleted-count'),
    statCards: document.querySelectorAll('.mini-stat-card'),
    searchInput: document.getElementById('search-input'),
    filterShop: document.getElementById('filter-shop'),
    sortStock: document.getElementById('sort-stock'),
    sortPurchase: document.getElementById('sort-purchase'),
    btnToggleHandy: document.getElementById('btn-toggle-handy'),
    btnToggleOpened: document.getElementById('btn-toggle-opened'),
    teaGrid: document.getElementById('tea-grid'),
    emptyState: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptyDesc: document.getElementById('empty-desc'),
    emptyActions: document.getElementById('empty-actions'),
    btnOpenMenu: document.getElementById('btn-open-menu'),
    btnCloseMenu: document.getElementById('btn-close-menu'),
    menuDrawer: document.getElementById('menu-drawer'),
    menuNotionSync: document.getElementById('menu-notion-sync'),
    menuSyncNow: document.getElementById('menu-sync-now'),
    menuClearCacheSync: document.getElementById('menu-clear-cache-sync'),
    syncStatusNote: document.getElementById('sync-status-note'),
    menuNotionWizard: document.getElementById('menu-notion-wizard'),
    notionSyncModal: document.getElementById('notion-sync-modal'),
    syncGasUrl: document.getElementById('sync-gas-url'),
    syncPin: document.getElementById('sync-pin'),
    syncAutoPull: document.getElementById('sync-auto-pull'),
    syncAutoPush: document.getElementById('sync-auto-push'),
    btnSaveSync: document.getElementById('btn-save-sync'),
    btnSyncNow: document.getElementById('btn-sync-now'),
    syncDiagnosticBanner: document.getElementById('sync-diagnostic-banner'),
    codeGsPreview: document.getElementById('code-gs-preview'),
    btnCopyCodeGs: document.getElementById('btn-copy-codegs'),
    teaCoverInput: document.getElementById('tea-cover-input'),
    btnChooseCover: document.getElementById('btn-choose-cover'),
    btnClearCover: document.getElementById('btn-clear-cover'),
    teaCoverPreviewWrap: document.getElementById('tea-cover-preview-wrap'),
    teaCoverPreview: document.getElementById('tea-cover-preview'),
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
    const anchors = Object.keys(SPOT_CONFIG);
    const initialSpot = anchors[Math.floor(Math.random() * anchors.length)];
    switchCatAnchor(initialSpot, false);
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
      const pool = ['default', 'sherlock', 'wizard', 'hiker'];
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

  function withAssetVer(url) {
    if (!url || /^data:|^blob:/i.test(url)) return url;
    return url.includes('?') ? url : `${url}?v=${ASSET_VER}`;
  }

  function pickSofaLieImage() {
    if (customAssets.catSlots && customAssets.catSlots.sofa) {
      activeSofaLieSrc = customAssets.catSlots.sofa;
      return activeSofaLieSrc;
    }
    const pool = ['assets/cat_sofa.png'];
    if (probedAssets.catUrls.sofa_2) pool.push('assets/cat_sofa_2.png');
    activeSofaLieSrc = withAssetVer(pool[Math.floor(Math.random() * pool.length)]);
    return activeSofaLieSrc;
  }

  function resolveCatImageUrl(slot, pose = 'standing') {
    // 非站立挑茶動作一律鎖定專屬動作圖，絕不被天氣換裝覆蓋
    if (pose === 'brewing') {
      return (customAssets.catSlots && customAssets.catSlots.brewing) || withAssetVer('assets/cat_brewing.png');
    }
    if (pose === 'sitting') {
      return (customAssets.catSlots && customAssets.catSlots.sitting) || withAssetVer('assets/cat_sitting.png');
    }
    if (pose === 'window_gaze') {
      return (customAssets.catSlots && customAssets.catSlots.window_gaze) || withAssetVer('assets/cat_window_gaze.png');
    }
    if (pose === 'sofa') {
      return activeSofaLieSrc || withAssetVer('assets/cat_sofa.png');
    }
    if (pose === 'read' || pose === 'window_read') {
      const hour = getEffectiveHour();
      const isNightPajama = hour >= 22 || hour < 10;
      if (isNightPajama) {
        return (customAssets.catSlots && customAssets.catSlots.pajama_read) || withAssetVer('assets/cat_pajama_read.png');
      }
      return (customAssets.catSlots && customAssets.catSlots.window_read) || withAssetVer('assets/cat_window_read.png');
    }
    // 只有左側茶櫃前站立挑茶 (standing) 才依天氣/時段換裝
    if (customAssets.catSlots && customAssets.catSlots[slot]) {
      return customAssets.catSlots[slot];
    }
    if (probedAssets.catUrls[slot]) {
      return withAssetVer(probedAssets.catUrls[slot]);
    }
    if (slot === 'pajama_summer' && probedAssets.catUrls.pajama) {
      return withAssetVer(probedAssets.catUrls.pajama);
    }
    if (customAssets.catSlots && customAssets.catSlots.default) {
      return customAssets.catSlots.default;
    }
    return withAssetVer('assets/cat_default.png');
  }

  function syncCatVisuals() {
    if (!el.catImg) return;
    // 單一實體保護：確保容器內僅有唯一一張貓咪立繪，絕無鬼影疊圖
    const spriteWrap = document.getElementById('cat-sprite-inner');
    if (spriteWrap && spriteWrap.children.length > 1) {
      Array.from(spriteWrap.children).forEach((child) => {
        if (child !== el.catImg) child.remove();
      });
    }
    const outfit = getOutfitConfig();
    const spotCfg = SPOT_CONFIG[scene.cat.state] || SPOT_CONFIG.rug_sit;
    const imgSrc = resolveCatImageUrl(outfit.slot, spotCfg.pose || 'standing');
    if (lastAppliedCatSrc !== imgSrc) {
      el.catImg.src = imgSrc;
      lastAppliedCatSrc = imgSrc;
    }
    el.catImg.hidden = false;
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
    const isNightView = tod === 'night' || tod === 'dusk';
    el.nightWarmOverlay.hidden = !isNightView;
    if (el.reportCard) el.reportCard.classList.toggle('is-night', isNightView);
    document.body.classList.toggle('is-night', isNightView);
    if (el.btnDayNight) {
      el.btnDayNight.textContent = isNightView ? '🌙 夜間' : '☀️ 日間';
    }
    if (el.catActor) el.catActor.setAttribute('data-tod', tod);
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
    brewing:        { left: 47, top: 75, scale: 0.88, flipX: false, pose: 'brewing',     bubble: '🍵 專心泡茶' },
    swinging:       { left: 74, top: 69, scale: 0.80, flipX: true,  pose: 'sitting',     bubble: '💤 吊椅小憩' },
    sofa_lie:       { left: 84, top: 77, scale: 0.86, flipX: false, pose: 'sofa',        bubble: '🛋️ 梳化懶洋洋' },
    sofa_sit:       { left: 86, top: 84, scale: 0.85, flipX: false, pose: 'sitting',     bubble: '🐾 梳化小憩' },
    sofa_read:      { left: 85, top: 82, scale: 0.84, flipX: false, pose: 'read',        bubble: '📖 梳化閱讀中' },
    win_left_read:  { left: 41, top: 67, scale: 0.75, flipX: false, pose: 'read',        bubble: '📖 左窗枕閱讀' },
    win_right_read: { left: 57, top: 67, scale: 0.75, flipX: true,  pose: 'read',        bubble: '📚 右窗枕看書' },
    win_pillow_sit: { left: 39, top: 68, scale: 0.74, flipX: false, pose: 'sitting',     bubble: '🌿 靠枕小憩' },
    win_floor_gaze: { left: 44, top: 76, scale: 0.82, flipX: false, pose: 'window_gaze', bubble: '🌿 望窗沈思' },
    rug_sofa_read:  { left: 72, top: 90, scale: 0.96, flipX: false, pose: 'read',        bubble: '📖 地毯悠閒看書' },
    rug_sit:        { left: 34, top: 88, scale: 0.95, flipX: false, pose: 'sitting',     bubble: '🐾 悠閒發呆' },
    cabinet_stand:  { left: 26, top: 82, scale: 0.95, flipX: true,  pose: 'standing',    bubble: '🔍 挑一款好茶' }
  };

  function refreshCatPoseBubble() {
    if (!el.catMiniBubble) return;
    const cfg = SPOT_CONFIG[scene.cat.state];
    if (cfg && cfg.bubble) {
      el.catMiniBubble.textContent = cfg.bubble;
      el.catMiniBubble.hidden = false;
    } else {
      el.catMiniBubble.hidden = true;
    }
  }

  function applyCatAnchorImmediate(spotName) {
    const cfg = SPOT_CONFIG[spotName] || SPOT_CONFIG.rug_sit;
    scene.cat.xPct = cfg.left;
    scene.cat.state = spotName;
    scene.cat.dir = cfg.flipX ? -1 : 1;

    el.catActor.style.left = `${cfg.left}%`;
    el.catActor.style.top = `${cfg.top}%`;
    el.catActor.style.setProperty('--cat-scale', String(cfg.scale));

    el.catActor.className = 'cat-actor is-idle';
    el.catActor.classList.add(`is-${spotName}`);
    if (spotName === 'brewing') el.catActor.classList.add('is-brewing');
    if (spotName === 'swinging') el.catActor.classList.add('is-swinging');
    el.catActor.classList.toggle('is-facing-left', Boolean(cfg.flipX));

    if (spotName === 'sofa_lie') {
      pickSofaLieImage();
    }
    syncCatVisuals();
    refreshCatPoseBubble();
  }

  function switchCatAnchor(spotName, withFade = true, onDone = null) {
    clearTimeout(scene.catActionTimer);
    if (!withFade) {
      applyCatAnchorImmediate(spotName);
      if (typeof onDone === 'function') onDone();
      return;
    }

    el.catActor.classList.add('is-fading');
    scene.catActionTimer = setTimeout(() => {
      applyCatAnchorImmediate(spotName);
      el.catActor.classList.remove('is-fading');
      if (typeof onDone === 'function') onDone();
    }, 280);
  }

  function triggerCatBrew(teaName = '') {
    if (teaName) setCatBubbleText(`正在溫壺沖泡「${teaName}」⋯⋯`);
    switchCatAnchor('brewing', true);
  }

  function triggerCatPickTea(onPicked) {
    setCatBubbleText('正在左側茶櫃挑選好茶⋯⋯', false);
    switchCatAnchor('cabinet_stand', true, () => {
      setTimeout(() => {
        if (typeof onPicked === 'function') onPicked();
      }, 360);
    });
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

    // 2. 背景圖層：夜間優先 tearoom-night.png（無則套用深藍夜色濾鏡）；日間 tearoom-bg.png
    const isNightScene = isNight || isDusk;
    const nightSource = !customBgImg && isNightScene && probedAssets.nightBgImg ? probedAssets.nightBgImg : null;
    const bgSource = nightSource || customBgImg || probedAssets.bgImg;

    if (bgSource) {
      ctx.save();
      if (isNightScene && !nightSource) {
        ctx.filter = isNight
          ? 'brightness(0.62) contrast(1.06) saturate(0.85) hue-rotate(8deg)'
          : 'brightness(0.84) sepia(0.14) saturate(1.08)';
      }
      drawCoverImage(ctx, bgSource, 0, 0, W, H);
      ctx.restore();
    } else {
      drawHighDetailWatercolorRoom(ctx, W, H, winX, winY, winW, winH, tod, isNight, isDusk);
    }

    // 2b. 夜間窗外星空閃爍微光動畫
    if (isNightScene) {
      drawWindowTwinklingStars(ctx, W * 0.34, H * 0.14, W * 0.31, H * 0.36);
    }

    // 3. 功夫茶具水蒸氣（當貓咪在茶桌前沖泡時）
    if (scene.cat.state === 'brewing') {
      drawTeaSteam(ctx, W * 0.49, H * 0.69);
    }

    // 4. 晴天室內陽光光束
    if (weather === 'clear' && !isNight) {
      drawSunbeams(ctx, W, H, winX, winY, winW, winH, tod);
    }

    // 5. 夜晚環境深藍暮色微暗層（搭配 DOM 的暖黃光暈）
    if (isNight && !nightSource) {
      ctx.fillStyle = 'rgba(14, 22, 44, 0.28)';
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

  const WINDOW_STARS = Array.from({ length: 18 }, (_, i) => ({
    rx: ((i * 37 + 13) % 90) / 100 + 0.05,
    ry: ((i * 53 + 7) % 72) / 100 + 0.06,
    phase: i * 1.15,
    r: i % 3 === 0 ? 1.8 : 1.2
  }));

  function drawWindowTwinklingStars(ctx, wx, wy, ww, wh) {
    ctx.save();
    const t = Date.now() * 0.0022;
    WINDOW_STARS.forEach((st) => {
      const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t + st.phase));
      const sx = wx + st.rx * ww;
      const sy = wy + st.ry * wh;
      ctx.fillStyle = `rgba(255, 246, 205, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
      ctx.fill();
    });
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
  function getOracleTeaPool() {
    const inStock = teas.filter((t) => (Number(t.weight) || 0) > 0);
    const handyPool = inStock.filter((t) => t.handy);
    if (handyPool.length > 0) return { pool: handyPool, isHandyScoped: true };
    return { pool: inStock, isHandyScoped: false };
  }

  function openTeaOracle() {
    const { pool, isHandyScoped } = getOracleTeaPool();
    if (pool.length === 0) {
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

    if (!isHandyScoped) {
      showToast('目前尚未設定「隨手可取」在庫茶品，已改為從全庫抽選。');
    }

    const availableCategories = CATEGORY_META.map((m) => m.name).filter((name) => pool.some((t) => fuzzyNormalizeCategory(t.category) === name));
    const shuffled = availableCategories.sort(() => Math.random() - 0.5).slice(0, 3);

    el.oracleSubtitle.textContent = isHandyScoped ? '限定「隨手可取」在庫茶品推薦' : '從目前尚有庫存的茶類中隨機推薦';
    el.oracleBody.innerHTML = `
      <p class="oracle-prompt">「今天想喝什麼茶呢？」</p>
      <div class="oracle-choices">
        ${shuffled.map((cat) => {
          const count = pool.filter((t) => fuzzyNormalizeCategory(t.category) === cat).length;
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
    const { pool: scopedPool } = getOracleTeaPool();
    const pool = scopedPool.filter((t) => fuzzyNormalizeCategory(t.category) === category);
    if (pool.length === 0) return;

    const candidates = pool.length > 1 && excludeId ? pool.filter((t) => t.id !== excludeId) : pool;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];

    el.oracleSubtitle.textContent = `茶貓從「${category}」茶櫃為您取出`;
    const coverSrc = picked.coverDataUrl || picked.coverUrl || '';
    el.oracleBody.innerHTML = `
      ${coverSrc ? `<div class="oracle-cover-banner"><img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(picked.name)}" /></div>` : ''}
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
        <button type="button" class="btn btn-primary" id="btn-oracle-brew">🍵 就泡這款</button>
        <button type="button" class="btn btn-ghost" id="btn-oracle-reroll">🔄 換一籤</button>
      </div>
    `;

    document.getElementById('btn-oracle-brew').addEventListener('click', () => {
      closeModal('oracle-modal');
      openDetailModal(picked.id, { focusBrewForm: true });
    });
    document.getElementById('btn-oracle-reroll').addEventListener('click', () => {
      closeModal('oracle-modal');
      triggerCatPickTea(() => showOracleResult(category, picked.id));
    });
    openModal('oracle-modal');
  }


  const POETIC_TEA_QUOTES = [
    '「松風煮茗，竹影清心。」',
    '「一壺春水，半盞閒雲。」',
    '「茶煙輕颺落花風，靜聽歲月慢流。」',
    '「清泉活火，得半日之浮生。」',
    '「心隨茶氣靜，韻自古壺生。」'
  ];

  function openDirectTeaFortune(excludeId = '') {
    const { pool, isHandyScoped } = getOracleTeaPool();
    if (pool.length === 0) {
      openTeaOracle();
      return;
    }
    if (!isHandyScoped && !excludeId) {
      showToast('目前尚未設定「隨手可取」在庫茶品，已改為從全庫抽選。');
    }
    const candidates = pool.length > 1 && excludeId ? pool.filter((t) => t.id !== excludeId) : pool;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    const quote = POETIC_TEA_QUOTES[Math.floor(Math.random() * POETIC_TEA_QUOTES.length)];
    const catColor = getCategoryColor(picked.category);
    const coverSrc = picked.coverDataUrl || picked.coverUrl || '';

    el.oracleSubtitle.textContent = isHandyScoped ? '中央茶桌・隨手可取今日茶籤' : '中央茶桌・古風今日茶籤';
    el.oracleBody.innerHTML = `
      <p class="oracle-poetic-quote">${escapeHtml(quote)}</p>
      ${coverSrc ? `<div class="oracle-cover-banner"><img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(picked.name)}" /></div>` : ''}
      <div class="oracle-ticket">
        <div class="oracle-ticket-title">${escapeHtml(picked.name)}</div>
        <div class="oracle-ticket-meta">
          <span class="cat-dot-badge"><i style="background:${catColor}"></i>${escapeHtml(picked.category || '其他')}</span>
          <span>${picked.year ? `${picked.year} 年` : '年份未記'}</span>
          <span>·</span>
          <span>剩餘 ${picked.weight} ${escapeHtml(picked.unit)}</span>
        </div>
        ${picked.notes ? `<p class="oracle-ticket-notes">${escapeHtml(picked.notes)}</p>` : ''}
      </div>
      <div class="oracle-ticket-actions">
        <button type="button" class="btn btn-primary" id="btn-fortune-brew">🍵 就泡這款</button>
        <button type="button" class="btn btn-ghost" id="btn-fortune-reroll">🔄 換一籤</button>
      </div>
    `;

    document.getElementById('btn-fortune-brew').addEventListener('click', () => {
      closeModal('oracle-modal');
      openDetailModal(picked.id, { focusBrewForm: true });
    });
    document.getElementById('btn-fortune-reroll').addEventListener('click', () => {
      openDirectTeaFortune(picked.id);
    });
    openModal('oracle-modal');
  }

  let cabinetFilterCat = '';
  function openCabinetModal() {
    if (!el.cabinetModal) return;
    cabinetFilterCat = '';
    if (el.cabinetSearchInput) el.cabinetSearchInput.value = '';
    renderCabinetModal();
    openModal('cabinet-modal');
  }

  function renderCabinetModal() {
    if (!el.cabinetCatPills || !el.cabinetTeaList) return;
    const query = (el.cabinetSearchInput ? el.cabinetSearchInput.value : '').trim().toLowerCase();
    const inStock = teas.filter((t) => (Number(t.weight) || 0) > 0);

    el.cabinetCatPills.innerHTML = [
      `<button type="button" class="cabinet-cat-pill ${cabinetFilterCat === '' ? 'is-active' : ''}" data-cab-cat="">全部 (${inStock.length})</button>`,
      ...CATEGORY_META.map((c) => {
        const cnt = inStock.filter((t) => t.category === c.name).length;
        return `<button type="button" class="cabinet-cat-pill ${cabinetFilterCat === c.name ? 'is-active' : ''}" data-cab-cat="${escapeHtml(c.name)}"><i style="background:${c.color}"></i>${escapeHtml(c.name)} (${cnt})</button>`;
      })
    ].join('');

    el.cabinetCatPills.querySelectorAll('.cabinet-cat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        cabinetFilterCat = btn.getAttribute('data-cab-cat') || '';
        renderCabinetModal();
      });
    });

    const filtered = inStock.filter((t) => {
      if (cabinetFilterCat && t.category !== cabinetFilterCat) return false;
      if (query) {
        const hay = [t.name, t.category, t.shop, t.notes, String(t.year || '')].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      el.cabinetTeaList.innerHTML = '<p style="font-size:0.86rem;color:#94A3B8;margin:8px 0;">找不到符合條件的在庫茶品。</p>';
      return;
    }

    el.cabinetTeaList.innerHTML = filtered.map((t) => {
      const cover = t.coverDataUrl || t.coverUrl || '';
      const catColor = getCategoryColor(t.category);
      return `
        <button type="button" class="cabinet-tea-item" data-cab-tea="${escapeHtml(t.id)}">
          <div class="cabinet-tea-thumb">
            ${cover ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(t.name)}" loading="lazy" />` : `<span class="tea-thumb-dot" style="background:${catColor}"></span>`}
          </div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:600;font-size:0.9rem;color:#1E293B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(t.name)}</div>
            <div style="font-size:0.75rem;color:#64748B;margin-top:2px;">${escapeHtml(t.category || '其他')}${t.year ? ' · ' + t.year + '年' : ''} · 餘 ${t.weight}${escapeHtml(t.unit)}</div>
          </div>
        </button>
      `;
    }).join('');

    el.cabinetTeaList.querySelectorAll('[data-cab-tea]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = btn.getAttribute('data-cab-tea');
        closeModal('cabinet-modal');
        openDetailModal(tid);
      });
    });
  }

  // =========================================================
  // 3. 初始化、儲存、assets/ 探測、自訂上傳與事件綁定
  // =========================================================
  function init() {
    loadFromStorage();
    loadSyncConfig();
    loadCustomAssets();
    probeDefaultAssets();
    bindCatImgFallback();
    bindNavAvatarFallback();
    bindEvents();
    initCanvas();
    renderAll();
    registerServiceWorker();
    if (syncConfig.autoPull && syncConfig.gasUrl) {
      syncFromNotion(true);
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js').then((registration) => {
          if (registration && typeof registration.update === 'function') {
            registration.update().catch(() => {});
          }
        }).catch(() => {});
      });
    }
  }

  function bindCatImgFallback() {
    if (!el.catImg) return;
    el.catImg.addEventListener('error', () => {
      const currentSrc = el.catImg.getAttribute('src') || '';
      if (currentSrc.includes('cat_sofa_2.png')) {
        activeSofaLieSrc = withAssetVer('assets/cat_sofa.png');
        el.catImg.src = activeSofaLieSrc;
        lastAppliedCatSrc = activeSofaLieSrc;
      } else if (!currentSrc.includes('cat_default.png')) {
        const defSrc = withAssetVer('assets/cat_default.png');
        el.catImg.src = defSrc;
        lastAppliedCatSrc = defSrc;
      }
    });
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
    bgProbe.src = withAssetVer('assets/tearoom-bg.png');

    const nightBgProbe = new Image();
    nightBgProbe.onload = () => { probedAssets.nightBgImg = nightBgProbe; };
    nightBgProbe.src = withAssetVer('assets/tearoom-night.png');

    const extraPoses = ['window_gaze', 'window_read', 'pajama_read', 'sofa', 'sofa_2'];
    const allSlots = [...new Set([...Object.keys(OUTFIT_SLOTS), ...extraPoses])];
    allSlots.forEach((slot) => {
      const url = withAssetVer(`assets/cat_${slot}.png`);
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
    const rawCat = String(item.rawCategory || item.category || '').trim();
    return {
      id: item.id || generateId(),
      notionId: String(item.notionId || '').trim(),
      name: String(item.name || '').trim(),
      rawCategory: rawCat,
      category: fuzzyNormalizeCategory(rawCat || item.category),
      year: item.year ? Number(item.year) || '' : '',
      purchaseDate: String(item.purchaseDate || '').trim(),
      shop: String(item.shop || '').trim(),
      handy: Boolean(item.handy),
      weight: item.weight !== '' && item.weight !== null && item.weight !== undefined ? Math.max(0, Number(item.weight) || 0) : 0,
      totalIn: item.totalIn !== '' && item.totalIn !== null && item.totalIn !== undefined ? Math.max(0, Number(item.totalIn) || 0) : 0,
      totalOut: item.totalOut !== '' && item.totalOut !== null && item.totalOut !== undefined ? Math.max(0, Number(item.totalOut) || 0) : 0,
      avgPrice: item.avgPrice !== '' && item.avgPrice !== null && item.avgPrice !== undefined ? Math.max(0, Number(item.avgPrice) || 0) : 0,
      unit: ['g', '兩', '餅'].includes(item.unit) ? item.unit : 'g',
      price: item.price !== '' && item.price !== null && item.price !== undefined ? Math.max(0, Number(item.price) || 0) : 0,
      notes: String(item.notes || '').trim(),
      coverUrl: String(item.coverUrl || '').trim(),
      coverDataUrl: String(item.coverDataUrl || '').trim(),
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

    el.menuNotionSync.addEventListener('click', () => { el.menuDrawer.hidden = true; openNotionSyncModal(); });
    el.menuSyncNow.addEventListener('click', () => { el.menuDrawer.hidden = true; syncFromNotion(false); });
    el.menuClearCacheSync.addEventListener('click', () => {
      el.menuDrawer.hidden = true;
      clearLocalCacheAndResync();
    });
    el.btnSaveSync.addEventListener('click', saveSyncSettingsFromUI);
    el.btnSyncNow.addEventListener('click', () => { saveSyncSettingsFromUI(true); syncFromNotion(false); });
    el.btnCopyCodeGs.addEventListener('click', copyCodeGsToClipboard);
    el.btnChooseCover.addEventListener('click', () => { el.teaCoverInput.value = ''; el.teaCoverInput.click(); });
    el.btnClearCover.addEventListener('click', () => {
      draftCoverDataUrl = '';
      el.teaCoverPreviewWrap.hidden = true;
      el.btnClearCover.hidden = true;
    });
    el.teaCoverInput.addEventListener('change', handleManualCoverUpload);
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
    if (el.btnDayNight) {
      el.btnDayNight.addEventListener('click', (e) => {
        e.stopPropagation();
        const tod = getEffectiveTimeOfDay();
        const nextMode = (tod === 'night' || tod === 'dusk') ? 'noon' : 'night';
        scene.timeMode = nextMode;
        if (el.timeModeGroup) {
          el.timeModeGroup.querySelectorAll('.env-chip').forEach((b) => {
            b.classList.toggle('active', b.getAttribute('data-time') === nextMode);
          });
        }
        updateEnvStatusBadge();
      });
    }
    if (el.cabinetSearchInput) {
      el.cabinetSearchInput.addEventListener('input', renderCabinetModal);
    }

    el.hotspotCabinet.addEventListener('click', (e) => {
      e.stopPropagation();
      openCabinetModal();
    });
    const WIN_CYCLE = ['win_left_read', 'win_right_read', 'win_pillow_sit', 'win_floor_gaze'];
    el.hotspotWindow.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = WIN_CYCLE.indexOf(scene.cat.state);
      const nextWin = WIN_CYCLE[(idx + 1) % WIN_CYCLE.length];
      switchCatAnchor(nextWin, true);
      setCatBubbleText(SPOT_CONFIG[nextWin].bubble || '在窗邊靜靜品茗賞景～');
    });
    el.hotspotTable.addEventListener('click', (e) => {
      e.stopPropagation();
      openDirectTeaFortune();
    });
    const SOFA_CYCLE = ['sofa_sit', 'sofa_lie', 'sofa_read'];
    if (el.hotspotSofa) {
      el.hotspotSofa.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = SOFA_CYCLE.indexOf(scene.cat.state);
        const nextSofa = SOFA_CYCLE[(idx + 1) % SOFA_CYCLE.length];
        switchCatAnchor(nextSofa, true);
        setCatBubbleText(SPOT_CONFIG[nextSofa].bubble || '在梳化上悠閒歇息～');
      });
    }
    el.hotspotChair.addEventListener('click', (e) => {
      e.stopPropagation();
      switchCatAnchor('swinging', true);
      setCatBubbleText('坐進藤編吊椅裡輕輕晃呀晃～');
    });
    const RUG_CYCLE = ['rug_sit', 'rug_sofa_read'];
    el.hotspotRug.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = RUG_CYCLE.indexOf(scene.cat.state);
      const nextRug = RUG_CYCLE[(idx + 1) % RUG_CYCLE.length];
      switchCatAnchor(nextRug, true);
      setCatBubbleText(SPOT_CONFIG[nextRug].bubble || '坐在地毯上靜靜陪你喝茶～');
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

    el.btnYearPrev.addEventListener('click', (e) => { e.stopPropagation(); reportYear -= 1; renderMonthlyReport(); });
    el.btnYearNext.addEventListener('click', (e) => { e.stopPropagation(); reportYear += 1; renderMonthlyReport(); });
    if (el.btnCloseDrilldown) {
      el.btnCloseDrilldown.addEventListener('click', (e) => {
        e.stopPropagation();
        reportDrillMonth = null;
        renderMonthlyReport();
      });
    }
    if (el.btnShowFullYear) {
      el.btnShowFullYear.addEventListener('click', (e) => {
        e.stopPropagation();
        reportDrillMonth = 0;
        renderMonthlyReport();
      });
    }
    if (el.reportCard) {
      el.reportCard.addEventListener('click', (e) => {
        if (e.target.closest('.report-year-switcher') || e.target.closest('.report-drilldown')) return;
        const barCol = e.target.closest('.bar-col[data-month]');
        if (barCol) {
          const m = Number(barCol.getAttribute('data-month'));
          reportDrillMonth = m;
          renderMonthlyReport();
        } else if (reportDrillMonth === null) {
          reportDrillMonth = new Date().getMonth() + 1;
          renderMonthlyReport();
        }
      });
    }

    el.statCards.forEach((card) => {
      card.addEventListener('click', () => {
        const clicked = card.getAttribute('data-stat-filter');
        if (clicked === 'opened') {
          openedFilterOnly = !openedFilterOnly;
          if (openedFilterOnly) activeStatFilter = 'opened';
          else if (activeStatFilter === 'opened') activeStatFilter = 'instock';
        } else {
          activeStatFilter = clicked;
          openedFilterOnly = false;
        }
        syncFilterButtonsUI();
        renderTeaList();
        document.getElementById('tea-list-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    el.searchInput.addEventListener('input', renderTeaList);
    if (el.filterShop) el.filterShop.addEventListener('change', renderTeaList);
    if (el.sortStock) {
      el.sortStock.addEventListener('change', () => {
        if (el.sortStock.value && el.sortPurchase) el.sortPurchase.value = '';
        renderTeaList();
      });
    }
    if (el.sortPurchase) {
      el.sortPurchase.addEventListener('change', () => {
        if (el.sortPurchase.value && el.sortStock) el.sortStock.value = '';
        renderTeaList();
      });
    }
    if (el.btnToggleHandy) {
      el.btnToggleHandy.addEventListener('click', () => {
        handyFilterOnly = !handyFilterOnly;
        syncFilterButtonsUI();
        renderTeaList();
      });
    }
    if (el.btnToggleOpened) {
      el.btnToggleOpened.addEventListener('click', () => {
        openedFilterOnly = !openedFilterOnly;
        if (openedFilterOnly) activeStatFilter = 'opened';
        else if (activeStatFilter === 'opened') activeStatFilter = 'instock';
        syncFilterButtonsUI();
        renderTeaList();
      });
    }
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
    [el.teaModal, el.notionWizardModal, el.notionSyncModal, el.oracleModal, el.detailModal, el.cabinetModal].forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(backdrop.id); });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ['tea-modal', 'notion-wizard-modal', 'notion-sync-modal', 'oracle-modal', 'detail-modal', 'cabinet-modal'].forEach(closeModal);
        el.menuDrawer.hidden = true;
      }
    });

    el.teaGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (btn) {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');
        if (action === 'filter-handy') {
          handyFilterOnly = !handyFilterOnly;
          syncFilterButtonsUI();
          renderTeaList();
          return;
        }
        if (action === 'brew') openDetailModal(id, { focusBrewForm: true });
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
    if ([el.teaModal, el.notionWizardModal, el.notionSyncModal, el.oracleModal, el.detailModal, el.cabinetModal].every((m) => m.hidden)) {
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
    renderShopFilter();
    renderTeaList();
  }

  const PILL_ROWS = [
    ['福白', '雲白', '綠茶', '黃茶'],
    ['烏龍茶系', '鳳凰單欉', '岩茶'],
    ['紅茶', '熟茶', '生茶', '樣品', '其他']
  ];

  function renderCategoryPills() {
    const counts = {};
    CATEGORY_META.forEach((m) => { counts[m.name] = 0; });
    teas.forEach((t) => {
      if ((Number(t.weight) || 0) <= 0) return;
      if (counts[t.category] !== undefined) counts[t.category] += 1;
    });

    const colorMap = new Map(CATEGORY_META.map((m) => [m.name, m.color]));
    el.categoryPills.innerHTML = PILL_ROWS.map((rowNames) => `
      <div class="cat-pill-row">
        ${rowNames.map((name) => {
          const isActive = activeCategory === name;
          const color = colorMap.get(name) || '#CBD5E0';
          return `
            <button type="button" class="cat-pill ${isActive ? 'active' : ''}" data-category="${escapeHtml(name)}">
              <span class="cat-dot" style="background-color: ${color}"></span>
              <span>${escapeHtml(name)} ${counts[name] ?? 0}</span>
            </button>
          `;
        }).join('')}
      </div>
    `).join('');
  }

  function renderMonthlyReport() {
    const currentMonth = new Date().getMonth();
    el.reportYearLabel.textContent = `${reportYear} 年`;

    const monthlyCounts = new Array(12).fill(0);
    brewLogs.forEach((entry) => {
      const ts = typeof entry === 'object' && entry !== null ? entry.ts : entry;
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
      const m = idx + 1;
      const heightPct = val > 0 ? Math.max(14, Math.round((val / maxVal) * 100)) : 0;
      const isActive = reportDrillMonth === m ? 'is-active' : '';
      return `
        <div class="bar-col ${isActive}" data-month="${m}" title="點擊查看 ${reportYear} 年 ${m} 月飲茶報告">
          <div class="bar-track">
            ${val > 0 ? `<span class="bar-val">${val}</span>` : ''}
            <div class="bar-fill ${val === 0 ? 'is-zero' : ''}" style="height: ${heightPct}%"></div>
          </div>
          <span class="bar-label">${m}月</span>
        </div>
      `;
    }).join('');

    renderReportDrilldown();
  }

  function renderReportDrilldown() {
    if (!el.reportDrilldown) return;
    if (reportDrillMonth === null) {
      el.reportDrilldown.hidden = true;
      return;
    }
    el.reportDrilldown.hidden = false;
    el.reportDrilldownTitle.textContent = reportDrillMonth === 0
      ? `${reportYear} 年全年沖泡記錄`
      : `${reportYear} 年 ${reportDrillMonth} 月沖泡記錄`;

    if (el.btnShowFullYear) {
      el.btnShowFullYear.classList.toggle('is-active', reportDrillMonth === 0);
    }

    const yearEntries = [];
    const periodEntries = [];
    const teaCountMap = new Map();
    const catCountMap = new Map();

    teas.forEach((tea) => {
      (tea.diaries || []).forEach((d) => {
        if (!d.date) return;
        const dt = new Date(d.date);
        if (Number.isNaN(dt.getTime())) return;
        const y = dt.getFullYear();
        const m = dt.getMonth() + 1;
        if (y !== reportYear) return;

        yearEntries.push({ tea, diary: d });
        const prevTea = teaCountMap.get(tea.id) || { tea, count: 0 };
        prevTea.count += 1;
        teaCountMap.set(tea.id, prevTea);

        if (reportDrillMonth === 0 || m === reportDrillMonth) {
          periodEntries.push({ tea, diary: d });
          const catName = tea.category || '其他';
          catCountMap.set(catName, (catCountMap.get(catName) || 0) + 1);
        }
      });
    });

    periodEntries.sort((a, b) => (b.diary.date || '').localeCompare(a.diary.date || ''));

    if (el.reportInsightsGrid) {
      const top3 = [...teaCountMap.values()].sort((a, b) => b.count - a.count).slice(0, 3);
      const top3Html = top3.length === 0
        ? '<span style="font-size:0.78rem;color:#94A3B8;">暫無紀錄</span>'
        : `<div class="insight-top-list">${top3.map((item, idx) => `
            <div class="insight-top-item">
              <span class="insight-top-rank">${idx + 1}.</span>
              <button type="button" class="insight-top-name" data-open-tea="${escapeHtml(item.tea.id)}" title="${escapeHtml(item.tea.name)}">${escapeHtml(item.tea.name)}</button>
              <span class="insight-top-count">${item.count} 次</span>
            </div>
          `).join('')}</div>`;

      const favTitle = reportDrillMonth === 0 ? '🍵 年度最愛茶類' : '🍵 當月最愛茶類';
      const sortedCats = [...catCountMap.entries()].sort((a, b) => b[1] - a[1]);
      let favHtml = '<span style="font-size:0.78rem;color:#94A3B8;">暫無紀錄</span>';
      if (sortedCats.length > 0) {
        const maxCatCnt = sortedCats[0][1];
        const tiedCats = sortedCats.filter(([, cnt]) => cnt === maxCatCnt);
        const pct = Math.round((maxCatCnt / Math.max(1, periodEntries.length)) * 100);
        favHtml = `
          <div class="insight-fav-list">
            ${tiedCats.map(([favCat, favCnt]) => `
              <div class="insight-fav-cat">
                <span class="insight-fav-dot" style="background-color:${getCategoryColor(favCat)}"></span>
                <span>${escapeHtml(favCat)} · ${favCnt} 次</span>
              </div>
            `).join('')}
          </div>
          <div class="insight-fav-sub">${tiedCats.length > 1 ? '並列第一 · ' : ''}佔該時段沖泡 ${pct}%</div>
        `;
      }

      el.reportInsightsGrid.innerHTML = `
        <div class="insight-mini-card">
          <div class="insight-card-title">🏆 年度最常泡 TOP 3</div>
          ${top3Html}
        </div>
        <div class="insight-mini-card">
          <div class="insight-card-title">${favTitle}</div>
          ${favHtml}
        </div>
      `;

      el.reportInsightsGrid.querySelectorAll('[data-open-tea]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          openDetailModal(btn.getAttribute('data-open-tea'));
        });
      });
    }

    if (periodEntries.length === 0) {
      el.reportDrilldownList.innerHTML = '<p style="font-size:0.84rem;color:#94A3B8;margin:4px 0;">此時段尚無沖泡記錄明細。</p>';
      return;
    }

    el.reportDrilldownList.innerHTML = periodEntries.map(({ tea, diary }) => {
      const cover = tea.coverDataUrl || tea.coverUrl || '';
      const catColor = getCategoryColor(tea.category);
      const teaware = diary.teaware || diary.temp || '';
      const pack = diary.selection || diary.time || '';
      return `
        <div class="report-brew-card">
          <div class="report-brew-head">
            <div class="report-brew-thumb">
              ${cover
                ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(tea.name)}" loading="lazy" />`
                : `<span class="tea-thumb-dot" style="background-color:${catColor}"></span>`}
            </div>
            <div style="flex:1;min-width:0;">
              <button type="button" class="report-brew-title-btn" data-open-tea="${escapeHtml(tea.id)}">${escapeHtml(tea.name)}</button>
              <div class="report-brew-meta" style="margin-top:3px;">
                <span>${escapeHtml(diary.date || '未記日期')}</span>
                <span class="cat-dot-badge"><i style="background:${catColor}"></i>${escapeHtml(tea.category || '其他')}</span>
                <span>消耗 ${diary.dose || 5}g</span>
                ${teaware ? `<span>茶具：${escapeHtml(teaware)}</span>` : ''}
                ${pack ? `<span>包裝：${escapeHtml(pack)}</span>` : ''}
              </div>
            </div>
          </div>
          ${diary.notes ? `<div class="pre-wrap" style="font-size:0.84rem;color:#334155;">${escapeHtml(diary.notes)}</div>` : ''}
        </div>
      `;
    }).join('');

    el.reportDrilldownList.querySelectorAll('[data-open-tea]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDetailModal(btn.getAttribute('data-open-tea'));
      });
    });
  }

  function isTeaOpened(t) {
    if ((Number(t.weight) || 0) <= 0) return false;
    const hasOpenedPurchase = Array.isArray(t.purchases) && t.purchases.some((p) => String(p.status || '').includes('已開喝'));
    const hasConsumption = (Number(t.totalOut) || 0) > 0 || (Array.isArray(t.diaries) && t.diaries.length > 0);
    return hasOpenedPurchase || hasConsumption;
  }

  function renderFourStats() {
    const instockCount = teas.filter((t) => (Number(t.weight) || 0) > 0).length;
    const openedCount = teas.filter(isTeaOpened).length;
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
    if (el.statOpenedCount) el.statOpenedCount.textContent = openedCount.toLocaleString('zh-Hant');
    el.statDepletedCount.textContent = depletedCount.toLocaleString('zh-Hant');
  }

  function renderShopFilter() {
    if (!el.filterShop) return;
    const currentShop = el.filterShop.value;
    const shopCounts = new Map();
    teas.forEach((t) => {
      const s = String(t.shop || '').trim();
      if (!s) return;
      shopCounts.set(s, (shopCounts.get(s) || 0) + 1);
    });
    const sortedShops = [...shopCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-Hant'));
    el.filterShop.innerHTML = '<option value="">全部店舖</option>' +
      sortedShops.map(([s, cnt]) => `<option value="${escapeHtml(s)}">${escapeHtml(s)} (${cnt})</option>`).join('');
    if (shopCounts.has(currentShop)) el.filterShop.value = currentShop;
  }

  function getLatestPurchaseDate(tea) {
    if (Array.isArray(tea.purchases) && tea.purchases.length > 0) {
      const dates = tea.purchases.map((p) => p.date || '').filter(Boolean).sort((a, b) => b.localeCompare(a));
      if (dates.length > 0) return dates[0];
    }
    return tea.purchaseDate || '';
  }

  function getFilteredAndSortedTeas() {
    const query = el.searchInput.value.trim().toLowerCase();
    const shopFilter = el.filterShop ? el.filterShop.value : '';
    const sortBy = (el.sortStock && el.sortStock.value) || (el.sortPurchase && el.sortPurchase.value) || 'updated-desc';

    const filtered = teas.filter((t) => {
      if (activeCategory && t.category !== activeCategory) return false;
      if (handyFilterOnly && !t.handy) return false;
      if (openedFilterOnly && !isTeaOpened(t)) return false;
      if (activeStatFilter === 'instock' && (Number(t.weight) || 0) <= 0) return false;
      if (activeStatFilter === 'depleted' && (Number(t.weight) || 0) > 0) return false;
      if (activeStatFilter === 'opened' && !isTeaOpened(t)) return false;
      if (shopFilter && String(t.shop || '').trim() !== shopFilter) return false;
      if (query) {
        const haystack = [t.name, t.category, t.shop, t.notes, String(t.year || '')].join(' ').toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'brews-desc': return (b.diaries?.length || 0) - (a.diaries?.length || 0);
        case 'weight-asc': return (Number(a.weight) || 0) - (Number(b.weight) || 0);
        case 'totalin-desc': return (Number(b.totalIn) || 0) - (Number(a.totalIn) || 0);
        case 'date-desc': return getLatestPurchaseDate(b).localeCompare(getLatestPurchaseDate(a));
        case 'purchases-desc': return (b.purchases?.length || 0) - (a.purchases?.length || 0);
        case 'avgprice-desc': return (Number(b.avgPrice) || 0) - (Number(a.avgPrice) || 0);
        case 'price-desc': return (Number(b.price) || 0) - (Number(a.price) || 0);
        case 'updated-desc':
        default: return (b.updatedAt || 0) - (a.updatedAt || 0);
      }
    });
    return filtered;
  }

  function syncFilterButtonsUI() {
    if (el.btnToggleHandy) {
      el.btnToggleHandy.classList.toggle('is-active', handyFilterOnly);
      el.btnToggleHandy.setAttribute('aria-pressed', String(handyFilterOnly));
    }
    if (el.btnToggleOpened) {
      el.btnToggleOpened.classList.toggle('is-active', openedFilterOnly);
      el.btnToggleOpened.setAttribute('aria-pressed', String(openedFilterOnly));
    }
    el.statCards.forEach((c) => {
      const f = c.getAttribute('data-stat-filter');
      const active = f === 'opened' ? openedFilterOnly : (!openedFilterOnly && f === activeStatFilter);
      c.classList.toggle('is-active', active);
    });
  }

  function renderTeaList() {
    syncFilterButtonsUI();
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

  function getUniquePackLabel(tea) {
    const purchases = Array.isArray(tea.purchases) ? tea.purchases : [];
    const seen = new Set();
    const packs = [];
    purchases.forEach((p) => {
      const val = String((p && p.pack) || '').trim();
      if (val && !seen.has(val)) {
        seen.add(val);
        packs.push(val);
      }
    });
    return packs.length > 0 ? packs.join(' / ') : '—';
  }

  function createTeaCardHtml(tea) {
    const weight = Number(tea.weight) || 0;
    const isDepleted = weight <= 0;
    const isLow = !isDepleted && ((tea.unit === 'g' && weight <= 15) || (tea.unit !== 'g' && weight <= 0.3));
    const formattedWeight = Number.isInteger(weight) ? weight : Number(weight.toFixed(2));
    const brewLabel = '泡茶';
    const weightClass = isDepleted ? 'is-zero' : (isLow ? 'is-low' : '');

    return `
      <article class="tea-card ${isDepleted ? 'is-depleted' : ''}" data-id="${escapeHtml(tea.id)}">
        <div class="tea-card-top">
          <div class="tea-badges">
            ${tea.category ? `<span class="badge badge-category">${escapeHtml(tea.category)}</span>` : ''}
            ${tea.year ? `<span class="badge badge-year">${escapeHtml(String(tea.year))} 年</span>` : ''}
            ${tea.handy ? `<button type="button" class="badge badge-handy ${handyFilterOnly ? 'is-active' : ''}" data-action="filter-handy" data-id="${escapeHtml(tea.id)}" title="點擊篩選所有隨手可取茶品">隨手可取</button>` : ''}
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

        <div class="tea-card-main-row">
          <div class="tea-thumb-box">
            ${(tea.coverDataUrl || tea.coverUrl)
              ? `<img src="${escapeHtml(tea.coverDataUrl || tea.coverUrl)}" alt="${escapeHtml(tea.name)}" loading="lazy" />`
              : `<span class="tea-thumb-dot" style="background-color: ${getCategoryColor(tea.category)}"></span>`}
          </div>
          <div class="tea-card-info-col">
            <h3 class="tea-title">${escapeHtml(tea.name)}</h3>
            ${tea.rawCategory && tea.rawCategory !== tea.category ? `<div style="font-size:0.74rem;color:#64748B;margin-top:2px;">原品種：${escapeHtml(tea.rawCategory)}</div>` : ''}
          </div>
        </div>

        <div class="tea-meta-list">
          <div class="tea-meta-item">
            <span class="tea-meta-label">剩餘份量</span>
            <span class="tea-meta-value ${weightClass}">${formattedWeight} ${escapeHtml(tea.unit)}</span>
          </div>
          <div class="tea-meta-item">
            <span class="tea-meta-label">總進貨量</span>
            <span class="tea-meta-value">${(Number(tea.totalIn) || 0) > 0 ? `${Number(tea.totalIn)} g` : '—'}</span>
          </div>
          <div class="tea-meta-item">
            <span class="tea-meta-label">包裝</span>
            <span class="tea-meta-value">${escapeHtml(getUniquePackLabel(tea))}</span>
          </div>
          <div class="tea-meta-item">
            <span class="tea-meta-label">平均單價</span>
            <span class="tea-meta-value">${(Number(tea.avgPrice) || 0) > 0 ? `HK$ ${Number(tea.avgPrice).toFixed(2)}/g` : '—'}</span>
          </div>
          <div class="tea-meta-item">
            <span class="tea-meta-label">購買店舖</span>
            <span class="tea-meta-value">${tea.shop ? escapeHtml(tea.shop) : '—'}</span>
          </div>
          <div class="tea-meta-item">
            <span class="tea-meta-label">沖泡次數</span>
            <span class="tea-meta-value">${(tea.diaries || []).length} 次</span>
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

  function openDetailModal(id, options = {}) {
    const tea = teas.find((t) => t.id === id);
    if (!tea) return;

    const purchases = tea.purchases || [];
    const diaries = tea.diaries || [];
    const step = getBrewStep(tea.unit).amount;

    el.detailModalTitle.textContent = tea.name;
    el.detailModalSubtitle.textContent = `${tea.category || '其他'}${tea.rawCategory && tea.rawCategory !== tea.category ? '（' + tea.rawCategory + '）' : ''} · ${tea.year ? tea.year + ' 年' : '年份未記'} · 剩餘 ${tea.weight} ${tea.unit}`;

    const detailCover = tea.coverDataUrl || tea.coverUrl || '';
    el.detailModalBody.innerHTML = `
      ${detailCover ? `<div class="detail-cover-banner"><img src="${escapeHtml(detailCover)}" alt="${escapeHtml(tea.name)}" /></div>` : ''}
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" id="detail-brew-btn" ${tea.weight <= 0 ? 'disabled' : ''}>🍵 填寫沖泡紀錄</button>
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
              <label for="diary-teaware">茶具</label>
              <input type="text" id="diary-teaware" placeholder="例如：紫砂壺、蓋碗、舊記錄" />
            </div>
            <div class="form-group">
              <label for="diary-selection">包裝</label>
              <input type="text" id="diary-selection" list="diary-pack-options" placeholder="散茶、泡袋、拆餅茶、小方片…" />
              <datalist id="diary-pack-options">
                <option value="散茶"></option>
                <option value="泡袋"></option>
                <option value="拆餅茶"></option>
                <option value="小方片"></option>
              </datalist>
            </div>
          </div>
          <div class="form-group">
            <label for="diary-notes">口感筆記</label>
            <textarea id="diary-notes" rows="2" placeholder="記錄香氣、湯感與回甘表現⋯"></textarea>
          </div>
          <button type="submit" class="btn btn-primary">儲存沖泡紀錄</button>
        </form>
      </div>

      <div>
        <h3 class="detail-section-title">購買記錄明細（${purchases.length} 筆，點擊列展開完整細節）</h3>
        ${purchases.length === 0 ? '<p style="font-size:0.84rem;color:#94A3B8;margin:0;">暫無明細（可直接編輯或透過 Notion 同步匯入）。</p>' : `
          <div class="table-scroll">
            <table class="preview-table">
              <thead><tr><th>購買批次</th><th>日期</th><th>包裝</th><th>重量</th><th>金額</th><th>狀況</th></tr></thead>
              <tbody>
                ${purchases.map((p, idx) => {
                  const gWeight = p.unit === '兩' ? p.weight * 37.5 : (p.unit === '餅' ? p.weight * 357 : p.weight);
                  const unitPrice = p.unitPrice || (gWeight > 0 && p.price > 0 ? Number((p.price / gWeight).toFixed(2)) : 0);
                  return `
                    <tr class="accordion-row" data-purchase-idx="${idx}">
                      <td>${escapeHtml(p.batch || '—')}</td>
                      <td>${escapeHtml(p.date || '—')}</td>
                      <td>${escapeHtml(p.pack || '—')}</td>
                      <td>${p.weight} ${escapeHtml(p.unit || 'g')}</td>
                      <td>${p.price ? 'HK$ ' + p.price : '—'}</td>
                      <td>${escapeHtml(p.status || '—')}</td>
                    </tr>
                    <tr class="accordion-detail-row" data-purchase-detail="${idx}" hidden>
                      <td colspan="6">
                        <div class="accordion-detail-grid">
                          <div><strong>購買批次完整名稱：</strong>${escapeHtml(p.batch || '—')}</div>
                          <div><strong>購買日期：</strong>${escapeHtml(p.date || '—')}</div>
                          <div><strong>購買店舖：</strong>${escapeHtml(p.shop || tea.shop || '—')}</div>
                          <div><strong>包裝形式：</strong>${escapeHtml(p.pack || '—')}</div>
                          <div><strong>進貨重量(g)：</strong>${p.weight} ${escapeHtml(p.unit || 'g')}</div>
                          <div><strong>買入總價：</strong>${p.price ? 'HK$ ' + p.price : '—'}</div>
                          <div><strong>換算單價：</strong>${unitPrice > 0 ? 'HK$ ' + unitPrice.toFixed(2) + ' /g' : '—'}</div>
                          <div><strong>目前狀況：</strong>${escapeHtml(p.status || '—')}</div>
                        </div>
                        <div class="pre-wrap" style="margin-top:8px;font-size:0.82rem;color:#334155;"><strong>完整備註：</strong>${escapeHtml(p.notes || '（無備註）')}</div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
        ${(() => {
          const sumFromPurchases = purchases.reduce((sum, p) => sum + (Number(p && p.price) || 0), 0);
          const totalPurchaseAmt = sumFromPurchases > 0 ? sumFromPurchases : (Number(tea.price) || 0);
          return `<div class="detail-total-purchase">總購買金額：${totalPurchaseAmt > 0 ? `HK$ ${totalPurchaseAmt.toLocaleString('zh-Hant')}` : 'HK$ 0'}</div>`;
        })()}
      </div>

      <div>
        <h3 class="detail-section-title">沖泡日記時間軸（${diaries.length} 篇，點擊展開完整筆記）</h3>
        ${diaries.length === 0 ? '<p style="font-size:0.84rem;color:#94A3B8;margin:0;">尚未記錄沖泡日記。</p>' : `
          <div class="timeline-list">
            ${diaries.map((d, idx) => {
              const teaware = d.teaware || d.temp || '';
              const pack = d.selection || d.time || '';
              return `
                <div class="timeline-item accordion-diary-item" data-diary-idx="${idx}">
                  <div class="timeline-date">${escapeHtml(d.date || '未記日期')} ${d.title ? '· ' + escapeHtml(d.title) : ''} · 消耗 ${d.dose || 5}g ${teaware ? '· ' + escapeHtml(teaware) : ''} ${pack ? '· ' + escapeHtml(pack) : ''}</div>
                  <div class="pre-wrap" style="color:#475569;font-size:0.84rem;">${escapeHtml((d.notes || '（無文字筆記）').slice(0, 60))}${(d.notes || '').length > 60 ? '⋯' : ''}</div>
                  <div class="accordion-diary-body" data-diary-detail="${idx}" hidden>
                    <div class="accordion-detail-grid" style="margin-bottom:8px;">
                      <div><strong>開喝標題：</strong>${escapeHtml(d.title || tea.name)}</div>
                      <div><strong>沖泡日期：</strong>${escapeHtml(d.date || '未記日期')}</div>
                      <div><strong>消耗茶量(g)：</strong>${d.dose || 5} g</div>
                      <div><strong>使用茶具：</strong>${escapeHtml(teaware || '—')}</div>
                      <div><strong>包裝形式：</strong>${escapeHtml(pack || '—')}</div>
                    </div>
                    <div class="pre-wrap" style="margin-bottom:8px;">${escapeHtml(d.notes || '（無文字筆記）')}</div>
                    <button type="button" class="btn btn-ghost btn-edit-diary" data-edit-diary="${idx}" style="min-height:32px;padding:4px 10px;font-size:0.8rem;">編輯此篇筆記</button>
                    <div class="diary-inline-edit" data-diary-edit-box="${idx}" hidden></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    el.detailModalBody.querySelectorAll('.accordion-row[data-purchase-idx]').forEach((row) => {
      row.addEventListener('click', () => {
        const idx = row.getAttribute('data-purchase-idx');
        const detailRow = el.detailModalBody.querySelector(`[data-purchase-detail="${idx}"]`);
        if (detailRow) detailRow.hidden = !detailRow.hidden;
      });
    });

    el.detailModalBody.querySelectorAll('.accordion-diary-item[data-diary-idx]').forEach((item) => {
      item.addEventListener('click', (e) => {
        if (e.target.closest('.diary-inline-edit') || e.target.closest('.btn-edit-diary')) return;
        const idx = item.getAttribute('data-diary-idx');
        const body = item.querySelector(`[data-diary-detail="${idx}"]`);
        if (body) body.hidden = !body.hidden;
      });
    });

    el.detailModalBody.querySelectorAll('.btn-edit-diary').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const dIdx = Number(btn.getAttribute('data-edit-diary'));
        const d = tea.diaries[dIdx];
        const box = el.detailModalBody.querySelector(`[data-diary-edit-box="${dIdx}"]`);
        if (!d || !box) return;
        box.hidden = false;
        box.innerHTML = `
          <div class="form-row">
            <div class="form-group">
              <label>沖泡日期</label>
              <input type="date" class="edit-d-date" value="${escapeHtml(d.date || '')}" />
            </div>
            <div class="form-group">
              <label>投茶量 (g)</label>
              <input type="number" class="edit-d-dose" value="${d.dose || 5}" min="0" step="any" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>茶具</label>
              <input type="text" class="edit-d-teaware" value="${escapeHtml(d.teaware || d.temp || '')}" />
            </div>
            <div class="form-group">
              <label>包裝</label>
              <input type="text" class="edit-d-selection" list="diary-pack-options" value="${escapeHtml(d.selection || d.time || '')}" />
            </div>
          </div>
          <div class="form-group">
            <label>口感筆記</label>
            <textarea class="edit-d-notes" rows="3">${escapeHtml(d.notes || '')}</textarea>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-primary btn-save-d-edit" style="min-height:32px;padding:4px 12px;font-size:0.82rem;">儲存修改</button>
            <button type="button" class="btn btn-ghost btn-cancel-d-edit" style="min-height:32px;padding:4px 12px;font-size:0.82rem;">取消</button>
          </div>
        `;
        box.querySelector('.btn-cancel-d-edit').addEventListener('click', (ev) => {
          ev.stopPropagation();
          box.hidden = true;
        });
        box.querySelector('.btn-save-d-edit').addEventListener('click', (ev) => {
          ev.stopPropagation();
          const tIdx = teas.findIndex((t) => t.id === tea.id);
          if (tIdx === -1) return;
          teas[tIdx].diaries[dIdx] = {
            ...teas[tIdx].diaries[dIdx],
            date: box.querySelector('.edit-d-date').value || d.date,
            dose: Math.max(0, Number(box.querySelector('.edit-d-dose').value) || 0),
            teaware: box.querySelector('.edit-d-teaware').value.trim(),
            selection: box.querySelector('.edit-d-selection').value.trim(),
            notes: box.querySelector('.edit-d-notes').value.trim()
          };
          teas[tIdx].updatedAt = Date.now();
          saveToStorage();
          renderAll();
          openDetailModal(tea.id);
          showToast('已更新沖泡筆記。');
        });
      });
    });

    const focusDiaryForm = () => {
      const form = document.getElementById('detail-diary-form');
      const doseInput = document.getElementById('diary-dose');
      if (form) {
        form.classList.add('is-highlighted');
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => form.classList.remove('is-highlighted'), 2200);
      }
      if (doseInput) setTimeout(() => { doseInput.focus(); doseInput.select(); }, 250);
    };
    document.getElementById('detail-brew-btn').addEventListener('click', focusDiaryForm);
    document.getElementById('detail-edit-btn').addEventListener('click', () => {
      closeModal('detail-modal');
      openTeaModal(tea.id);
    });
    document.getElementById('detail-diary-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const date = document.getElementById('diary-date').value || new Date().toISOString().slice(0, 10);
      const dose = Math.max(0, Number(document.getElementById('diary-dose').value) || 0);
      const teaware = document.getElementById('diary-teaware').value.trim();
      const selection = document.getElementById('diary-selection').value.trim();
      const notes = document.getElementById('diary-notes').value.trim();

      const idx = teas.findIndex((t) => t.id === tea.id);
      if (idx === -1) return;
      const target = teas[idx];
      const nextWeight = target.unit === 'g' ? Math.max(0, Number((target.weight - dose).toFixed(2))) : target.weight;
      target.diaries.unshift({ date, dose, teaware, selection, notes });
      target.weight = nextWeight;
      target.updatedAt = Date.now();

      const ts = new Date(date).getTime();
      if (!Number.isNaN(ts)) brewLogs.push(ts);
      saveToStorage();
      renderAll();
      triggerCatBrew(target.name);
      if (syncConfig.autoPush && syncConfig.gasUrl) {
        pushBrewToNotion(target, { date, dose, teaware, selection, notes });
      }
      openDetailModal(tea.id);
      showToast('已新增沖泡日記並更新庫存。');
    });

    openModal('detail-modal');
    if (options && options.focusBrewForm) {
      setTimeout(focusDiaryForm, 120);
    }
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
    if (syncConfig.autoPush && syncConfig.gasUrl) {
      pushBrewToNotion(tea, { date: new Date().toISOString().slice(0, 10), dose: step, notes: 'App 快速泡茶紀錄' });
    }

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
      draftCoverDataUrl = tea.coverDataUrl || '';
      const previewSrc = tea.coverDataUrl || tea.coverUrl || '';
      if (previewSrc) {
        el.teaCoverPreview.src = previewSrc;
        el.teaCoverPreviewWrap.hidden = false;
        el.btnClearCover.hidden = false;
      } else {
        el.teaCoverPreviewWrap.hidden = true;
        el.btnClearCover.hidden = true;
      }
    } else {
      el.teaModalTitle.textContent = '新增茶葉紀錄';
      el.teaForm.reset();
      el.teaId.value = '';
      el.teaUnit.value = 'g';
      el.teaYear.value = new Date().getFullYear();
      draftCoverDataUrl = '';
      el.teaCoverPreviewWrap.hidden = true;
      el.btnClearCover.hidden = true;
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
      notionId: existing ? existing.notionId : '',
      coverUrl: existing ? existing.coverUrl : '',
      coverDataUrl: draftCoverDataUrl || (existing && !el.btnClearCover.hidden ? existing.coverDataUrl : ''),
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


  // =========================================================
  // 7. Notion API 雙向同步、批次前綴清洗、欄位對照與封面圖快取
  // =========================================================
  const CODE_GS_TEMPLATE = "/**\n * \u8336\u5ba4\u85cf\u73cd\uff5cNotion \u4e09\u8868\u96d9\u5411\u540c\u6b65\u6a4b\u6a11 (Google Apps Script)\n * \u5c0d\u61c9\u8cc7\u6599\u5eab\uff1a\u8336\u54c1\u5eab (TEA_DB_ID)\u3001\u8cfc\u8cb7\u8a18\u9304 (PURCHASE_DB_ID)\u3001\u98f2\u8336\u5831\u544a (BREW_DB_ID)\n */\nconst CONFIG = {\n  NOTION_TOKEN: 'secret_\u8acb\u66ff\u63db\u70ba\u60a8\u7684Notion_Token',\n  TEA_DB_ID: '\u8acb\u66ff\u63db\u70ba\u8336\u54c1\u5eab_32\u4f4d_Database_ID',\n  PURCHASE_DB_ID: '\u8acb\u66ff\u63db\u70ba\u8cfc\u8cb7\u8a18\u9304_32\u4f4d_Database_ID',\n  BREW_DB_ID: '\u8acb\u66ff\u63db\u70ba\u98f2\u8336\u5831\u544a_32\u4f4d_Database_ID',\n  SYNC_PIN: '1234'\n};\n\nconst NOTION_VERSION = '2022-06-28';\n\nfunction getCleanConfig() {\n  return {\n    token: String(CONFIG.NOTION_TOKEN || '').trim(),\n    teaDbId: cleanDatabaseId(CONFIG.TEA_DB_ID),\n    purchaseDbId: cleanDatabaseId(CONFIG.PURCHASE_DB_ID),\n    brewDbId: cleanDatabaseId(CONFIG.BREW_DB_ID),\n    pin: String(CONFIG.SYNC_PIN || '').trim()\n  };\n}\n\nfunction cleanDatabaseId(raw) {\n  const s = String(raw || '').trim();\n  if (!s || s.indexOf('\u8acb\u66ff\u63db') !== -1) return '';\n  const match = s.match(/([a-f0-9]{32})/i);\n  if (match) return match[1];\n  return s.replace(/-/g, '');\n}\n\nfunction doGet(e) {\n  const callback = (e && e.parameter && e.parameter.callback) ? String(e.parameter.callback).trim() : '';\n  try {\n    const cfg = getCleanConfig();\n    const pin = (e && e.parameter && e.parameter.pin) ? String(e.parameter.pin).trim() : '';\n\n    if (!cfg.pin || pin !== cfg.pin) {\n      return respondOutput({ ok: false, error: '\u5b89\u5168\u9a57\u8b49\u78bc (PIN) \u932f\u8aa4\uff0c\u8acb\u78ba\u8a8d\u8207 Code.gs \u4e2d\u7684 SYNC_PIN \u4e00\u81f4\u3002' }, callback);\n    }\n    if (!cfg.token || cfg.token.indexOf('\u8acb\u66ff\u63db') !== -1) {\n      return respondOutput({ ok: false, error: '\u5c1a\u672a\u5728 Code.gs \u586b\u5165\u6709\u6548\u7684 NOTION_TOKEN\u3002' }, callback);\n    }\n    if (!cfg.teaDbId) {\n      return respondOutput({ ok: false, error: '\u5c1a\u672a\u5728 Code.gs \u586b\u5165\u8336\u54c1\u5eab\u8cc7\u6599\u5eab ID (TEA_DB_ID)\u3002' }, callback);\n    }\n\n    const masters = queryAllPages(cfg.teaDbId, cfg.token).map(formatTeaMasterPage);\n    const purchases = cfg.purchaseDbId ? queryAllPages(cfg.purchaseDbId, cfg.token).map(formatGenericPage) : [];\n    const diaries = cfg.brewDbId ? queryAllPages(cfg.brewDbId, cfg.token).map(formatGenericPage) : [];\n\n    return respondOutput({\n      ok: true,\n      syncedAt: new Date().toISOString(),\n      counts: {\n        masters: masters.length,\n        purchases: purchases.length,\n        diaries: diaries.length\n      },\n      masters: masters,\n      purchases: purchases,\n      diaries: diaries\n    }, callback);\n  } catch (err) {\n    return respondOutput({ ok: false, error: err.message || String(err) }, callback);\n  }\n}\n\nfunction respondOutput(obj, callback) {\n  const safeCb = String(callback || '').replace(/[^a-zA-Z0-9_.$]/g, '');\n  if (safeCb) {\n    return ContentService\n      .createTextOutput(safeCb + '(' + JSON.stringify(obj) + ')')\n      .setMimeType(ContentService.MimeType.JAVASCRIPT);\n  }\n  return jsonResponse(obj);\n}\n\nfunction doPost(e) {\n  try {\n    const cfg = getCleanConfig();\n    const rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';\n    const body = JSON.parse(rawBody);\n\n    if (!cfg.pin || String(body.pin || '').trim() !== cfg.pin) {\n      return jsonResponse({ ok: false, error: '\u5b89\u5168\u9a57\u8b49\u78bc (PIN) \u932f\u8aa4\uff0c\u7121\u6cd5\u56de\u5beb Notion\u3002' });\n    }\n    if (!cfg.token || cfg.token.indexOf('\u8acb\u66ff\u63db') !== -1) {\n      return jsonResponse({ ok: false, error: '\u5c1a\u672a\u5728 Code.gs \u8a2d\u5b9a NOTION_TOKEN\u3002' });\n    }\n\n    if (body.action === 'add_brew') {\n      if (!cfg.brewDbId) {\n        return jsonResponse({ ok: false, error: '\u5c1a\u672a\u5728 Code.gs \u8a2d\u5b9a\u98f2\u8336\u5831\u544a\u8cc7\u6599\u5eab ID (BREW_DB_ID)\u3002' });\n      }\n      const created = createBrewDiaryPage(cfg.brewDbId, cfg.token, body);\n      return jsonResponse({ ok: true, pageId: created.id });\n    }\n\n    return jsonResponse({ ok: false, error: '\u4e0d\u652f\u63f4\u7684\u64cd\u4f5c\u985e\u578b' });\n  } catch (err) {\n    return jsonResponse({ ok: false, error: err.message || String(err) });\n  }\n}\n\nfunction queryAllPages(databaseId, token) {\n  if (!databaseId) return [];\n  const results = [];\n  let hasMore = true;\n  let startCursor = null;\n\n  while (hasMore) {\n    const payload = { page_size: 100 };\n    if (startCursor) payload.start_cursor = startCursor;\n\n    const res = notionFetch('/databases/' + databaseId + '/query', 'post', payload, token);\n    if (Array.isArray(res.results)) {\n      Array.prototype.push.apply(results, res.results);\n    }\n    hasMore = Boolean(res.has_more);\n    startCursor = res.next_cursor || null;\n  }\n  return results;\n}\n\nfunction formatTeaMasterPage(page) {\n  const base = formatGenericPage(page);\n  base.coverUrl = extractCoverUrl(page);\n  return base;\n}\n\nfunction formatGenericPage(page) {\n  const props = {};\n  const relations = [];\n  const relationMap = {};\n  const rawProps = page.properties || {};\n\n  Object.keys(rawProps).forEach(function (key) {\n    const prop = rawProps[key];\n    props[key] = extractPropValue(prop);\n    if (prop && prop.type === 'relation' && Array.isArray(prop.relation)) {\n      const ids = [];\n      prop.relation.forEach(function (rel) {\n        if (rel && rel.id) {\n          ids.push(rel.id);\n          if (relations.indexOf(rel.id) === -1) relations.push(rel.id);\n        }\n      });\n      relationMap[key] = ids;\n    }\n  });\n\n  return {\n    id: page.id,\n    createdTime: page.created_time || '',\n    lastEditedTime: page.last_edited_time || '',\n    relations: relations,\n    relationMap: relationMap,\n    properties: props\n  };\n}\n\nfunction extractCoverUrl(page) {\n  if (page && page.cover) {\n    if (page.cover.type === 'external' && page.cover.external && page.cover.external.url) {\n      return page.cover.external.url;\n    }\n    if (page.cover.type === 'file' && page.cover.file && page.cover.file.url) {\n      return page.cover.file.url;\n    }\n  }\n  const rawProps = (page && page.properties) ? page.properties : {};\n  const keys = Object.keys(rawProps);\n  for (var i = 0; i < keys.length; i++) {\n    const prop = rawProps[keys[i]];\n    if (prop && prop.type === 'files' && Array.isArray(prop.files) && prop.files.length > 0) {\n      const f = prop.files[0];\n      if (f.type === 'external' && f.external && f.external.url) return f.external.url;\n      if (f.type === 'file' && f.file && f.file.url) return f.file.url;\n    }\n  }\n  return '';\n}\n\nfunction extractPropValue(prop) {\n  if (!prop || !prop.type) return '';\n  switch (prop.type) {\n    case 'title':\n      return (prop.title || []).map(function (t) { return t.plain_text; }).join('').trim();\n    case 'rich_text':\n      return (prop.rich_text || []).map(function (t) { return t.plain_text; }).join('').trim();\n    case 'select':\n      return prop.select ? prop.select.name : '';\n    case 'status':\n      return prop.status ? prop.status.name : '';\n    case 'multi_select':\n      return (prop.multi_select || []).map(function (s) { return s.name; }).join(', ');\n    case 'number':\n      return prop.number !== null && prop.number !== undefined ? prop.number : '';\n    case 'date':\n      return prop.date && prop.date.start ? prop.date.start : '';\n    case 'url':\n      return prop.url || '';\n    case 'checkbox':\n      return prop.checkbox ? 'true' : 'false';\n    case 'formula':\n      if (!prop.formula) return '';\n      return prop.formula[prop.formula.type] !== undefined ? prop.formula[prop.formula.type] : '';\n    case 'rollup':\n      if (!prop.rollup) return '';\n      if (prop.rollup.type === 'number') {\n        return prop.rollup.number !== null && prop.rollup.number !== undefined ? prop.rollup.number : '';\n      }\n      if (prop.rollup.type === 'array') {\n        return (prop.rollup.array || []).map(extractPropValue).join(', ');\n      }\n      return '';\n    default:\n      return '';\n  }\n}\n\nfunction createBrewDiaryPage(brewDbId, token, body) {\n  const db = notionFetch('/databases/' + brewDbId, 'get', null, token);\n  const schema = db.properties || {};\n  const properties = {};\n\n  Object.keys(schema).forEach(function (name) {\n    const def = schema[name];\n    const lower = name.toLowerCase();\n    if (def.type === 'title') {\n      properties[name] = { title: [{ text: { content: String(body.teaName || '\u8336\u5ba4\u6c96\u6ce1') } }] };\n    } else if (def.type === 'relation' && body.teaPageId && (/\u6240\u6ce1\u8336\u54c1|\u8336\u54c1\u5eab|\u8336\u8449|tea/.test(lower) || !properties[name])) {\n      properties[name] = { relation: [{ id: body.teaPageId }] };\n    } else if (def.type === 'date' && body.date) {\n      properties[name] = { date: { start: String(body.date).slice(0, 10) } };\n    } else if (def.type === 'number' && /\u6d88\u8017\u8336\u91cf|dose|weight|amount|\u514b|\u4efd\u91cf|\u6295\u8336/.test(lower)) {\n      properties[name] = { number: Number(body.dose) || 5 };\n    } else if (/\u8336\u5177|teaware/.test(lower) && body.teaware) {\n      if (def.type === 'select') properties[name] = { select: { name: String(body.teaware) } };\n      else if (def.type === 'rich_text') properties[name] = { rich_text: [{ text: { content: String(body.teaware) } }] };\n    } else if (/\u9078\u53d6|\u5305\u88dd|selection|pack/.test(lower) && body.selection) {\n      if (def.type === 'select') properties[name] = { select: { name: String(body.selection) } };\n      else if (def.type === 'multi_select') properties[name] = { multi_select: [{ name: String(body.selection) }] };\n      else if (def.type === 'rich_text') properties[name] = { rich_text: [{ text: { content: String(body.selection) } }] };\n    } else if (def.type === 'rich_text' && /note|comment|\u7b46\u8a18|\u5fc3\u5f97|\u5099\u8a3b/.test(lower)) {\n      properties[name] = { rich_text: [{ text: { content: String(body.notes || 'App \u5feb\u901f\u6ce1\u8336\u7d00\u9304') } }] };\n    }\n  });\n\n  return notionFetch('/pages', 'post', {\n    parent: { database_id: brewDbId },\n    properties: properties\n  }, token);\n}\n\nfunction notionFetch(path, method, payload, token) {\n  const options = {\n    method: method,\n    headers: {\n      'Authorization': 'Bearer ' + token,\n      'Notion-Version': NOTION_VERSION,\n      'Content-Type': 'application/json'\n    },\n    muteHttpExceptions: true\n  };\n  if (payload) options.payload = JSON.stringify(payload);\n\n  const response = UrlFetchApp.fetch('https://api.notion.com/v1' + path, options);\n  const code = response.getResponseCode();\n  const data = JSON.parse(response.getContentText() || '{}');\n\n  if (code === 401) throw new Error('Notion API \u9a57\u8b49\u5931\u6557 (401)\uff1a\u8acb\u6aa2\u67e5 NOTION_TOKEN \u662f\u5426\u6b63\u78ba\u3002');\n  if (code === 404) throw new Error('\u627e\u4e0d\u5230 Notion \u8cc7\u6599\u5eab (404)\uff1a\u8acb\u78ba\u8a8d Database ID \u6b63\u78ba\uff0c\u4e14\u5df2\u5728\u8a72\u8cc7\u6599\u5eab\u53f3\u4e0a\u89d2\u300cConnections\u300d\u52a0\u5165\u60a8\u7684 Integration\u3002');\n  if (code >= 400) throw new Error('Notion API \u932f\u8aa4 (' + code + ')\uff1a' + (data.message || '\u672a\u77e5\u932f\u8aa4'));\n  return data;\n}\n\nfunction jsonResponse(obj) {\n  return ContentService\n    .createTextOutput(JSON.stringify(obj))\n    .setMimeType(ContentService.MimeType.JSON);\n}\n";

  // 自動剝離購買批次前綴（如 "1 黃崗天成牡丹王"、"1 (1) 黃崗天成牡丹王"、"1 (2) 2022 荒野牡丹"）
  function cleanBatchPrefix(raw) {
    const base = cleanNotionRelation(raw);
    if (!base) return '';
    return base.replace(/^\s*\d+(?:\s*\(\d+\))*\s+/, '').trim();
  }

  function clearLocalCacheAndResync() {
    if (!window.confirm('確定要清空本機快取並重新從 Notion 同步嗎？')) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(BREW_LOGS_KEY);
    teas = [];
    brewLogs = [];
    renderAll();
    syncFromNotion(false);
  }

  function setSyncDiagnostic(type, message) {
    if (!el.syncDiagnosticBanner) return;
    if (!message) {
      el.syncDiagnosticBanner.hidden = true;
      return;
    }
    el.syncDiagnosticBanner.textContent = message;
    el.syncDiagnosticBanner.className = 'sync-diagnostic-banner' + (type === 'ok' ? ' is-ok' : (type === 'error' ? ' is-error' : ''));
    el.syncDiagnosticBanner.hidden = false;
  }

  function loadSyncConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        syncConfig = {
          gasUrl: String(parsed.gasUrl || '').trim(),
          pin: String(parsed.pin || '').trim(),
          autoPull: Boolean(parsed.autoPull),
          autoPush: Boolean(parsed.autoPush),
          lastSyncedAt: String(parsed.lastSyncedAt || ''),
          mapping: { ...DEFAULT_SYNC_MAPPING, ...(parsed.mapping || {}) }
        };
      }
    } catch (err) {
      syncConfig = { gasUrl: '', pin: '', autoPull: false, autoPush: false, lastSyncedAt: '', mapping: { ...DEFAULT_SYNC_MAPPING } };
    }
    updateSyncStatusNote();
  }

  function saveSyncConfig() {
    try {
      localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(syncConfig));
    } catch (err) {}
    updateSyncStatusNote();
  }

  function updateSyncStatusNote() {
    if (!el.syncStatusNote) return;
    if (!syncConfig.gasUrl) {
      el.syncStatusNote.textContent = '尚未設定雲端同步（目前使用本機資料）';
    } else if (syncConfig.lastSyncedAt) {
      const d = new Date(syncConfig.lastSyncedAt);
      const timeStr = Number.isNaN(d.getTime()) ? syncConfig.lastSyncedAt : d.toLocaleString('zh-Hant');
      el.syncStatusNote.textContent = `已連線 Notion・上次同步：${timeStr}`;
    } else {
      el.syncStatusNote.textContent = '已填寫橋樑網址，點擊上方按鈕即可同步';
    }
  }

  function openNotionSyncModal() {
    el.syncGasUrl.value = syncConfig.gasUrl || '';
    el.syncPin.value = syncConfig.pin || '';
    el.syncAutoPull.checked = Boolean(syncConfig.autoPull);
    el.syncAutoPush.checked = Boolean(syncConfig.autoPush);
    Object.keys(DEFAULT_SYNC_MAPPING).forEach((key) => {
      const input = document.getElementById(`map-${key}`);
      if (input) input.value = syncConfig.mapping[key] || DEFAULT_SYNC_MAPPING[key];
    });
    if (el.codeGsPreview) el.codeGsPreview.value = CODE_GS_TEMPLATE;
    setSyncDiagnostic('', '');
    openModal('notion-sync-modal');
  }

  function saveSyncSettingsFromUI(silent = false) {
    syncConfig.gasUrl = el.syncGasUrl.value.trim();
    syncConfig.pin = el.syncPin.value.trim();
    syncConfig.autoPull = el.syncAutoPull.checked;
    syncConfig.autoPush = el.syncAutoPush.checked;
    Object.keys(DEFAULT_SYNC_MAPPING).forEach((key) => {
      const input = document.getElementById(`map-${key}`);
      if (input) syncConfig.mapping[key] = input.value.trim() || DEFAULT_SYNC_MAPPING[key];
    });
    saveSyncConfig();
    if (!silent) {
      if (syncConfig.gasUrl) {
        syncFromNotion(false);
      } else {
        showToast('已儲存 Notion 同步設定。');
      }
    }
  }

  function copyCodeGsToClipboard() {
    const text = CODE_GS_TEMPLATE;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('已複製 Code.gs 程式碼！')).catch(() => fallbackCopy());
    } else {
      fallbackCopy();
    }
    function fallbackCopy() {
      el.codeGsPreview.select();
      document.execCommand('copy');
      showToast('已複製 Code.gs 程式碼！');
    }
  }

  function getMappedProp(props, mapKey) {
    if (!props) return '';
    const rawKeywords = (syncConfig.mapping[mapKey] || DEFAULT_SYNC_MAPPING[mapKey] || '').split(/[,，]/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    const propKeys = Object.keys(props);
    for (let i = 0; i < rawKeywords.length; i++) {
      const kw = rawKeywords[i];
      const exactKey = propKeys.find((pk) => pk.toLowerCase().trim() === kw);
      if (exactKey && props[exactKey] !== '' && props[exactKey] !== undefined) return String(props[exactKey]);
    }
    for (let i = 0; i < rawKeywords.length; i++) {
      const kw = rawKeywords[i];
      const partialKey = propKeys.find((pk) => pk.toLowerCase().includes(kw));
      if (partialKey && props[partialKey] !== '' && props[partialKey] !== undefined) return String(props[partialKey]);
    }
    return '';
  }

  function resolveLinkedTea(record, preferredRelProp, teaByNotionId, teaByName, teaByCleanName) {
    // 第一順位：Relation Page ID 精準綁定
    if (record.relationMap && Array.isArray(record.relationMap[preferredRelProp])) {
      for (const relId of record.relationMap[preferredRelProp]) {
        if (teaByNotionId.has(relId)) return teaByNotionId.get(relId);
      }
    }
    if (Array.isArray(record.relations)) {
      for (const relId of record.relations) {
        if (teaByNotionId.has(relId)) return teaByNotionId.get(relId);
      }
    }
    // 第二順位：文字名稱備援清洗（剝離 "1 (1) " 等批次前綴）
    const relText = getMappedProp(record.properties, 'tea');
    const batchText = getMappedProp(record.properties, 'batch');
    const candidates = [relText, batchText].map(cleanBatchPrefix).filter(Boolean);
    for (const c of candidates) {
      if (teaByName.has(c)) return teaByName.get(c);
      if (teaByCleanName.has(c)) return teaByCleanName.get(c);
    }
    return null;
  }

  function cleanGasUrl(rawUrl) {
    return String(rawUrl || '').trim().replace(/\/macros\/u\/\d+\//, '/macros/');
  }

  function fetchNotionJsonp(gasUrl, pin, timeoutMs = 15000) {
    return new Promise((resolve, reject) => {
      const cbName = `cb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      const script = document.createElement('script');
      let settled = false;

      const cleanup = () => {
        if (script.parentNode) script.parentNode.removeChild(script);
        try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
      };

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('連線逾時（15 秒），請確認網路與 Google Apps Script 部署權限（所有人）'));
      }, timeoutMs);

      window[cbName] = (payload) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        resolve(payload);
      };

      script.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        reject(new Error('JSONP 載入失敗，請檢查 Web App URL 是否正確且部署為「所有人」'));
      };

      const baseUrl = cleanGasUrl(gasUrl);
      const sep = baseUrl.includes('?') ? '&' : '?';
      script.src = `${baseUrl}${sep}pin=${encodeURIComponent(pin || '')}&action=pull&callback=${encodeURIComponent(cbName)}`;
      document.head.appendChild(script);
    });
  }

  async function syncFromNotion(silent = false) {
    if (!syncConfig.gasUrl) {
      if (!silent) {
        setSyncDiagnostic('error', '❌ 請先貼上 Google Apps Script Web App URL（需以 /exec 結尾）。');
        showToast('請先設定 Google Apps Script 中轉網址。');
        openNotionSyncModal();
      }
      return;
    }

    if (!silent) {
      setSyncDiagnostic('', '⏳ 正在連線 Google Apps Script 並抓取 Notion 三表資料⋯');
      showToast('正在從 Notion 同步最新茶葉資料⋯');
    }

    try {
      const data = await fetchNotionJsonp(syncConfig.gasUrl, syncConfig.pin || '', 15000);
      if (!data || !data.ok) throw new Error(data?.error || '同步失敗，請檢查 Code.gs 設定');

      const existingByNotionId = new Map(teas.filter((t) => t.notionId).map((t) => [t.notionId, t]));
      const existingByName = new Map(teas.map((t) => [t.name, t]));
      const nextTeas = [];
      const teaByNotionId = new Map();
      const teaByName = new Map();
      const teaByCleanName = new Map();
      const rollupRemainMap = new Map();

      (data.masters || []).forEach((m) => {
        const name = cleanNotionRelation(getMappedProp(m.properties, 'name'));
        if (!name) return;
        const prev = existingByNotionId.get(m.id) || existingByName.get(name);
        const rawCat = getMappedProp(m.properties, 'category');
        const yearMatch = getMappedProp(m.properties, 'year').match(/\d{4}/);
        const notes = getMappedProp(m.properties, 'notes');
        const shop = getMappedProp(m.properties, 'shop');
        const handy = getMappedProp(m.properties, 'handy') === 'true';

        const totalInRaw = getMappedProp(m.properties, 'totalIn');
        const totalOutRaw = getMappedProp(m.properties, 'totalOut');
        const avgPriceRaw = getMappedProp(m.properties, 'avgPrice');
        const hasRollup = totalInRaw !== '' || totalOutRaw !== '';
        const totalInNum = totalInRaw !== '' ? Math.max(0, Number(totalInRaw) || 0) : 0;
        const totalOutNum = totalOutRaw !== '' ? Math.max(0, Number(totalOutRaw) || 0) : 0;
        const avgPriceNum = avgPriceRaw !== '' ? Math.max(0, Number(avgPriceRaw) || 0) : 0;
        const rollupWeight = hasRollup ? Math.max(0, Number((totalInNum - totalOutNum).toFixed(2))) : 0;

        const tea = normalizeTeaRecord({
          id: prev ? prev.id : generateId(),
          notionId: m.id,
          name,
          rawCategory: rawCat || (prev ? prev.rawCategory : ''),
          category: rawCat || (prev ? prev.category : ''),
          year: yearMatch ? Number(yearMatch[0]) : (prev ? prev.year : ''),
          shop: shop || (prev ? prev.shop : ''),
          handy,
          weight: hasRollup ? rollupWeight : 0,
          totalIn: totalInNum,
          totalOut: totalOutNum,
          avgPrice: avgPriceNum,
          unit: 'g',
          notes: notes || (prev ? prev.notes : ''),
          coverUrl: m.coverUrl || (prev ? prev.coverUrl : ''),
          coverDataUrl: prev ? prev.coverDataUrl : '',
          purchases: [],
          diaries: [],
          updatedAt: Date.now()
        });
        nextTeas.push(tea);
        teaByNotionId.set(m.id, tea);
        teaByName.set(name, tea);
        teaByCleanName.set(cleanBatchPrefix(name), tea);
        rollupRemainMap.set(tea.id, hasRollup);
      });

      let matchedPurchases = 0;
      (data.purchases || []).forEach((p) => {
        const target = resolveLinkedTea(p, '茶品庫', teaByNotionId, teaByName, teaByCleanName);
        if (!target) return;

        matchedPurchases++;
        const batch = getMappedProp(p.properties, 'batch');
        const pack = getMappedProp(p.properties, 'pack');
        const status = getMappedProp(p.properties, 'status');
        const notes = getMappedProp(p.properties, 'notes');
        const { weight, unit } = parseWeightAndUnit(getMappedProp(p.properties, 'weight'));
        const price = parsePrice(getMappedProp(p.properties, 'price'));
        const rawDate = getMappedProp(p.properties, 'date') || (p.createdTime ? String(p.createdTime).slice(0, 10) : '');
        const date = parseDateString(rawDate);
        const shop = getMappedProp(p.properties, 'shop') || target.shop;

        const gWeight = unit === '兩' ? weight * 37.5 : (unit === '餅' ? weight * 357 : weight);
        const unitPrice = gWeight > 0 && price > 0 ? Number((price / gWeight).toFixed(2)) : 0;
        target.purchases.push({ batch, date, pack, weight, unit, price, unitPrice, status, shop, notes });
        if (!rollupRemainMap.get(target.id)) {
          target.totalIn = Number(((Number(target.totalIn) || 0) + gWeight).toFixed(2));
        }
        target.price = Number(((Number(target.price) || 0) + price).toFixed(2));
        if (date && (!target.purchaseDate || date > target.purchaseDate)) target.purchaseDate = date;
        if (shop && !target.shop) target.shop = shop;

        if (!rollupRemainMap.get(target.id)) {
          if (target.unit === unit || (target.weight === 0 && target.purchases.length === 1)) {
            target.unit = unit;
            target.weight = Number(((Number(target.weight) || 0) + weight).toFixed(2));
          } else if (target.unit === 'g' && unit === '兩') {
            target.weight = Number(((Number(target.weight) || 0) + weight * 37.5).toFixed(2));
          } else if (target.unit === 'g' && unit === '餅') {
            target.weight = Number(((Number(target.weight) || 0) + weight * 357).toFixed(2));
          }
        }
      });

      // 購買記錄依日期排序（新至舊）
      nextTeas.forEach((t) => {
        t.purchases.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      });

      let matchedDiaries = 0;
      const notionBrewEntries = new Map();
      (data.diaries || []).forEach((d) => {
        const target = resolveLinkedTea(d, '所泡茶品', teaByNotionId, teaByName, teaByCleanName);
        if (!target) return;

        matchedDiaries++;
        const title = getMappedProp(d.properties, 'batch');
        const rawDate = getMappedProp(d.properties, 'date') || (d.createdTime ? String(d.createdTime).slice(0, 10) : '');
        const date = parseDateString(rawDate);
        const rawDose = getMappedProp(d.properties, 'weight');
        const parsedDose = rawDose ? parseWeightAndUnit(rawDose).weight : 5;
        const dose = parsedDose > 0 ? parsedDose : 5;
        const teaware = getMappedProp(d.properties, 'teaware');
        const selection = getMappedProp(d.properties, 'selection');
        const temp = getMappedProp(d.properties, 'temp');
        const time = getMappedProp(d.properties, 'time');
        const notes = getMappedProp(d.properties, 'notes');

        target.diaries.push({ notionId: d.id, title, date, dose, teaware, selection, temp, time, notes });
        if (!rollupRemainMap.get(target.id) && target.unit === 'g') {
          target.weight = Math.max(0, Number(((Number(target.weight) || 0) - dose).toFixed(2)));
        }
        if (date) {
          const ts = new Date(date).getTime();
          if (!Number.isNaN(ts)) {
            const logId = `notion-${d.id}`;
            notionBrewEntries.set(logId, { id: logId, ts });
          }
        }
      });

      nextTeas.forEach((t) => {
        t.diaries.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        if (!t.totalIn && t.purchases.length > 0) {
          t.totalIn = Number(t.purchases.reduce((sum, p) => sum + (p.unit === '兩' ? p.weight * 37.5 : (p.unit === '餅' ? p.weight * 357 : p.weight)), 0).toFixed(2));
        }
        if (!t.avgPrice && t.totalIn > 0 && t.price > 0) {
          t.avgPrice = Number((t.price / t.totalIn).toFixed(2));
        }
      });

      if (nextTeas.length > 0) {
        teas = nextTeas;
        const localOnlyLogs = brewLogs.filter((entry) => {
          if (typeof entry === 'object' && entry !== null && String(entry.id || '').startsWith('notion-')) return false;
          return true;
        });
        brewLogs = [...localOnlyLogs, ...notionBrewEntries.values()];
        saveToStorage();
        renderAll();
        nextTeas.forEach((t) => {
          if (t.coverUrl && !t.coverDataUrl) cacheCoverThumbnail(t.id, t.coverUrl);
        });
      }

      syncConfig.lastSyncedAt = data.syncedAt || new Date().toISOString();
      saveSyncConfig();
      const okMsg = `✅ 同步成功：共載入 ${nextTeas.length} 款茶葉、${matchedPurchases} 筆購買、${matchedDiaries} 篇飲茶報告`;
      setSyncDiagnostic('ok', okMsg);
      if (!silent) showToast(okMsg);
    } catch (err) {
      const errMsg = `❌ 同步失敗：${err.message || '請檢查網址與 PIN'}`;
      setSyncDiagnostic('error', errMsg);
      if (!silent) showToast(errMsg);
    }
  }

  async function pushBrewToNotion(tea, diary) {
    try {
      await fetch(cleanGasUrl(syncConfig.gasUrl), {
        method: 'POST',
        redirect: 'follow',
        credentials: 'omit',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          pin: syncConfig.pin || '',
          action: 'add_brew',
          teaPageId: tea.notionId || '',
          teaName: tea.name,
          date: diary.date || new Date().toISOString().slice(0, 10),
          dose: diary.dose || 5,
          teaware: diary.teaware || diary.temp || '',
          selection: diary.selection || diary.time || '',
          notes: diary.notes || 'App 快速泡茶紀錄'
        })
      });
    } catch (err) {}
  }

  function cacheCoverThumbnail(teaId, url) {
    if (!url) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxW = 300;
        const scale = Math.min(1, maxW / img.width);
        const off = document.createElement('canvas');
        off.width = Math.round(img.width * scale);
        off.height = Math.round(img.height * scale);
        off.getContext('2d').drawImage(img, 0, 0, off.width, off.height);
        const dataUrl = off.toDataURL('image/jpeg', 0.78);
        const idx = teas.findIndex((t) => t.id === teaId);
        if (idx !== -1) {
          teas[idx].coverDataUrl = dataUrl;
          saveToStorage();
          renderTeaList();
        }
      } catch (err) {}
    };
    img.src = url;
  }

  function handleManualCoverUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 300;
        const scale = Math.min(1, maxW / img.width);
        const off = document.createElement('canvas');
        off.width = Math.round(img.width * scale);
        off.height = Math.round(img.height * scale);
        off.getContext('2d').drawImage(img, 0, 0, off.width, off.height);
        draftCoverDataUrl = off.toDataURL('image/jpeg', 0.8);
        el.teaCoverPreview.src = draftCoverDataUrl;
        el.teaCoverPreviewWrap.hidden = false;
        el.btnClearCover.hidden = false;
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  init();
})();
