(() => {
  "use strict";

  const DATA = window.BA_GIFT_DATA;
  if (!DATA) {
    document.body.innerHTML = "<p style='padding:24px'>データの読み込みに失敗しました（data/gifts_data.js）。</p>";
    return;
  }

  const STORAGE_KEYS = {
    selected: "ba_gift_calc_selected_v1",
    presets: "ba_gift_calc_presets_v1",
    theme: "ba_gift_calc_theme_v1",
    options: "ba_gift_calc_options_v1",
    lang: "ba_gift_calc_lang_v1",
  };

  const I18N = {
    ja: {
      pageTitle: "ブルアカ 贈り物仕分け計算機 | Blue Archive Gift Planner",
      brandTitle: "ブルアカ 贈り物仕分け計算機",
      brandSub: "複数生徒の絆上げで「消費していい贈り物」と「キープすべき贈り物」を一目で判別",
      exportBtn: "画像出力",
      exportBtnTitle: "選んだ生徒と贈り物のアイコン一覧をPNG画像で出力",
      wikiBtn: "Wiki表",
      wikiBtnTitle: "データ参照元 Wiki を開く",
      presetBtn: "プリセット",
      presetBtnTitle: "生徒グループのプリセットを保存・読込",
      themeToggleTitle: "ダークモード切替",
      selectedHeading: "絆上げ対象の生徒",
      clearAll: "すべて解除",
      selectedEmpty: "下の生徒一覧から複数選択してください",
      searchPlaceholder: "生徒名で検索（例: ミカ, ひな, Hoshino）",
      allSchools: "すべての学園",
      onlySelected: "選択中のみ",
      onlySelectedTitle: "選択中の生徒だけを表示",
      noStudentFound: "該当する生徒が見つかりません",
      modeCompact: "簡易表示",
      modeDetail: "詳細表示",
      separateGear: "消費OKから愛用品素材を別枠に分ける",
      separateGearTitle: "消費してOK欄から、愛用品（Unique Gear）のT2強化に使う贈り物を別枠に分けて誤消費を防ぎます",
      sortLabel: "並び順:",
      sortDefault: "デフォルト",
      sortLeastUsed: "他生徒の好みが少ない順（余りやすい順）",
      sortMaxExp: "対象生徒の最大効果順",
      sortName: "名前順",
      guideTitle: "まずは左の一覧から絆上げしたい生徒を選んでください（複数選択OK）",
      guideDesc: "生徒を選ぶと、選んだ生徒たちが好む「キープ用」と、誰も好まない「消費してOK」の贈り物に自動で仕分けられます。",
      safeTitle: "消費してOK",
      safeTitleDetail: "（選んだ生徒が好まない贈り物）",
      safeDesc: "選択した生徒の誰にとっても通常効果（★2: +20 / ★3: +120）の贈り物です。選択ボックス製造（テイラーメイド）の素材や通常消費に回して損しません。",
      gearBadge: "愛用品素材",
      gearTitleDetail: "選んだ生徒は好まないが、愛用品T2強化に使用する贈り物",
      gearDesc: "愛用品のT2解放で1人あたり4個消費します。必要な分を残して余剰分を消費するのがおすすめです。",
      keepTitle: "キープ",
      keepTitleDetail: "・優先して渡す贈り物（選んだ生徒が好む）",
      keepDesc: "選択した生徒の誰かに追加ボーナスがある贈り物です。複数の生徒が好む場合は、獲得絆Ptが高い生徒が先頭（おすすめ）に表示されます。",
      univTitle: "全員共通",
      univTitleDetail: "の贈り物（花束・特別）",
      univDesc: "どの生徒に渡しても一律で高い絆ポイント（+60 または +240）を得られる特別な贈り物です。",
      openWiki: "Blue Archive Wiki で開く",
      closeBtn: "閉じる",
      exportModalTitle: "アイコン一覧の画像出力（PNG）",
      exportModalSub: "選んだ生徒・使って良い贈り物・愛用品素材・必要な贈り物をアイコンのみで1枚の画像にします",
      exportRarityAll: "★2＋★3",
      exportRarity2: "★2 通常のみ",
      exportRarity3: "★3 高級のみ",
      exportColsLabel: "1行の数:",
      exportCols6: "6列（スマホ向け）",
      exportCols8: "8列（標準）",
      exportCols10: "10列（横長）",
      exportCols12: "12列（ワイド）",
      exportThemeLabel: "背景:",
      themeLight: "ライト",
      themeDark: "ダーク",
      exportGenerating: "アイコンを読み込んで画像を生成しています...",
      copySuccess: "クリップボードにコピーしました！",
      copyFailAlert: "このブラウザ環境ではクリップボードへの画像コピーが許可されていません。「PNGをダウンロード」をお使いください。",
      copyImageBtn: "画像をコピー",
      downloadPngBtn: "PNGをダウンロード",
      presetModalTitle: "生徒グループのプリセット",
      presetPlaceholder: "プリセット名（例: 総力戦アタッカー）",
      savePresetBtn: "現在の選択を保存",
      presetEmpty: "保存されたプリセットはまだありません。",
      presetNeedStudentAlert: "保存するには生徒を1人以上選択してください。",
      presetLoad: "読込",
      presetDelete: "削除",
      footerSourcesLabel: "データ参照元:",
      footerWikiru: "ブルアカ攻略Wiki（表示順）",
      footerDisclaimer: "本サイトは『ブルーアーカイブ -Blue Archive-』の非公式・非営利ファンツールであり、NEXON Games / Yostar とは一切関係ありません。<br />掲載しているゲーム関連情報・画像等の著作権および知的財産権はすべて権利元（&copy; NEXON Games Co., Ltd. &amp; Yostar, Inc.）に帰属します。権利者様からの削除依頼等があった場合は速やかに対応いたします。",
      footerContactLabel: "連絡先:",
      tierBeloved: "超大好物",
      tierFavorite: "大好物",
      tierLiked: "好物",
      bestTag: "最適",
      detailsArrow: "詳細 ›",
      rarityUniv: "★3 特別・花束",
      rarity3: "★3 高級贈り物",
      rarity2: "★2 通常贈り物",
      noDesc: "説明なし",
      modalClickHint: "クリックで選択/解除",
      modalGearGroup: "愛用品（Unique Gear）T2強化に使用（各4個）",
      modalNoSpecialPref: (base) => `この贈り物を特別に好む生徒はいません（全生徒 +${base}）。`,
      modalUnivHead: (base) => `全生徒共通 +${base} Pt`,
      modalUnivDesc: (base) => `すべての生徒に一律で +${base} の絆ポイントが入ります。`,
      safePill: (base) => `消費OK (+${base})`,
      maxPill: (exp) => `最大 +${exp}`,
      univPill: (base) => `全員 +${base}`,
      univMeta: (base) => `全生徒に一律 +${base}`,
      gearHitBadge: "★選択中生徒の愛用品",
      gearCountBadge: (n) => `愛用品 (${n}人)`,
      gearTooltip: "愛用品T2強化で4個消費",
      gearCompactTip: (n) => `愛用品素材(${n}人)`,
      safeFreeAll: "全生徒で好みなし",
      safeFreeFav: "他生徒の大好物なし",
      safeOtherCounts: (fav, like) => `未選択生徒: 大好物${fav} / 好物${like}`,
      emptySafeGearOnly: "愛用品素材以外の「消費してOK」な贈り物はありません（下の別枠を確認してください）。",
      emptySafeNone: "該当する「消費してOK」な贈り物はありません。",
      emptyKeepSelected: "現在の条件で選択中の生徒が好む贈り物はありません。",
      emptyKeepUnselected: "左から絆上げしたい生徒を選ぶと、ここにキープすべき贈り物が表示されます。",
      countPeople: (n) => `${n}人`,
      countItems: (n) => `${n}種`,
      showingStudents: (n) => `${n}人表示中`,
      removeStudentTitle: (name) => `${name} を選択解除`,
      presetDefaultName: (n) => `グループ ${n}`,
      presetSummary: (count, names, more) => `${count}人: ${names}${more > 0 ? ` ほか${more}人` : ""}`,
      listJoin: "、",
      exportSecStudents: "選んだ生徒",
      exportSecSafe: "使って良い贈り物",
      exportSecGear: "愛用品に使う贈り物（選んだ生徒の好物以外）",
      exportSecKeep: "必要な贈り物（選んだ生徒の好物）",
      exportNone: "なし",
    },
    en: {
      pageTitle: "Blue Archive Gift Planner",
      brandTitle: "Blue Archive Gift Planner",
      brandSub: "Sort gifts into Safe to Spend vs. Keep across multiple selected students",
      exportBtn: "Export PNG",
      exportBtnTitle: "Export an icon-only PNG summary of selected students and sorted gifts",
      wikiBtn: "Wiki",
      wikiBtnTitle: "Open Blue Archive Wiki (Affection)",
      presetBtn: "Presets",
      presetBtnTitle: "Save or load student group presets",
      themeToggleTitle: "Toggle dark mode",
      selectedHeading: "Target Students",
      clearAll: "Clear all",
      selectedEmpty: "Select one or more students from the list below",
      searchPlaceholder: "Search students (e.g. Mika, Hina, Hoshino)",
      allSchools: "All Schools",
      onlySelected: "Selected only",
      onlySelectedTitle: "Show selected students only",
      noStudentFound: "No matching students found",
      modeCompact: "Compact",
      modeDetail: "Detailed",
      separateGear: "Separate Unique Gear gifts from Safe",
      separateGearTitle: "Split gifts used for T2 Unique Gear upgrades into a separate section under Safe to Spend",
      sortLabel: "Sort:",
      sortDefault: "Default",
      sortLeastUsed: "Least wanted by others",
      sortMaxExp: "Highest bond EXP",
      sortName: "Name (A–Z)",
      guideTitle: "Select the students you want to raise bond for on the left (multiple allowed)",
      guideDesc: "Gifts will automatically be split into Keep (preferred by your selected students) and Safe to Spend (normal EXP for all selected students).",
      safeTitle: "Safe to Spend",
      safeTitleDetail: " (Not preferred by selected students)",
      safeDesc: "These gifts only give base EXP (★2: +20 / ★3: +120) to your selected students. Safe to use as Tailor-Made crafting fodder or general spending.",
      gearBadge: "Unique Gear",
      gearTitleDetail: "Not preferred by selected students, but used for T2 Unique Gear",
      gearDesc: "T2 Unique Gear requires 4 of the same gift per student. Consider keeping enough for upgrades before spending extras.",
      keepTitle: "Keep / Give",
      keepTitleDetail: " (Preferred by selected students)",
      keepDesc: "These gifts grant bonus bond EXP to at least one selected student. When multiple students like the same gift, the highest-EXP match is highlighted first.",
      univTitle: "Universal Gifts",
      univTitleDetail: " (Bouquets & Special)",
      univDesc: "Special gifts that grant high bond EXP (+60 or +240) to any student.",
      openWiki: "Open on Blue Archive Wiki",
      closeBtn: "Close",
      exportModalTitle: "Export Icon Summary (PNG)",
      exportModalSub: "Generate a single icon-only PNG with Selected Students, Safe to Spend, Unique Gear, and Keep gifts",
      exportRarityAll: "★2 + ★3",
      exportRarity2: "★2 Normal only",
      exportRarity3: "★3 Luxury only",
      exportColsLabel: "Columns:",
      exportCols6: "6 cols (Mobile)",
      exportCols8: "8 cols (Standard)",
      exportCols10: "10 cols (Wide)",
      exportCols12: "12 cols (Ultra-wide)",
      exportThemeLabel: "Theme:",
      themeLight: "Light",
      themeDark: "Dark",
      exportGenerating: "Loading icons and generating image...",
      copySuccess: "Copied image to clipboard!",
      copyFailAlert: "Clipboard image copy is not permitted in this browser. Please use Download PNG instead.",
      copyImageBtn: "Copy Image",
      downloadPngBtn: "Download PNG",
      presetModalTitle: "Student Group Presets",
      presetPlaceholder: "Preset name (e.g. Raid Attackers)",
      savePresetBtn: "Save Current Selection",
      presetEmpty: "No saved presets yet.",
      presetNeedStudentAlert: "Select at least one student to save a preset.",
      presetLoad: "Load",
      presetDelete: "Delete",
      footerSourcesLabel: "Data sources:",
      footerWikiru: "BA JP Wiki (display order)",
      footerDisclaimer: "This is an unofficial, non-commercial fan tool for Blue Archive and is not affiliated with NEXON Games or Yostar.<br />All game-related data and images are the copyright and property of &copy; NEXON Games Co., Ltd. &amp; Yostar, Inc. Content will be removed promptly upon request from rights holders.",
      footerContactLabel: "Contact:",
      tierBeloved: "Beloved",
      tierFavorite: "Favorite",
      tierLiked: "Liked",
      bestTag: "Best",
      detailsArrow: "Details ›",
      rarityUniv: "★3 Special / Bouquet",
      rarity3: "★3 Luxury Gift",
      rarity2: "★2 Normal Gift",
      noDesc: "No description available.",
      modalClickHint: "Click to select / unselect",
      modalGearGroup: "Used for T2 Unique Gear (4 each)",
      modalNoSpecialPref: (base) => `No student has a special preference for this gift (+${base} to all).`,
      modalUnivHead: (base) => `All Students +${base} EXP`,
      modalUnivDesc: (base) => `Grants +${base} bond EXP equally to every student.`,
      safePill: (base) => `Safe (+${base})`,
      maxPill: (exp) => `Max +${exp}`,
      univPill: (base) => `All +${base}`,
      univMeta: (base) => `+${base} EXP to any student`,
      gearHitBadge: "★Selected Student Gear",
      gearCountBadge: (n) => `Gear (${n})`,
      gearTooltip: "4 used per T2 Unique Gear upgrade",
      gearCompactTip: (n) => `Unique Gear (${n})`,
      safeFreeAll: "No student prefers this",
      safeFreeFav: "No other student's Favorite",
      safeOtherCounts: (fav, like) => `Others: ${fav} Fav / ${like} Liked`,
      emptySafeGearOnly: "No Safe to Spend gifts outside Unique Gear materials (check the section below).",
      emptySafeNone: "No Safe to Spend gifts found.",
      emptyKeepSelected: "No preferred gifts for the currently selected students.",
      emptyKeepUnselected: "Select students on the left to see which gifts to keep for them.",
      countPeople: (n) => `${n}`,
      countItems: (n) => `${n}`,
      showingStudents: (n) => `Showing ${n} students`,
      removeStudentTitle: (name) => `Remove ${name}`,
      presetDefaultName: (n) => `Group ${n}`,
      presetSummary: (count, names, more) => `${count}: ${names}${more > 0 ? ` +${more} more` : ""}`,
      listJoin: ", ",
      exportSecStudents: "Selected Students",
      exportSecSafe: "Safe to Spend",
      exportSecGear: "Unique Gear (Non-Favorite)",
      exportSecKeep: "Keep / Needed Gifts",
      exportNone: "None",
    },
  };

  // インデックス作成
  const studentById = new Map(DATA.students.map((s) => [s.id, s]));
  const giftById = new Map(DATA.gifts.map((g) => [g.id, g]));

  // 各贈り物の全生徒統計を事前計算
  const giftGlobalStats = new Map();
  for (const g of DATA.gifts) {
    let favCount = 0;
    let likeCount = 0;
    for (const p of Object.values(g.prefs)) {
      if (p.tier >= 2) favCount++;
      else likeCount++;
    }
    giftGlobalStats.set(g.id, { favCount, likeCount, totalCount: favCount + likeCount });
  }

  const savedLang = localStorage.getItem(STORAGE_KEYS.lang);

  // アプリ状態
  const state = {
    lang: savedLang === "en" ? "en" : "ja",
    selectedIds: new Set(loadJson(STORAGE_KEYS.selected, [])),
    presets: loadJson(STORAGE_KEYS.presets, []),
    searchQuery: "",
    schoolFilter: "ALL",
    onlySelectedStudents: false,
    displayMode: "compact", // compact | detail
    separateGear: true,
    sortMode: "default",
    activeModalGiftId: null,
    exportRarity: "ALL", // ALL | 2 | 3
    exportCols: 8,
    exportTheme: "light",
  };

  // オプション復元
  const savedOpts = loadJson(STORAGE_KEYS.options, {});
  if (typeof savedOpts.separateGear === "boolean") state.separateGear = savedOpts.separateGear;
  if (typeof savedOpts.sortMode === "string") state.sortMode = savedOpts.sortMode;
  if (savedOpts.displayMode === "detail" || savedOpts.displayMode === "compact") {
    state.displayMode = savedOpts.displayMode;
  }

  // 存在しないIDを掃除
  for (const id of [...state.selectedIds]) {
    if (!studentById.has(id)) state.selectedIds.delete(id);
  }

  // DOM 要素参照
  const dom = {
    selectedCountBadge: document.getElementById("selectedCountBadge"),
    clearStudentsBtn: document.getElementById("clearStudentsBtn"),
    selectedStudentsList: document.getElementById("selectedStudentsList"),
    studentSearchInput: document.getElementById("studentSearchInput"),
    schoolFilterSelect: document.getElementById("schoolFilterSelect"),
    onlySelectedStudentsChk: document.getElementById("onlySelectedStudentsChk"),
    studentMatchCount: document.getElementById("studentMatchCount"),
    studentGrid: document.getElementById("studentGrid"),

    separateGearChk: document.getElementById("separateGearChk"),
    giftSortSelect: document.getElementById("giftSortSelect"),

    emptySelectionBanner: document.getElementById("emptySelectionBanner"),
    resultsPanel: document.querySelector(".results-panel"),

    sectionSafe: document.getElementById("sectionSafe"),
    safeSectionBadge: document.getElementById("safeSectionBadge"),
    safeGiftGrid: document.getElementById("safeGiftGrid"),
    safeGearSubSection: document.getElementById("safeGearSubSection"),
    safeGearCount: document.getElementById("safeGearCount"),
    safeGearGrid: document.getElementById("safeGearGrid"),

    sectionKeep: document.getElementById("sectionKeep"),
    keepSectionBadge: document.getElementById("keepSectionBadge"),
    keepGiftGrid: document.getElementById("keepGiftGrid"),

    sectionUniv: document.getElementById("sectionUniv"),
    univSectionBadge: document.getElementById("univSectionBadge"),
    univGiftGrid: document.getElementById("univGiftGrid"),

    giftModal: document.getElementById("giftModal"),
    modalGiftIcon: document.getElementById("modalGiftIcon"),
    giftModalTitle: document.getElementById("giftModalTitle"),
    modalGiftRarity: document.getElementById("modalGiftRarity"),
    modalGiftNameEn: document.getElementById("modalGiftNameEn"),
    giftModalBody: document.getElementById("giftModalBody"),
    modalWikiLink: document.getElementById("modalWikiLink"),
    closeGiftModalBtn: document.getElementById("closeGiftModalBtn"),
    closeGiftModalFooterBtn: document.getElementById("closeGiftModalFooterBtn"),

    presetMenuBtn: document.getElementById("presetMenuBtn"),
    presetModal: document.getElementById("presetModal"),
    closePresetModalBtn: document.getElementById("closePresetModalBtn"),
    presetNameInput: document.getElementById("presetNameInput"),
    savePresetBtn: document.getElementById("savePresetBtn"),
    presetList: document.getElementById("presetList"),

    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIconSun: document.getElementById("themeIconSun"),
    themeIconMoon: document.getElementById("themeIconMoon"),

    exportImageBtn: document.getElementById("exportImageBtn"),
    exportModal: document.getElementById("exportModal"),
    closeExportModalBtn: document.getElementById("closeExportModalBtn"),
    exportColsSelect: document.getElementById("exportColsSelect"),
    exportThemeSelect: document.getElementById("exportThemeSelect"),
    exportStatus: document.getElementById("exportStatus"),
    exportCanvas: document.getElementById("exportCanvas"),
    copyExportImageBtn: document.getElementById("copyExportImageBtn"),
    downloadExportImageBtn: document.getElementById("downloadExportImageBtn"),
    exportCopyToast: document.getElementById("exportCopyToast"),
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeSearch(str) {
    return str
      .trim()
      .toLowerCase()
      .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  }

  function t(key, ...args) {
    const dict = I18N[state.lang] || I18N.ja;
    const val = dict[key] !== undefined ? dict[key] : I18N.ja[key];
    return typeof val === "function" ? val(...args) : val;
  }

  function studentName(s) {
    return state.lang === "en" ? s.nameEn || s.name : s.name;
  }

  function schoolName(code) {
    if (state.lang === "en") {
      return (DATA.schoolsEn && DATA.schoolsEn[code]) || code;
    }
    return (DATA.schools && DATA.schools[code]) || code;
  }

  function giftName(g) {
    return state.lang === "en" ? g.nameEn || g.name : g.name;
  }

  function giftSubName(g) {
    return state.lang === "en" ? g.name : g.nameEn;
  }

  function giftDesc(g) {
    return state.lang === "en" ? g.descEn || g.desc : g.desc;
  }

  function tierLabel(gift, tier) {
    if (gift.rarity === 3) {
      return tier >= 2 ? t("tierFavorite") : t("tierLiked");
    }
    if (tier >= 3) return t("tierBeloved");
    if (tier === 2) return t("tierFavorite");
    return t("tierLiked");
  }

  function tierClass(gift, tier) {
    if (gift.rarity === 3) {
      return tier >= 2 ? "pill-tier-3" : "pill-tier-2";
    }
    if (tier >= 3) return "pill-tier-3";
    if (tier === 2) return "pill-tier-2";
    return "pill-tier-1";
  }

  // テーマ初期化
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    dom.themeIconSun.classList.toggle("hidden", theme === "dark");
    dom.themeIconMoon.classList.toggle("hidden", theme !== "dark");
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  // 学園セレクト描画（言語切替対応）
  function populateSchoolFilter() {
    const prevValue = state.schoolFilter;
    const schoolCounts = {};
    for (const s of DATA.students) {
      schoolCounts[s.school] = (schoolCounts[s.school] || 0) + 1;
    }
    const entries = Object.keys(DATA.schools)
      .filter((code) => schoolCounts[code])
      .sort((a, b) => (schoolCounts[b] || 0) - (schoolCounts[a] || 0));

    dom.schoolFilterSelect.innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "ALL";
    allOpt.textContent = t("allSchools");
    dom.schoolFilterSelect.appendChild(allOpt);

    const frag = document.createDocumentFragment();
    for (const code of entries) {
      const opt = document.createElement("option");
      opt.value = code;
      opt.textContent = `${schoolName(code)} (${schoolCounts[code]})`;
      frag.appendChild(opt);
    }
    dom.schoolFilterSelect.appendChild(frag);
    dom.schoolFilterSelect.value = prevValue;
  }

  // 静的UIの言語反映
  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.title = t("pageTitle");

    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    dom.themeToggleBtn.setAttribute("aria-label", t("themeToggleTitle"));

    populateSchoolFilter();
  }

  // 生徒選択のトグル
  function toggleStudent(studentId) {
    if (state.selectedIds.has(studentId)) {
      state.selectedIds.delete(studentId);
    } else {
      state.selectedIds.add(studentId);
    }
    saveJson(STORAGE_KEYS.selected, [...state.selectedIds]);
    renderAll();
  }

  function setSelectedStudents(ids) {
    state.selectedIds = new Set(ids.filter((id) => studentById.has(id)));
    saveJson(STORAGE_KEYS.selected, [...state.selectedIds]);
    renderAll();
  }

  // 選択済み生徒チップ描画
  function renderSelectedBar() {
    const count = state.selectedIds.size;
    dom.selectedCountBadge.textContent = t("countPeople", count);
    dom.clearStudentsBtn.disabled = count === 0;

    if (count === 0) {
      dom.selectedStudentsList.innerHTML = `<div class="selected-empty">${escapeHtml(t("selectedEmpty"))}</div>`;
      return;
    }

    const students = [...state.selectedIds]
      .map((id) => studentById.get(id))
      .filter(Boolean);

    dom.selectedStudentsList.innerHTML = students
      .map((s) => {
        const nm = studentName(s);
        return `
        <button type="button" class="student-chip" data-remove-student="${s.id}" title="${escapeHtml(t("removeStudentTitle", nm))}">
          <img src="${escapeHtml(s.icon)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(s.fallbackIcon)}'" />
          <span>${escapeHtml(nm)}</span>
          <span class="chip-x">✕</span>
        </button>`;
      })
      .join("");
  }

  // 生徒一覧グリッド描画
  function renderStudentGrid() {
    const q = normalizeSearch(state.searchQuery);
    const school = state.schoolFilter;
    const onlySel = state.onlySelectedStudents;

    const filtered = DATA.students.filter((s) => {
      if (onlySel && !state.selectedIds.has(s.id)) return false;
      if (school !== "ALL" && s.school !== school) return false;
      if (q) {
        const hay = `${s.name.toLowerCase()} ${s.ruby} ${s.nameEn.toLowerCase()}`;
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.lang === "en") {
      filtered.sort((a, b) => studentName(a).localeCompare(studentName(b), "en"));
    }

    dom.studentMatchCount.textContent = t("showingStudents", filtered.length);

    if (filtered.length === 0) {
      dom.studentGrid.innerHTML = `<div class="empty-state">${escapeHtml(t("noStudentFound"))}</div>`;
      return;
    }

    dom.studentGrid.innerHTML = filtered
      .map((s) => {
        const isSelected = state.selectedIds.has(s.id);
        const nm = studentName(s);
        const schoolLabel = schoolName(s.school);
        const displayName = state.lang === "ja" ? escapeHtml(nm).replace(/（/g, "<wbr>（") : escapeHtml(nm);
        return `
          <button type="button" class="student-tile ${isSelected ? "selected" : ""}" data-student-id="${s.id}" role="option" aria-selected="${isSelected}">
            <span class="check-mark">✓</span>
            <img class="student-avatar" src="${escapeHtml(s.icon)}" alt="${escapeHtml(nm)}" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(s.fallbackIcon)}'" />
            <span class="student-tile-name">${displayName}</span>
            <span class="student-tile-school">${escapeHtml(schoolLabel)}</span>
          </button>`;
      })
      .join("");
  }

  // 贈り物を仕分け
  function classifyGifts() {
    const selectedArr = [...state.selectedIds];
    const safeList = [];
    const safeGearList = [];
    const keepList = [];
    const univList = [];

    for (const g of DATA.gifts) {
      if (g.isUniversal) {
        univList.push({ gift: g, matches: [], maxExp: g.baseExp, otherFav: 0, otherLike: 0 });
        continue;
      }

      // レアリティフィルタ判定用（KPIは全レアリティ、表示時にフィルタ）
      const matches = [];
      for (const sid of selectedArr) {
        const p = g.prefs[sid];
        if (p) {
          matches.push({ student: studentById.get(sid), tier: p.tier, exp: p.exp });
        }
      }
      matches.sort((a, b) => b.exp - a.exp || b.tier - a.tier || studentName(a.student).localeCompare(studentName(b.student), state.lang));

      // 未選択の他生徒が好む数
      let otherFav = 0;
      let otherLike = 0;
      for (const [sid, p] of Object.entries(g.prefs)) {
        if (state.selectedIds.has(sid)) continue;
        if (p.tier >= 2) otherFav++;
        else otherLike++;
      }

      // 愛用品に選択中生徒が含まれるか
      const selectedGearMatches = g.gearStudents.filter((sid) => state.selectedIds.has(sid));

      const entry = {
        gift: g,
        matches,
        maxExp: matches.length ? matches[0].exp : g.baseExp,
        otherFav,
        otherLike,
        selectedGearMatches,
      };

      if (matches.length > 0) {
        keepList.push(entry);
      } else {
        if (state.separateGear && g.gearStudents.length > 0) {
          safeGearList.push(entry);
        } else {
          safeList.push(entry);
        }
      }
    }

    return { safeList, safeGearList, keepList, univList };
  }

  function sortEntries(entries) {
    const arr = [...entries];
    const mode = state.sortMode;
    arr.sort((a, b) => {
      if (mode === "leastUsed") {
        // 他生徒の大好物が少ない→好物が少ない→愛用品なし優先
        const aScore = a.otherFav * 100 + a.otherLike * 10 + (a.gift.gearStudents.length > 0 ? 500 : 0);
        const bScore = b.otherFav * 100 + b.otherLike * 10 + (b.gift.gearStudents.length > 0 ? 500 : 0);
        if (aScore !== bScore) return aScore - bScore;
      } else if (mode === "maxExp") {
        if (b.maxExp !== a.maxExp) return b.maxExp - a.maxExp;
        if (b.matches.length !== a.matches.length) return b.matches.length - a.matches.length;
      } else if (mode === "name") {
        return giftName(a.gift).localeCompare(giftName(b.gift), state.lang);
      }
      // デフォルト（wikiru.jp 贈り物基準 #c4808b3c 順）
      const aOrd = typeof a.gift.order === "number" ? a.gift.order : Number(a.gift.id);
      const bOrd = typeof b.gift.order === "number" ? b.gift.order : Number(b.gift.id);
      if (aOrd !== bOrd) return aOrd - bOrd;
      return Number(a.gift.id) - Number(b.gift.id);
    });
    return arr;
  }

  function renderGiftCard(entry, kind) {
    const g = entry.gift;
    const gName = giftName(g);
    const gSub = giftSubName(g);

    // 簡易表示モード：贈り物アイコンのみ（ホバーで詳細ツールチップ、クリックで詳細モーダル）
    if (state.displayMode === "compact") {
      const tipParts = [gName];
      if (kind === "keep" && entry.matches.length > 0) {
        tipParts.push(entry.matches.map((m) => `${studentName(m.student)}(+${m.exp})`).join(" / "));
      } else {
        tipParts.push(`+${g.baseExp}`);
      }
      if (g.gearStudents.length > 0) {
        tipParts.push(t("gearCompactTip", g.gearStudents.length));
      }
      return `
        <button type="button" class="gift-icon-tile rarity-${g.rarity}" data-open-gift="${g.id}" title="${escapeHtml(tipParts.join(" | "))}" aria-label="${escapeHtml(gName)}">
          <img src="${escapeHtml(g.icon)}" alt="${escapeHtml(gName)}" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(g.fallbackIcon)}'" />
        </button>`;
    }

    const stars = g.rarity === 3 ? "★★★" : "★★";
    const gearLen = g.gearStudents.length;

    let topBadges = "";
    if (kind === "safe") {
      topBadges += `<span class="pill pill-safe">${escapeHtml(t("safePill", g.baseExp))}</span>`;
    } else if (kind === "keep") {
      const topTier = entry.matches[0].tier;
      topBadges += `<span class="pill ${tierClass(g, topTier)}">${escapeHtml(t("maxPill", entry.maxExp))}</span>`;
    } else {
      topBadges += `<span class="pill pill-univ">${escapeHtml(t("univPill", g.baseExp))}</span>`;
    }

    if (gearLen > 0) {
      const gearHit = entry.selectedGearMatches && entry.selectedGearMatches.length > 0;
      topBadges += `<span class="pill pill-gear" title="${escapeHtml(t("gearTooltip"))}">${escapeHtml(gearHit ? t("gearHitBadge") : t("gearCountBadge", gearLen))}</span>`;
    }

    let bodyHtml = "";
    if (kind === "keep") {
      const bestExp = entry.matches[0].exp;
      const hasDiff = entry.matches.length > 1 && entry.matches.some((m) => m.exp < bestExp);
      bodyHtml = `
        <div class="matched-students">
          ${entry.matches
            .map((m, idx) => {
              const isBest = m.exp === bestExp && (idx === 0 || hasDiff);
              return `
                <div class="matched-row ${isBest && entry.matches.length > 1 ? "is-best" : ""}">
                  <div class="matched-student-info">
                    <img src="${escapeHtml(m.student.icon)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(m.student.fallbackIcon)}'" />
                    <span class="matched-student-name">${escapeHtml(studentName(m.student))}</span>
                    ${hasDiff && m.exp === bestExp ? `<span class="best-tag">${escapeHtml(t("bestTag"))}</span>` : ""}
                  </div>
                  <span class="matched-exp ${tierClass(g, m.tier)}">${escapeHtml(tierLabel(g, m.tier))} +${m.exp}</span>
                </div>`;
            })
            .join("")}
        </div>`;
    } else if (kind === "safe") {
      const totalOthers = entry.otherFav + entry.otherLike;
      const hint =
        totalOthers === 0
          ? `<span class="safe-hint-free">${escapeHtml(t("safeFreeAll"))}</span>`
          : entry.otherFav === 0
          ? `<span class="safe-hint-free">${escapeHtml(t("safeFreeFav"))}</span>`
          : `<span>${escapeHtml(t("safeOtherCounts", entry.otherFav, entry.otherLike))}</span>`;
      bodyHtml = `
        <div class="safe-meta-row">
          ${hint}
          <span>${escapeHtml(t("detailsArrow"))}</span>
        </div>`;
    } else {
      bodyHtml = `
        <div class="safe-meta-row">
          <span>${escapeHtml(t("univMeta", g.baseExp))}</span>
          <span>${escapeHtml(t("detailsArrow"))}</span>
        </div>`;
    }

    return `
      <article class="gift-card card-${kind}" data-open-gift="${g.id}">
        <div class="gift-card-top">
          <div class="gift-icon-box rarity-${g.rarity}">
            <img src="${escapeHtml(g.icon)}" alt="${escapeHtml(gName)}" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(g.fallbackIcon)}'" />
            <span class="gift-rarity-tag">${stars}</span>
          </div>
          <div class="gift-info">
            <h3 class="gift-name">${escapeHtml(gName)}</h3>
            <p class="gift-name-en" title="${escapeHtml(gSub)}">${escapeHtml(gSub)}</p>
            <div class="gift-badges">${topBadges}</div>
          </div>
        </div>
        ${bodyHtml}
      </article>`;
  }

  function renderResults() {
    dom.resultsPanel.classList.toggle("is-compact", state.displayMode === "compact");
    const classified = classifyGifts();
    const hasSelection = state.selectedIds.size > 0;
    dom.emptySelectionBanner.classList.toggle("hidden", hasSelection);

    const safeFilteredAll = classified.safeList;
    const safeGearFiltered = classified.safeGearList;
    const keepFiltered = classified.keepList;
    const univFiltered = classified.univList;
    const totalSafeCount = safeFilteredAll.length + safeGearFiltered.length;

    dom.sectionSafe.classList.remove("hidden");
    dom.sectionKeep.classList.remove("hidden");
    dom.sectionUniv.classList.toggle("hidden", univFiltered.length === 0);

    // 消費OK描画
    const sortedSafe = sortEntries(safeFilteredAll);
    dom.safeSectionBadge.textContent = t("countItems", totalSafeCount);
    if (sortedSafe.length === 0) {
      dom.safeGiftGrid.innerHTML = `<div class="empty-state">${escapeHtml(
        state.separateGear && safeGearFiltered.length > 0 ? t("emptySafeGearOnly") : t("emptySafeNone")
      )}</div>`;
    } else {
      dom.safeGiftGrid.innerHTML = sortedSafe.map((e) => renderGiftCard(e, "safe")).join("");
    }

    // 愛用品別枠描画
    const showSafeGearSub = state.separateGear && safeGearFiltered.length > 0;
    dom.safeGearSubSection.classList.toggle("hidden", !showSafeGearSub);
    if (showSafeGearSub) {
      const sortedSafeGear = sortEntries(safeGearFiltered);
      dom.safeGearCount.textContent = t("countItems", sortedSafeGear.length);
      dom.safeGearGrid.innerHTML = sortedSafeGear.map((e) => renderGiftCard(e, "safe")).join("");
    }

    // キープ描画
    const sortedKeep = sortEntries(keepFiltered);
    dom.keepSectionBadge.textContent = t("countItems", sortedKeep.length);
    if (sortedKeep.length === 0) {
      dom.keepGiftGrid.innerHTML = `<div class="empty-state">${escapeHtml(
        hasSelection ? t("emptyKeepSelected") : t("emptyKeepUnselected")
      )}</div>`;
    } else {
      dom.keepGiftGrid.innerHTML = sortedKeep.map((e) => renderGiftCard(e, "keep")).join("");
    }

    // 全員共通描画
    dom.univSectionBadge.textContent = t("countItems", univFiltered.length);
    dom.univGiftGrid.innerHTML = univFiltered.map((e) => renderGiftCard(e, "univ")).join("");
  }

  // 贈り物詳細モーダル
  function openGiftModal(giftId) {
    const g = giftById.get(giftId);
    if (!g) return;
    state.activeModalGiftId = giftId;

    dom.modalGiftIcon.src = g.icon;
    dom.modalGiftIcon.onerror = () => {
      dom.modalGiftIcon.onerror = null;
      dom.modalGiftIcon.src = g.fallbackIcon;
    };
    dom.giftModalTitle.textContent = giftName(g);
    dom.modalGiftRarity.textContent = g.isUniversal ? t("rarityUniv") : g.rarity === 3 ? t("rarity3") : t("rarity2");
    dom.modalGiftNameEn.textContent = giftSubName(g);
    dom.modalWikiLink.href = g.wikiUrl || "https://bluearchive.wiki/wiki/Affection";

    const groups = { 3: [], 2: [], 1: [] };
    for (const [sid, p] of Object.entries(g.prefs)) {
      const st = studentById.get(sid);
      if (st) groups[p.tier].push({ student: st, exp: p.exp });
    }
    for (const k of [3, 2, 1]) {
      groups[k].sort((a, b) => {
        const aSel = state.selectedIds.has(a.student.id) ? 0 : 1;
        const bSel = state.selectedIds.has(b.student.id) ? 0 : 1;
        if (aSel !== bSel) return aSel - bSel;
        return studentName(a.student).localeCompare(studentName(b.student), state.lang);
      });
    }

    const renderGroup = (title, badgeCls, list) => {
      if (!list.length) return "";
      return `
        <div class="modal-group">
          <h3><span class="pill ${badgeCls}">${escapeHtml(title)}</span> <span>${escapeHtml(t("countPeople", list.length))}</span></h3>
          <div class="modal-portrait-grid">
            ${list
              .map(({ student }) => {
                const isSel = state.selectedIds.has(student.id);
                return `
                  <button type="button" class="modal-portrait ${isSel ? "is-selected" : ""}" data-modal-toggle-student="${student.id}" title="${escapeHtml(t("modalClickHint"))}">
                    <img src="${escapeHtml(student.icon)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(student.fallbackIcon)}'" />
                    <span>${escapeHtml(studentName(student))}</span>
                  </button>`;
              })
              .join("")}
          </div>
        </div>`;
    };

    const gearStudents = g.gearStudents.map((sid) => ({ student: studentById.get(sid) })).filter((x) => x.student);

    let html = `<p class="modal-desc">${escapeHtml(giftDesc(g) || t("noDesc"))}</p>`;
    if (g.isUniversal) {
      html += `<div class="modal-group"><h3><span class="pill pill-univ">${escapeHtml(t("modalUnivHead", g.baseExp))}</span></h3><p class="section-desc">${escapeHtml(t("modalUnivDesc", g.baseExp))}</p></div>`;
    } else {
      if (g.rarity === 3) {
        const bigFav = [...groups[3], ...groups[2]];
        html += renderGroup(`${t("tierFavorite")} (+240)`, "pill-tier-3", bigFav);
        html += renderGroup(`${t("tierLiked")} (+180)`, "pill-tier-2", groups[1]);
      } else {
        html += renderGroup(`${t("tierBeloved")} (+80)`, "pill-tier-3", groups[3]);
        html += renderGroup(`${t("tierFavorite")} (+60)`, "pill-tier-2", groups[2]);
        html += renderGroup(`${t("tierLiked")} (+40)`, "pill-tier-1", groups[1]);
      }
      if (!groups[3].length && !groups[2].length && !groups[1].length) {
        html += `<p class="section-desc">${escapeHtml(t("modalNoSpecialPref", g.baseExp))}</p>`;
      }
    }

    if (gearStudents.length) {
      html += renderGroup(t("modalGearGroup"), "pill-gear", gearStudents);
    }

    dom.giftModalBody.innerHTML = html;
    dom.giftModal.classList.remove("hidden");
  }

  function closeGiftModal() {
    state.activeModalGiftId = null;
    dom.giftModal.classList.add("hidden");
  }

  // プリセット管理
  function renderPresetList() {
    if (!state.presets.length) {
      dom.presetList.innerHTML = `<div class="empty-state">${escapeHtml(t("presetEmpty"))}</div>`;
      return;
    }
    dom.presetList.innerHTML = state.presets
      .map((p, idx) => {
        const names = p.ids
          .map((id) => {
            const st = studentById.get(id);
            return st ? studentName(st) : null;
          })
          .filter(Boolean)
          .slice(0, 5)
          .join(t("listJoin"));
        const more = Math.max(0, p.ids.length - 5);
        return `
          <div class="preset-item">
            <div>
              <div class="preset-item-title">${escapeHtml(p.name)}</div>
              <div class="preset-item-sub">${escapeHtml(t("presetSummary", p.ids.length, names, more))}</div>
            </div>
            <div class="preset-item-actions">
              <button type="button" class="btn-primary" data-load-preset="${idx}">${escapeHtml(t("presetLoad"))}</button>
              <button type="button" class="btn-text-danger" data-delete-preset="${idx}">${escapeHtml(t("presetDelete"))}</button>
            </div>
          </div>`;
      })
      .join("");
  }

  function openPresetModal() {
    renderPresetList();
    dom.presetModal.classList.remove("hidden");
    dom.presetNameInput.focus();
  }

  function closePresetModal() {
    dom.presetModal.classList.add("hidden");
  }

  // =========================================================================
  // アイコン一覧 PNG 画像出力機能（CORS安全ロード＋2x高解像度Canvas描画）
  // =========================================================================
  const corsImageCache = new Map();
  let exportRenderToken = 0;

  async function fetchImageForCanvas(url) {
    if (!url) return null;
    if (corsImageCache.has(url)) return corsImageCache.get(url);

    const promise = (async () => {
      try {
        const resp = await fetch(url, { mode: "cors", cache: "force-cache" });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const blob = await resp.blob();
        if (typeof createImageBitmap === "function") {
          return await createImageBitmap(blob);
        }
        const objUrl = URL.createObjectURL(blob);
        return await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            URL.revokeObjectURL(objUrl);
            resolve(img);
          };
          img.onerror = (err) => {
            URL.revokeObjectURL(objUrl);
            reject(err);
          };
          img.src = objUrl;
        });
      } catch {
        return null;
      }
    })();

    corsImageCache.set(url, promise);
    const result = await promise;
    if (!result) corsImageCache.delete(url);
    return result;
  }

  async function loadIconWithFallback(primaryUrl, fallbackUrl) {
    const img = await fetchImageForCanvas(primaryUrl);
    if (img) return img;
    if (fallbackUrl && fallbackUrl !== primaryUrl) {
      return await fetchImageForCanvas(fallbackUrl);
    }
    return null;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawImageCover(ctx, img, x, y, w, h) {
    const iw = img.width || img.naturalWidth;
    const ih = img.height || img.naturalHeight;
    if (!iw || !ih) return;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function drawImageContain(ctx, img, x, y, w, h) {
    const iw = img.width || img.naturalWidth;
    const ih = img.height || img.naturalHeight;
    if (!iw || !ih) return;
    const scale = Math.min(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function getExportSectionsData() {
    const selectedStudents = [...state.selectedIds]
      .map((id) => studentById.get(id))
      .filter(Boolean);

    const rarity = state.exportRarity;
    const targetGifts = DATA.gifts.filter((g) => {
      if (g.isUniversal) return false;
      if (rarity === "2" && g.rarity !== 2) return false;
      if (rarity === "3" && g.rarity !== 3) return false;
      return true;
    });

    const safeNormal = [];
    const safeGearOnly = [];
    const needed = [];

    for (const g of targetGifts) {
      const isLikedBySelected = selectedStudents.some((s) => Boolean(g.prefs[s.id]));
      if (isLikedBySelected) {
        needed.push(g);
      } else if (g.gearStudents.length > 0) {
        safeGearOnly.push(g);
      } else {
        safeNormal.push(g);
      }
    }

    // すべて攻略Wiki順（order順）を厳守
    const byOrder = (a, b) => (a.order ?? Number(a.id)) - (b.order ?? Number(b.id));
    safeNormal.sort(byOrder);
    safeGearOnly.sort(byOrder);
    needed.sort(byOrder);

    return { selectedStudents, safeNormal, safeGearOnly, needed };
  }

  async function renderExportCanvas() {
    const myToken = ++exportRenderToken;
    dom.exportStatus.textContent = t("exportGenerating");
    dom.exportStatus.classList.remove("hidden");
    dom.exportCopyToast.classList.add("hidden");

    const { selectedStudents, safeNormal, safeGearOnly, needed } = getExportSectionsData();
    const cols = Math.max(4, Math.min(16, Number(state.exportCols) || 8));
    const isDark = state.exportTheme === "dark";

    // 全必要画像を並列ロード
    const loadTasks = [];
    const studentImgs = new Map();
    const giftImgs = new Map();

    for (const s of selectedStudents) {
      loadTasks.push(
        loadIconWithFallback(s.icon, s.fallbackIcon).then((bmp) => {
          if (bmp) studentImgs.set(s.id, bmp);
        })
      );
    }
    for (const g of [...safeNormal, ...safeGearOnly, ...needed]) {
      loadTasks.push(
        loadIconWithFallback(g.icon, g.fallbackIcon).then((bmp) => {
          if (bmp) giftImgs.set(g.id, bmp);
        })
      );
    }
    await Promise.all(loadTasks);
    if (myToken !== exportRenderToken) return;

    // レイアウト寸法（論理px、描画時に DPR=2 で高解像度化）
    const padX = 28;
    const padY = 24;
    const gap = 10;
    const giftW = 84;
    const giftH = 68;
    const studentSize = 68;
    const contentW = cols * giftW + (cols - 1) * gap;
    const studentCols = Math.max(1, Math.floor((contentW + gap) / (studentSize + gap)));
    const canvasW = contentW + padX * 2;

    const palette = isDark
      ? {
          bg: "#0f172a",
          cardBg: "#162238",
          border: "#2a3c5e",
          divider: "#334a73",
          title: "#f1f5f9",
          muted: "#94a3b8",
          badgeBg: "#1e293b",
          safe: "#34d399",
          gear: "#a78bfa",
          keep: "#fb923c",
          primary: "#38a3ff",
        }
      : {
          bg: "#ffffff",
          cardBg: "#f8fbff",
          border: "#d7e4f5",
          divider: "#cbd8eb",
          title: "#16243b",
          muted: "#64748b",
          badgeBg: "#eaf2fc",
          safe: "#0d9668",
          gear: "#7c3aed",
          keep: "#ea580c",
          primary: "#128afa",
        };

    const sections = [
      {
        kind: "students",
        title: t("exportSecStudents"),
        countText: t("countPeople", selectedStudents.length),
        color: palette.primary,
        items: selectedStudents,
        cols: studentCols,
        itemW: studentSize,
        itemH: studentSize,
      },
      {
        kind: "gifts",
        title: t("exportSecSafe"),
        countText: t("countItems", safeNormal.length),
        color: palette.safe,
        items: safeNormal,
        cols,
        itemW: giftW,
        itemH: giftH,
      },
      {
        kind: "gifts",
        title: t("exportSecGear"),
        countText: t("countItems", safeGearOnly.length),
        color: palette.gear,
        items: safeGearOnly,
        cols,
        itemW: giftW,
        itemH: giftH,
      },
      {
        kind: "gifts",
        title: t("exportSecKeep"),
        countText: t("countItems", needed.length),
        color: palette.keep,
        items: needed,
        cols,
        itemW: giftW,
        itemH: giftH,
      },
    ];

    const headerH = 26;
    const sectionGapTop = 16;
    const dividerSpace = 22;
    const emptyRowH = 34;

    let totalH = padY;
    const layoutBlocks = [];
    sections.forEach((sec, idx) => {
      const yStart = totalH;
      const rows = sec.items.length > 0 ? Math.ceil(sec.items.length / sec.cols) : 0;
      const gridH = rows > 0 ? rows * sec.itemH + (rows - 1) * gap : emptyRowH;
      const blockH = headerH + 10 + gridH;
      layoutBlocks.push({ sec, yStart, gridY: yStart + headerH + 10, gridH });
      totalH += blockH;
      if (idx < sections.length - 1) {
        totalH += dividerSpace + sectionGapTop;
      }
    });
    totalH += padY;

    const dpr = 2;
    const canvas = dom.exportCanvas;
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(totalH * dpr);
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = "auto";

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // 背景
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, canvasW, totalH);

    // 外枠アクセントライン（上部）
    const topGrad = ctx.createLinearGradient(0, 0, canvasW, 0);
    topGrad.addColorStop(0, "#128afa");
    topGrad.addColorStop(1, "#00b4ff");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, canvasW, 5);

    const fontFamily =
      state.lang === "en"
        ? '"Outfit", "M PLUS 1p", system-ui, sans-serif'
        : '"M PLUS 1p", "Yu Gothic UI", "Hiragino Kaku Gothic ProN", sans-serif';

    layoutBlocks.forEach((block, idx) => {
      const { sec, yStart, gridY, gridH } = block;

      // セクション見出し（色ドット + タイトル + 件数）
      ctx.fillStyle = sec.color;
      ctx.beginPath();
      ctx.arc(padX + 6, yStart + 13, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `800 15px ${fontFamily}`;
      ctx.fillStyle = palette.title;
      ctx.textBaseline = "middle";
      ctx.fillText(sec.title, padX + 19, yStart + 13);

      const titleW = ctx.measureText(sec.title).width;
      const badgeX = padX + 27 + titleW;
      ctx.font = `700 12px ${fontFamily}`;
      const badgeTextW = ctx.measureText(sec.countText).width;
      const badgeW = badgeTextW + 14;
      roundRectPath(ctx, badgeX, yStart + 3, badgeW, 20, 10);
      ctx.fillStyle = palette.badgeBg;
      ctx.fill();
      ctx.fillStyle = sec.color;
      ctx.fillText(sec.countText, badgeX + 7, yStart + 13.5);

      // アイテムグリッド描画（アイコンのみ）
      if (sec.items.length === 0) {
        ctx.font = `600 13px ${fontFamily}`;
        ctx.fillStyle = palette.muted;
        ctx.fillText(t("exportNone"), padX + 4, gridY + emptyRowH / 2);
      } else if (sec.kind === "students") {
        sec.items.forEach((s, i) => {
          const col = i % sec.cols;
          const row = Math.floor(i / sec.cols);
          const x = padX + col * (sec.itemW + gap);
          const y = gridY + row * (sec.itemH + gap);

          ctx.save();
          roundRectPath(ctx, x, y, sec.itemW, sec.itemH, 12);
          ctx.fillStyle = palette.cardBg;
          ctx.fill();
          ctx.clip();

          const bmp = studentImgs.get(s.id);
          if (bmp) {
            drawImageCover(ctx, bmp, x, y, sec.itemW, sec.itemH);
          } else {
            ctx.font = `700 11px ${fontFamily}`;
            ctx.fillStyle = palette.muted;
            ctx.textAlign = "center";
            ctx.fillText(s.name.slice(0, 4), x + sec.itemW / 2, y + sec.itemH / 2);
            ctx.textAlign = "left";
          }
          ctx.restore();

          roundRectPath(ctx, x, y, sec.itemW, sec.itemH, 12);
          ctx.strokeStyle = palette.border;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
      } else {
        sec.items.forEach((g, i) => {
          const col = i % sec.cols;
          const row = Math.floor(i / sec.cols);
          const x = padX + col * (sec.itemW + gap);
          const y = gridY + row * (sec.itemH + gap);

          // レアリティ背景（★2: 金、★3: 紫桃）
          const grad = ctx.createLinearGradient(x, y, x + sec.itemW, y + sec.itemH);
          if (g.rarity === 3) {
            grad.addColorStop(0, "#b27bf6");
            grad.addColorStop(1, "#ef9fe8");
          } else {
            grad.addColorStop(0, "#e5c476");
            grad.addColorStop(1, "#f7e4a8");
          }

          ctx.save();
          roundRectPath(ctx, x, y, sec.itemW, sec.itemH, 11);
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.clip();

          const bmp = giftImgs.get(g.id);
          if (bmp) {
            drawImageContain(ctx, bmp, x + 5, y + 4, sec.itemW - 10, sec.itemH - 8);
          } else {
            ctx.font = `700 10px ${fontFamily}`;
            ctx.fillStyle = "#1e293b";
            ctx.textAlign = "center";
            ctx.fillText(g.name.slice(0, 5), x + sec.itemW / 2, y + sec.itemH / 2);
            ctx.textAlign = "left";
          }
          ctx.restore();

          roundRectPath(ctx, x, y, sec.itemW, sec.itemH, 11);
          ctx.strokeStyle = g.rarity === 3 ? "#a263ef" : "#d5ae54";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
      }

      // セクション区切り線
      if (idx < layoutBlocks.length - 1) {
        const lineY = gridY + gridH + dividerSpace * 0.72;
        ctx.save();
        ctx.strokeStyle = palette.divider;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(padX, lineY);
        ctx.lineTo(canvasW - padX, lineY);
        ctx.stroke();
        ctx.restore();
      }
    });

    dom.exportStatus.classList.add("hidden");
  }

  function openExportModal() {
    document.querySelectorAll("[data-export-rarity]").forEach((b) => {
      b.classList.toggle("active", b.dataset.exportRarity === state.exportRarity);
    });

    const curTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    state.exportTheme = curTheme;
    dom.exportThemeSelect.value = curTheme;
    dom.exportColsSelect.value = String(state.exportCols);

    dom.exportModal.classList.remove("hidden");
    renderExportCanvas();
  }

  function closeExportModal() {
    dom.exportModal.classList.add("hidden");
  }

  function downloadExportPng() {
    const canvas = dom.exportCanvas;
    if (!canvas.width || !canvas.height) return;
    const now = new Date();
    const pad2 = (n) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${pad2(now.getHours())}${pad2(now.getMinutes())}`;
    const filename = `ba-gifts-${stamp}.png`;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  async function copyExportPng() {
    const canvas = dom.exportCanvas;
    if (!canvas.width || !canvas.height) return;
    try {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Blob生成失敗");
      if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        dom.exportCopyToast.textContent = t("copySuccess");
        dom.exportCopyToast.classList.remove("hidden");
        setTimeout(() => dom.exportCopyToast.classList.add("hidden"), 2500);
      } else {
        throw new Error("Clipboard API unsupported");
      }
    } catch {
      alert(t("copyFailAlert"));
    }
  }

  function saveOptions() {
    saveJson(STORAGE_KEYS.options, {
      separateGear: state.separateGear,
      sortMode: state.sortMode,
      displayMode: state.displayMode,
    });
  }

  function renderAll() {
    renderSelectedBar();
    renderStudentGrid();
    renderResults();
    if (state.activeModalGiftId) {
      openGiftModal(state.activeModalGiftId);
    }
  }

  // イベント登録
  function bindEvents() {
    dom.studentSearchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderStudentGrid();
    });

    dom.schoolFilterSelect.addEventListener("change", (e) => {
      state.schoolFilter = e.target.value;
      renderStudentGrid();
    });

    dom.onlySelectedStudentsChk.addEventListener("change", (e) => {
      state.onlySelectedStudents = e.target.checked;
      renderStudentGrid();
    });

    dom.clearStudentsBtn.addEventListener("click", () => {
      setSelectedStudents([]);
    });

    dom.studentGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-student-id]");
      if (!btn) return;
      toggleStudent(btn.dataset.studentId);
    });

    dom.selectedStudentsList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-student]");
      if (!btn) return;
      toggleStudent(btn.dataset.removeStudent);
    });

    // 表示形式切替（詳細表示 / 簡易表示）
    document.querySelectorAll("[data-display-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.displayMode = btn.dataset.displayMode;
        document.querySelectorAll("[data-display-mode]").forEach((b) => b.classList.toggle("active", b === btn));
        saveOptions();
        renderResults();
      });
    });

    dom.separateGearChk.addEventListener("change", (e) => {
      state.separateGear = e.target.checked;
      saveOptions();
      renderResults();
    });

    dom.giftSortSelect.addEventListener("change", (e) => {
      state.sortMode = e.target.value;
      saveOptions();
      renderResults();
    });

    // 贈り物カードクリック（イベント委譲）
    const resultsRoot = document.querySelector(".results-panel");
    resultsRoot.addEventListener("click", (e) => {
      const card = e.target.closest("[data-open-gift]");
      if (card) {
        openGiftModal(card.dataset.openGift);
      }
    });

    // 詳細モーダル内操作
    dom.giftModalBody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-modal-toggle-student]");
      if (!btn) return;
      toggleStudent(btn.dataset.modalToggleStudent);
    });

    dom.closeGiftModalBtn.addEventListener("click", closeGiftModal);
    dom.closeGiftModalFooterBtn.addEventListener("click", closeGiftModal);
    dom.giftModal.addEventListener("click", (e) => {
      if (e.target === dom.giftModal) closeGiftModal();
    });

    // プリセットモーダル操作
    dom.presetMenuBtn.addEventListener("click", openPresetModal);
    dom.closePresetModalBtn.addEventListener("click", closePresetModal);
    dom.presetModal.addEventListener("click", (e) => {
      if (e.target === dom.presetModal) closePresetModal();
    });

    dom.savePresetBtn.addEventListener("click", () => {
      if (state.selectedIds.size === 0) {
        alert(t("presetNeedStudentAlert"));
        return;
      }
      const name = dom.presetNameInput.value.trim() || t("presetDefaultName", state.presets.length + 1);
      state.presets.unshift({ name, ids: [...state.selectedIds] });
      saveJson(STORAGE_KEYS.presets, state.presets);
      dom.presetNameInput.value = "";
      renderPresetList();
    });

    dom.presetList.addEventListener("click", (e) => {
      const loadBtn = e.target.closest("[data-load-preset]");
      if (loadBtn) {
        const p = state.presets[Number(loadBtn.dataset.loadPreset)];
        if (p) {
          setSelectedStudents(p.ids);
          closePresetModal();
        }
        return;
      }
      const delBtn = e.target.closest("[data-delete-preset]");
      if (delBtn) {
        state.presets.splice(Number(delBtn.dataset.deletePreset), 1);
        saveJson(STORAGE_KEYS.presets, state.presets);
        renderPresetList();
      }
    });

    // 画像出力モーダル操作
    dom.exportImageBtn.addEventListener("click", openExportModal);
    dom.closeExportModalBtn.addEventListener("click", closeExportModal);
    dom.exportModal.addEventListener("click", (e) => {
      if (e.target === dom.exportModal) closeExportModal();
    });

    document.querySelectorAll("[data-export-rarity]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.exportRarity = btn.dataset.exportRarity;
        document.querySelectorAll("[data-export-rarity]").forEach((b) => b.classList.toggle("active", b === btn));
        renderExportCanvas();
      });
    });

    dom.exportColsSelect.addEventListener("change", (e) => {
      state.exportCols = Number(e.target.value) || 8;
      renderExportCanvas();
    });

    dom.exportThemeSelect.addEventListener("change", (e) => {
      state.exportTheme = e.target.value;
      renderExportCanvas();
    });

    dom.downloadExportImageBtn.addEventListener("click", downloadExportPng);
    dom.copyExportImageBtn.addEventListener("click", copyExportPng);

    // 言語切替（JP / EN）
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.dataset.lang === "en" ? "en" : "ja";
        if (nextLang === state.lang) return;
        state.lang = nextLang;
        localStorage.setItem(STORAGE_KEYS.lang, nextLang);
        applyLanguage();
        renderAll();
        if (!dom.presetModal.classList.contains("hidden")) renderPresetList();
        if (!dom.exportModal.classList.contains("hidden")) renderExportCanvas();
      });
    });

    // テーマ切替
    dom.themeToggleBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem(STORAGE_KEYS.theme, next);
      applyTheme(next);
    });

    // Esc でモーダルを閉じる
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!dom.exportModal.classList.contains("hidden")) closeExportModal();
        if (!dom.giftModal.classList.contains("hidden")) closeGiftModal();
        if (!dom.presetModal.classList.contains("hidden")) closePresetModal();
      }
    });
  }

  // 初期化実行
  initTheme();
  applyLanguage();
  dom.separateGearChk.checked = state.separateGear;
  dom.giftSortSelect.value = state.sortMode;
  document.querySelectorAll("[data-display-mode]").forEach((b) => {
    b.classList.toggle("active", b.dataset.displayMode === state.displayMode);
  });
  bindEvents();
  renderAll();
})();
