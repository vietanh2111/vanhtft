/* =====================================================================
   TFT MIND 19 — MAIN CONTROLLER (script.js)
   Kết nối trực tiếp với index.html, style.css và data.js (không dùng ES module).
   1. Chuyển đổi 2 tab lớn [🛡️ Tướng] & [⚔️ Đồ] cột trái; sàn 4×7 kéo-thả,
      đổi chỗ, tối ưu vị trí, vẽ form bóng mờ, xóa sạch sàn.
   2. Chuột phải vào tướng có ổ khóa -> popup điều kiện mở khóa chi tiết;
      click đồ -> thông số chi tiết; click tướng -> Top 3 bộ đồ TLT.
   3. Lọc bài Meta theo Lõi 2-1 & theo Bậc Rank; Cập nhật Meta JSON lưu localStorage.
   4. Tab Check Acc (không mock data): lưu Riot API Key vào localStorage,
      gửi POST tới /api/tft-check và vẽ bảng + biểu đồ 5 thông số.
===================================================================== */

(function () {
  "use strict";

  // ===================================================================
  // 1. CẤU HÌNH STORAGE, BACKEND & RIOT CDN
  // ===================================================================
  const BACKEND_CHECK_URL = "/api/tft-check";

  const STORAGE_KEYS = {
    CUSTOM_META: "TFT19_CUSTOM_META_V1",
    RIOT_API_KEY: "TFT19_RIOT_API_KEY_V1",
    ACC_HISTORY: "TFT19_ACC_HISTORY_V2",
    ACC_CACHE: "TFT19_ACC_CACHE_V2"
  };

  let DD_VERSION = "16.23.1";
  const dynamicChampImgMap = {};
  const dynamicItemImgMap = {};

  function makeSvgChampFallback(name, cost) {
    const colors = { 1: "#f8fafc", 2: "#22c55e", 3: "#3b82f6", 4: "#c026d3", 5: "#facc15", 7: "#e879f9" };
    const col = colors[cost] || "#c89b3c";
    const initials = (name || "?").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#13264a"/><stop offset="100%" stop-color="#060e1f"/></linearGradient></defs>
        <rect width="96" height="96" fill="url(#g)"/>
        <rect x="3" y="3" width="90" height="90" rx="10" fill="none" stroke="${col}" stroke-width="4"/>
        <text x="48" y="58" font-family="Inter,sans-serif" font-size="30" font-weight="900" fill="${col}" text-anchor="middle">${initials}</text>
      </svg>`
    );
  }

  function makeSvgItemArtFallback(isArtifact) {
    const stroke = isArtifact ? "#f59e0b" : "#c89b3c";
    const glow = isArtifact ? "#fbbf24" : "#38bdf8";
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <defs><radialGradient id="rg" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="${glow}" stop-opacity="0.35"/><stop offset="100%" stop-color="#091326"/></radialGradient></defs>
        <rect width="64" height="64" rx="10" fill="url(#rg)"/>
        <rect x="2.5" y="2.5" width="59" height="59" rx="8" fill="none" stroke="${stroke}" stroke-width="3"/>
        <polygon points="32,12 44,32 32,52 20,32" fill="none" stroke="${glow}" stroke-width="2.5"/>
        <circle cx="32" cy="32" r="5" fill="${stroke}"/>
      </svg>`
    );
  }

  function getChampImgUrl(champ) {
    if (!champ) return "";
    if (dynamicChampImgMap[champ.id]) return dynamicChampImgMap[champ.id];
    if (champ.ddKey) return `https://ddragon.leagueoflegends.com/cdn/${DD_VERSION}/img/champion/${champ.ddKey}.png`;
    return `https://raw.communitydragon.org/latest/game/assets/ux/tft/championsplashes/patching/tft19_${champ.id}_square.tft_set19.png`;
  }

  function handleChampImgError(imgEl, champId) {
    const ch = CHAMP_MAP[champId];
    if (!ch || !imgEl) return;
    const step = parseInt(imgEl.dataset.errStep || "0", 10);
    imgEl.dataset.errStep = String(step + 1);
    if (step === 0) {
      imgEl.src = `https://raw.communitydragon.org/latest/game/assets/ux/tft/championsplashes/patching/tft19_${ch.id}_square.tft_set19.png`;
    } else if (step === 1 && ch.ddKey) {
      imgEl.src = `https://ddragon.leagueoflegends.com/cdn/16.23.1/img/champion/${ch.ddKey}.png`;
    } else {
      imgEl.onerror = null;
      imgEl.src = makeSvgChampFallback(ch.name, ch.cost);
    }
  }

  function getItemImgUrl(itemObj) {
    if (!itemObj) return "";
    if (dynamicItemImgMap[itemObj.id]) return dynamicItemImgMap[itemObj.id];
    if (dynamicItemImgMap[itemObj.api]) return dynamicItemImgMap[itemObj.api];
    if (itemObj.api) return `https://ddragon.leagueoflegends.com/cdn/${DD_VERSION}/img/tft-item/${itemObj.api}.png`;
    if (itemObj.lolIcon) return `https://ddragon.leagueoflegends.com/cdn/${DD_VERSION}/img/item/${itemObj.lolIcon}.png`;
    return makeSvgItemArtFallback(!!itemObj.isArtifact);
  }

  function handleItemImgError(imgEl, itemId) {
    const it = ITEM_MAP[itemId] || COMP_MAP[itemId];
    if (!it || !imgEl) return;
    const step = parseInt(imgEl.dataset.errStep || "0", 10);
    imgEl.dataset.errStep = String(step + 1);
    if (step === 0 && it.lolIcon) {
      imgEl.src = `https://ddragon.leagueoflegends.com/cdn/${DD_VERSION}/img/item/${it.lolIcon}.png`;
    } else if (step === 1 && it.lolIcon) {
      imgEl.src = `https://ddragon.leagueoflegends.com/cdn/16.23.1/img/item/${it.lolIcon}.png`;
    } else {
      imgEl.onerror = null;
      imgEl.src = makeSvgItemArtFallback(!!it.isArtifact);
    }
  }

  window.handleChampImgError = handleChampImgError;
  window.handleItemImgError = handleItemImgError;

  async function syncRiotAssets() {
    try {
      const vRes = await fetch("https://ddragon.leagueoflegends.com/api/versions.json");
      if (vRes.ok) {
        const versions = await vRes.json();
        if (Array.isArray(versions) && versions.length > 0) DD_VERSION = versions[0];
      }
      const [champRes, itemRes] = await Promise.allSettled([
        fetch(`https://ddragon.leagueoflegends.com/cdn/${DD_VERSION}/data/en_US/tft-champion.json`),
        fetch(`https://ddragon.leagueoflegends.com/cdn/${DD_VERSION}/data/en_US/tft-item.json`)
      ]);
      let updated = false;
      if (champRes.status === "fulfilled" && champRes.value.ok) {
        const cData = await champRes.value.json();
        const entries = Object.values(cData.data || {});
        CHAMPIONS.forEach(ch => {
          const match = entries.find(e => {
            const eId = (e.id || "").toLowerCase();
            const eName = (e.name || "").toLowerCase();
            return eId === `tft19_${ch.id}` || eName === ch.name.toLowerCase();
          });
          if (match && match.image && match.image.full) {
            dynamicChampImgMap[ch.id] = `https://ddragon.leagueoflegends.com/cdn/${DD_VERSION}/img/tft-champion/${match.image.full}`;
            updated = true;
          }
        });
      }
      if (itemRes.status === "fulfilled" && itemRes.value.ok) {
        const iData = await itemRes.value.json();
        const entries = Object.values(iData.data || {});
        entries.forEach(e => {
          if (e.id && e.image && e.image.full) {
            dynamicItemImgMap[e.id] = `https://ddragon.leagueoflegends.com/cdn/${DD_VERSION}/img/tft-item/${e.image.full}`;
          }
        });
        [...COMPONENTS, ...COMPLETED_ITEMS, ...ARTIFACTS].forEach(it => {
          if (dynamicItemImgMap[it.api]) {
            dynamicItemImgMap[it.id] = dynamicItemImgMap[it.api];
            return;
          }
          const kws = (it.keywords || [it.enName || it.name]).map(k => k.toLowerCase().replace(/[^a-z0-9]/g, ""));
          const found = entries.find(e => {
            const eId = (e.id || "").toLowerCase().replace(/[^a-z0-9]/g, "");
            const eName = (e.name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
            return kws.some(kw => kw.length >= 4 && (eId.includes(kw) || eName.includes(kw)));
          });
          if (found && found.image && found.image.full) {
            dynamicItemImgMap[it.id] = `https://ddragon.leagueoflegends.com/cdn/${DD_VERSION}/img/tft-item/${found.image.full}`;
            updated = true;
          }
        });
      }
      const badge = document.getElementById("cdnStatusBadge");
      if (badge) badge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Riot CDN v${DD_VERSION}`;
      if (updated) renderAll();
    } catch (_) {
      // Dùng fallback SVG / icon cục bộ khi mất mạng
    }
  }

  // ===================================================================
  // 2. TRẠNG THÁI ỨNG DỤNG (MẶC ĐỊNH: VÒNG 2-1, CẤP 3, 100 HP, 5 VÀNG)
  // ===================================================================
  const state = {
    stage: "2-1",
    level: 3,
    hp: 100,
    gold: 5,
    contested: 0,
    board: {}, // "r-c" -> { id, star, items: [] }
    bag: { bf: 0, bow: 0, rod: 0, tear: 0, vest: 0, cloak: 0, belt: 0, glove: 0 },
    selectedHex: null,
    inspectChampId: null,
    ghostTitle: "",
    ghostMap: {}, // "r-c" -> champId
    selectedArtifactId: ARTIFACTS[0].id,
    leftMajorTab: "champs", // "champs" | "items"
    costFilter: "all",
    traitFilter: "all",
    champSearch: "",
    itemSearch: "",

    // Lõi Công Nghệ 2-1
    selectedAugmentId: "",
    augTierFilter: "all",
    augModalSearch: "",

    // Meta theo bậc Rank & cập nhật JSON
    metaRank: "all",
    metaPatch: typeof DEFAULT_META_PATCH !== "undefined" ? DEFAULT_META_PATCH : "19.1b",
    activeMetaComps: JSON.parse(JSON.stringify(META_COMPS)),
    activeAugments: JSON.parse(JSON.stringify(AUGMENTS_21)),

    // Check Acc (chỉ dùng dữ liệu thật từ Backend localhost:3000)
    currentAccount: null,
    accBenchmarkRank: "diamond",
    accLoading: false
  };

  // ===================================================================
  // 3. TIỆN ÍCH & TÍNH TOÁN
  // ===================================================================
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg, type = "info") {
    const box = document.getElementById("toastContainer");
    if (!box) return;
    const el = document.createElement("div");
    const cls = {
      info: "border-cyan-400/60 bg-[#0c182e] text-cyan-200",
      success: "border-emerald-400/60 bg-[#0a231e] text-emerald-200",
      warn: "border-amber-400/60 bg-[#261a08] text-amber-200",
      error: "border-rose-400/60 bg-[#2b0b14] text-rose-200"
    };
    el.className = `toast-anim px-3.5 py-2 rounded-lg border text-xs font-semibold shadow-xl ${cls[type] || cls.info}`;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s";
      setTimeout(() => el.remove(), 260);
    }, 2500);
  }

  function getAugmentById(id) {
    if (!id) return null;
    return state.activeAugments.find(a => a.id === id) || AUGMENT_MAP[id] || null;
  }

  function getCompRankStat(comp, rankKey = state.metaRank) {
    const fallback = { tier: comp.tier || "A", avg: comp.avg || 4.2, top4: 54.0, win: 13.0, pick: 0.8 };
    if (!comp.rankStats) return fallback;
    return comp.rankStats[rankKey] || comp.rankStats.all || fallback;
  }

  function computePositionsForIds(champIds) {
    const result = [];
    const used = new Set();
    const sorted = (champIds || []).map(id => CHAMP_MAP[id]).filter(Boolean);
    const assign = (arr, slots) => {
      arr.forEach(ch => {
        for (const [r, c] of slots) {
          const k = `${r}-${c}`;
          if (!used.has(k)) {
            used.add(k);
            result.push({ id: ch.id, r, c });
            return;
          }
        }
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 7; c++) {
            const k = `${r}-${c}`;
            if (!used.has(k)) {
              used.add(k);
              result.push({ id: ch.id, r, c });
              return;
            }
          }
        }
      });
    };
    assign(sorted.filter(c => c.role === "tank"),    [[0, 3], [0, 2], [0, 4], [0, 1], [0, 5], [0, 0], [0, 6]]);
    assign(sorted.filter(c => c.role === "fighter"), [[0, 5], [0, 1], [1, 5], [1, 1], [1, 4], [1, 2]]);
    assign(sorted.filter(c => c.role === "carry"),   [[3, 6], [3, 0], [3, 5], [3, 1], [3, 4], [3, 2]]);
    assign(sorted.filter(c => c.role === "support"), [[2, 5], [2, 1], [3, 4], [3, 2], [3, 3], [2, 3]]);
    return result;
  }

  function getCraftableItems() {
    return COMPLETED_ITEMS.filter(it => {
      const [a, b] = it.recipe;
      return a === b ? (state.bag[a] || 0) >= 2 : ((state.bag[a] || 0) >= 1 && (state.bag[b] || 0) >= 1);
    });
  }

  function computeTraits(customUnitIds = null) {
    const seen = new Set();
    const counts = {};
    const ids = customUnitIds || Object.values(state.board).map(u => u.id);
    ids.forEach(id => {
      if (!seen.has(id)) {
        seen.add(id);
        const ch = CHAMP_MAP[id];
        if (ch && ch.traits) {
          ch.traits.forEach(t => { counts[t] = (counts[t] || 0) + 1; });
        }
      }
    });
    const list = Object.entries(counts).map(([name, count]) => {
      const meta = TRAIT_META[name] || { bp: [2, 4, 6] };
      let activeIdx = -1;
      meta.bp.forEach((b, i) => { if (count >= b) activeIdx = i; });
      let tier = "inactive";
      if (activeIdx >= 0) {
        if (activeIdx === meta.bp.length - 1 && meta.bp.length >= 3) tier = "gold";
        else if (activeIdx === 1) tier = "silver";
        else tier = "bronze";
      }
      const nextBp = meta.bp.find(b => b > count);
      return {
        name,
        count,
        bp: meta.bp,
        tier,
        active: activeIdx >= 0,
        oneAway: nextBp !== undefined && (nextBp - count === 1)
      };
    });
    const rank = { prismatic: 4, gold: 3, silver: 2, bronze: 1, inactive: 0 };
    list.sort((a, b) => (rank[b.tier] - rank[a.tier]) || (b.count - a.count));
    return list;
  }

  function getBestItemsForChamp(champId) {
    const ch = CHAMP_MAP[champId];
    if (!ch) return [];
    let pool = [];
    if (ch.dmg === "tank") pool = ["warmog", "gargoyle", "dclaw", "sunfire", "evenshroud", "bramble", "redemption", "steadfast", "vow", "spark"];
    else if (ch.dmg === "ap") pool = ["blue", "shojin", "jg", "rabadon", "nashor", "morello", "archangel", "statikk", "gunblade", "guard"];
    else if (ch.role === "fighter") pool = ["bt", "titan", "sterak", "eon", "hoj", "ie", "qss", "lw", "guard"];
    else pool = ["guinsoo", "ie", "lw", "redbuff", "gs", "deathblade", "guard", "runaan", "shojin"];

    const coreComp = state.activeMetaComps.find(c => c.coreCarry === champId || c.coreTank === champId);
    const priority = coreComp ? (coreComp.coreCarry === champId ? (coreComp.bisCarry || []) : (coreComp.bisTank || [])) : [];

    const artMatches = ARTIFACTS
      .map(a => ({ art: a, h: a.holders.find(x => x.id === champId) }))
      .filter(x => x.h)
      .sort((a, b) => b.h.tlt - a.h.tlt)
      .slice(0, 2);

    const finalIds = [];
    artMatches.forEach(m => {
      finalIds.push({ id: m.art.id, tlt: m.h.tlt, avg: m.h.avg, delta: m.h.delta, isArtifact: true });
    });

    const merged = [...new Set([...priority, ...pool])];
    const baseTlt = 63.6, baseAvg = 3.68, baseDelta = -0.46;
    for (const itId of merged) {
      if (finalIds.length >= 8) break;
      const hash = (champId.charCodeAt(0) + itId.charCodeAt(0)) % 7;
      finalIds.push({
        id: itId,
        tlt: +(baseTlt - (finalIds.length * 1.15) + hash * 0.08).toFixed(1),
        avg: +(baseAvg + (finalIds.length * 0.07) - hash * 0.01).toFixed(2),
        delta: +(baseDelta + (finalIds.length * 0.06)).toFixed(2),
        isArtifact: false
      });
    }
    return finalIds.sort((a, b) => b.tlt - a.tlt).slice(0, 8);
  }

  function getTop3TrioCombos(champId) {
    if (typeof CHAMP_TOP3_TRIOS !== "undefined" && CHAMP_TOP3_TRIOS[champId]) {
      return CHAMP_TOP3_TRIOS[champId];
    }
    const ch = CHAMP_MAP[champId];
    if (!ch) return [];
    const ranked = getBestItemsForChamp(champId);
    const normals = ranked.filter(x => !x.isArtifact).map(x => x.id);
    const coreComp = state.activeMetaComps.find(c => c.coreCarry === champId || c.coreTank === champId);
    const std1 = coreComp
      ? (coreComp.coreCarry === champId ? [...(coreComp.bisCarry || [])] : [...(coreComp.bisTank || [])])
      : normals.slice(0, 3);

    const bestArtMatch = ARTIFACTS
      .map(a => ({ art: a, h: a.holders.find(x => x.id === champId) }))
      .filter(x => x.h)
      .sort((a, b) => b.h.tlt - a.h.tlt)[0];

    const trios = [];
    if (bestArtMatch) {
      trios.push({
        label: "Bộ Tạo Tác Mạnh Nhất",
        items: [bestArtMatch.art.id, ...bestArtMatch.h.pair],
        tlt: +(bestArtMatch.h.tlt + 1.8).toFixed(1),
        avg: +(bestArtMatch.h.avg - 0.12).toFixed(2),
        delta: +(bestArtMatch.h.delta - 0.14).toFixed(2),
        hasArtifact: true
      });
    }
    trios.push({
      label: "Bộ Chuẩn BiS #1",
      items: std1.slice(0, 3),
      tlt: 65.4,
      avg: 3.58,
      delta: -0.54,
      hasArtifact: false
    });
    const alt2 = [
      std1[0] || normals[0] || "ie",
      std1[1] || normals[1] || "lw",
      normals.find(x => !std1.includes(x)) || normals[3] || "guard"
    ];
    trios.push({
      label: "Bộ Linh Hoạt #2",
      items: alt2,
      tlt: 62.8,
      avg: 3.74,
      delta: -0.39,
      hasArtifact: false
    });
    if (trios.length < 3) {
      trios.push({
        label: "Bộ Xoay Đồ #3",
        items: [std1[0] || normals[0] || "ie", normals[2] || "lw", normals[4] || "gs"],
        tlt: 60.5,
        avg: 3.88,
        delta: -0.27,
        hasArtifact: false
      });
    }
    return trios.sort((a, b) => b.tlt - a.tlt).slice(0, 3);
  }

  function scoreMetaComps() {
    const boardUnits = Object.values(state.board);
    const boardIds = new Set(boardUnits.map(u => u.id));
    const boardTraits = new Set();
    const equipped = new Set();
    boardUnits.forEach(u => {
      const ch = CHAMP_MAP[u.id];
      if (ch && ch.traits) ch.traits.forEach(t => boardTraits.add(t));
      (u.items || []).forEach(it => equipped.add(it));
    });
    const craftableIds = new Set(getCraftableItems().map(i => i.id));
    const selAug = getAugmentById(state.selectedAugmentId);
    const hasBoardOrBag = boardUnits.length > 0 || equipped.size > 0 || craftableIds.size > 0;

    return state.activeMetaComps.map(comp => {
      const rStat = getCompRankStat(comp, state.metaRank);
      const compIds = (comp.units || []).map(u => u.id);
      const matched = compIds.filter(id => boardIds.has(id));
      const unitScore = compIds.length > 0 ? (matched.length / Math.min(compIds.length, 6)) * 42 : 0;
      const coreBonus = (boardIds.has(comp.coreCarry) ? 10 : 0) + (boardIds.has(comp.coreTank) ? 6 : 0);

      const compTraits = new Set();
      compIds.forEach(id => {
        const ch = CHAMP_MAP[id];
        if (ch && ch.traits) ch.traits.forEach(t => compTraits.add(t));
      });
      let traitOverlap = 0;
      compTraits.forEach(t => { if (boardTraits.has(t)) traitOverlap++; });
      const traitScore = Math.min(18, traitOverlap * 4);

      const bisAll = [...(comp.bisCarry || []), ...(comp.bisTank || [])];
      const eqMatch = bisAll.filter(i => equipped.has(i)).length;
      const crMatch = bisAll.filter(i => !equipped.has(i) && craftableIds.has(i)).length;
      const itemScore = Math.min(24, eqMatch * 7 + crMatch * 5);

      const tierBonus = rStat.tier === "S" ? 12 : rStat.tier === "A" ? 7 : 3;
      const avgStrength = Math.max(0, Math.min(18, (4.5 - rStat.avg) * 20));

      const augMatch = !!(selAug && Array.isArray(selAug.recommendedComps) && selAug.recommendedComps.includes(comp.id));
      const augBonus = augMatch ? 24 : 0;

      const rawScore = hasBoardOrBag
        ? (unitScore + coreBonus + traitScore + itemScore + tierBonus * 0.5 + augBonus)
        : (35 + tierBonus + avgStrength + augBonus);

      const score = Math.max(10, Math.min(99, Math.round(rawScore)));
      return { ...comp, rStat, augMatch, score, boardIds };
    }).sort((a, b) => {
      if (state.selectedAugmentId && a.augMatch !== b.augMatch) return a.augMatch ? -1 : 1;
      if (b.score !== a.score) return b.score - a.score;
      return a.rStat.avg - b.rStat.avg;
    });
  }

  function calculateRollDP(level, tier, gold, needed, takenTarget) {
    const rolls = Math.floor(Math.max(0, gold) / 2);
    const slots = rolls * 5;
    const tierPercent = (SHOP_ODDS[level] && SHOP_ODDS[level][tier - 1]) || 0;
    const tierProb = tierPercent / 100;
    const cfg = POOL_CONFIG[tier] || POOL_CONFIG[4];
    const totalPool = cfg.copies * cfg.champs;
    const remTarget = Math.max(0, cfg.copies - takenTarget);
    const remTotal = Math.max(remTarget, totalPool - takenTarget - Math.min(totalPool - cfg.copies, level * 5));
    if (tierProb <= 0 || remTarget < needed || slots === 0) {
      return { prob: 0, expectedGold: "Không thể", tierPercent, rolls };
    }
    let dp = new Array(needed + 1).fill(0);
    dp[0] = 1;
    for (let s = 0; s < slots; s++) {
      const next = new Array(needed + 1).fill(0);
      for (let k = 0; k <= needed; k++) {
        if (dp[k] === 0) continue;
        if (k === needed) { next[k] += dp[k]; continue; }
        const pHit = tierProb * ((remTarget - k) / Math.max(1, remTotal - k));
        next[k] += dp[k] * (1 - pHit);
        next[k + 1] += dp[k] * pHit;
      }
      dp = next;
    }
    let expSlots = 0;
    for (let k = 0; k < needed; k++) {
      expSlots += 1 / (tierProb * ((remTarget - k) / Math.max(1, remTotal - k)));
    }
    return {
      prob: Math.min(99.9, dp[needed] * 100),
      expectedGold: `~${Math.ceil(expSlots / 5) * 2} vàng`,
      tierPercent,
      rolls
    };
  }

  // ===================================================================
  // 4. POPUP ĐIỀU KIỆN MỞ KHÓA TƯỚNG & POPUP THÔNG SỐ TRANG BỊ
  // ===================================================================
  function openUnlockModal(champId) {
    const ch = CHAMP_MAP[champId];
    const modal = document.getElementById("unlockChampModal");
    if (!ch || !modal) return;

    document.getElementById("ulPortraitWrap").className = `w-14 h-14 rounded-xl p-[2.5px] flex-shrink-0 tier-${ch.cost}`;
    const img = document.getElementById("ulPortrait");
    img.src = getChampImgUrl(ch);
    img.onerror = () => handleChampImgError(img, ch.id);

    document.getElementById("ulName").textContent = ch.name;
    const costBadge = document.getElementById("ulCostBadge");
    costBadge.textContent = `${ch.cost} Vàng`;
    costBadge.className = `text-[10px] font-black px-1.5 py-0.5 rounded cost-pill-${ch.cost}`;
    document.getElementById("ulTraits").textContent = ch.traits.join(" · ");

    document.getElementById("ulConditionText").textContent = ch.unlockCondition
      || "Hoàn thành điều kiện kích hoạt Tộc/Hệ hoặc đạt mốc Cấp yêu cầu trong trận để mở khóa tướng này trong Cửa Hàng.";

    const topTrio = getTop3TrioCombos(ch.id)[0];
    const trioNames = topTrio
      ? topTrio.items.map(id => (ITEM_MAP[id] ? ITEM_MAP[id].name : id)).join(" + ")
      : "Tùy chỉnh theo trang bị hiện có";
    document.getElementById("ulTrioHint").innerHTML = `🏆 <strong>Bộ đồ TLT cao nhất sau khi mở khóa:</strong> ${escapeHtml(trioNames)}`;

    document.getElementById("btnUnlockPlaceChamp").onclick = () => {
      autoPlaceChamp(ch.id);
      modal.classList.add("hidden");
    };
    document.getElementById("btnUnlockInspectChamp").onclick = () => {
      state.selectedHex = null;
      state.inspectChampId = ch.id;
      modal.classList.add("hidden");
      renderInspector();
      const inspEl = document.getElementById("champInspector");
      if (inspEl) inspEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    modal.classList.remove("hidden");
  }

  function openItemModal(itemId) {
    const it = ITEM_MAP[itemId] || COMP_MAP[itemId];
    if (!it) return;
    const img = document.getElementById("imImg");
    img.src = getItemImgUrl(it);
    img.onerror = () => handleItemImgError(img, it.id);

    const badge = document.getElementById("imTypeBadge");
    if (it.isArtifact) {
      badge.textContent = "⚡ Trang Bị Tạo Tác";
      badge.className = "text-[9.5px] font-black uppercase px-1.5 py-0.5 rounded bg-orange-500/25 text-orange-300 border border-orange-400/50";
    } else if (it.isComponent) {
      badge.textContent = "🧩 Mảnh Trang Bị";
      badge.className = "text-[9.5px] font-black uppercase px-1.5 py-0.5 rounded bg-slate-700 text-slate-200";
    } else {
      badge.textContent = "⚔️ Trang Bị Hoàn Chỉnh";
      badge.className = "text-[9.5px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/45";
    }

    document.getElementById("imName").textContent = it.name;
    document.getElementById("imEnName").textContent = it.enName || "";

    const recBox = document.getElementById("imRecipeBox");
    if (it.recipe) {
      recBox.classList.remove("hidden");
      const c1 = COMP_MAP[it.recipe[0]];
      const c2 = COMP_MAP[it.recipe[1]];
      document.getElementById("imRecipeRow").innerHTML = `
        <div class="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#060e1f] border border-slate-700 text-xs">
          <img src="${getItemImgUrl(c1)}" class="w-5 h-5 rounded" onerror="handleItemImgError(this,'${c1.id}')" />
          <span>${escapeHtml(c1.name)}</span>
        </div>
        <span class="text-amber-400 font-black">+</span>
        <div class="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#060e1f] border border-slate-700 text-xs">
          <img src="${getItemImgUrl(c2)}" class="w-5 h-5 rounded" onerror="handleItemImgError(this,'${c2.id}')" />
          <span>${escapeHtml(c2.name)}</span>
        </div>
      `;
    } else {
      recBox.classList.add("hidden");
    }

    document.getElementById("imStats").innerHTML = (it.stats || []).map(s =>
      `<span class="text-[11px] font-bold px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-200 border border-cyan-500/35">${escapeHtml(s)}</span>`
    ).join("");
    document.getElementById("imDesc").textContent = it.desc || "";

    const actBox = document.getElementById("imActions");
    actBox.innerHTML = "";
    if (!it.isComponent && state.selectedHex && state.board[state.selectedHex]) {
      const ch = CHAMP_MAP[state.board[state.selectedHex].id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flex-1 py-2 rounded-lg text-xs font-extrabold bg-amber-500 text-slate-950 hover:bg-amber-400 transition";
      btn.textContent = `⚡ Lắp vào ${ch.name} trên sàn`;
      btn.addEventListener("click", () => {
        equipItem(state.selectedHex, it.id, false);
        document.getElementById("itemModal").classList.add("hidden");
      });
      actBox.appendChild(btn);
    }
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "px-4 py-2 rounded-lg text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 transition";
    closeBtn.textContent = "Đóng";
    closeBtn.addEventListener("click", () => document.getElementById("itemModal").classList.add("hidden"));
    actBox.appendChild(closeBtn);

    document.getElementById("itemModal").classList.remove("hidden");
  }

  // ===================================================================
  // 5. CHUYỂN TAB LỚN CỘT TRÁI: [🛡️ TƯỚNG] & [⚔️ ĐỒ]
  // ===================================================================
  function setLeftMajorTab(tabName) {
    state.leftMajorTab = tabName === "items" ? "items" : "champs";
    const isChamps = state.leftMajorTab === "champs";
    document.getElementById("leftTabChamps").classList.toggle("active", isChamps);
    document.getElementById("leftTabItems").classList.toggle("active", !isChamps);
    document.getElementById("leftPanelChamps").classList.toggle("hidden", !isChamps);
    document.getElementById("leftPanelItems").classList.toggle("hidden", isChamps);
  }

  // ===================================================================
  // 6. LÕI CÔNG NGHỆ 2-1
  // ===================================================================
  function renderAugment21Bar() {
    const sel = document.getElementById("augment21Select");
    const filtered = state.activeAugments.filter(a => state.augTierFilter === "all" || a.tier === state.augTierFilter);
    const tierOrder = { silver: 1, gold: 2, prismatic: 3 };
    filtered.sort((a, b) => (tierOrder[a.tier] || 0) - (tierOrder[b.tier] || 0));

    sel.innerHTML = `<option value="">-- Chưa chọn Lõi Công Nghệ 2-1 (${filtered.length} Lõi) --</option>` +
      filtered.map(a => {
        const prefix = a.tier === "silver" ? "[Bạc]" : a.tier === "gold" ? "[Vàng]" : "[Kim Cương]";
        return `<option value="${a.id}">${prefix} ${escapeHtml(a.name)} — ${escapeHtml(a.playstyleTag || "")}</option>`;
      }).join("");

    if (state.selectedAugmentId && !filtered.some(a => a.id === state.selectedAugmentId)) {
      const cur = getAugmentById(state.selectedAugmentId);
      if (cur) {
        const opt = document.createElement("option");
        opt.value = cur.id;
        opt.textContent = `[${cur.tierLabel || cur.tier}] ${cur.name}`;
        sel.appendChild(opt);
      }
    }
    sel.value = state.selectedAugmentId || "";

    document.querySelectorAll("#augTierQuickFilter .aug-tier-pill, #augmentModalTierFilter .aug-tier-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.augTier === state.augTierFilter);
    });

    const summary = document.getElementById("augment21Summary");
    const clearBtn = document.getElementById("btnClearAugment21");
    const aug = getAugmentById(state.selectedAugmentId);

    if (aug) {
      summary.classList.remove("hidden");
      clearBtn.classList.remove("hidden");
      const badge = document.getElementById("augSelTierBadge");
      badge.textContent = (aug.tierLabel || aug.tier).toUpperCase();
      badge.className = `aug-badge aug-${aug.tier}`;
      document.getElementById("augSelName").textContent = aug.name;
      document.getElementById("augSelEffect").textContent = aug.effect;
      document.getElementById("augSelHint").textContent = aug.hint || aug.playstyleTag || "";
    } else {
      summary.classList.add("hidden");
      clearBtn.classList.add("hidden");
    }
  }

  function renderAugmentModalGrid() {
    const grid = document.getElementById("augmentModalGrid");
    if (!grid) return;
    const q = state.augModalSearch.trim().toLowerCase();
    const list = state.activeAugments.filter(a => {
      if (state.augTierFilter !== "all" && a.tier !== state.augTierFilter) return false;
      if (q && !a.name.toLowerCase().includes(q) && !a.effect.toLowerCase().includes(q) && !(a.playstyleTag || "").toLowerCase().includes(q)) return false;
      return true;
    });

    if (list.length === 0) {
      grid.innerHTML = `<div class="col-span-full text-center text-xs text-slate-400 py-8">Không tìm thấy Lõi Công Nghệ phù hợp.</div>`;
      return;
    }

    grid.innerHTML = list.map(a => {
      const selected = state.selectedAugmentId === a.id;
      const compNames = (a.recommendedComps || [])
        .map(cid => {
          const c = state.activeMetaComps.find(m => m.id === cid);
          return c ? c.name : null;
        })
        .filter(Boolean)
        .slice(0, 3);

      return `
        <div data-pick-aug="${a.id}" class="aug-card cursor-pointer rounded-xl p-3 bg-[#060e1f] border ${selected ? "border-amber-400 ring-1 ring-amber-400/60" : "border-slate-700/80 hover:border-purple-400/80"} transition flex flex-col justify-between gap-2">
          <div>
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="aug-badge aug-${a.tier}">${escapeHtml(a.tierLabel || a.tier)}</span>
              <span class="text-[10px] font-bold text-cyan-300">${escapeHtml(a.playstyleTag || "")}</span>
            </div>
            <h3 class="text-xs font-black text-[#f0e6d2] mb-1">${escapeHtml(a.name)}</h3>
            <p class="text-[11px] text-slate-300 leading-snug">${escapeHtml(a.effect)}</p>
          </div>
          <div class="pt-2 border-t border-slate-800/80">
            <div class="text-[10px] text-amber-300 font-semibold mb-1">💡 ${escapeHtml(a.hint || "")}</div>
            ${compNames.length ? `<div class="flex flex-wrap gap-1">${compNames.map(n => `<span class="text-[9.5px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-200 border border-purple-500/35">${escapeHtml(n)}</span>`).join("")}</div>` : ""}
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".aug-card").forEach(card => {
      card.addEventListener("click", () => {
        state.selectedAugmentId = card.dataset.pickAug;
        const aug = getAugmentById(state.selectedAugmentId);
        document.getElementById("augmentModal").classList.add("hidden");
        showToast(`✨ Đã chọn Lõi 2-1: ${aug ? aug.name : ""}! Đã cập nhật bài Meta phù hợp.`, "success");
        renderAugment21Bar();
        renderMetaAndDeff();
      });
    });
  }

  // ===================================================================
  // 7. SÀN ĐẤU 4×7, SOI TƯỚNG, TỘC/HỆ, KHO TƯỚNG & KHO ĐỒ
  // ===================================================================
  function renderHexBoard() {
    const boardEl = document.getElementById("hexBoard");
    boardEl.innerHTML = "";
    const hasGhost = Object.keys(state.ghostMap).length > 0;

    for (let r = 0; r < 4; r++) {
      const rowEl = document.createElement("div");
      rowEl.className = `hex-row ${r % 2 === 1 ? "odd-row" : ""}`;

      for (let c = 0; c < 7; c++) {
        const key = `${r}-${c}`;
        const unit = state.board[key];
        const ghostId = !unit ? state.ghostMap[key] : null;
        const ch = unit ? CHAMP_MAP[unit.id] : null;

        const cell = document.createElement("div");
        cell.className = `hex-cell ${r < 2 ? "front-row" : "back-row"} ${state.selectedHex === key ? "selected-hex" : ""} ${ghostId ? "ghost-hex" : ""} ${ch ? "hex-glow-" + ch.cost : ""}`;

        const frame = document.createElement("div");
        frame.className = `hex-frame ${ch ? "tier-" + ch.cost : ""}`;

        const inner = document.createElement("div");
        inner.className = "hex-inner";

        if (unit && ch) {
          cell.draggable = true;
          inner.innerHTML = `
            <img class="hex-portrait" src="${getChampImgUrl(ch)}" alt="${escapeHtml(ch.name)}" onerror="handleChampImgError(this,'${ch.id}')" />
            <div class="hex-name-overlay">${escapeHtml(ch.name)}</div>
          `;
          const starBadge = document.createElement("div");
          starBadge.className = `hex-star-badge star-${unit.star}`;
          starBadge.textContent = "★".repeat(unit.star);
          cell.appendChild(starBadge);

          const costBadge = document.createElement("span");
          costBadge.className = `hex-cost-mini cost-pill-${ch.cost}`;
          costBadge.textContent = `${ch.cost}g`;
          cell.appendChild(costBadge);

          if (ch.locked) {
            const lockBtn = document.createElement("button");
            lockBtn.type = "button";
            lockBtn.className = "champ-lock-badge hex-lock-badge";
            lockBtn.title = "Tướng bị khóa — Click hoặc Chuột phải xem điều kiện mở khóa";
            lockBtn.textContent = "🔒";
            lockBtn.addEventListener("click", e => { e.stopPropagation(); openUnlockModal(ch.id); });
            lockBtn.addEventListener("contextmenu", e => { e.preventDefault(); e.stopPropagation(); openUnlockModal(ch.id); });
            cell.appendChild(lockBtn);
          }

          if (unit.items && unit.items.length > 0) {
            const itemsRow = document.createElement("div");
            itemsRow.className = "hex-items-row";
            unit.items.forEach(itId => {
              const it = ITEM_MAP[itId];
              if (!it) return;
              const img = document.createElement("img");
              img.className = `hex-item-img ${it.isArtifact ? "artifact-border" : ""}`;
              img.src = getItemImgUrl(it);
              img.alt = it.name;
              img.onerror = () => handleItemImgError(img, it.id);
              itemsRow.appendChild(img);
            });
            cell.appendChild(itemsRow);
          }
        } else if (ghostId && CHAMP_MAP[ghostId]) {
          const gch = CHAMP_MAP[ghostId];
          inner.innerHTML = `
            <img class="hex-portrait" src="${getChampImgUrl(gch)}" alt="${escapeHtml(gch.name)}" onerror="handleChampImgError(this,'${gch.id}')" />
            <div class="hex-name-overlay text-cyan-200">${escapeHtml(gch.name)}</div>
          `;
          const gTag = document.createElement("div");
          gTag.className = "ghost-tag";
          gTag.textContent = gch.locked ? "🔒 BÓNG" : "BÓNG";
          cell.appendChild(gTag);
        } else {
          inner.innerHTML = `<span class="text-[9px] text-slate-600 font-semibold">${r + 1}-${c + 1}</span>`;
        }

        frame.appendChild(inner);
        cell.appendChild(frame);

        cell.addEventListener("click", () => {
          if (unit) {
            state.selectedHex = key;
            state.inspectChampId = null;
            renderAll();
          } else if (ghostId) {
            state.board[key] = { id: ghostId, star: 1, items: [] };
            state.selectedHex = key;
            state.inspectChampId = null;
            showToast(`Đã đặt ${CHAMP_MAP[ghostId].name} theo Bóng Form!`, "success");
            renderAll();
          }
        });

        cell.addEventListener("contextmenu", e => {
          e.preventDefault();
          if (state.board[key]) {
            const removedName = CHAMP_MAP[state.board[key].id] ? CHAMP_MAP[state.board[key].id].name : "tướng";
            delete state.board[key];
            if (state.selectedHex === key) state.selectedHex = null;
            showToast(`Đã gỡ ${removedName} khỏi sàn.`, "info");
            renderAll();
          } else if (ghostId && CHAMP_MAP[ghostId] && CHAMP_MAP[ghostId].locked) {
            openUnlockModal(ghostId);
          }
        });

        cell.addEventListener("dragstart", e => {
          if (!unit) return;
          e.dataTransfer.setData("text/plain", JSON.stringify({ type: "board", fromKey: key }));
        });
        cell.addEventListener("dragover", e => { e.preventDefault(); cell.classList.add("drag-over"); });
        cell.addEventListener("dragleave", () => cell.classList.remove("drag-over"));
        cell.addEventListener("drop", e => {
          e.preventDefault();
          cell.classList.remove("drag-over");
          try {
            const p = JSON.parse(e.dataTransfer.getData("text/plain"));
            if (p.type === "pool") {
              state.board[key] = { id: p.champId, star: 1, items: [] };
              state.selectedHex = key;
              state.inspectChampId = null;
              renderAll();
            } else if (p.type === "board" && p.fromKey !== key) {
              const tmp = state.board[key];
              state.board[key] = state.board[p.fromKey];
              if (tmp) state.board[p.fromKey] = tmp;
              else delete state.board[p.fromKey];
              state.selectedHex = key;
              renderAll();
            } else if (p.type === "item") {
              if (!state.board[key]) {
                showToast("Hãy kéo trang bị vào ô đã có tướng!", "warn");
                return;
              }
              equipItem(key, p.itemId, p.consumeBag);
            }
          } catch (_) {}
        });

        rowEl.appendChild(cell);
      }
      boardEl.appendChild(rowEl);
    }

    const count = Object.keys(state.board).length;
    const capEl = document.getElementById("unitCapBadge");
    capEl.textContent = `${count} / ${state.level} tướng`;
    capEl.className = `text-xs font-bold px-2 py-0.5 rounded-md border ${
      count > state.level ? "bg-rose-500/20 border-rose-500/50 text-rose-300" : "bg-slate-800 border-amber-500/40 text-amber-300"
    }`;

    document.getElementById("ghostBanner").classList.toggle("hidden", !hasGhost);
    document.getElementById("btnDisableGhost").classList.toggle("hidden", !hasGhost);
    if (hasGhost) document.getElementById("ghostTitle").textContent = state.ghostTitle;

    renderInspector();
  }

  function renderInspector() {
    const box = document.getElementById("champInspector");
    const unit = state.selectedHex ? state.board[state.selectedHex] : null;
    const champId = unit ? unit.id : state.inspectChampId;
    if (!champId || !CHAMP_MAP[champId]) {
      box.classList.add("hidden");
      return;
    }
    box.classList.remove("hidden");
    const ch = CHAMP_MAP[champId];

    document.getElementById("inspPortraitWrap").className = `w-12 h-12 rounded-lg p-[2.5px] flex-shrink-0 tier-${ch.cost}`;
    const img = document.getElementById("inspPortrait");
    img.src = getChampImgUrl(ch);
    img.onerror = () => handleChampImgError(img, ch.id);

    const nameEl = document.getElementById("inspName");
    nameEl.innerHTML = ch.locked
      ? `${escapeHtml(ch.name)} <button id="inspUnlockBtn" type="button" class="ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/50 hover:bg-amber-500/35 align-middle" title="Xem điều kiện mở khóa">🔒 Mở khóa?</button>`
      : escapeHtml(ch.name);

    const unlockBtn = document.getElementById("inspUnlockBtn");
    if (unlockBtn) unlockBtn.addEventListener("click", () => openUnlockModal(ch.id));

    document.getElementById("inspTrioChampName").textContent = ch.name;
    const costBadge = document.getElementById("inspCostBadge");
    costBadge.textContent = `${ch.cost} Vàng`;
    costBadge.className = `text-[10px] font-black px-1.5 py-0.5 rounded cost-pill-${ch.cost}`;
    document.getElementById("inspTraits").textContent = ch.traits.join(" · ");

    document.getElementById("inspStarRow").classList.toggle("hidden", !unit);
    document.getElementById("inspQuickBis").classList.toggle("hidden", !unit);
    const removeBtn = document.getElementById("inspRemove");
    removeBtn.textContent = unit ? "Gỡ tướng" : "+ Đặt lên sàn";
    removeBtn.className = unit
      ? "px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/35 transition"
      : "px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/35 transition";

    if (unit) {
      document.querySelectorAll(".insp-star").forEach(btn => {
        const s = parseInt(btn.dataset.star, 10);
        btn.className = `insp-star px-2 py-0.5 rounded text-[11px] font-bold border transition ${
          unit.star === s ? "bg-amber-500 text-slate-950 border-amber-400" : "bg-slate-800 text-slate-300 border-slate-600 hover:border-amber-400"
        }`;
      });
    }

    const itemsBox = document.getElementById("inspEquippedItems");
    itemsBox.innerHTML = "";
    if (unit) {
      for (let i = 0; i < 3; i++) {
        const itId = unit.items[i];
        const wrap = document.createElement("div");
        wrap.className = "relative";
        if (itId && ITEM_MAP[itId]) {
          const it = ITEM_MAP[itId];
          wrap.innerHTML = `
            <img src="${getItemImgUrl(it)}" class="w-8 h-8 rounded-md object-cover cursor-pointer ${it.isArtifact ? "border-2 border-amber-400" : "border border-amber-500/70"}" title="Click xem thông số ${escapeHtml(it.name)}" onerror="handleItemImgError(this,'${it.id}')" />
            <button type="button" class="rm-eq absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center hover:bg-rose-500" title="Gỡ món này">×</button>
          `;
          wrap.querySelector("img").addEventListener("click", () => openItemModal(it.id));
          wrap.querySelector(".rm-eq").addEventListener("click", () => {
            unit.items.splice(i, 1);
            renderAll();
          });
        } else {
          wrap.innerHTML = `<div class="w-8 h-8 rounded-md bg-slate-900 border border-dashed border-slate-600 text-slate-500 text-xs flex items-center justify-center">+</div>`;
        }
        itemsBox.appendChild(wrap);
      }
    }

    // TOP 3 BỘ 3 TRANG BỊ TLT CAO NHẤT
    const trios = getTop3TrioCombos(champId);
    const trioList = document.getElementById("inspTrioList");
    trioList.innerHTML = trios.map((tr, idx) => {
      const imgs = tr.items.map(itId => {
        const it = ITEM_MAP[itId];
        if (!it) return "";
        return `<img data-info-item="${it.id}" src="${getItemImgUrl(it)}" title="${escapeHtml(it.name)} (Click xem thông số)" class="info-item-click w-8 h-8 rounded-md object-cover cursor-pointer hover:scale-105 transition ${it.isArtifact ? "border-2 border-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.7)]" : "border border-amber-500/70"}" onerror="handleItemImgError(this,'${it.id}')" />`;
      }).join('<span class="text-slate-600 text-[10px] font-bold">+</span>');

      return `
        <div class="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-[#0c182e] border ${tr.hasArtifact ? "border-orange-500/50" : "border-slate-700/80"} hover:border-amber-400/70 transition">
          <div class="flex items-center gap-2">
            <span class="text-xs font-black w-5 text-center ${idx === 0 ? "text-amber-300" : "text-slate-400"}">#${idx + 1}</span>
            <div class="flex items-center gap-1">${imgs}</div>
            <div class="ml-1">
              <div class="text-[10.5px] font-bold text-slate-200">${escapeHtml(tr.label)}</div>
              <div class="text-[10px] text-slate-400">TLT <strong class="text-cyan-300">${tr.tlt}%</strong> • Avg <strong class="text-slate-200">#${tr.avg}</strong> • Δ <strong class="text-emerald-400">${tr.delta}</strong></div>
            </div>
          </div>
          <button type="button" data-equip-trio="${tr.items.join(",")}" class="btn-equip-trio px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/45 hover:bg-amber-500/35 transition">
            ⚡ Lắp bộ 3 này
          </button>
        </div>
      `;
    }).join("");

    trioList.querySelectorAll(".info-item-click").forEach(el => {
      el.addEventListener("click", () => openItemModal(el.dataset.infoItem));
    });
    trioList.querySelectorAll(".btn-equip-trio").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!state.selectedHex || !state.board[state.selectedHex]) autoPlaceChamp(champId);
        if (state.selectedHex && state.board[state.selectedHex]) {
          state.board[state.selectedHex].items = btn.dataset.equipTrio.split(",");
          showToast(`Đã lắp bộ 3 trang bị TLT cao nhất cho ${ch.name}!`, "success");
          renderAll();
        }
      });
    });

    // XẾP HẠNG TRANG BỊ ĐƠN LẺ
    const bestItems = getBestItemsForChamp(champId);
    const grid = document.getElementById("inspBestItemsGrid");
    grid.innerHTML = bestItems.map((row, idx) => {
      const it = ITEM_MAP[row.id];
      if (!it) return "";
      return `
        <div data-bis-item="${it.id}" class="bis-rank-card cursor-pointer flex items-center justify-between gap-2 p-1.5 rounded-lg bg-[#0c182e] border ${row.isArtifact ? "border-orange-500/45" : "border-slate-700/80"} hover:border-cyan-400 transition">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="text-[10px] font-black w-4 text-center ${idx < 3 ? "text-amber-300" : "text-slate-500"}">#${idx + 1}</span>
            <img src="${getItemImgUrl(it)}" class="w-7 h-7 rounded object-cover flex-shrink-0 ${row.isArtifact ? "border-2 border-amber-400" : "border border-amber-500/60"}" onerror="handleItemImgError(this,'${it.id}')" />
            <div class="min-w-0">
              <div class="text-[11px] font-bold text-slate-100 truncate">${escapeHtml(it.name)}</div>
              <div class="text-[9.5px] text-slate-400">Avg #${row.avg} • Δ <span class="text-emerald-400">${row.delta}</span></div>
            </div>
          </div>
          <div class="flex items-center gap-1.5 flex-shrink-0">
            <div class="text-xs font-black text-cyan-300">${row.tlt}%</div>
            <button type="button" data-info-item="${it.id}" class="btn-item-info w-5 h-5 rounded bg-slate-800 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 text-[10px] font-bold border border-cyan-500/40" title="Xem thông số">ⓘ</button>
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".btn-item-info").forEach(b => {
      b.addEventListener("click", e => { e.stopPropagation(); openItemModal(b.dataset.infoItem); });
    });
    grid.querySelectorAll(".bis-rank-card").forEach(card => {
      card.addEventListener("click", () => {
        if (!state.selectedHex || !state.board[state.selectedHex]) autoPlaceChamp(champId);
        if (state.selectedHex && state.board[state.selectedHex]) equipItem(state.selectedHex, card.dataset.bisItem, false);
      });
    });
  }

  function renderSynergies() {
    const list = computeTraits();
    document.getElementById("activeTraitsCount").textContent = `${list.filter(t => t.active).length} kích hoạt`;
    const el = document.getElementById("synergyList");
    if (list.length === 0) {
      el.innerHTML = `<div class="text-xs text-slate-400 w-full text-center py-2">Xếp tướng từ tab [🛡️ Tướng] bên trái lên sàn để kích hoạt Tộc / Hệ</div>`;
      return;
    }
    el.innerHTML = list.map(t => {
      const bps = t.bp.map(b => `<span class="${t.count >= b ? "text-amber-300 font-bold" : "text-slate-500"}">${b}</span>`).join('<span class="text-slate-600">/</span>');
      return `
        <div class="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border trait-${t.tier}">
          <span class="text-xs font-bold">${escapeHtml(t.name)}${t.oneAway ? ' <span class="text-[9px] px-1 rounded bg-cyan-500/20 text-cyan-300">+1</span>' : ''}</span>
          <span class="px-1.5 py-0.5 rounded bg-black/40 text-[11px] font-black">${t.count}</span>
          <span class="text-[10.5px]">${bps}</span>
        </div>
      `;
    }).join("");
  }

  function renderChampPool() {
    const grid = document.getElementById("champPoolGrid");
    const q = state.champSearch.trim().toLowerCase();
    const filtered = CHAMPIONS.filter(ch => {
      if (state.costFilter !== "all" && ch.cost !== parseInt(state.costFilter, 10)) return false;
      if (state.traitFilter !== "all" && !ch.traits.includes(state.traitFilter)) return false;
      if (q && !ch.name.toLowerCase().includes(q) && !ch.traits.some(t => t.toLowerCase().includes(q))) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="col-span-3 text-center text-xs text-slate-400 py-8">Không có tướng phù hợp bộ lọc.</div>`;
      return;
    }

    grid.innerHTML = filtered.map(ch => `
      <div draggable="true" data-champ="${ch.id}" class="pool-card ${ch.locked ? "is-locked" : ""} relative cursor-pointer rounded-lg p-[2.5px] tier-${ch.cost} hover:scale-[1.03] transition" title="${ch.locked ? escapeHtml(ch.name) + " (Bị khóa — Chuột phải xem điều kiện mở khóa)" : escapeHtml(ch.name)}">
        <div class="locked-veil bg-[#081224] rounded-[6px] overflow-hidden">
          <div class="relative h-14 w-full overflow-hidden">
            <img src="${getChampImgUrl(ch)}" alt="${escapeHtml(ch.name)}" class="w-full h-full object-cover object-top" onerror="handleChampImgError(this,'${ch.id}')" />
            <span class="absolute top-1 left-1 text-[9px] font-black px-1 rounded cost-pill-${ch.cost} shadow">${ch.cost}g</span>
            ${ch.locked ? `<button type="button" data-unlock="${ch.id}" class="btn-lock-roster champ-lock-badge top-1 right-6 w-4 h-4 text-[8.5px]" title="Tướng bị khóa — Click hoặc Chuột phải xem điều kiện mở khóa">🔒</button>` : ""}
            <button type="button" data-inspect="${ch.id}" class="btn-inspect-roster absolute top-1 right-1 w-4 h-4 rounded bg-black/85 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 text-[9px] flex items-center justify-center border border-cyan-500/40" title="Soi Top 3 bộ đồ TLT của ${escapeHtml(ch.name)}">🔍</button>
            <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/55 to-transparent px-1 pt-2 pb-0.5">
              <div class="text-[9.5px] font-extrabold text-white truncate">${escapeHtml(ch.name)}</div>
            </div>
          </div>
          <div class="px-1 py-0.5 text-[8px] text-slate-300 truncate bg-[#060e1f]">${escapeHtml(ch.traits.join(" · "))}</div>
        </div>
      </div>
    `).join("");

    grid.querySelectorAll(".btn-lock-roster").forEach(btn => {
      btn.addEventListener("click", e => { e.stopPropagation(); openUnlockModal(btn.dataset.unlock); });
      btn.addEventListener("contextmenu", e => { e.preventDefault(); e.stopPropagation(); openUnlockModal(btn.dataset.unlock); });
    });

    grid.querySelectorAll(".btn-inspect-roster").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        state.selectedHex = null;
        state.inspectChampId = btn.dataset.inspect;
        renderInspector();
        document.getElementById("champInspector").scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    grid.querySelectorAll(".pool-card").forEach(card => {
      const champId = card.dataset.champ;
      const ch = CHAMP_MAP[champId];
      card.addEventListener("click", () => autoPlaceChamp(champId));
      card.addEventListener("contextmenu", e => {
        if (ch && ch.locked) {
          e.preventDefault();
          openUnlockModal(champId);
        }
      });
      card.addEventListener("dragstart", e => {
        e.dataTransfer.setData("text/plain", JSON.stringify({ type: "pool", champId }));
      });
    });
  }

  function renderItemBag() {
    const grid = document.getElementById("componentGrid");
    grid.innerHTML = COMPONENTS.map(c => {
      const qty = state.bag[c.id] || 0;
      return `
        <div data-comp="${c.id}" class="comp-tile relative cursor-pointer rounded-lg p-1 bg-[#060e1f] border ${qty > 0 ? "border-amber-400" : "border-slate-700/80 opacity-80"} hover:opacity-100 transition flex flex-col items-center" title="${escapeHtml(c.name)} (Trái: +1, Phải: -1)">
          <img src="${getItemImgUrl(c)}" alt="${escapeHtml(c.name)}" class="w-9 h-9 rounded object-cover" onerror="handleItemImgError(this,'${c.id}')" />
          <span class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center ${qty > 0 ? "bg-cyan-400 text-slate-950" : "bg-slate-800 text-slate-400 border border-slate-600"}">${qty}</span>
          <button type="button" data-info-item="${c.id}" class="comp-info absolute -bottom-1 -left-1 w-4 h-4 rounded-full bg-slate-900 border border-cyan-500/50 text-cyan-300 text-[8px] font-bold flex items-center justify-center hover:bg-cyan-500 hover:text-slate-950" title="Xem thông số">ⓘ</button>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".comp-info").forEach(b => {
      b.addEventListener("click", e => { e.stopPropagation(); openItemModal(b.dataset.infoItem); });
    });
    grid.querySelectorAll(".comp-tile").forEach(tile => {
      tile.addEventListener("click", () => { state.bag[tile.dataset.comp] = (state.bag[tile.dataset.comp] || 0) + 1; renderAll(); });
      tile.addEventListener("contextmenu", e => { e.preventDefault(); state.bag[tile.dataset.comp] = Math.max(0, (state.bag[tile.dataset.comp] || 0) - 1); renderAll(); });
    });

    const craftable = getCraftableItems();
    document.getElementById("craftableCount").textContent = `${craftable.length} món`;
    const listEl = document.getElementById("craftableList");
    if (craftable.length === 0) {
      listEl.innerHTML = `<div class="text-[11px] text-slate-500 text-center py-2">Click thêm mảnh đồ ở trên để xem đồ ghép được ngay.</div>`;
    } else {
      listEl.innerHTML = craftable.map(it => `
        <div draggable="true" data-item="${it.id}" class="craft-row cursor-pointer flex items-center justify-between gap-2 p-1.5 rounded-lg bg-[#060e1f] border border-cyan-500/35 hover:border-amber-400 transition">
          <div class="flex items-center gap-2 min-w-0">
            <img src="${getItemImgUrl(it)}" class="w-7 h-7 rounded border border-amber-500/60 object-cover flex-shrink-0" onerror="handleItemImgError(this,'${it.id}')" />
            <div class="min-w-0">
              <div class="text-[11px] font-bold text-slate-100 truncate">${escapeHtml(it.name)}</div>
              <div class="text-[9px] text-cyan-300 truncate">${escapeHtml((it.stats || []).join(" · "))}</div>
            </div>
          </div>
          <button type="button" data-info-item="${it.id}" class="craft-info w-5 h-5 rounded bg-slate-800 text-cyan-300 text-[10px] border border-cyan-500/40 flex-shrink-0">ⓘ</button>
        </div>
      `).join("");
      listEl.querySelectorAll(".craft-info").forEach(b => {
        b.addEventListener("click", e => { e.stopPropagation(); openItemModal(b.dataset.infoItem); });
      });
      listEl.querySelectorAll(".craft-row").forEach(row => {
        row.addEventListener("click", () => {
          if (!state.selectedHex || !state.board[state.selectedHex]) { openItemModal(row.dataset.item); return; }
          equipItem(state.selectedHex, row.dataset.item, true);
        });
        row.addEventListener("dragstart", e => {
          e.dataTransfer.setData("text/plain", JSON.stringify({ type: "item", itemId: row.dataset.item, consumeBag: true }));
        });
      });
    }

    const allGrid = document.getElementById("allCompletedItemsGrid");
    const q = state.itemSearch.trim().toLowerCase();
    allGrid.innerHTML = COMPLETED_ITEMS
      .filter(it => !q || it.name.toLowerCase().includes(q) || (it.enName || "").toLowerCase().includes(q))
      .map(it => `
        <div draggable="true" data-item="${it.id}" class="all-item-tile cursor-pointer rounded-lg p-1 bg-[#060e1f] border border-slate-700 hover:border-amber-400 transition flex flex-col items-center" title="${escapeHtml(it.name)} — Click xem thông số hoặc kéo thả vào tướng">
          <img src="${getItemImgUrl(it)}" alt="${escapeHtml(it.name)}" class="w-10 h-10 rounded object-cover" onerror="handleItemImgError(this,'${it.id}')" />
          <span class="text-[9px] text-slate-300 truncate w-full text-center mt-0.5">${escapeHtml(it.name.split(" ").slice(0, 2).join(" "))}</span>
        </div>
      `).join("");

    allGrid.querySelectorAll(".all-item-tile").forEach(tile => {
      tile.addEventListener("click", () => openItemModal(tile.dataset.item));
      tile.addEventListener("dragstart", e => {
        e.dataTransfer.setData("text/plain", JSON.stringify({ type: "item", itemId: tile.dataset.item, consumeBag: false }));
      });
    });

    renderArtifactsPanel();
  }

  function renderArtifactsPanel() {
    const grid = document.getElementById("artifactGrid");
    grid.innerHTML = ARTIFACTS.map(art => {
      const active = state.selectedArtifactId === art.id;
      return `
        <div draggable="true" data-art="${art.id}" class="art-tile cursor-pointer rounded-lg p-1 bg-[#060e1f] border-2 ${active ? "border-amber-400 bg-amber-500/15 shadow-[0_0_10px_rgba(245,158,11,0.5)]" : "border-slate-700/80 hover:border-orange-400"} transition flex flex-col items-center" title="${escapeHtml(art.name)}">
          <img src="${getItemImgUrl(art)}" alt="${escapeHtml(art.name)}" class="w-10 h-10 rounded object-cover" onerror="handleItemImgError(this,'${art.id}')" />
          <span class="text-[8.5px] font-semibold text-amber-200 truncate w-full text-center mt-0.5">${escapeHtml(art.name.split(" ").slice(0, 2).join(" "))}</span>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".art-tile").forEach(tile => {
      tile.addEventListener("click", () => { state.selectedArtifactId = tile.dataset.art; renderArtifactsPanel(); });
      tile.addEventListener("dragstart", e => {
        e.dataTransfer.setData("text/plain", JSON.stringify({ type: "item", itemId: tile.dataset.art, consumeBag: false }));
      });
    });

    const art = ARTIFACTS.find(a => a.id === state.selectedArtifactId) || ARTIFACTS[0];
    const selImg = document.getElementById("artSelImg");
    selImg.src = getItemImgUrl(art);
    selImg.onerror = () => handleItemImgError(selImg, art.id);
    selImg.onclick = () => openItemModal(art.id);
    document.getElementById("artSelInfoBtn").onclick = () => openItemModal(art.id);
    document.getElementById("artSelName").textContent = art.name;
    document.getElementById("artSelStats").textContent = (art.stats || []).join(" · ");
    document.getElementById("artSelDesc").textContent = art.desc;

    const list = document.getElementById("artHoldersList");
    list.innerHTML = art.holders.map((h, idx) => {
      const ch = CHAMP_MAP[h.id];
      if (!ch) return "";
      const p1 = ITEM_MAP[h.pair[0]];
      const p2 = ITEM_MAP[h.pair[1]];
      return `
        <div class="p-2 rounded-lg bg-[#0c182e] border border-slate-700/80 hover:border-amber-400/70 transition space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-[10px] font-black w-4 text-center ${idx === 0 ? "text-amber-300" : "text-slate-400"}">#${idx + 1}</span>
              <div data-locked-champ="${ch.locked ? ch.id : ""}" class="locked-ctx-target relative w-8 h-8 rounded-md p-[2px] flex-shrink-0 tier-${ch.cost}" title="${ch.locked ? "Chuột phải xem điều kiện mở khóa " + escapeHtml(ch.name) : escapeHtml(ch.name)}">
                <img src="${getChampImgUrl(ch)}" class="w-full h-full rounded-[4px] object-cover" onerror="handleChampImgError(this,'${ch.id}')" />
                ${ch.locked ? '<span class="champ-lock-badge -bottom-1 -right-1 w-3.5 h-3.5 text-[7px]">🔒</span>' : ""}
              </div>
              <div class="min-w-0">
                <div class="text-[11px] font-extrabold text-slate-100 truncate">${escapeHtml(ch.name)}</div>
                <div class="text-[9.5px] text-slate-400">TLT <strong class="text-cyan-300">${h.tlt}%</strong> • #${h.avg} • <span class="text-emerald-400">${h.delta}</span></div>
              </div>
            </div>
            <button type="button" data-place-champ="${ch.id}" data-full-items="${art.id},${h.pair[0]},${h.pair[1]}" class="btn-place-art-full px-2 py-1 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/45 hover:bg-amber-500/35 flex-shrink-0 transition">
              + Xếp &amp; Lắp 3 Đồ
            </button>
          </div>
          <div class="flex items-center gap-1.5 pl-6 text-[9.5px] text-slate-300">
            <span class="text-orange-300 font-bold">Đi cùng:</span>
            <img data-info-item="${art.id}" src="${getItemImgUrl(art)}" class="art-info-img w-5 h-5 rounded border border-amber-400 cursor-pointer" onerror="handleItemImgError(this,'${art.id}')" />
            <span>+</span>
            <img data-info-item="${p1.id}" src="${getItemImgUrl(p1)}" title="${escapeHtml(p1.name)}" class="art-info-img w-5 h-5 rounded border border-amber-500/60 cursor-pointer" onerror="handleItemImgError(this,'${p1.id}')" />
            <span>+</span>
            <img data-info-item="${p2.id}" src="${getItemImgUrl(p2)}" title="${escapeHtml(p2.name)}" class="art-info-img w-5 h-5 rounded border border-amber-500/60 cursor-pointer" onerror="handleItemImgError(this,'${p2.id}')" />
            <span class="text-slate-400 truncate">(${escapeHtml(p1.name.split(" ")[0])} + ${escapeHtml(p2.name.split(" ")[0])})</span>
          </div>
        </div>
      `;
    }).join("");

    list.querySelectorAll(".art-info-img").forEach(el => {
      el.addEventListener("click", () => openItemModal(el.dataset.infoItem));
    });
    list.querySelectorAll(".locked-ctx-target").forEach(el => {
      if (el.dataset.lockedChamp) {
        el.addEventListener("contextmenu", e => { e.preventDefault(); openUnlockModal(el.dataset.lockedChamp); });
      }
    });
    list.querySelectorAll(".btn-place-art-full").forEach(btn => {
      btn.addEventListener("click", () => {
        const champId = btn.dataset.placeChamp;
        const items = btn.dataset.fullItems.split(",");
        let key = Object.keys(state.board).find(k => state.board[k].id === champId);
        if (!key) key = autoPlaceChamp(champId);
        if (key && state.board[key]) {
          state.board[key].items = items;
          state.selectedHex = key;
          showToast(`Đã xếp ${CHAMP_MAP[champId].name} + lắp Tạo Tác & 2 đồ TLT cao nhất!`, "success");
          renderAll();
        }
      });
    });
  }

  // ===================================================================
  // 8. META (LỌC THEO LÕI 2-1 & RANK), DEFF & CỐ VẤN
  // ===================================================================
  function renderMetaAndDeff() {
    const ranked = scoreMetaComps();
    const rankInfo = (typeof RANK_BRACKET_MAP !== "undefined" && RANK_BRACKET_MAP[state.metaRank]) || { label: "Tất cả" };
    const selAug = getAugmentById(state.selectedAugmentId);

    const rankLabelEl = document.getElementById("metaRankLabel");
    if (rankLabelEl) {
      rankLabelEl.textContent = selAug
        ? `Ưu tiên Lõi: ${selAug.name} (${rankInfo.label})`
        : `Xếp hạng Meta • ${rankInfo.label}`;
    }
    const updEl = document.getElementById("metaUpdatedAt");
    if (updEl) updEl.textContent = `Patch ${state.metaPatch}`;
    const verEl = document.getElementById("metaVersionTag");
    if (verEl) verEl.textContent = `Best TFT • ${state.metaPatch}`;

    document.querySelectorAll("#metaRankFilter .rank-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.rank === state.metaRank);
    });

    const listEl = document.getElementById("metaCompList");
    listEl.innerHTML = ranked.map(comp => {
      const st = comp.rStat;
      const tierBadge = st.tier === "S"
        ? "bg-amber-400 text-slate-950"
        : st.tier === "A"
          ? "bg-cyan-500 text-slate-950"
          : "bg-slate-400 text-slate-950";
      const barCol = comp.score >= 65
        ? "from-emerald-400 to-cyan-400"
        : comp.score >= 42
          ? "from-amber-400 to-orange-400"
          : "from-slate-500 to-slate-400";

      const portraitsHtml = (comp.units || []).map(u => {
        const ch = CHAMP_MAP[u.id];
        if (!ch) return "";
        return `
          <div data-locked-champ="${ch.locked ? ch.id : ""}" class="meta-unit-portrait relative w-8 h-8 rounded-md p-[2px] tier-${ch.cost} ${comp.boardIds.has(u.id) ? "ring-2 ring-emerald-400" : "opacity-75"}" title="${ch.locked ? escapeHtml(ch.name) + " (Chuột phải xem điều kiện mở khóa)" : escapeHtml(ch.name)}">
            <img src="${getChampImgUrl(ch)}" class="w-full h-full rounded-[4px] object-cover" onerror="handleChampImgError(this,'${ch.id}')" />
            ${ch.locked ? '<span class="champ-lock-badge -bottom-1 -right-1 w-3.5 h-3.5 text-[7px]">🔒</span>' : ""}
          </div>
        `;
      }).join("");

      const bisHtml = (comp.bisCarry || []).map(itId => {
        const it = ITEM_MAP[itId];
        return it ? `<img data-info-item="${it.id}" src="${getItemImgUrl(it)}" title="${escapeHtml(it.name)}" class="meta-bis-img w-5 h-5 rounded border border-amber-500/70 object-cover cursor-pointer" onerror="handleItemImgError(this,'${it.id}')" />` : "";
      }).join("");

      const carryName = CHAMP_MAP[comp.coreCarry] ? CHAMP_MAP[comp.coreCarry].name : comp.coreCarry;

      return `
        <div class="rounded-xl p-3 bg-[#060e1f] border ${comp.augMatch ? "border-purple-400/75 shadow-[0_0_12px_rgba(168,85,247,0.2)]" : "border-slate-700/80"} hover:border-amber-500/55 transition">
          <div data-open-modal="${comp.id}" class="meta-open cursor-pointer">
            <div class="flex items-start justify-between gap-2 mb-1.5">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-[10px] font-black px-1.5 py-0.5 rounded ${tierBadge}">${escapeHtml(st.tier)}</span>
                  <h3 class="text-xs font-extrabold text-[#f0e6d2] truncate">${escapeHtml(comp.name)}</h3>
                  ${comp.augMatch ? `<span class="text-[9px] font-black px-1.5 py-0.5 rounded bg-purple-500/25 text-purple-200 border border-purple-400/55">✨ Hợp Lõi 2-1</span>` : ""}
                </div>
                <div class="text-[10px] text-slate-400 mt-0.5">
                  ${escapeHtml(comp.playstyle)} • Avg <strong class="text-slate-200">#${Number(st.avg).toFixed(2)}</strong> • Top4 <strong class="text-emerald-300">${st.top4}%</strong> • Win <strong class="text-amber-300">${st.win}%</strong>
                </div>
              </div>
              <div class="text-right flex-shrink-0">
                <div class="text-sm font-black text-cyan-300">${comp.score}%</div>
              </div>
            </div>
            <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mb-2"><div class="h-full bg-gradient-to-r ${barCol}" style="width:${comp.score}%"></div></div>
            <div class="flex flex-wrap gap-1 mb-2">${portraitsHtml}</div>
            <div class="flex items-center gap-1.5 mb-2.5 text-[10px] text-slate-300">
              <span class="text-amber-400 font-bold">BiS ${escapeHtml(carryName)}:</span>
              <div class="flex gap-1">${bisHtml}</div>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-1.5">
            <button type="button" data-open-modal="${comp.id}" class="meta-open py-1.5 rounded-lg text-[10.5px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/45 hover:bg-indigo-500/35 transition">📈 Cấp 4→9</button>
            <button type="button" data-ghost-comp="${comp.id}" class="btn-ghost-comp py-1.5 rounded-lg text-[10.5px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/25 transition">👁️ Vẽ Form</button>
            <button type="button" data-apply-comp="${comp.id}" class="btn-apply-comp py-1.5 rounded-lg text-[10.5px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40 hover:bg-amber-500/25 transition">📋 Xếp Full</button>
          </div>
        </div>
      `;
    }).join("");

    listEl.querySelectorAll(".meta-bis-img").forEach(el => {
      el.addEventListener("click", e => { e.stopPropagation(); openItemModal(el.dataset.infoItem); });
    });
    listEl.querySelectorAll(".meta-unit-portrait").forEach(el => {
      if (el.dataset.lockedChamp) {
        el.addEventListener("contextmenu", e => { e.preventDefault(); e.stopPropagation(); openUnlockModal(el.dataset.lockedChamp); });
      }
    });
    listEl.querySelectorAll(".meta-open").forEach(el => {
      el.addEventListener("click", () => openCompLevelModal(el.dataset.openModal));
    });
    listEl.querySelectorAll(".btn-ghost-comp").forEach(b => {
      b.addEventListener("click", () => {
        const comp = state.activeMetaComps.find(c => c.id === b.dataset.ghostComp);
        if (comp) setGhostUnits(comp.name, comp.units);
      });
    });
    listEl.querySelectorAll(".btn-apply-comp").forEach(b => {
      b.addEventListener("click", () => applyCompToBoard(b.dataset.applyComp, null));
    });

    // Render 6 Form Deff Lv 1–5
    const deffEl = document.getElementById("deffCompList");
    deffEl.innerHTML = DEFF_COMPS.map(df => {
      const renderStageRow = (lvNum, ids) => {
        const imgs = ids.map(id => {
          const ch = CHAMP_MAP[id];
          if (!ch) return "";
          return `
            <div data-locked-champ="${ch.locked ? ch.id : ""}" class="deff-unit-portrait relative w-8 h-8 rounded-md p-[2px] tier-${ch.cost}" title="${escapeHtml(ch.name)} (${ch.cost}g)${ch.locked ? " — Chuột phải xem điều kiện mở khóa" : ""}">
              <img src="${getChampImgUrl(ch)}" class="w-full h-full rounded-[4px] object-cover" onerror="handleChampImgError(this,'${ch.id}')" />
              ${ch.locked ? '<span class="champ-lock-badge -bottom-1 -right-1 w-3.5 h-3.5 text-[7px]">🔒</span>' : ""}
            </div>
          `;
        }).join("");
        return `
          <div class="flex items-center justify-between gap-2 py-1.5 border-t border-slate-800/80">
            <div class="flex items-center gap-1.5">
              <span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300 w-10 text-center">Lv ${lvNum}</span>
              <div class="flex gap-1">${imgs}</div>
            </div>
            <div class="flex gap-1 flex-shrink-0">
              <button type="button" data-deff-ghost="${df.id}" data-lv="${lvNum}" class="btn-deff-ghost px-1.5 py-1 rounded text-[9.5px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/25" title="Vẽ Bóng Form">👁️</button>
              <button type="button" data-deff-apply="${df.id}" data-lv="${lvNum}" class="btn-deff-apply px-1.5 py-1 rounded text-[9.5px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40 hover:bg-amber-500/25" title="Xếp lên sàn">📋</button>
            </div>
          </div>
        `;
      };
      return `
        <div class="rounded-xl p-3 bg-[#060e1f] border border-emerald-500/35 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-xs font-extrabold text-emerald-300">${escapeHtml(df.name)}</h3>
            <span class="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-200 border border-emerald-500/35">${escapeHtml(df.tag)}</span>
          </div>
          <p class="text-[10.5px] text-slate-300">🌱 <strong>Cấp 1–2:</strong> ${escapeHtml(df.lv12)}</p>
          <p class="text-[10.5px] text-amber-300">⚔️ <strong>Cầm đồ hộ:</strong> ${escapeHtml(df.holder)}</p>
          ${renderStageRow(3, df.lv3)}
          ${renderStageRow(4, df.lv4)}
          ${renderStageRow(5, df.lv5)}
          <p class="text-[10px] text-cyan-300 pt-1 border-t border-slate-800/80">🔄 ${escapeHtml(df.pivots)}</p>
        </div>
      `;
    }).join("");

    deffEl.querySelectorAll(".deff-unit-portrait").forEach(el => {
      if (el.dataset.lockedChamp) {
        el.addEventListener("contextmenu", e => { e.preventDefault(); openUnlockModal(el.dataset.lockedChamp); });
      }
    });
    deffEl.querySelectorAll(".btn-deff-ghost").forEach(b => {
      b.addEventListener("click", () => {
        const df = DEFF_COMPS.find(x => x.id === b.dataset.deffGhost);
        const lv = parseInt(b.dataset.lv, 10);
        if (df) setGhostUnits(`${df.name} (Cấp ${lv})`, computePositionsForIds(df[`lv${lv}`]));
      });
    });
    deffEl.querySelectorAll(".btn-deff-apply").forEach(b => {
      b.addEventListener("click", () => {
        const df = DEFF_COMPS.find(x => x.id === b.dataset.deffApply);
        const lv = parseInt(b.dataset.lv, 10);
        if (!df) return;
        state.board = {};
        computePositionsForIds(df[`lv${lv}`]).forEach(u => {
          state.board[`${u.r}-${u.c}`] = { id: u.id, star: 2, items: [] };
        });
        state.level = lv;
        document.getElementById("inputLevel").value = String(lv);
        state.ghostMap = {};
        state.ghostTitle = "";
        state.selectedHex = null;
        showToast(`📋 Đã xếp đội hình Deff "${df.name}" Cấp ${lv}!`, "success");
        renderAll();
      });
    });

    if (ranked.length > 0) renderAdvisor(ranked[0], ranked[1] || ranked[0]);
    renderRollCalculator();
  }

  function openCompLevelModal(compId) {
    const comp = state.activeMetaComps.find(c => c.id === compId);
    if (!comp) return;
    const stRank = getCompRankStat(comp, state.metaRank);
    document.getElementById("modalTierBadge").textContent = `TIER ${stRank.tier}`;
    document.getElementById("modalTierBadge").className = `text-xs font-black px-2 py-0.5 rounded ${stRank.tier === "S" ? "bg-amber-400 text-slate-950" : "bg-cyan-500 text-slate-950"}`;
    document.getElementById("modalCompName").textContent = comp.name;
    document.getElementById("modalPlaystyle").textContent = `${comp.playstyle} • Avg #${Number(stRank.avg).toFixed(2)} • Top4 ${stRank.top4}%`;
    document.getElementById("modalGameplan").textContent = comp.gameplan || "";

    const stageDefs = [
      { key: "lv4", num: 4, title: "Cấp 4 (Vòng 2-1)", border: "border-slate-500/50", text: "text-slate-200" },
      { key: "lv5", num: 5, title: "Cấp 5 (Vòng 2-5)", border: "border-emerald-500/50", text: "text-emerald-300" },
      { key: "lv6", num: 6, title: "Cấp 6 (Vòng 3-2)", border: "border-cyan-500/50", text: "text-cyan-300" },
      { key: "lv7", num: 7, title: "Cấp 7 (Vòng 3-5)", border: "border-blue-500/50", text: "text-blue-300" },
      { key: "lv8", num: 8, title: "Cấp 8 (Vòng 4-2)", border: "border-purple-500/50", text: "text-purple-300" },
      { key: "lv9", num: 9, title: "Cấp 9 (Cap Exodia)", border: "border-amber-500/60", text: "text-amber-300" }
    ];

    const body = document.getElementById("modalStagesBody");
    body.innerHTML = stageDefs.map(st => {
      const data = comp.levels && comp.levels[st.key];
      if (!data) return "";
      const traits = computeTraits(data.units).filter(t => t.active).slice(0, 4);
      const unitsHtml = (data.units || []).map(id => {
        const ch = CHAMP_MAP[id];
        if (!ch) return "";
        return `
          <div data-locked-champ="${ch.locked ? ch.id : ""}" class="modal-unit-card flex flex-col items-center w-10" title="${ch.locked ? escapeHtml(ch.name) + " (Chuột phải xem điều kiện mở khóa)" : escapeHtml(ch.name)}">
            <div class="relative w-9 h-9 rounded-lg p-[2px] tier-${ch.cost}">
              <img src="${getChampImgUrl(ch)}" class="w-full h-full rounded-[5px] object-cover" onerror="handleChampImgError(this,'${ch.id}')" />
              ${ch.locked ? '<span class="champ-lock-badge -bottom-1 -right-1 w-3.5 h-3.5 text-[7px]">🔒</span>' : ""}
            </div>
            <span class="text-[8.5px] text-slate-300 truncate w-full text-center mt-0.5">${escapeHtml(ch.name)}</span>
          </div>
        `;
      }).join("");
      const traitsHtml = traits.map(t => `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded border trait-${t.tier}">${t.count} ${escapeHtml(t.name)}</span>`).join("");

      return `
        <div class="rounded-xl p-3 bg-[#060e1f] border ${st.border} flex flex-col justify-between gap-2">
          <div>
            <div class="flex items-center justify-between gap-1 mb-2">
              <h3 class="text-xs font-black uppercase ${st.text}">${st.title}</h3>
              <span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-800 text-slate-200">${st.num} tướng</span>
            </div>
            <div class="flex flex-wrap gap-1 mb-2">${unitsHtml}</div>
            <div class="flex flex-wrap gap-1 mb-1.5">${traitsHtml}</div>
            <div class="text-[10px] text-amber-300 font-semibold mb-1">⚔️ Cầm đồ: ${escapeHtml(data.holder || "")}</div>
            <p class="text-[10.5px] text-slate-300 leading-snug">💡 ${escapeHtml(data.tip || "")}</p>
          </div>
          <div class="grid grid-cols-2 gap-1.5 pt-1">
            <button type="button" data-m-ghost="${comp.id}" data-m-lv="${st.key}" class="btn-m-ghost py-1.5 rounded-lg text-[10.5px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/25">👁️ Vẽ Cấp ${st.num}</button>
            <button type="button" data-m-apply="${comp.id}" data-m-lv="${st.key}" class="btn-m-apply py-1.5 rounded-lg text-[10.5px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/45 hover:bg-amber-500/35">📥 Xếp Cấp ${st.num}</button>
          </div>
        </div>
      `;
    }).join("");

    body.querySelectorAll(".modal-unit-card").forEach(el => {
      if (el.dataset.lockedChamp) {
        el.addEventListener("contextmenu", e => { e.preventDefault(); openUnlockModal(el.dataset.lockedChamp); });
      }
    });
    body.querySelectorAll(".btn-m-ghost").forEach(b => {
      b.addEventListener("click", () => {
        const c = state.activeMetaComps.find(x => x.id === b.dataset.mGhost);
        const lvKey = b.dataset.mLv;
        if (c && c.levels && c.levels[lvKey]) {
          setGhostUnits(`${c.name} (${lvKey.toUpperCase()})`, computePositionsForIds(c.levels[lvKey].units));
          document.getElementById("compModal").classList.add("hidden");
        }
      });
    });
    body.querySelectorAll(".btn-m-apply").forEach(b => {
      b.addEventListener("click", () => {
        applyCompToBoard(b.dataset.mApply, b.dataset.mLv);
        document.getElementById("compModal").classList.add("hidden");
      });
    });
    document.getElementById("compModal").classList.remove("hidden");
  }

  function renderAdvisor(comp, altComp) {
    if (!comp) return;
    document.getElementById("advisorTargetTag").textContent = comp.name;
    const stageNum = parseInt(state.stage.split("-")[0], 10);
    const isSlowRoll = (comp.playstyle || "").toLowerCase().includes("slow roll");
    const carry = CHAMP_MAP[comp.coreCarry] || { name: comp.coreCarry };
    const tank = CHAMP_MAP[comp.coreTank] || { name: comp.coreTank };
    const selAug = getAugmentById(state.selectedAugmentId);

    let verdict = "", style = "", sub = "";
    const bullets = [];

    if (selAug) {
      bullets.push(`✨ <strong>Lõi 2-1 (${escapeHtml(selAug.name)}):</strong> ${escapeHtml(selAug.hint || selAug.effect)}`);
    }

    if (state.hp <= 28) {
      verdict = "🚨 BÁO ĐỘNG ĐỎ — ALL-IN CỨU TOP 4";
      style = "bg-rose-500/20 border-rose-500/60 text-rose-200";
      sub = `Còn ${state.hp} HP ở vòng ${state.stage}. Không giữ 50 vàng nữa!`;
      bullets.push(`Xả thẳng xuống <strong>0–10 vàng</strong> ngay vòng này để nâng 2★ đội hình giữ mạng.`);
      bullets.push(`Ghép toàn bộ mảnh đồ trong túi ngay lập tức.`);
    } else if (state.stage === "2-1" && state.level <= 4) {
      verdict = `🌱 KHỞI ĐẦU VÒNG 2-1 — CHỐT HƯỚNG ${comp.name.toUpperCase()}`;
      style = "bg-cyan-500/15 border-cyan-400/50 text-cyan-100";
      sub = `Cấp ${state.level}, ${state.gold} vàng, ${state.hp} HP. Ưu tiên giữ máu & chọn Lõi 2-1 chuẩn.`;
      bullets.push(`Nếu có bài mạnh + 2★ sớm: lên Cấp 4 ngay đánh chuỗi thắng. Nếu bài yếu: tích 10 vàng lợi tức sớm.`);
      bullets.push(`Xem tab <strong>🛡️ Deff</strong> để chọn khung Cấp 3–5 cầm đồ hộ cho <strong>${escapeHtml(carry.name)}</strong>.`);
    } else if (state.contested >= 2 && comp.score < 65) {
      verdict = `⚠️ TRANH BÀI NẶNG — XOAY SANG ${altComp.name.toUpperCase()}`;
      style = "bg-orange-500/20 border-orange-500/60 text-orange-200";
      sub = `Có ${state.contested}+ nhà tranh bể tướng ${carry.name}.`;
      bullets.push(`Chuyển hướng sang <strong>${escapeHtml(altComp.name)}</strong> (khớp ${altComp.score}%).`);
      bullets.push(`Giữ mốc <strong>30–50 vàng</strong> rồi xoay dứt khoát tại cấp ${altComp.spikeLevel}.`);
    } else if (isSlowRoll && state.level >= comp.spikeLevel) {
      verdict = `🎲 SLOW ROLL 50V Ở CẤP ${state.level}`;
      style = "bg-cyan-500/20 border-cyan-500/60 text-cyan-100";
      sub = `Đúng mốc cấp Slow Roll cho bài ${comp.name}.`;
      bullets.push(`Chỉ dùng lượng vàng dư trên <strong>50 vàng</strong> mỗi round để dát vàng 3★.`);
      bullets.push(escapeHtml(comp.gameplan || ""));
    } else if (stageNum >= 4 && state.level < comp.spikeLevel) {
      verdict = `⬆️ GIỮ TIỀN — ĐẨY CẤP ${comp.spikeLevel} NGAY`;
      style = "bg-amber-500/20 border-amber-500/60 text-amber-100";
      sub = `Vòng ${state.stage} cần lên cấp ${comp.spikeLevel} để roll ${carry.name}.`;
      bullets.push(`Đang có <strong>${state.gold} vàng</strong>: ưu tiên lên cấp ${comp.spikeLevel} còn dư 30v xả.`);
      bullets.push(escapeHtml(comp.gameplan || ""));
    } else if (stageNum >= 4 && state.level >= comp.spikeLevel) {
      verdict = `⚡ XẢ TIỀN CHỐT FORM CẤP ${state.level}`;
      style = "bg-purple-500/20 border-purple-500/60 text-purple-100";
      sub = `Đã đạt cấp ${state.level} ở vòng ${state.stage}.`;
      bullets.push(`Roll xuống mốc <strong>20 vàng</strong> bắt ${escapeHtml(carry.name)} 2★ và ${escapeHtml(tank.name)} 2★.`);
      bullets.push(escapeHtml(comp.gameplan || ""));
    } else {
      verdict = `💰 GIỮ 50 VÀNG — ĐẨY CẤP ${comp.spikeLevel} Ở 4-2`;
      style = "bg-emerald-500/20 border-emerald-500/60 text-emerald-100";
      sub = `Máu khỏe (${state.hp} HP) ở vòng ${state.stage}. Không bấm D sớm.`;
      bullets.push(`Tích tối đa lợi tức 50 vàng. Xem tab 🛡️ Deff để giữ chuỗi thắng đầu trận.`);
      bullets.push(escapeHtml(comp.gameplan || ""));
    }

    document.getElementById("advisorBanner").className = `rounded-xl p-3 mb-2.5 border ${style}`;
    document.getElementById("advisorVerdict").textContent = verdict;
    document.getElementById("advisorSub").textContent = sub;
    document.getElementById("advisorBullets").innerHTML = bullets
      .map(b => `<li class="flex gap-1.5"><span class="text-amber-400">▸</span><span>${b}</span></li>`)
      .join("");
  }

  function renderRollCalculator() {
    const tier = parseInt(document.getElementById("rollTier").value, 10);
    const needed = Math.max(1, parseInt(document.getElementById("rollNeeded").value, 10) || 1);
    const taken = Math.max(0, parseInt(document.getElementById("rollTaken").value, 10) || 0);
    const res = calculateRollDP(state.level, tier, state.gold, needed, taken);
    document.getElementById("rollShopOddsText").textContent = `Cấp ${state.level} → ${tier}g: ${res.tierPercent}%`;
    document.getElementById("rollGoldUsed").textContent = state.gold;
    document.getElementById("rollCountText").textContent = res.rolls;
    document.getElementById("rollProbResult").textContent = `${res.prob.toFixed(1)}%`;
    document.getElementById("rollExpectedGold").textContent = res.expectedGold;
  }

  // ===================================================================
  // 9. THAO TÁC SÀN ĐẤU
  // ===================================================================
  function setGhostUnits(title, unitPositions) {
    state.ghostTitle = title;
    state.ghostMap = {};
    (unitPositions || []).forEach(u => { state.ghostMap[`${u.r}-${u.c}`] = u.id; });
    showToast(`👁️ Đang bật Bóng Vẽ Form: ${title}`, "info");
    renderAll();
  }

  function autoPlaceChamp(champId) {
    const ch = CHAMP_MAP[champId];
    if (!ch) return null;
    const rows = ch.role === "tank" || ch.role === "fighter" ? [0, 1, 2, 3] : ch.role === "support" ? [2, 3, 1, 0] : [3, 2, 1, 0];
    const cols = ch.role === "carry" ? [6, 0, 5, 1, 4, 2, 3] : [3, 2, 4, 1, 5, 0, 6];
    for (const r of rows) {
      for (const c of cols) {
        const k = `${r}-${c}`;
        if (!state.board[k]) {
          state.board[k] = { id: champId, star: 1, items: [] };
          state.selectedHex = k;
          state.inspectChampId = null;
          renderAll();
          return k;
        }
      }
    }
    showToast("Sàn đấu đã đầy 28 ô!", "warn");
    return null;
  }

  function equipItem(hexKey, itemId, consumeBag) {
    const unit = state.board[hexKey];
    if (!unit || !ITEM_MAP[itemId]) return;
    if (unit.items.length >= 3) {
      showToast(`${CHAMP_MAP[unit.id].name} đã đủ 3 trang bị!`, "warn");
      return;
    }
    unit.items.push(itemId);
    if (consumeBag && ITEM_MAP[itemId].recipe) {
      const [a, b] = ITEM_MAP[itemId].recipe;
      state.bag[a] = Math.max(0, (state.bag[a] || 0) - 1);
      state.bag[b] = Math.max(0, (state.bag[b] || 0) - 1);
    }
    showToast(`Đã lắp ${ITEM_MAP[itemId].name} cho ${CHAMP_MAP[unit.id].name}`, "success");
    renderAll();
  }

  function autoOptimizePositions() {
    const units = Object.values(state.board);
    if (units.length === 0) {
      showToast("Chưa có tướng trên sàn!", "warn");
      return;
    }
    const next = {};
    const pool = [...units];
    computePositionsForIds(units.map(u => u.id)).forEach(pos => {
      const idx = pool.findIndex(u => u.id === pos.id);
      if (idx >= 0) next[`${pos.r}-${pos.c}`] = pool.splice(idx, 1)[0];
    });
    state.board = next;
    state.selectedHex = null;
    showToast("⚡ Đã tối ưu vị trí Tiền Tuyến & Hậu Tuyến!", "success");
    renderAll();
  }

  function applyCompToBoard(compId, lvKey = null) {
    const comp = state.activeMetaComps.find(c => c.id === compId);
    if (!comp) return;
    state.board = {};
    const unitsToPlace = lvKey && comp.levels && comp.levels[lvKey]
      ? computePositionsForIds(comp.levels[lvKey].units)
      : (comp.units || []);
    unitsToPlace.forEach(u => {
      const items = u.id === comp.coreCarry
        ? [...(comp.bisCarry || [])]
        : u.id === comp.coreTank
          ? [...(comp.bisTank || [])]
          : [];
      state.board[`${u.r}-${u.c}`] = { id: u.id, star: 2, items };
    });
    state.level = Math.min(10, Math.max(3, unitsToPlace.length));
    document.getElementById("inputLevel").value = String(state.level);
    state.ghostMap = {};
    state.ghostTitle = "";
    state.selectedHex = null;
    showToast(`📋 Đã xếp đội hình "${comp.name}"${lvKey ? " (" + lvKey.toUpperCase() + ")" : ""}!`, "success");
    renderAll();
  }

  function clearBoardCompletely() {
    state.board = {};
    state.selectedHex = null;
    state.inspectChampId = null;
    state.ghostMap = {};
    state.ghostTitle = "";
    showToast("🧹 Đã xóa sạch toàn bộ tướng và Bóng Vẽ Form!", "info");
    renderAll();
  }

  function syncTopInputsFromState() {
    document.getElementById("inputStage").value = state.stage;
    document.getElementById("inputLevel").value = String(state.level);
    document.getElementById("inputHP").value = String(state.hp);
    document.getElementById("inputGold").value = String(state.gold);
    document.getElementById("inputContested").value = String(state.contested);
  }

  function loadDefault21State() {
    state.stage = "2-1";
    state.level = 3;
    state.hp = 100;
    state.gold = 5;
    state.contested = 0;
    state.board = {};
    state.bag = { bf: 0, bow: 0, rod: 0, tear: 0, vest: 0, cloak: 0, belt: 0, glove: 0 };
    state.selectedHex = null;
    state.inspectChampId = null;
    state.ghostMap = {};
    state.ghostTitle = "";
    syncTopInputsFromState();
    renderAll();
  }

  function loadSampleState() {
    state.stage = "3-5";
    state.level = 7;
    state.hp = 64;
    state.gold = 46;
    state.contested = 1;
    state.ghostMap = {};
    state.ghostTitle = "";
    state.inspectChampId = null;
    state.board = {
      "0-2": { id: "braum", star: 2, items: [] },
      "0-3": { id: "annie", star: 2, items: ["gargoyle"] },
      "0-4": { id: "galio", star: 1, items: [] },
      "3-2": { id: "yuumi", star: 1, items: [] },
      "3-5": { id: "lucian", star: 2, items: ["guinsoo"] },
      "3-6": { id: "jinx", star: 1, items: ["ie"] }
    };
    state.bag = { bf: 1, bow: 1, rod: 0, tear: 1, vest: 0, cloak: 1, belt: 2, glove: 1 };
    state.selectedHex = "3-6";
    document.getElementById("rollTier").value = "4";
    syncTopInputsFromState();
    renderAll();
  }

  // ===================================================================
  // 10. CẬP NHẬT META (JSON) & LOCALSTORAGE
  // ===================================================================
  function setMetaJsonStatus(msg, isError = false) {
    const el = document.getElementById("metaJsonStatus");
    if (!el) return;
    el.classList.remove("hidden");
    el.className = isError
      ? "text-xs px-3 py-2 rounded-lg border bg-rose-500/15 border-rose-500/45 text-rose-200"
      : "text-xs px-3 py-2 rounded-lg border bg-emerald-500/15 border-emerald-500/45 text-emerald-200";
    el.textContent = msg;
  }

  function normalizeImportedComp(raw, idx) {
    const base = DEFAULT_META_COMPS_SNAPSHOT.find(c => c.id === raw.id) || {};
    const mergedUnits = Array.isArray(raw.units) && raw.units.length > 0
      ? raw.units.map(u => (typeof u === "string" ? { id: u, r: 0, c: 0 } : u))
      : (base.units || []);
    const hasCoords = mergedUnits.every(u => typeof u.r === "number" && typeof u.c === "number");
    const finalUnits = hasCoords ? mergedUnits : computePositionsForIds(mergedUnits.map(u => u.id));

    const defaultAvg = Number(raw.avg || base.avg || 4.1);
    const defaultTier = raw.tier || base.tier || "A";
    const defaultRankStat = { tier: defaultTier, avg: defaultAvg, top4: 55.0, win: 14.0, pick: 0.9 };
    const rankStats = raw.rankStats || base.rankStats || {
      all: { ...defaultRankStat },
      platinum: { ...defaultRankStat },
      diamond: { ...defaultRankStat },
      master: { ...defaultRankStat },
      challenger: { ...defaultRankStat }
    };

    return {
      ...base,
      ...raw,
      id: raw.id || `custom_comp_${idx + 1}`,
      name: raw.name || base.name || `Đội Hình Tùy Chỉnh #${idx + 1}`,
      tier: defaultTier,
      avg: defaultAvg,
      playstyle: raw.playstyle || base.playstyle || "Fast 8",
      spikeLevel: Number(raw.spikeLevel || base.spikeLevel || 8),
      coreCarry: raw.coreCarry || base.coreCarry || (finalUnits[finalUnits.length - 1] ? finalUnits[finalUnits.length - 1].id : "jhin"),
      coreTank: raw.coreTank || base.coreTank || (finalUnits[0] ? finalUnits[0].id : "thresh"),
      bisCarry: Array.isArray(raw.bisCarry) ? raw.bisCarry : (base.bisCarry || ["ie", "lw", "guard"]),
      bisTank: Array.isArray(raw.bisTank) ? raw.bisTank : (base.bisTank || ["warmog", "gargoyle", "dclaw"]),
      rankStats,
      units: finalUnits,
      levels: raw.levels || base.levels || {},
      gameplan: raw.gameplan || base.gameplan || "Đội hình cập nhật từ JSON tùy chỉnh."
    };
  }

  function applyMetaJsonPayload(parsed, persist = true) {
    let compsArr = null;
    let newPatch = state.metaPatch;
    let newAugs = null;

    if (Array.isArray(parsed)) {
      compsArr = parsed;
    } else if (parsed && typeof parsed === "object") {
      if (Array.isArray(parsed.metaComps)) compsArr = parsed.metaComps;
      else if (Array.isArray(parsed.comps)) compsArr = parsed.comps;
      if (typeof parsed.patch === "string" && parsed.patch.trim()) newPatch = parsed.patch.trim();
      if (Array.isArray(parsed.augments) && parsed.augments.length > 0) newAugs = parsed.augments;
    }

    if (!compsArr || compsArr.length === 0) {
      throw new Error("JSON cần là mảng bài Meta hoặc object chứa mảng 'metaComps'.");
    }

    state.activeMetaComps = compsArr.map((c, idx) => normalizeImportedComp(c, idx));
    state.metaPatch = newPatch;
    if (newAugs) state.activeAugments = newAugs;

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEYS.CUSTOM_META, JSON.stringify({
          patch: state.metaPatch,
          metaComps: state.activeMetaComps,
          augments: newAugs || undefined,
          savedAt: new Date().toISOString()
        }));
      } catch (err) {
        console.warn("Không thể lưu Meta vào localStorage:", err);
      }
    }
    renderAugment21Bar();
    renderMetaAndDeff();
  }

  function loadSavedMetaFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_META);
      if (!raw) return;
      applyMetaJsonPayload(JSON.parse(raw), false);
    } catch (_) {}
  }

  function openMetaJsonModal() {
    const textarea = document.getElementById("metaJsonTextarea");
    const status = document.getElementById("metaJsonStatus");
    if (status) status.classList.add("hidden");
    textarea.value = JSON.stringify({ patch: state.metaPatch, metaComps: state.activeMetaComps }, null, 2);
    document.getElementById("metaJsonModal").classList.remove("hidden");
  }

  function handleMetaJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById("metaJsonTextarea").value = String(reader.result || "");
      setMetaJsonStatus(`Đã đọc file "${file.name}". Nhấn "Áp dụng Meta JSON" để lưu.`, false);
    };
    reader.onerror = () => setMetaJsonStatus("Không thể đọc file JSON đã chọn.", true);
    reader.readAsText(file, "utf-8");
  }

  // ===================================================================
  // 11. TAB CHECK ACC — DỮ LIỆU THẬT TỪ BACKEND CỤC BỘ (KHÔNG MOCK DATA)
  // ===================================================================
  function showAccError(msg) {
    const box = document.getElementById("accErrorBox");
    if (!box) return;
    if (!msg) {
      box.classList.add("hidden");
      box.textContent = "";
      return;
    }
    box.classList.remove("hidden");
    box.textContent = msg;
  }

  function loadSavedApiKey() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RIOT_API_KEY) || "";
      const input = document.getElementById("accApiKey");
      if (input && saved) input.value = saved;
    } catch (_) {}
  }

  function persistApiKey(key) {
    try {
      const trimmed = (key || "").trim();
      if (trimmed) localStorage.setItem(STORAGE_KEYS.RIOT_API_KEY, trimmed);
      else localStorage.removeItem(STORAGE_KEYS.RIOT_API_KEY);
    } catch (_) {}
  }

  function inferBenchmarkFromTier(rankTierStr) {
    const t = (rankTierStr || "").toLowerCase();
    if (t.includes("thách đấu") || t.includes("đại cao thủ") || t.includes("challenger") || t.includes("grandmaster")) return "challenger";
    if (t.includes("cao thủ") || t.includes("master")) return "master";
    if (t.includes("kim cương") || t.includes("lục bảo") || t.includes("diamond") || t.includes("emerald")) return "diamond";
    return "platinum";
  }

  function computeFiveStats(acc) {
    const ranks = Array.isArray(acc.recent20)
      ? acc.recent20.map(n => parseInt(n, 10)).filter(n => n >= 1 && n <= 8)
      : [];
    const n = ranks.length;

    const avgPlace = typeof acc.avgPlace === "number"
      ? acc.avgPlace
      : (n > 0 ? +(ranks.reduce((a, b) => a + b, 0) / n).toFixed(2) : null);

    const top4Rate = typeof acc.top4Rate === "number"
      ? acc.top4Rate
      : (n > 0 ? +((ranks.filter(r => r <= 4).length / n) * 100).toFixed(1) : null);

    const top1Rate = typeof acc.top1Rate === "number"
      ? acc.top1Rate
      : (n > 0 ? +((ranks.filter(r => r === 1).length / n) * 100).toFixed(1) : null);

    const totalGames = typeof acc.totalGames === "number" && acc.totalGames > 0
      ? acc.totalGames
      : (typeof acc.wins === "number" && typeof acc.losses === "number" ? acc.wins + acc.losses : n);

    const lastSlice = ranks.slice(0, 20);
    const recentAvg = typeof acc.recentAvg === "number"
      ? acc.recentAvg
      : (lastSlice.length > 0 ? +(lastSlice.reduce((a, b) => a + b, 0) / lastSlice.length).toFixed(2) : avgPlace);
    const recentTop4 = typeof acc.recentTop4 === "number"
      ? acc.recentTop4
      : lastSlice.filter(r => r <= 4).length;

    return {
      avgPlace,
      top4Rate,
      top1Rate,
      totalGames,
      recentAvg,
      recentTop4,
      recentCount: lastSlice.length,
      ranks
    };
  }

  function normalizeMetricScores(stats) {
    const avg = stats.avgPlace != null ? stats.avgPlace : 4.5;
    const t4 = stats.top4Rate != null ? stats.top4Rate : 50;
    const t1 = stats.top1Rate != null ? stats.top1Rate : 12;
    const gm = stats.totalGames != null ? stats.totalGames : 0;
    const form = stats.recentAvg != null ? stats.recentAvg : avg;

    return [
      Math.max(8, Math.min(100, Math.round(((6.5 - avg) / 3.8) * 100))),
      Math.max(8, Math.min(100, Math.round(t4))),
      Math.max(8, Math.min(100, Math.round((t1 / 30) * 100))),
      Math.max(8, Math.min(100, Math.round((Math.min(gm, 220) / 220) * 100))),
      Math.max(8, Math.min(100, Math.round(((6.5 - form) / 3.8) * 100)))
    ];
  }

  function getDeltaRating(val, bench, lowerIsBetter = false) {
    if (val == null || Number.isNaN(val)) return { text: "--", cls: "text-slate-400" };
    const diff = lowerIsBetter ? (bench - val) : (val - bench);
    if (diff >= (lowerIsBetter ? 0.25 : 4)) return { text: "🔥 Vượt chuẩn", cls: "text-emerald-400" };
    if (diff >= (lowerIsBetter ? -0.15 : -3)) return { text: "✅ Đạt chuẩn", cls: "text-cyan-300" };
    return { text: "⚠️ Dưới chuẩn", cls: "text-amber-300" };
  }

  function renderAccRadarChart(stats) {
    const bm = ACC_RANK_BENCHMARKS[state.accBenchmarkRank] || ACC_RANK_BENCHMARKS.diamond;
    const badge = document.getElementById("accChartRankBadge");
    if (badge) badge.textContent = bm.shortLabel;

    document.querySelectorAll("#accRankComparePills .rank-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.accRank === bm.key);
    });

    const bmScores = normalizeMetricScores({
      avgPlace: bm.avgPlace,
      top4Rate: bm.top4Rate,
      top1Rate: bm.top1Rate,
      totalGames: bm.totalGames,
      recentAvg: bm.recentAvg
    });
    const hasStats = !!(stats && stats.avgPlace != null);
    const userScores = hasStats ? normalizeMetricScores(stats) : [0, 0, 0, 0, 0];

    const cx = 145, cy = 112, radius = 74;
    const labels = ["Hạng TB", "Top 4%", "Top 1%", "Số trận", "Phong độ"];
    const pointAt = (idx, pct) => {
      const angle = (-Math.PI / 2) + (idx * 2 * Math.PI / 5);
      const r = (pct / 100) * radius;
      return [+(cx + r * Math.cos(angle)).toFixed(1), +(cy + r * Math.sin(angle)).toFixed(1)];
    };

    const rings = [25, 50, 75, 100].map(pct => {
      const pts = [0, 1, 2, 3, 4].map(i => pointAt(i, pct).join(",")).join(" ");
      return `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="1" />`;
    }).join("");

    const axes = [0, 1, 2, 3, 4].map(i => {
      const [x, y] = pointAt(i, 100);
      const [lx, ly] = pointAt(i, 124);
      const anchor = lx < cx - 10 ? "end" : lx > cx + 10 ? "start" : "middle";
      return `
        <line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(148,163,184,0.22)" stroke-width="1" />
        <text x="${lx}" y="${ly + 3}" text-anchor="${anchor}" fill="#cbd5e1" font-size="9.5" font-weight="700">${labels[i]}</text>
      `;
    }).join("");

    const bmPoly = bmScores.map((s, i) => pointAt(i, s).join(",")).join(" ");
    const userPoly = userScores.map((s, i) => pointAt(i, s).join(",")).join(" ");
    const userDots = hasStats
      ? userScores.map((s, i) => {
          const [x, y] = pointAt(i, s);
          return `<circle cx="${x}" cy="${y}" r="3.2" fill="#22d3ee" stroke="#060e1f" stroke-width="1.2" />`;
        }).join("")
      : "";

    const host = document.getElementById("accRadarSvgHost");
    if (host) {
      host.innerHTML = `
        <svg viewBox="0 0 290 226" class="w-full max-w-[290px] h-auto select-none">
          ${rings}
          ${axes}
          <polygon points="${bmPoly}" fill="rgba(250,204,21,0.14)" stroke="#facc15" stroke-width="1.5" stroke-dasharray="4 3" />
          ${hasStats ? `<polygon points="${userPoly}" fill="rgba(34,211,238,0.28)" stroke="#22d3ee" stroke-width="2" />` : ""}
          ${userDots}
        </svg>
      `;
    }

    const chipsEl = document.getElementById("accPlacementChips");
    if (chipsEl) {
      if (stats && stats.ranks && stats.ranks.length > 0) {
        chipsEl.innerHTML = stats.ranks.slice(0, 20).map(r => {
          const cls = r === 1
            ? "bg-amber-400 text-slate-950 font-black"
            : r <= 4
              ? "bg-cyan-500/25 text-cyan-200 border border-cyan-400/45 font-bold"
              : "bg-slate-800 text-slate-400 border border-slate-700 font-semibold";
          return `<span class="w-6 h-6 rounded text-[10px] flex items-center justify-center ${cls}">#${r}</span>`;
        }).join("");
      } else {
        chipsEl.innerHTML = `<span class="text-[10px] text-slate-500">Chưa có lịch sử trận đấu. Nhập API Key &amp; Riot ID để tra cứu dữ liệu thật.</span>`;
      }
    }
  }

  function renderAccountProfile(acc) {
    state.currentAccount = acc;
    const stats = computeFiveStats(acc);
    const bm = ACC_RANK_BENCHMARKS[state.accBenchmarkRank] || ACC_RANK_BENCHMARKS.diamond;
    const scores = normalizeMetricScores(stats);

    const avatarBox = document.getElementById("accAvatar");
    if (acc.profileIconId) {
      avatarBox.innerHTML = `<img src="https://ddragon.leagueoflegends.com/cdn/${DD_VERSION}/img/profileicon/${acc.profileIconId}.png" alt="Avatar" class="w-full h-full rounded-[9px] object-cover bg-[#081226]" />`;
    } else {
      const initials = (acc.gameName || "?").trim().slice(0, 2).toUpperCase();
      avatarBox.innerHTML = `<div class="w-full h-full rounded-[9px] bg-[#081226] flex items-center justify-center font-black text-amber-300 text-sm">${escapeHtml(initials)}</div>`;
    }

    document.getElementById("accDisplayName").textContent = `${acc.gameName} #${acc.tagLine}`;
    const fullRankText = acc.rankDisplay || [acc.rankTier, acc.rankDivision].filter(Boolean).join(" ") || "Chưa có hạng";
    document.getElementById("accRankTier").textContent = fullRankText;
    document.getElementById("accRankLP").textContent = acc.lp != null ? `${acc.lp} ĐNG` : "";
    document.getElementById("accServerBadge").textContent = acc.region || "VN2";
    document.getElementById("accStatusNote").textContent = acc.updatedAt
      ? `Dữ liệu thật từ Riot API • Cập nhật: ${acc.updatedAt} • Đang so sánh chuẩn ${bm.label}`
      : `Dữ liệu thật từ Riot API • Đang so sánh chuẩn ${bm.label}`;
    document.getElementById("accSourceBadge").textContent = "Riot API Live";

    // 1. Hạng Trung Bình
    document.getElementById("statAvgPlace").textContent = stats.avgPlace != null ? `#${stats.avgPlace.toFixed(2)}` : "--";
    document.getElementById("barAvgPlace").style.width = `${stats.avgPlace != null ? scores[0] : 0}%`;
    const r1 = getDeltaRating(stats.avgPlace, bm.avgPlace, true);
    document.getElementById("rateAvgPlace").textContent = r1.text;
    document.getElementById("rateAvgPlace").className = `stat-rating ${r1.cls}`;

    // 2. Tỉ Lệ Top 4
    document.getElementById("statTop4Rate").textContent = stats.top4Rate != null ? `${stats.top4Rate.toFixed(1)}%` : "--%";
    document.getElementById("barTop4Rate").style.width = `${stats.top4Rate != null ? scores[1] : 0}%`;
    const r2 = getDeltaRating(stats.top4Rate, bm.top4Rate, false);
    document.getElementById("rateTop4Rate").textContent = r2.text;
    document.getElementById("rateTop4Rate").className = `stat-rating ${r2.cls}`;

    // 3. Tỉ Lệ Top 1
    document.getElementById("statTop1Rate").textContent = stats.top1Rate != null ? `${stats.top1Rate.toFixed(1)}%` : "--%";
    document.getElementById("barTop1Rate").style.width = `${stats.top1Rate != null ? scores[2] : 0}%`;
    const r3 = getDeltaRating(stats.top1Rate, bm.top1Rate, false);
    document.getElementById("rateTop1Rate").textContent = r3.text;
    document.getElementById("rateTop1Rate").className = `stat-rating ${r3.cls}`;

    // 4. Tổng Số Trận
    document.getElementById("statTotalGames").textContent = stats.totalGames > 0 ? `${stats.totalGames} trận` : "--";
    document.getElementById("barTotalGames").style.width = `${stats.totalGames > 0 ? scores[3] : 0}%`;
    const r4 = getDeltaRating(stats.totalGames, bm.totalGames, false);
    document.getElementById("rateTotalGames").textContent = stats.totalGames >= bm.totalGames ? "💪 Ổn định" : "🌱 Đang leo";
    document.getElementById("rateTotalGames").className = `stat-rating ${r4.cls}`;

    // 5. Phong Độ 20 Trận
    document.getElementById("statRecentForm").textContent = stats.recentAvg != null
      ? `#${stats.recentAvg.toFixed(2)} (${stats.recentTop4}/${stats.recentCount || 0} T4)`
      : "--";
    document.getElementById("barRecentForm").style.width = `${stats.recentAvg != null ? scores[4] : 0}%`;
    const r5 = getDeltaRating(stats.recentAvg, bm.recentAvg, true);
    document.getElementById("rateRecentForm").textContent = r5.text;
    document.getElementById("rateRecentForm").className = `stat-rating ${r5.cls}`;

    renderAccRadarChart(stats);
  }

  function loadAccHistory() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.ACC_HISTORY) || "[]"); }
    catch (_) { return []; }
  }

  function loadAccCache() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.ACC_CACHE) || "{}"); }
    catch (_) { return {}; }
  }

  function saveAccToCache(acc) {
    try {
      const key = `${acc.region}:${acc.gameName.toLowerCase()}#${acc.tagLine.toLowerCase()}`;
      const cache = loadAccCache();
      cache[key] = acc;
      localStorage.setItem(STORAGE_KEYS.ACC_CACHE, JSON.stringify(cache));

      const hist = loadAccHistory().filter(x => x.key !== key);
      hist.unshift({ key, gameName: acc.gameName, tagLine: acc.tagLine, region: acc.region });
      localStorage.setItem(STORAGE_KEYS.ACC_HISTORY, JSON.stringify(hist.slice(0, 6)));
      renderAccRecentHistory();
    } catch (_) {}
  }

  function renderAccRecentHistory() {
    const box = document.getElementById("accRecentList");
    if (!box) return;
    const hist = loadAccHistory();
    if (hist.length === 0) {
      box.innerHTML = "";
      return;
    }
    box.innerHTML = hist.map(item => `
      <button type="button" data-hist-key="${escapeHtml(item.key)}" class="acc-hist-pill px-2 py-0.5 rounded bg-slate-800/90 hover:bg-purple-500/25 text-[10px] text-slate-300 hover:text-purple-200 border border-slate-700 transition">
        ${escapeHtml(item.gameName)}#${escapeHtml(item.tagLine)} <span class="text-cyan-400">(${escapeHtml(item.region)})</span>
      </button>
    `).join("");

    box.querySelectorAll(".acc-hist-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        const found = loadAccCache()[btn.dataset.histKey];
        if (found) {
          document.getElementById("accGameName").value = found.gameName;
          document.getElementById("accTagLine").value = found.tagLine;
          document.getElementById("accRegion").value = found.region || "VN2";
          state.accBenchmarkRank = inferBenchmarkFromTier(found.rankDisplay || found.rankTier);
          showAccError("");
          renderAccountProfile(found);
        }
      });
    });
  }

  async function handleRealCheckAccSubmit(e) {
    if (e) e.preventDefault();
    if (state.accLoading) return;

    const apiKey = document.getElementById("accApiKey").value.trim();
    const gameName = document.getElementById("accGameName").value.trim();
    const region = document.getElementById("accRegion").value || "VN2";
    const tagLine = document.getElementById("accTagLine").value.trim().replace(/^#/, "");

    showAccError("");

    if (!apiKey) {
      showAccError("⚠️ Vui lòng nhập Riot API Key (bắt đầu bằng RGAPI-...) để tra cứu dữ liệu thật.");
      showToast("Thiếu Riot API Key!", "warn");
      return;
    }
    if (!gameName || !tagLine) {
      showAccError("⚠️ Vui lòng nhập đầy đủ Tên Riot ID và #Tag (VD: TenNguoiChoi và #VN2).");
      showToast("Vui lòng nhập Tên Riot ID và #Tag!", "warn");
      return;
    }

    persistApiKey(apiKey);

    const btn = document.getElementById("btnCheckAcc");
    const origText = btn.textContent;
    state.accLoading = true;
    btn.disabled = true;
    btn.textContent = "⏳ Đang gọi Riot API qua localhost:3000...";

    try {
      const res = await fetch(BACKEND_CHECK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameName, tagLine, region, apiKey })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg = data.error || data.message || `Backend trả về lỗi HTTP ${res.status}.`;
        throw new Error(errMsg);
      }

      const accData = {
        gameName: data.gameName || gameName,
        tagLine: data.tagLine || tagLine,
        region: data.region || region,
        rankTier: data.rankTier || data.tier || "Chưa có hạng",
        rankDivision: data.rankDivision || data.rank || "",
        rankDisplay: data.rankDisplay || "",
        lp: data.lp != null ? data.lp : (data.leaguePoints != null ? data.leaguePoints : 0),
        wins: data.wins,
        losses: data.losses,
        totalGames: data.totalGames,
        avgPlace: typeof data.avgPlace === "number" ? data.avgPlace : undefined,
        top4Rate: typeof data.top4Rate === "number" ? data.top4Rate : undefined,
        top1Rate: typeof data.top1Rate === "number" ? data.top1Rate : undefined,
        recentAvg: typeof data.recentAvg === "number" ? data.recentAvg : undefined,
        recentTop4: typeof data.recentTop4 === "number" ? data.recentTop4 : undefined,
        recent20: Array.isArray(data.recent20) ? data.recent20 : (Array.isArray(data.placements) ? data.placements : []),
        profileIconId: data.profileIconId || null,
        updatedAt: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
      };

      state.accBenchmarkRank = inferBenchmarkFromTier(accData.rankDisplay || accData.rankTier);
      saveAccToCache(accData);
      renderAccountProfile(accData);
      showToast(`✅ Đã tải dữ liệu thật của ${accData.gameName}#${accData.tagLine}!`, "success");
    } catch (err) {
      const isNetworkErr = err.name === "TypeError" || /failed to fetch|networkerror/i.test(err.message || "");
      const msg = isNetworkErr
        ? "❌ Không kết nối được Backend tại /api/tft-check. Hãy mở Terminal trong thư mục dự án và chạy lệnh: node server.js"
        : `❌ Lỗi tra cứu: ${err.message}`;
      showAccError(msg);
      showToast("Tra cứu thất bại — kiểm tra Backend hoặc API Key.", "error");
    } finally {
      state.accLoading = false;
      btn.disabled = false;
      btn.textContent = origText;
    }
  }

  // ===================================================================
  // 12. RENDER ALL & GẮN SỰ KIỆN
  // ===================================================================
  function renderAll() {
    renderAugment21Bar();
    renderHexBoard();
    renderSynergies();
    renderChampPool();
    renderItemBag();
    renderMetaAndDeff();
  }

  function initEvents() {
    // 2 Tab lớn cột trái: [🛡️ Tướng] & [⚔️ Đồ]
    document.getElementById("leftTabChamps").addEventListener("click", () => setLeftMajorTab("champs"));
    document.getElementById("leftTabItems").addEventListener("click", () => setLeftMajorTab("items"));

    // Thanh thông số trận đấu
    document.getElementById("inputStage").addEventListener("change", e => { state.stage = e.target.value; renderMetaAndDeff(); });
    document.getElementById("inputLevel").addEventListener("change", e => { state.level = parseInt(e.target.value, 10); renderAll(); });
    document.getElementById("inputHP").addEventListener("input", e => { state.hp = Math.max(1, Math.min(100, parseInt(e.target.value, 10) || 1)); renderMetaAndDeff(); });
    document.getElementById("inputGold").addEventListener("input", e => { state.gold = Math.max(0, parseInt(e.target.value, 10) || 0); renderMetaAndDeff(); });
    document.getElementById("inputContested").addEventListener("change", e => { state.contested = parseInt(e.target.value, 10); renderMetaAndDeff(); });

    document.getElementById("btnSampleState").addEventListener("click", () => {
      loadSampleState();
      showToast("⚡ Đã nạp thế trận mẫu Vòng 3-5!", "success");
    });
    document.getElementById("btnAutoPosition").addEventListener("click", autoOptimizePositions);
    document.getElementById("btnDisableGhost").addEventListener("click", () => { state.ghostMap = {}; state.ghostTitle = ""; renderAll(); });
    document.getElementById("btnClearBoard").addEventListener("click", clearBoardCompletely);
    document.getElementById("btnClearBag").addEventListener("click", () => {
      Object.keys(state.bag).forEach(k => { state.bag[k] = 0; });
      renderAll();
    });

    // Lõi Công Nghệ 2-1
    document.getElementById("augment21Select").addEventListener("change", e => {
      state.selectedAugmentId = e.target.value;
      const aug = getAugmentById(state.selectedAugmentId);
      if (aug) showToast(`✨ Đã chọn Lõi 2-1: ${aug.name}! Đã lọc Meta phù hợp.`, "success");
      renderAugment21Bar();
      renderMetaAndDeff();
    });
    document.getElementById("btnClearAugment21").addEventListener("click", () => {
      state.selectedAugmentId = "";
      renderAugment21Bar();
      renderMetaAndDeff();
      showToast("Đã gỡ Lõi Công Nghệ 2-1.", "info");
    });
    document.querySelectorAll("#augTierQuickFilter .aug-tier-pill, #augmentModalTierFilter .aug-tier-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        state.augTierFilter = btn.dataset.augTier;
        renderAugment21Bar();
        renderAugmentModalGrid();
      });
    });
    document.getElementById("btnOpenAugmentModal").addEventListener("click", () => {
      renderAugmentModalGrid();
      document.getElementById("augmentModal").classList.remove("hidden");
    });
    document.getElementById("btnCloseAugmentModal").addEventListener("click", () => {
      document.getElementById("augmentModal").classList.add("hidden");
    });
    document.getElementById("augmentModal").addEventListener("click", e => {
      if (e.target.id === "augmentModal") document.getElementById("augmentModal").classList.add("hidden");
    });
    document.getElementById("augmentSearchInput").addEventListener("input", e => {
      state.augModalSearch = e.target.value;
      renderAugmentModalGrid();
    });

    // Lọc Meta theo bậc Rank
    document.querySelectorAll("#metaRankFilter .rank-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        state.metaRank = btn.dataset.rank;
        const info = RANK_BRACKET_MAP[state.metaRank];
        showToast(`🏅 Đang lọc Meta theo bậc: ${info ? info.label : state.metaRank}`, "info");
        renderMetaAndDeff();
      });
    });

    // Cập nhật Meta JSON
    document.getElementById("btnUpdateMetaJson").addEventListener("click", openMetaJsonModal);
    document.getElementById("btnMetaJsonQuick").addEventListener("click", openMetaJsonModal);
    const closeMetaModal = () => document.getElementById("metaJsonModal").classList.add("hidden");
    document.getElementById("btnCloseMetaJsonModal").addEventListener("click", closeMetaModal);
    document.getElementById("btnCancelMetaJson").addEventListener("click", closeMetaModal);
    document.getElementById("metaJsonModal").addEventListener("click", e => {
      if (e.target.id === "metaJsonModal") closeMetaModal();
    });

    const dropZone = document.getElementById("metaJsonDropZone");
    document.getElementById("metaJsonFileInput").addEventListener("change", e => {
      if (e.target.files && e.target.files[0]) handleMetaJsonFile(e.target.files[0]);
    });
    dropZone.addEventListener("dragover", e => { e.preventDefault(); dropZone.classList.add("drag-active"); });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-active"));
    dropZone.addEventListener("drop", e => {
      e.preventDefault();
      dropZone.classList.remove("drag-active");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) handleMetaJsonFile(e.dataTransfer.files[0]);
    });

    document.getElementById("btnApplyMetaJson").addEventListener("click", () => {
      const txt = document.getElementById("metaJsonTextarea").value.trim();
      if (!txt) {
        setMetaJsonStatus("Vui lòng dán nội dung JSON trước khi áp dụng.", true);
        return;
      }
      try {
        applyMetaJsonPayload(JSON.parse(txt), true);
        setMetaJsonStatus(`✅ Đã cập nhật ${state.activeMetaComps.length} bài Meta (Patch ${state.metaPatch}) và lưu vào localStorage!`, false);
        showToast(`✅ Đã cập nhật Meta Patch ${state.metaPatch} thành công!`, "success");
        setTimeout(closeMetaModal, 700);
      } catch (err) {
        setMetaJsonStatus(`❌ JSON không hợp lệ: ${err.message}`, true);
      }
    });

    document.getElementById("btnExportMetaJson").addEventListener("click", () => {
      const payload = JSON.stringify({ patch: state.metaPatch, metaComps: state.activeMetaComps }, null, 2);
      document.getElementById("metaJsonTextarea").value = payload;
      const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tft-mind-19-meta-${state.metaPatch}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setMetaJsonStatus("📤 Đã xuất file JSON Meta hiện tại!", false);
    });

    document.getElementById("btnResetMetaJson").addEventListener("click", () => {
      try { localStorage.removeItem(STORAGE_KEYS.CUSTOM_META); } catch (_) {}
      state.activeMetaComps = JSON.parse(JSON.stringify(DEFAULT_META_COMPS_SNAPSHOT));
      state.activeAugments = JSON.parse(JSON.stringify(AUGMENTS_21));
      state.metaPatch = DEFAULT_META_PATCH;
      document.getElementById("metaJsonTextarea").value = JSON.stringify({ patch: state.metaPatch, metaComps: state.activeMetaComps }, null, 2);
      renderAugment21Bar();
      renderMetaAndDeff();
      setMetaJsonStatus("↺ Đã khôi phục dữ liệu Meta mặc định.", false);
      showToast("↺ Đã khôi phục Meta mặc định!", "info");
    });

    // Đóng các modal Comp, Item & Unlock
    document.getElementById("btnCloseModal").addEventListener("click", () => document.getElementById("compModal").classList.add("hidden"));
    document.getElementById("compModal").addEventListener("click", e => { if (e.target.id === "compModal") document.getElementById("compModal").classList.add("hidden"); });

    document.getElementById("btnCloseItemModal").addEventListener("click", () => document.getElementById("itemModal").classList.add("hidden"));
    document.getElementById("itemModal").addEventListener("click", e => { if (e.target.id === "itemModal") document.getElementById("itemModal").classList.add("hidden"); });

    const closeUnlock = () => document.getElementById("unlockChampModal").classList.add("hidden");
    document.getElementById("btnCloseUnlockModal").addEventListener("click", closeUnlock);
    document.getElementById("btnUnlockCloseBottom").addEventListener("click", closeUnlock);
    document.getElementById("unlockChampModal").addEventListener("click", e => { if (e.target.id === "unlockChampModal") closeUnlock(); });

    // 3 Sub-tab trong Tab [⚔️ Đồ]
    const lItemTabs = [
      { btn: "tabBagMode",      panel: "bagModePanel" },
      { btn: "tabAllItemsMode", panel: "allItemsPanel" },
      { btn: "tabArtifactMode", panel: "artifactPanel" }
    ];
    lItemTabs.forEach(t => {
      document.getElementById(t.btn).addEventListener("click", () => {
        lItemTabs.forEach(x => {
          const act = x.btn === t.btn;
          document.getElementById(x.panel).classList.toggle("hidden", !act);
          document.getElementById(x.btn).className = act
            ? "py-1.5 rounded-lg text-[10.5px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/50"
            : "py-1.5 rounded-lg text-[10.5px] font-bold bg-slate-800/80 text-slate-400 border border-slate-700 hover:text-slate-200";
        });
      });
    });

    // 4 Tab cột phải: Meta / Deff / Cố Vấn / Check Acc
    const rTabs = [
      { btn: "rTabMeta",     panel: "rPanelMeta",     activeCls: "bg-amber-500/20 text-amber-300 border-amber-500/55" },
      { btn: "rTabDeff",     panel: "rPanelDeff",     activeCls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/55" },
      { btn: "rTabAdvisor",  panel: "rPanelAdvisor",  activeCls: "bg-cyan-500/20 text-cyan-300 border-cyan-500/55" },
      { btn: "rTabCheckAcc", panel: "rPanelCheckAcc", activeCls: "bg-purple-500/20 text-purple-200 border-purple-400/55" }
    ];
    rTabs.forEach(t => {
      document.getElementById(t.btn).addEventListener("click", () => {
        rTabs.forEach(x => {
          const act = x.btn === t.btn;
          document.getElementById(x.panel).classList.toggle("hidden", !act);
          document.getElementById(x.btn).className = act
            ? `r-tab-btn py-2 px-1 rounded-lg text-[10.5px] font-extrabold border transition ${x.activeCls}`
            : "r-tab-btn py-2 px-1 rounded-lg text-[10.5px] font-extrabold bg-slate-800/80 text-slate-400 border border-slate-700 hover:text-slate-200 transition";
        });
      });
    });

    // Check Acc Events (Riot API Key + Backend POST)
    document.getElementById("checkAccForm").addEventListener("submit", handleRealCheckAccSubmit);
    document.getElementById("accApiKey").addEventListener("change", e => persistApiKey(e.target.value));
    document.getElementById("btnToggleApiKey").addEventListener("click", () => {
      const inp = document.getElementById("accApiKey");
      inp.type = inp.type === "password" ? "text" : "password";
    });
    document.getElementById("btnClearApiKey").addEventListener("click", () => {
      document.getElementById("accApiKey").value = "";
      persistApiKey("");
      showToast("Đã xóa Riot API Key khỏi trình duyệt.", "info");
    });
    document.querySelectorAll("#accRankComparePills .rank-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        state.accBenchmarkRank = btn.dataset.accRank;
        if (state.currentAccount) renderAccountProfile(state.currentAccount);
        else renderAccRadarChart(null);
      });
    });

    // Bộ lọc Kho Tướng & Kho Đồ
    document.getElementById("itemSearchInput").addEventListener("input", e => { state.itemSearch = e.target.value; renderItemBag(); });

    document.querySelectorAll(".insp-star").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!state.selectedHex || !state.board[state.selectedHex]) return;
        state.board[state.selectedHex].star = parseInt(btn.dataset.star, 10);
        renderAll();
      });
    });
    document.getElementById("inspRemove").addEventListener("click", () => {
      if (state.selectedHex && state.board[state.selectedHex]) {
        delete state.board[state.selectedHex];
        state.selectedHex = null;
        renderAll();
      } else if (state.inspectChampId) {
        autoPlaceChamp(state.inspectChampId);
      }
    });
    document.getElementById("inspQuickBis").addEventListener("click", () => {
      if (!state.selectedHex || !state.board[state.selectedHex]) return;
      const u = state.board[state.selectedHex];
      const topTrio = getTop3TrioCombos(u.id)[0];
      if (topTrio) {
        u.items = [...topTrio.items];
        showToast(`Đã lắp bộ 3 BiS #1 cho ${CHAMP_MAP[u.id].name}!`, "success");
        renderAll();
      }
    });

    const traitSel = document.getElementById("traitFilter");
    Object.keys(TRAIT_META).sort().forEach(t => {
      const opt = document.createElement("option");
      opt.value = t;
      opt.textContent = t;
      traitSel.appendChild(opt);
    });
    traitSel.addEventListener("change", e => { state.traitFilter = e.target.value; renderChampPool(); });
    document.getElementById("champSearch").addEventListener("input", e => { state.champSearch = e.target.value; renderChampPool(); });
    document.querySelectorAll(".cost-pill").forEach(p => {
      p.addEventListener("click", () => {
        state.costFilter = p.dataset.cost;
        document.querySelectorAll(".cost-pill").forEach(x => x.classList.remove("ring-2", "ring-amber-300"));
        p.classList.add("ring-2", "ring-amber-300");
        renderChampPool();
      });
    });

    ["rollTier", "rollNeeded", "rollTaken"].forEach(id => {
      document.getElementById(id).addEventListener("input", renderRollCalculator);
      document.getElementById(id).addEventListener("change", renderRollCalculator);
    });

    document.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      ["compModal", "itemModal", "augmentModal", "metaJsonModal", "unlockChampModal"].forEach(id => {
        const m = document.getElementById(id);
        if (m) m.classList.add("hidden");
      });
    });
  }

  // ===================================================================
  // 13. KHỞI CHẠY
  // ===================================================================
  loadSavedMetaFromStorage();
  loadSavedApiKey();
  initEvents();
  setLeftMajorTab("champs");
  renderAccRecentHistory();
  renderAccRadarChart(null);
  loadDefault21State();
  syncRiotAssets();
})();
/* =====================================================================
   CẬP NHẬT META TỰ ĐỘNG CHUẨN SCHEMA DATA.JS (CHAMP_MAP + 8–9 TƯỚNG)
===================================================================== */
(function initTftMindFinalMetaSync() {
  const EXTRA_CHAMPS_KEY = "tft_mind_19_extra_champs_v1";

  // Map ID lệch tên giữa Riot API và data.js
  const ID_ALIASES = {
    twistedfate: "tf",
    drmundo: "mundo",
    baronnashor: "baron",
    monkeyking: "wukong"
  };

  function normSlug(str) {
    const s = String(str || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    return ID_ALIASES[s] || s;
  }

  // Đăng ký thêm tướng live Mùa 19 vào CẢ CHAMPIONS và CHAMP_MAP (nếu chưa có trong data.js)
  function ensureChampionInStore(unitInfo) {
    if (typeof CHAMPIONS === "undefined" || typeof CHAMP_MAP === "undefined") return null;
    const id = normSlug(unitInfo.slug || unitInfo.id || unitInfo.name);
    if (!id) return null;

    if (CHAMP_MAP[id]) return CHAMP_MAP[id];

    const byName = CHAMPIONS.find((c) => normSlug(c.name) === id || normSlug(c.ddKey) === id);
    if (byName) return byName;

    const newChamp = {
      id,
      ddKey: unitInfo.ddKey || String(unitInfo.name || id).replace(/[^A-Za-z0-9]/g, ""),
      name: unitInfo.name || id,
      cost: Math.max(1, Math.min(7, Number(unitInfo.cost) || 3)),
      role: unitInfo.isFrontline ? "tank" : "carry",
      dmg: unitInfo.isFrontline ? "tank" : "ad",
      traits: Array.isArray(unitInfo.traits) && unitInfo.traits.length ? unitInfo.traits : ["Nhạc Hội"]
    };

    CHAMPIONS.push(newChamp);
    CHAMP_MAP[id] = newChamp;
    return newChamp;
  }

  function saveExtraChamps(list) {
    try {
      const existing = JSON.parse(localStorage.getItem(EXTRA_CHAMPS_KEY) || "[]");
      const map = new Map(existing.map((c) => [c.id, c]));
      list.forEach((c) => { if (c && c.id) map.set(c.id, c); });
      localStorage.setItem(EXTRA_CHAMPS_KEY, JSON.stringify(Array.from(map.values())));
    } catch (_) {}
  }

  function restoreExtraChampsOnBoot() {
    try {
      const saved = JSON.parse(localStorage.getItem(EXTRA_CHAMPS_KEY) || "[]");
      if (Array.isArray(saved) && saved.length > 0) {
        saved.forEach((c) => ensureChampionInStore(c));
      }
    } catch (_) {}
  }

  function mapRiotItemsToIds(apiList, fallbackIds) {
    const apiMap = {};
    if (typeof ALL_ITEMS !== "undefined" && Array.isArray(ALL_ITEMS)) {
      ALL_ITEMS.forEach((it) => { if (it && it.api) apiMap[it.api] = it.id; });
    }
    const resolved = [];
    (apiList || []).forEach((api) => {
      const id = apiMap[api];
      if (id && !resolved.includes(id)) resolved.push(id);
    });
    for (const fb of fallbackIds) {
      if (resolved.length >= 3) break;
      if (!resolved.includes(fb)) resolved.push(fb);
    }
    return resolved.slice(0, 3);
  }

  function getDefaultBisForChamp(champ, isTank) {
    if (champ && typeof CHAMP_TOP3_TRIOS !== "undefined" && CHAMP_TOP3_TRIOS[champ.id]) {
      const std = CHAMP_TOP3_TRIOS[champ.id].find((t) => !t.hasArtifact) || CHAMP_TOP3_TRIOS[champ.id][0];
      if (std && Array.isArray(std.items)) return std.items.slice(0, 3);
    }
    if (isTank || (champ && champ.role === "tank")) return ["warmog", "gargoyle", "dclaw"];
    if (champ && champ.dmg === "ap") return ["shojin", "jg", "rabadon"];
    return ["guinsoo", "ie", "lw"];
  }

  // Xây dựng đúng cấu trúc bài Meta của data.js (đủ 8-9 tướng, không trùng ô)
  function convertToDataJsComp(rawComp, extraChampsBag) {
    const targetSize = rawComp.playstyle === "Fast 9" ? 9 : 8;
    const rawUnits = Array.isArray(rawComp.unitDetails) ? rawComp.unitDetails : [];

    const selectedChamps = [];
    const usedIds = new Set();

    rawUnits.forEach((u) => {
      if (selectedChamps.length >= targetSize) return;
      const existedBefore = typeof CHAMP_MAP !== "undefined" && Boolean(CHAMP_MAP[normSlug(u.slug || u.name)]);
      const ch = ensureChampionInStore(u);
      if (ch && !usedIds.has(ch.id)) {
        usedIds.add(ch.id);
        if (!existedBefore) extraChampsBag.push(ch);
        selectedChamps.push({ champ: ch, isFront: Boolean(u.isFrontline || ch.role === "tank") });
      }
    });

    // Đặt tọa độ { id, r, c } chuẩn bàn cờ 4x7 không trùng ô
    const frontSlots = [
      [0, 3], [0, 2], [0, 4], [0, 1], [0, 5], [0, 0], [0, 6],
      [1, 3], [1, 4], [1, 2], [1, 5], [1, 1]
    ];
    const backSlots = [
      [3, 6], [3, 0], [3, 5], [3, 1], [3, 4], [3, 2], [3, 3],
      [2, 3], [2, 2], [2, 4], [2, 1], [2, 5]
    ];
    const usedCells = new Set();
    let fIdx = 0;
    let bIdx = 0;

    const pickCell = (isFront) => {
      const list = isFront ? frontSlots : backSlots;
      let idxRef = isFront ? fIdx : bIdx;
      while (idxRef < list.length) {
        const [r, c] = list[idxRef++];
        const key = `${r}-${c}`;
        if (!usedCells.has(key)) {
          usedCells.add(key);
          if (isFront) fIdx = idxRef; else bIdx = idxRef;
          return { r, c };
        }
      }
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 7; c++) {
          const key = `${r}-${c}`;
          if (!usedCells.has(key)) { usedCells.add(key); return { r, c }; }
        }
      }
      return { r: 0, c: 0 };
    };

    const units = selectedChamps.map((item) => {
      const { r, c } = pickCell(item.isFront);
      return { id: item.champ.id, r, c };
    });

    const carryId = normSlug(rawComp.carrySlug);
    const tankId = normSlug(rawComp.tankSlug);
    const carryChamp = (usedIds.has(carryId) && CHAMP_MAP[carryId]) || selectedChamps[0]?.champ;
    const tankChamp = (usedIds.has(tankId) && CHAMP_MAP[tankId]) || selectedChamps.find((x) => x.isFront)?.champ || selectedChamps[0]?.champ;

    const bisCarry = mapRiotItemsToIds(rawComp.carryItemApis, getDefaultBisForChamp(carryChamp, false));
    const bisTank = mapRiotItemsToIds(rawComp.tankItemApis, getDefaultBisForChamp(tankChamp, true));

    const baseAvg = Number(rawComp.avg) || 4.05;
    const baseTop4 = Number(rawComp.top4) || 56.0;
    const baseWin = Number(rawComp.winRate) || 14.0;
    const basePick = Number(rawComp.pickRate) || 0.9;
    const tierOf = (a) => (a <= 3.98 ? "S" : a <= 4.30 ? "A" : "B");

    const mkStat = (dAvg, dTop4, dWin, multPick) => {
      const a = +(Math.max(2.8, Math.min(5.2, baseAvg + dAvg))).toFixed(2);
      return {
        tier: tierOf(a),
        avg: a,
        top4: +(Math.max(35, Math.min(82, baseTop4 + dTop4))).toFixed(1),
        win: +(Math.max(5, Math.min(35, baseWin + dWin))).toFixed(1),
        pick: +(Math.max(0.2, basePick * multPick)).toFixed(2)
      };
    };

    // Tạo lộ trình Cấp 4 -> 9 chuẩn theo giá tiền tướng trong bài
    const byCostAsc = selectedChamps
      .slice()
      .sort((a, b) => (a.champ.cost - b.champ.cost))
      .map((x) => x.champ.id);
    const fullIds = units.map((u) => u.id);
    const carryName = carryChamp ? carryChamp.name : "Chủ lực";
    const tankName = tankChamp ? tankChamp.name : "Tanker";

    return {
      id: rawComp.id,
      name: rawComp.name,
      tier: tierOf(baseAvg),
      avg: baseAvg,
      playstyle: rawComp.playstyle || "Fast 8",
      spikeLevel: rawComp.spikeLevel || 8,
      coreCarry: carryChamp ? carryChamp.id : fullIds[0],
      coreTank: tankChamp ? tankChamp.id : fullIds[0],
      bisCarry,
      bisTank,
      rankStats: {
        all:        mkStat(0, 0, 0, 1.0),
        platinum:   mkStat(0.06, -1.2, -0.5, 0.92),
        diamond:    mkStat(0.02, -0.4, -0.2, 1.02),
        master:     mkStat(-0.04, 0.9, 0.5, 1.12),
        challenger: mkStat(-0.09, 1.8, 1.1, 1.24)
      },
      units,
      levels: {
        lv4: { units: byCostAsc.slice(0, 4), holder: `Tướng cầm hộ đồ ${carryName}`, tip: "Giữ máu bằng khung rẻ tiền 2★ đầu trận, tích lợi tức." },
        lv5: { units: byCostAsc.slice(0, 5), holder: `Tướng cầm hộ đồ ${carryName}`, tip: "Ưu tiên giữ chuỗi thắng/thua lên 50 vàng, chưa xả tiền." },
        lv6: { units: byCostAsc.slice(0, 6), holder: `Đổi dần sang ${carryName}`, tip: "Lên cấp 6 ở 3-2 để kích mốc Tộc/Hệ chính giữ máu qua Stage 3." },
        lv7: { units: byCostAsc.slice(0, 7), holder: `${carryName} / ${tankName}`, tip: "Giữ kinh tế đẩy thẳng mốc xả tiền ở Stage 4." },
        lv8: { units: fullIds.slice(0, 8),   holder: `${carryName} 2★ + ${tankName} 2★`, tip: `Xả tiền ở 4-2 hoàn thiện bộ khung ${carryName} + ${tankName}.` },
        lv9: { units: fullIds.slice(0, 9),   holder: `Full Form ${rawComp.name}`, tip: "Lên 9 kẹp thêm 5 vàng đa dụng / hoàn thiện 9 tướng để tranh Top 1." }
      },
      gameplan: `Đánh theo lối ${rawComp.playstyle}. Giữ máu lên cấp ${rawComp.spikeLevel || 8} chốt chủ lực ${carryName} cùng dàn chắn ${tankName}.`
    };
  }

  function findSavedRiotKey() {
    const inputs = Array.from(document.querySelectorAll("input"));
    for (const inp of inputs) {
      if (inp.value && inp.value.trim().startsWith("RGAPI-")) return inp.value.trim();
    }
    for (let i = 0; i < localStorage.length; i++) {
      const val = localStorage.getItem(localStorage.key(i)) || "";
      if (val.trim().startsWith("RGAPI-")) return val.trim();
    }
    return "";
  }

  function injectButton() {
    if (document.getElementById("btnAutoFetchMeta")) return;
    const buttons = Array.from(document.querySelectorAll("button"));
    const applyBtn = buttons.find((b) => b.textContent && b.textContent.includes("Áp dụng Meta JSON"));
    if (!applyBtn || !applyBtn.parentElement) return;

    const modalRoot = applyBtn.closest("div[class*='modal'], div[style*='fixed']") || document.body;
    const textarea = modalRoot.querySelector("textarea");

    const autoBtn = document.createElement("button");
    autoBtn.id = "btnAutoFetchMeta";
    autoBtn.type = "button";
    autoBtn.textContent = "⚡ Tự động cập nhật mới nhất";
    autoBtn.style.cssText =
      "background:#0284c7;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;margin-right:auto;";

    autoBtn.addEventListener("click", async () => {
      const apiKey = findSavedRiotKey();
      if (!apiKey) {
        alert("Bạn chưa nhập Riot API Key (RGAPI-...). Hãy sang tab Check Acc dán Key trước rồi bấm cập nhật nhé!");
        return;
      }

      const oldText = autoBtn.textContent;
      autoBtn.disabled = true;
      autoBtn.textContent = "⏳ Đang quét Meta Mùa 19...";

      try {
        const res = await fetch("/api/meta-update", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ apiKey, region: "vn2" })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Không thể lấy dữ liệu Meta.");

        const extraChampsBag = [];
        const formattedComps = (data.metaComps || []).map((c) => convertToDataJsComp(c, extraChampsBag));

        if (extraChampsBag.length > 0) {
          saveExtraChamps(extraChampsBag);
          const searchInput = document.querySelector("input[placeholder*='Tìm tướng'], input[placeholder*='tướng']");
          if (searchInput) searchInput.dispatchEvent(new Event("input", { bubbles: true }));
        }

        const payload = { patch: data.patch || "19.1", metaComps: formattedComps };
        if (textarea) {
          textarea.value = JSON.stringify(payload, null, 2);
          textarea.dispatchEvent(new Event("input", { bubbles: true }));
        }
        applyBtn.click();
        alert(`✅ Đã cập nhật ${formattedComps.length} bài Meta chuẩn (8–9 tướng, Patch ${payload.patch})!`);
      } catch (err) {
        alert("❌ Lỗi cập nhật tự động: " + err.message);
      } finally {
        autoBtn.disabled = false;
        autoBtn.textContent = oldText;
      }
    });

    applyBtn.parentElement.prepend(autoBtn);
  }

  restoreExtraChampsOnBoot();
  setInterval(injectButton, 700);
})();
/* =====================================================================
   ĐỒNG BỘ TƯỚNG THẬT (TF 2V...) & 10 BÀI META THẬT VÀO GIAO DIỆN
===================================================================== */
async function syncRealMetaAndChampions() {
  const savedKey =
    localStorage.getItem("TFT19_RIOT_API_KEY_V1") ||
    document.querySelector("input[type='password'], #riotApiKey, #api-key-input")?.value?.trim() ||
    "";

  try {
    const res = await fetch("/api/sync-real-meta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey: savedKey, region: "vn2" })
    });
    if (!res.ok) return;

    const data = await res.json();

   /* =====================================================================
   ĐỒNG BỘ 10 BÀI META THẬT TỪ RIOT API (GIỮ NGUYÊN BỘ TƯỚNG MÙA 19)
===================================================================== */
async function syncRealMetaAndChampions() {
  const savedKey =
    localStorage.getItem("TFT19_RIOT_API_KEY_V1") ||
    document.querySelector("input[type='password'], #riotApiKey, #api-key-input")?.value?.trim() ||
    "";

  if (!savedKey) return;

  try {
    const res = await fetch("/api/sync-real-meta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey: savedKey, region: "vn2" })
    });
    if (!res.ok) return;

    const data = await res.json();

    // Chỉ cập nhật 10 bài Meta thật từ Top Thách Đấu, tuyệt đối không đụng vào CHAMPIONS
    if (Array.isArray(data.comps) && data.comps.length > 0 && typeof META_COMPS !== "undefined") {
      META_COMPS.length = 0;
      META_COMPS.push(...data.comps);
      if (typeof DEFAULT_META_COMPS_SNAPSHOT !== "undefined") {
        DEFAULT_META_COMPS_SNAPSHOT.length = 0;
        DEFAULT_META_COMPS_SNAPSHOT.push(...JSON.parse(JSON.stringify(data.comps)));
      }
      if (typeof renderMeta === "function") renderMeta();
      if (typeof renderMetaComps === "function") renderMetaComps();
    }

    console.log(`[TFT MIND] Đã nạp ${data.comps?.length || 0} bài Meta thật từ Riot API.`);
  } catch (err) {
    console.warn("[TFT MIND] Lỗi đồng bộ Meta thật:", err.message);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  setTimeout(syncRealMetaAndChampions, 800);
});


    // 2. Cập nhật 10 bài Meta thật từ Top Thách Đấu
    if (Array.isArray(data.comps) && data.comps.length > 0 && typeof META_COMPS !== "undefined") {
      META_COMPS.length = 0;
      META_COMPS.push(...data.comps);
      if (typeof DEFAULT_META_COMPS_SNAPSHOT !== "undefined") {
        DEFAULT_META_COMPS_SNAPSHOT.length = 0;
        DEFAULT_META_COMPS_SNAPSHOT.push(...JSON.parse(JSON.stringify(data.comps)));
      }
    }

    // 3. Vẽ lại toàn bộ giao diện (Tướng, Bộ lọc Tộc/Hệ, Danh sách Meta)
    if (typeof initApp === "function") {
      initApp();
    } else {
      if (typeof renderChampions === "function") renderChampions();
      if (typeof renderChampionList === "function") renderChampionList();
      if (typeof renderMeta === "function") renderMeta();
      if (typeof renderMetaComps === "function") renderMetaComps();
    }

    console.log(
      `[TFT MIND] Đã nạp ${data.champions?.length || 0} tướng thật & ${data.comps?.length || 0} bài Meta thật.`
    );
  } catch (err) {
    console.warn("[TFT MIND] Lỗi đồng bộ Meta thật:", err.message);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  setTimeout(syncRealMetaAndChampions, 800);
});
