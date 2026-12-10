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
    counts: "ba_gift_calc_counts_v1",
    theme: "ba_gift_calc_theme_v1",
    options: "ba_gift_calc_options_v1",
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

  // アプリ状態
  const state = {
    selectedIds: new Set(loadJson(STORAGE_KEYS.selected, [])),
    presets: loadJson(STORAGE_KEYS.presets, []),
    counts: loadJson(STORAGE_KEYS.counts, {}),
    searchQuery: "",
    schoolFilter: "ALL",
    onlySelectedStudents: false,
    rarityFilter: "ALL", // ALL | 2 | 3 | UNIV
    viewMode: "BOTH",    // BOTH | SAFE | KEEP
    displayMode: "detail", // detail | compact
    separateGear: false,
    calcMode: false,
    sortMode: "default",
    activeModalGiftId: null,
    exportRarity: "ALL", // ALL | 2 | 3
    exportCols: 8,
    exportTheme: "light",
  };

  // オプション復元
  const savedOpts = loadJson(STORAGE_KEYS.options, {});
  if (typeof savedOpts.separateGear === "boolean") state.separateGear = savedOpts.separateGear;
  if (typeof savedOpts.calcMode === "boolean") state.calcMode = savedOpts.calcMode;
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
    samplePresetBtn: document.getElementById("samplePresetBtn"),
    studentGrid: document.getElementById("studentGrid"),

    kpiSafeCount: document.getElementById("kpiSafeCount"),
    kpiKeepCount: document.getElementById("kpiKeepCount"),
    kpiGearCount: document.getElementById("kpiGearCount"),
    kpiUnivCount: document.getElementById("kpiUnivCount"),

    separateGearChk: document.getElementById("separateGearChk"),
    calcModeChk: document.getElementById("calcModeChk"),
    giftSortSelect: document.getElementById("giftSortSelect"),

    calcSummaryPanel: document.getElementById("calcSummaryPanel"),
    calcSummaryBody: document.getElementById("calcSummaryBody"),
    resetCountsBtn: document.getElementById("resetCountsBtn"),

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

  function tierLabel(gift, tier) {
    if (gift.rarity === 3) {
      if (tier >= 2) return "大好物";
      return "好物";
    }
    if (tier >= 3) return "超大好物";
    if (tier === 2) return "大好物";
    return "好物";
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

  // 学園セレクト初期化
  function initSchoolFilter() {
    const schoolCounts = {};
    for (const s of DATA.students) {
      schoolCounts[s.school] = (schoolCounts[s.school] || 0) + 1;
    }
    const entries = Object.entries(DATA.schools)
      .filter(([code]) => schoolCounts[code])
      .sort((a, b) => (schoolCounts[b[0]] || 0) - (schoolCounts[a[0]] || 0));

    const frag = document.createDocumentFragment();
    for (const [code, label] of entries) {
      const opt = document.createElement("option");
      opt.value = code;
      opt.textContent = `${label} (${schoolCounts[code]})`;
      frag.appendChild(opt);
    }
    dom.schoolFilterSelect.appendChild(frag);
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
    dom.selectedCountBadge.textContent = `${count}人`;
    dom.clearStudentsBtn.disabled = count === 0;

    if (count === 0) {
      dom.selectedStudentsList.innerHTML = `<div class="selected-empty">下の生徒一覧から複数選択してください</div>`;
      return;
    }

    const students = [...state.selectedIds]
      .map((id) => studentById.get(id))
      .filter(Boolean);

    dom.selectedStudentsList.innerHTML = students
      .map(
        (s) => `
        <button type="button" class="student-chip" data-remove-student="${s.id}" title="${escapeHtml(s.name)} を選択解除">
          <img src="${escapeHtml(s.icon)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(s.fallbackIcon)}'" />
          <span>${escapeHtml(s.name)}</span>
          <span class="chip-x">✕</span>
        </button>`
      )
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

    dom.studentMatchCount.textContent = `${filtered.length}人表示中`;

    if (filtered.length === 0) {
      dom.studentGrid.innerHTML = `<div class="empty-state">該当する生徒が見つかりません</div>`;
      return;
    }

    dom.studentGrid.innerHTML = filtered
      .map((s) => {
        const isSelected = state.selectedIds.has(s.id);
        const schoolLabel = DATA.schools[s.school] || s.school;
        return `
          <button type="button" class="student-tile ${isSelected ? "selected" : ""}" data-student-id="${s.id}" role="option" aria-selected="${isSelected}">
            <span class="check-mark">✓</span>
            <img class="student-avatar" src="${escapeHtml(s.icon)}" alt="${escapeHtml(s.name)}" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(s.fallbackIcon)}'" />
            <span class="student-tile-name">${escapeHtml(s.name).replace(/（/g, "<wbr>（")}</span>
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
      matches.sort((a, b) => b.exp - a.exp || b.tier - a.tier || a.student.name.localeCompare(b.student.name, "ja"));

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

  function applyRarityFilter(entries) {
    if (state.rarityFilter === "ALL") return entries;
    if (state.rarityFilter === "UNIV") return entries.filter((e) => e.gift.isUniversal);
    const r = Number(state.rarityFilter);
    return entries.filter((e) => !e.gift.isUniversal && e.gift.rarity === r);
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
        return a.gift.name.localeCompare(b.gift.name, "ja");
      }
      // デフォルト（wikiru.jp 贈り物基準 #c4808b3c 順）
      const aOrd = typeof a.gift.order === "number" ? a.gift.order : Number(a.gift.id);
      const bOrd = typeof b.gift.order === "number" ? b.gift.order : Number(b.gift.id);
      if (aOrd !== bOrd) return aOrd - bOrd;
      return Number(a.gift.id) - Number(b.gift.id);
    });
    return arr;
  }

  function renderCountStepper(giftId) {
    if (!state.calcMode) return "";
    const val = Number(state.counts[giftId] || 0);
    return `
      <div class="count-control" data-stop-modal="1">
        <span class="count-control-label">所持数</span>
        <div class="stepper">
          <button type="button" data-step-gift="${giftId}" data-step="-1" aria-label="1減らす">−</button>
          <input type="number" min="0" max="9999" value="${val}" data-input-gift="${giftId}" aria-label="所持数" />
          <button type="button" data-step-gift="${giftId}" data-step="1" aria-label="1増やす">＋</button>
        </div>
      </div>`;
  }

  function renderGiftCard(entry, kind) {
    const g = entry.gift;

    // 簡易表示モード：贈り物アイコンのみ（ホバーで詳細ツールチップ、クリックで詳細モーダル）
    if (state.displayMode === "compact") {
      const tipParts = [g.name];
      if (kind === "keep" && entry.matches.length > 0) {
        tipParts.push(entry.matches.map((m) => `${m.student.name}(+${m.exp})`).join(" / "));
      } else {
        tipParts.push(`+${g.baseExp}`);
      }
      if (g.gearStudents.length > 0) {
        tipParts.push(`愛用品素材(${g.gearStudents.length}人)`);
      }
      const qty = state.calcMode ? Number(state.counts[g.id] || 0) : 0;
      const qtyBadge = qty > 0 ? `<span class="gift-icon-qty">${qty}</span>` : "";
      return `
        <button type="button" class="gift-icon-tile rarity-${g.rarity}" data-open-gift="${g.id}" title="${escapeHtml(tipParts.join(" | "))}" aria-label="${escapeHtml(g.name)}">
          <img src="${escapeHtml(g.icon)}" alt="${escapeHtml(g.name)}" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(g.fallbackIcon)}'" />
          ${qtyBadge}
        </button>`;
    }

    const stars = g.rarity === 3 ? "★★★" : "★★";
    const gearLen = g.gearStudents.length;

    let topBadges = "";
    if (kind === "safe") {
      topBadges += `<span class="pill pill-safe">消費OK (+${g.baseExp})</span>`;
    } else if (kind === "keep") {
      const topTier = entry.matches[0].tier;
      topBadges += `<span class="pill ${tierClass(g, topTier)}">最大 +${entry.maxExp}</span>`;
    } else {
      topBadges += `<span class="pill pill-univ">全員 +${g.baseExp}</span>`;
    }

    if (gearLen > 0) {
      const gearHit = entry.selectedGearMatches && entry.selectedGearMatches.length > 0;
      topBadges += `<span class="pill pill-gear" title="愛用品T2強化で4個消費">${gearHit ? "★選択中生徒の愛用品" : `愛用品 (${gearLen}人)`}</span>`;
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
                    <span class="matched-student-name">${escapeHtml(m.student.name)}</span>
                    ${hasDiff && m.exp === bestExp ? `<span class="best-tag">最適</span>` : ""}
                  </div>
                  <span class="matched-exp ${tierClass(g, m.tier)}">${tierLabel(g, m.tier)} +${m.exp}</span>
                </div>`;
            })
            .join("")}
        </div>`;
    } else if (kind === "safe") {
      const totalOthers = entry.otherFav + entry.otherLike;
      const hint =
        totalOthers === 0
          ? `<span class="safe-hint-free">全生徒で好みなし</span>`
          : entry.otherFav === 0
          ? `<span class="safe-hint-free">他生徒の大好物なし</span>`
          : `<span>未選択生徒: 大好物${entry.otherFav} / 好物${entry.otherLike}</span>`;
      bodyHtml = `
        <div class="safe-meta-row">
          ${hint}
          <span>詳細 ›</span>
        </div>`;
    } else {
      bodyHtml = `
        <div class="safe-meta-row">
          <span>全生徒に一律 +${g.baseExp}</span>
          <span>詳細 ›</span>
        </div>`;
    }

    return `
      <article class="gift-card card-${kind}" data-open-gift="${g.id}">
        <div class="gift-card-top">
          <div class="gift-icon-box rarity-${g.rarity}">
            <img src="${escapeHtml(g.icon)}" alt="${escapeHtml(g.name)}" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(g.fallbackIcon)}'" />
            <span class="gift-rarity-tag">${stars}</span>
          </div>
          <div class="gift-info">
            <h3 class="gift-name">${escapeHtml(g.name)}</h3>
            <p class="gift-name-en" title="${escapeHtml(g.nameEn)}">${escapeHtml(g.nameEn)}</p>
            <div class="gift-badges">${topBadges}</div>
          </div>
        </div>
        ${bodyHtml}
        ${renderCountStepper(g.id)}
      </article>`;
  }

  function renderCalcSummary(classified) {
    dom.calcSummaryPanel.classList.toggle("hidden", !state.calcMode);
    if (!state.calcMode) return;

    let safeSrQty = 0;
    let safeSsrQty = 0;
    let safeTotalExp = 0;
    let keepTotalQty = 0;
    let keepTotalExp = 0;
    let univTotalQty = 0;
    let univTotalExp = 0;
    const perStudent = new Map();

    for (const e of [...classified.safeList, ...classified.safeGearList]) {
      const qty = Number(state.counts[e.gift.id] || 0);
      if (qty <= 0) continue;
      if (e.gift.rarity === 2) safeSrQty += qty;
      else safeSsrQty += qty;
      safeTotalExp += qty * e.gift.baseExp;
    }

    for (const e of classified.keepList) {
      const qty = Number(state.counts[e.gift.id] || 0);
      if (qty <= 0) continue;
      keepTotalQty += qty;
      const best = e.matches[0];
      const exp = qty * best.exp;
      keepTotalExp += exp;
      const cur = perStudent.get(best.student.id) || { student: best.student, qty: 0, exp: 0 };
      cur.qty += qty;
      cur.exp += exp;
      perStudent.set(best.student.id, cur);
    }

    for (const e of classified.univList) {
      const qty = Number(state.counts[e.gift.id] || 0);
      if (qty <= 0) continue;
      univTotalQty += qty;
      univTotalExp += qty * e.gift.baseExp;
    }

    const tailorBoxes = Math.floor(safeSrQty / 2);
    const studentPills = [...perStudent.values()]
      .sort((a, b) => b.exp - a.exp)
      .map(
        (item) => `
          <div class="calc-student-pill">
            <img src="${escapeHtml(item.student.icon)}" alt="" onerror="this.onerror=null;this.src='${escapeHtml(item.student.fallbackIcon)}'" />
            <span>${escapeHtml(item.student.name)}</span>
            <span class="pt">+${item.exp.toLocaleString()} Pt (${item.qty}個)</span>
          </div>`
      )
      .join("");

    dom.calcSummaryBody.innerHTML = `
      <div class="calc-stat-box">
        <div class="label">消費OK（★2）の所持合計</div>
        <div class="val">${safeSrQty.toLocaleString()} 個</div>
        <div class="sub">選択ボックス変換目安: 最大 ${tailorBoxes.toLocaleString()} 個（2個→1個）</div>
      </div>
      <div class="calc-stat-box">
        <div class="label">消費OKをそのまま渡した場合</div>
        <div class="val">+${safeTotalExp.toLocaleString()} Pt</div>
        <div class="sub">★2: ${safeSrQty}個 / ★3: ${safeSsrQty}個</div>
      </div>
      <div class="calc-stat-box">
        <div class="label">キープ分を最適生徒に渡した場合</div>
        <div class="val">+${keepTotalExp.toLocaleString()} Pt</div>
        <div class="sub">対象贈り物 ${keepTotalQty.toLocaleString()} 個（競合時は最上位生徒へ計上）</div>
      </div>
      <div class="calc-stat-box">
        <div class="label">花束・特別の合計</div>
        <div class="val">+${univTotalExp.toLocaleString()} Pt</div>
        <div class="sub">${univTotalQty.toLocaleString()} 個所持</div>
      </div>
      ${studentPills ? `<div class="calc-student-list">${studentPills}</div>` : ""}
    `;
  }

  function renderResults() {
    dom.resultsPanel.classList.toggle("is-compact", state.displayMode === "compact");
    const classified = classifyGifts();
    const hasSelection = state.selectedIds.size > 0;
    dom.emptySelectionBanner.classList.toggle("hidden", hasSelection);

    // KPI（現在のレアリティ絞り込みに連動しつつ全体把握しやすく）
    const safeFilteredAll = applyRarityFilter(classified.safeList);
    const safeGearFiltered = applyRarityFilter(classified.safeGearList);
    const keepFiltered = applyRarityFilter(classified.keepList);
    const univFiltered = state.rarityFilter === "ALL" || state.rarityFilter === "UNIV" ? classified.univList : [];

    const totalSafeCount = safeFilteredAll.length + safeGearFiltered.length;
    const safeGearInsideCount = [...safeFilteredAll, ...safeGearFiltered].filter((e) => e.gift.gearStudents.length > 0).length;

    dom.kpiSafeCount.textContent = String(totalSafeCount);
    dom.kpiKeepCount.textContent = String(keepFiltered.length);
    dom.kpiGearCount.textContent = String(safeGearInsideCount);
    dom.kpiUnivCount.textContent = String(univFiltered.length);

    // セクション表示制御
    const showSafe = state.rarityFilter !== "UNIV" && (state.viewMode === "BOTH" || state.viewMode === "SAFE");
    const showKeep = state.rarityFilter !== "UNIV" && (state.viewMode === "BOTH" || state.viewMode === "KEEP");
    const showUniv = univFiltered.length > 0 && (state.rarityFilter === "UNIV" || state.viewMode === "BOTH");

    dom.sectionSafe.classList.toggle("hidden", !showSafe);
    dom.sectionKeep.classList.toggle("hidden", !showKeep);
    dom.sectionUniv.classList.toggle("hidden", !showUniv);

    // 消費OK描画
    const sortedSafe = sortEntries(safeFilteredAll, "safe");
    dom.safeSectionBadge.textContent = `${totalSafeCount}種`;
    if (sortedSafe.length === 0) {
      dom.safeGiftGrid.innerHTML = `<div class="empty-state">${
        state.separateGear && safeGearFiltered.length > 0
          ? "愛用品素材以外の「消費してOK」な贈り物はありません（下の別枠を確認してください）。"
          : "該当する「消費してOK」な贈り物はありません。"
      }</div>`;
    } else {
      dom.safeGiftGrid.innerHTML = sortedSafe.map((e) => renderGiftCard(e, "safe")).join("");
    }

    // 愛用品別枠描画
    const showSafeGearSub = state.separateGear && safeGearFiltered.length > 0;
    dom.safeGearSubSection.classList.toggle("hidden", !showSafeGearSub);
    if (showSafeGearSub) {
      const sortedSafeGear = sortEntries(safeGearFiltered, "safe");
      dom.safeGearCount.textContent = `${sortedSafeGear.length}種`;
      dom.safeGearGrid.innerHTML = sortedSafeGear.map((e) => renderGiftCard(e, "safe")).join("");
    }

    // キープ描画
    const sortedKeep = sortEntries(keepFiltered, "keep");
    dom.keepSectionBadge.textContent = `${sortedKeep.length}種`;
    if (sortedKeep.length === 0) {
      dom.keepGiftGrid.innerHTML = `<div class="empty-state">${
        hasSelection
          ? "現在の条件で選択中の生徒が好む贈り物はありません。"
          : "左から絆上げしたい生徒を選ぶと、ここにキープすべき贈り物が表示されます。"
      }</div>`;
    } else {
      dom.keepGiftGrid.innerHTML = sortedKeep.map((e) => renderGiftCard(e, "keep")).join("");
    }

    // 全員共通描画
    dom.univSectionBadge.textContent = `${univFiltered.length}種`;
    dom.univGiftGrid.innerHTML = univFiltered.map((e) => renderGiftCard(e, "univ")).join("");

    // 計算サマリー更新
    renderCalcSummary(classified);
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
    dom.giftModalTitle.textContent = g.name;
    dom.modalGiftRarity.textContent = g.isUniversal ? "★3 特別・花束" : g.rarity === 3 ? "★3 高級贈り物" : "★2 通常贈り物";
    dom.modalGiftNameEn.textContent = g.nameEn;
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
        return a.student.name.localeCompare(b.student.name, "ja");
      });
    }

    const renderGroup = (title, badgeCls, list) => {
      if (!list.length) return "";
      return `
        <div class="modal-group">
          <h3><span class="pill ${badgeCls}">${title}</span> <span>${list.length}人</span></h3>
          <div class="modal-portrait-grid">
            ${list
              .map(({ student }) => {
                const isSel = state.selectedIds.has(student.id);
                return `
                  <button type="button" class="modal-portrait ${isSel ? "is-selected" : ""}" data-modal-toggle-student="${student.id}" title="クリックで選択/解除">
                    <img src="${escapeHtml(student.icon)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(student.fallbackIcon)}'" />
                    <span>${escapeHtml(student.name)}</span>
                  </button>`;
              })
              .join("")}
          </div>
        </div>`;
    };

    const gearStudents = g.gearStudents.map((sid) => ({ student: studentById.get(sid) })).filter((x) => x.student);

    let html = `<p class="modal-desc">${escapeHtml(g.desc || "説明なし")}</p>`;
    if (g.isUniversal) {
      html += `<div class="modal-group"><h3><span class="pill pill-univ">全生徒共通 +${g.baseExp} Pt</span></h3><p class="section-desc">すべての生徒に一律で +${g.baseExp} の絆ポイントが入ります。</p></div>`;
    } else {
      if (g.rarity === 3) {
        const bigFav = [...groups[3], ...groups[2]];
        html += renderGroup("大好物 (+240)", "pill-tier-3", bigFav);
        html += renderGroup("好物 (+180)", "pill-tier-2", groups[1]);
      } else {
        html += renderGroup("超大好物 (+80)", "pill-tier-3", groups[3]);
        html += renderGroup("大好物 (+60)", "pill-tier-2", groups[2]);
        html += renderGroup("好物 (+40)", "pill-tier-1", groups[1]);
      }
      if (!groups[3].length && !groups[2].length && !groups[1].length) {
        html += `<p class="section-desc">この贈り物を特別に好む生徒はいません（全生徒 +${g.baseExp}）。</p>`;
      }
    }

    if (gearStudents.length) {
      html += renderGroup("愛用品（Unique Gear）T2強化に使用（各4個）", "pill-gear", gearStudents);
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
      dom.presetList.innerHTML = `<div class="empty-state">保存されたプリセットはまだありません。</div>`;
      return;
    }
    dom.presetList.innerHTML = state.presets
      .map((p, idx) => {
        const names = p.ids
          .map((id) => studentById.get(id)?.name)
          .filter(Boolean)
          .slice(0, 5)
          .join("、");
        const suffix = p.ids.length > 5 ? ` ほか${p.ids.length - 5}人` : "";
        return `
          <div class="preset-item">
            <div>
              <div class="preset-item-title">${escapeHtml(p.name)}</div>
              <div class="preset-item-sub">${p.ids.length}人: ${escapeHtml(names)}${suffix}</div>
            </div>
            <div class="preset-item-actions">
              <button type="button" class="btn-primary" data-load-preset="${idx}">読込</button>
              <button type="button" class="btn-text-danger" data-delete-preset="${idx}">削除</button>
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
    dom.exportStatus.textContent = "アイコンを読み込んで画像を生成しています...";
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
        title: "選んだ生徒",
        countText: `${selectedStudents.length}人`,
        color: palette.primary,
        items: selectedStudents,
        cols: studentCols,
        itemW: studentSize,
        itemH: studentSize,
      },
      {
        kind: "gifts",
        title: "使って良い贈り物",
        countText: `${safeNormal.length}種`,
        color: palette.safe,
        items: safeNormal,
        cols,
        itemW: giftW,
        itemH: giftH,
      },
      {
        kind: "gifts",
        title: "愛用品に使う贈り物（選んだ生徒の好物以外）",
        countText: `${safeGearOnly.length}種`,
        color: palette.gear,
        items: safeGearOnly,
        cols,
        itemW: giftW,
        itemH: giftH,
      },
      {
        kind: "gifts",
        title: "必要な贈り物（選んだ生徒の好物）",
        countText: `${needed.length}種`,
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

    const fontFamily = '"M PLUS 1p", "Yu Gothic UI", "Hiragino Kaku Gothic ProN", sans-serif';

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
        ctx.fillText("なし", padX + 4, gridY + emptyRowH / 2);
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
    // 現在の画面のレアリティ・テーマを初期反映
    const initialRarity = state.rarityFilter === "2" || state.rarityFilter === "3" ? state.rarityFilter : "ALL";
    state.exportRarity = initialRarity;
    document.querySelectorAll("[data-export-rarity]").forEach((b) => {
      b.classList.toggle("active", b.dataset.exportRarity === initialRarity);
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
        dom.exportCopyToast.textContent = "クリップボードにコピーしました！";
        dom.exportCopyToast.classList.remove("hidden");
        setTimeout(() => dom.exportCopyToast.classList.add("hidden"), 2500);
      } else {
        throw new Error("Clipboard API非対応");
      }
    } catch {
      alert("このブラウザ環境ではクリップボードへの画像コピーが許可されていません。「PNGをダウンロード」をお使いください。");
    }
  }

  function saveOptions() {
    saveJson(STORAGE_KEYS.options, {
      separateGear: state.separateGear,
      calcMode: state.calcMode,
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

    dom.samplePresetBtn.addEventListener("click", () => {
      // 人気キャラ4人をお試し選択（ミカ、ヒナ（ドレス）、シロコ＊テラー、ホシノ（臨戦））
      const sampleNames = ["ミカ", "ヒナ（ドレス）", "シロコ＊テラー", "ホシノ（臨戦）"];
      const ids = [];
      for (const nm of sampleNames) {
        const found = DATA.students.find((s) => s.name === nm);
        if (found) ids.push(found.id);
      }
      if (ids.length === 0) {
        ids.push(...DATA.students.slice(0, 4).map((s) => s.id));
      }
      setSelectedStudents(ids);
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

    // セグメントボタン（レアリティ・表示モード）
    document.querySelectorAll("[data-rarity]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.rarityFilter = btn.dataset.rarity;
        document.querySelectorAll("[data-rarity]").forEach((b) => b.classList.toggle("active", b === btn));
        renderResults();
      });
    });

    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.viewMode = btn.dataset.view;
        document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b === btn));
        renderResults();
      });
    });

    // KPI クリックでセクションへスクロール
    document.querySelectorAll("[data-view-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.viewJump === "safe" ? dom.sectionSafe : dom.sectionKeep;
        if (target.classList.contains("hidden")) {
          state.viewMode = "BOTH";
          document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === "BOTH"));
          renderResults();
        }
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    dom.separateGearChk.addEventListener("change", (e) => {
      state.separateGear = e.target.checked;
      saveOptions();
      renderResults();
    });

    dom.calcModeChk.addEventListener("change", (e) => {
      state.calcMode = e.target.checked;
      saveOptions();
      renderResults();
    });

    dom.giftSortSelect.addEventListener("change", (e) => {
      state.sortMode = e.target.value;
      saveOptions();
      renderResults();
    });

    dom.resetCountsBtn.addEventListener("click", () => {
      state.counts = {};
      saveJson(STORAGE_KEYS.counts, state.counts);
      renderResults();
    });

    // 贈り物カードクリック＆所持数入力（イベント委譲）
    const resultsRoot = document.querySelector(".results-panel");
    resultsRoot.addEventListener("click", (e) => {
      const stepBtn = e.target.closest("[data-step-gift]");
      if (stepBtn) {
        e.stopPropagation();
        const gid = stepBtn.dataset.stepGift;
        const delta = Number(stepBtn.dataset.step);
        const next = Math.max(0, Number(state.counts[gid] || 0) + delta);
        if (next === 0) delete state.counts[gid];
        else state.counts[gid] = next;
        saveJson(STORAGE_KEYS.counts, state.counts);
        renderResults();
        return;
      }
      if (e.target.closest("[data-stop-modal]")) return;
      const card = e.target.closest("[data-open-gift]");
      if (card) {
        openGiftModal(card.dataset.openGift);
      }
    });

    resultsRoot.addEventListener("input", (e) => {
      const inp = e.target.closest("[data-input-gift]");
      if (!inp) return;
      const gid = inp.dataset.inputGift;
      const val = Math.max(0, Math.min(9999, parseInt(inp.value, 10) || 0));
      if (val === 0) delete state.counts[gid];
      else state.counts[gid] = val;
      saveJson(STORAGE_KEYS.counts, state.counts);
      // フォーカスを保ったままサマリーだけ更新
      renderCalcSummary(classifyGifts());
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
        alert("保存するには生徒を1人以上選択してください。");
        return;
      }
      const name = dom.presetNameInput.value.trim() || `グループ ${state.presets.length + 1}`;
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
  initSchoolFilter();
  dom.separateGearChk.checked = state.separateGear;
  dom.calcModeChk.checked = state.calcMode;
  dom.giftSortSelect.value = state.sortMode;
  document.querySelectorAll("[data-display-mode]").forEach((b) => {
    b.classList.toggle("active", b.dataset.displayMode === state.displayMode);
  });
  bindEvents();
  renderAll();
})();
