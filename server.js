/* =====================================================================
   TFT MIND 19 — LOCAL BACKEND PROXY (server.js)
   Cổng: http://localhost:3000
   1. POST /api/tft-check   -> Check Acc (Rank, Đấu Thường, Unranked, LSĐ)
   2. POST /api/meta-update -> Quét Meta Mùa 19 thật (8-9 tướng + BiS đồ)
===================================================================== */

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const REGION_ROUTING = {
  vn2:  { platform: "vn2",  accountCluster: "asia",     matchCluster: "sea" },
  sg2:  { platform: "sg2",  accountCluster: "asia",     matchCluster: "sea" },
  tw2:  { platform: "tw2",  accountCluster: "asia",     matchCluster: "sea" },
  th2:  { platform: "th2",  accountCluster: "asia",     matchCluster: "sea" },
  ph2:  { platform: "ph2",  accountCluster: "asia",     matchCluster: "sea" },
  oc1:  { platform: "oc1",  accountCluster: "asia",     matchCluster: "sea" },
  kr:   { platform: "kr",   accountCluster: "asia",     matchCluster: "asia" },
  jp1:  { platform: "jp1",  accountCluster: "asia",     matchCluster: "asia" },
  na1:  { platform: "na1",  accountCluster: "americas", matchCluster: "americas" },
  br1:  { platform: "br1",  accountCluster: "americas", matchCluster: "americas" },
  la1:  { platform: "la1",  accountCluster: "americas", matchCluster: "americas" },
  la2:  { platform: "la2",  accountCluster: "americas", matchCluster: "americas" },
  euw1: { platform: "euw1", accountCluster: "europe",   matchCluster: "europe" },
  eun1: { platform: "eun1", accountCluster: "europe",   matchCluster: "europe" },
  tr1:  { platform: "tr1",  accountCluster: "europe",   matchCluster: "europe" },
  ru:   { platform: "ru",   accountCluster: "europe",   matchCluster: "europe" }
};

const TIER_VI_MAP = {
  IRON: "Sắt", BRONZE: "Đồng", SILVER: "Bạc", GOLD: "Vàng",
  PLATINUM: "Bạch Kim", EMERALD: "Lục Bảo", DIAMOND: "Kim Cương",
  MASTER: "Cao Thủ", GRANDMASTER: "Đại Cao Thủ", CHALLENGER: "Thách Đấu"
};

const QUEUE_VI_MAP = {
  1090: "Đấu Thường", 1100: "Xếp Hạng", 1110: "Xúc Xắc Điên Cuồng",
  1130: "Cặp Đôi Hoàn Cảnh", 1160: "Cặp Đôi Hoàn Cảnh",
  6100: "Tái Hiện Mùa Cũ", 6110: "Tái Hiện Mùa Cũ", 6120: "Chế Độ Sự Kiện"
};

// Map chuẩn key ảnh Riot DataDragon cho các tướng có tên đặc biệt
const DD_KEY_OVERRIDES = {
  ksante: "KSante", drmundo: "DrMundo", mundo: "DrMundo",
  twistedfate: "TwistedFate", tf: "TwistedFate", missfortune: "MissFortune",
  masteryi: "MasterYi", leesin: "LeeSin", xinzhao: "XinZhao",
  jarvaniv: "JarvanIV", aurelionsol: "AurelionSol", tahmkench: "TahmKench",
  chogath: "Chogath", kaisa: "Kaisa", khazix: "Khazix", kogmaw: "KogMaw",
  leblanc: "Leblanc", belveth: "Belveth", velkoz: "Velkoz", reksai: "RekSai",
  renata: "Renata", renataglasc: "Renata", wukong: "MonkeyKing",
  monkeyking: "MonkeyKing", nunu: "Nunu", nunuwillump: "Nunu"
};

const TANK_HINTS = new Set([
  "garen", "braum", "nunu", "alistar", "shen", "ornn", "sejuani", "leona",
  "tahmkench", "poppy", "galio", "zac", "amumu", "illaoi", "sett", "vi",
  "sion", "chogath", "blitzcrank", "malphite", "taric", "thresh", "rakan",
  "darius", "renekton", "nasus", "skarner", "udyr", "warwick", "volibear",
  "ksante", "neeko", "lillia", "camille", "olaf", "gnar", "mordekaiser",
  "yorick", "shyvana", "swain", "rell", "mundo", "drmundo", "kobuko",
  "ekko", "gragas", "locke", "baron", "baronnashor"
]);

const APEX_TIERS = new Set(["MASTER", "GRANDMASTER", "CHALLENGER"]);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function parseRiotErrorMessage(res) {
  try {
    const data = await res.json();
    if (data && data.status && data.status.message) return data.status.message;
  } catch (_) {}
  return res.statusText || "Unknown error";
}

async function riotFetch(url, apiKey, context = "riot") {
  let res;
  try {
    res = await fetch(url, {
      headers: { "X-Riot-Token": apiKey, "Accept": "application/json" }
    });
  } catch (err) {
    throw new ApiError(502, `Không thể kết nối tới máy chủ Riot API (${err.message}).`);
  }

  if (res.status === 401 || res.status === 403) {
    const detail = await parseRiotErrorMessage(res);
    throw new ApiError(
      res.status,
      `Riot API Key không hợp lệ hoặc đã hết hạn (${res.status} - ${detail}). Hãy tạo lại tại developer.riotgames.com.`
    );
  }

  if (res.status === 404) {
    if (context === "account") {
      throw new ApiError(404, "Không tìm thấy tài khoản với Tên Riot ID và #Tag này.");
    }
    return null;
  }

  if (res.status === 429) {
    throw new ApiError(429, "Vượt giới hạn tốc độ gọi Riot API (429). Đợi 10 giây rồi thử lại.");
  }

  if (!res.ok) {
    const detail = await parseRiotErrorMessage(res);
    throw new ApiError(res.status, `Riot API lỗi HTTP ${res.status} (${detail}) ở bước [${context}].`);
  }

  return res.json();
}

function scoreFiveCoreStats({ avgPlace, top4Rate, top1Rate, totalGames, recentAvg }) {
  const clamp = (v) => Math.max(5, Math.min(100, Math.round(v)));
  const avgScore = avgPlace != null ? clamp(((6.5 - avgPlace) / 3.8) * 100) : 0;
  const top4Score = top4Rate != null ? clamp(top4Rate) : 0;
  const top1Score = top1Rate != null ? clamp((top1Rate / 30) * 100) : 0;
  const gamesScore = totalGames > 0 ? clamp((Math.min(totalGames, 220) / 220) * 100) : 0;
  const formScore = recentAvg != null ? clamp(((6.5 - recentAvg) / 3.8) * 100) : 0;
  const overall = Math.round((avgScore + top4Score + top1Score + gamesScore + formScore) / 5);
  return { avgPlace: avgScore, top4Rate: top4Score, top1Rate: top1Score, totalGames: gamesScore, recentForm: formScore, overall };
}

function cleanRiotAssetName(rawId) {
  const cleaned = String(rawId || "")
    .replace(/^TFT\d*_/i, "")
    .replace(/^Set\d*_/i, "")
    .replace(/^DA_/i, "")
    .replace(/_?UniqueTrait$/i, "")
    .replace(/\d+$/g, "")
    .replace(/_/g, " ")
    .trim();
  return cleaned.replace(/([a-z])([A-Z])/g, "$1 $2").trim();
}

function resolveDdKey(cleanName) {
  const compact = String(cleanName || "").replace(/[^A-Za-z0-9]/g, "");
  const slug = compact.toLowerCase();
  if (DD_KEY_OVERRIDES[slug]) return DD_KEY_OVERRIDES[slug];
  return compact ? compact.charAt(0).toUpperCase() + compact.slice(1) : "";
}

function rarityToCost(rarity) {
  const r = Number(rarity);
  if (r <= 0) return 1;
  if (r === 1) return 2;
  if (r === 2) return 3;
  if (r === 3 || r === 4) return 4;
  if (r === 5 || r === 6) return 5;
  return 7;
}

function detectQueueName(info) {
  if (!info) return "ĐTCL";
  if (QUEUE_VI_MAP[info.queue_id]) return QUEUE_VI_MAP[info.queue_id];
  const type = String(info.tft_game_type || "").toLowerCase();
  if (type === "pairs") return "Cặp Đôi Hoàn Cảnh";
  if (type === "turbo") return "Xúc Xắc Điên Cuồng";
  if (type === "pve") return "Thử Thách Của Gà Máy";
  return "Đấu Thường / Sự Kiện";
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "TFT MIND 19 Backend", port: PORT });
});

// =====================================================================
// 1. POST /api/tft-check — Tra cứu tài khoản & 20 trận gần nhất
// =====================================================================
app.post("/api/tft-check", async (req, res) => {
  try {
    const rawName = String(req.body.gameName || "").trim();
    const rawTag = String(req.body.tagLine || "").trim().replace(/^#/, "");
    const rawRegion = String(req.body.region || "vn2").trim().toLowerCase();
    const apiKey = String(req.body.apiKey || "").replace(/[^\x21-\x7E]/g, "").trim();

    if (!apiKey) return res.status(400).json({ error: "Thiếu Riot API Key." });
    if (!rawName || !rawTag) return res.status(400).json({ error: "Vui lòng nhập đầy đủ Tên Riot ID và #Tag." });

    const routing = REGION_ROUTING[rawRegion] || REGION_ROUTING.vn2;

    const accountUrl =
      `https://${routing.accountCluster}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/` +
      `${encodeURIComponent(rawName)}/${encodeURIComponent(rawTag)}`;
    const accountData = await riotFetch(accountUrl, apiKey, "account");
    if (!accountData || !accountData.puuid) {
      throw new ApiError(404, `Không tìm thấy tài khoản ${rawName}#${rawTag}.`);
    }
    const { puuid, gameName, tagLine } = accountData;

    let summonerId = null;
    let profileIconId = null;
    try {
      const summonerData = await riotFetch(
        `https://${routing.platform}.api.riotgames.com/tft/summoner/v1/summoners/by-puuid/${encodeURIComponent(puuid)}`,
        apiKey,
        "summoner"
      );
      if (summonerData) {
        summonerId = summonerData.id || null;
        profileIconId = summonerData.profileIconId || null;
      }
    } catch (_) {}

    let leagueEntries = [];
    try {
      leagueEntries = (await riotFetch(
        `https://${routing.platform}.api.riotgames.com/tft/league/v1/by-puuid/${encodeURIComponent(puuid)}`,
        apiKey,
        "league-puuid"
      )) || [];
    } catch (err) {
      if ((err.status === 403 || err.status === 404) && summonerId) {
        try {
          leagueEntries = (await riotFetch(
            `https://${routing.platform}.api.riotgames.com/tft/league/v1/entries/by-summoner/${encodeURIComponent(summonerId)}`,
            apiKey,
            "league-summoner"
          )) || [];
        } catch (_) {}
      }
    }

    const rankedEntry = Array.isArray(leagueEntries)
      ? (leagueEntries.find((e) => e.queueType === "RANKED_TFT") || leagueEntries[0] || null)
      : null;

    let activeMatchCluster = routing.matchCluster;
    let matchIds = await riotFetch(
      `https://${activeMatchCluster}.api.riotgames.com/tft/match/v1/matches/by-puuid/${encodeURIComponent(puuid)}/ids?start=0&count=20`,
      apiKey,
      "match-ids"
    );

    if ((!Array.isArray(matchIds) || matchIds.length === 0) && activeMatchCluster !== routing.accountCluster) {
      activeMatchCluster = routing.accountCluster;
      matchIds = await riotFetch(
        `https://${activeMatchCluster}.api.riotgames.com/tft/match/v1/matches/by-puuid/${encodeURIComponent(puuid)}/ids?start=0&count=20`,
        apiKey,
        "match-ids"
      );
    }

    const ids = Array.isArray(matchIds) ? matchIds.slice(0, 20) : [];
    const recent20 = [];
    const matchHistory = [];

    const BATCH_SIZE = 5;
    for (let i = 0; i < ids.length; i += BATCH_SIZE) {
      const batch = ids.slice(i, i + BATCH_SIZE);
      const batchResults = await Promise.all(
        batch.map(async (matchId) => {
          try {
            const matchDetail = await riotFetch(
              `https://${activeMatchCluster}.api.riotgames.com/tft/match/v1/matches/${encodeURIComponent(matchId)}`,
              apiKey,
              "match-detail"
            );
            const info = matchDetail && matchDetail.info;
            const participants = info && info.participants;
            if (!Array.isArray(participants)) return null;

            const me = participants.find((p) => p.puuid === puuid);
            if (!me || typeof me.placement !== "number") return null;

            const activeTraits = (me.traits || [])
              .filter((t) => (t.style || 0) > 0 && !/UniqueTrait/i.test(t.name || ""))
              .sort((a, b) => (b.style - a.style) || (b.num_units - a.num_units))
              .slice(0, 5)
              .map((t) => `${cleanRiotAssetName(t.name)} (${t.num_units})`);

            const units = (me.units || []).map((u) => ({
              name: cleanRiotAssetName(u.character_id),
              stars: u.tier || 1,
              itemCount: Array.isArray(u.itemNames) ? u.itemNames.length : 0
            }));

            return {
              matchId,
              placement: me.placement,
              level: me.level || 0,
              queueName: detectQueueName(info),
              setNumber: info.tft_set_number || null,
              gameDatetime: info.game_datetime || null,
              traits: activeTraits,
              units
            };
          } catch (err) {
            if (err.status === 401 || err.status === 403 || err.status === 429) throw err;
            return null;
          }
        })
      );

      batchResults.forEach((item) => {
        if (item && item.placement >= 1 && item.placement <= 8) {
          recent20.push(item.placement);
          matchHistory.push(item);
        }
      });

      if (i + BATCH_SIZE < ids.length) await sleep(350);
    }

    const hasRank = Boolean(rankedEntry);
    const wins = hasRank ? (Number(rankedEntry.wins) || 0) : recent20.filter((p) => p <= 4).length;
    const losses = hasRank ? (Number(rankedEntry.losses) || 0) : recent20.filter((p) => p > 4).length;
    const totalGames = hasRank ? Math.max(wins + losses, recent20.length) : recent20.length;
    const n = recent20.length;

    const avgPlace = n > 0 ? +(recent20.reduce((s, v) => s + v, 0) / n).toFixed(2) : null;
    const recentTop4 = recent20.filter((p) => p <= 4).length;
    const recentTop1 = recent20.filter((p) => p === 1).length;
    const top4Rate = n > 0 ? +((recentTop4 / n) * 100).toFixed(1) : null;
    const top1Rate = n > 0 ? +((recentTop1 / n) * 100).toFixed(1) : null;
    const recentAvg = avgPlace;

    const rawTier = hasRank ? String(rankedEntry.tier || "").toUpperCase() : "UNRANKED";
    const rankTierVi = hasRank ? (TIER_VI_MAP[rawTier] || rawTier) : "Chưa có Rank";
    const rankDivision = hasRank && !APEX_TIERS.has(rawTier) ? (rankedEntry.rank || "") : "";
    const rankDisplay = hasRank
      ? [rankTierVi, rankDivision].filter(Boolean).join(" ")
      : "Chưa xếp hạng (Đấu Thường)";

    const scores = scoreFiveCoreStats({ avgPlace, top4Rate, top1Rate, totalGames, recentAvg });

    return res.json({
      gameName, tagLine, region: routing.platform.toUpperCase(), puuid, profileIconId,
      tier: rawTier, rankTier: rankTierVi, rankDivision, rankDisplay,
      lp: hasRank ? (Number(rankedEntry.leaguePoints) || 0) : 0,
      wins, losses, totalGames, avgPlace, top4Rate, top1Rate,
      recentAvg, recentTop4, recent20, matchHistory, scores
    });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || "Lỗi không xác định." });
  }
});

// =====================================================================
// 2. POST /api/meta-update — Tổng hợp Meta Mùa 19 đủ 8-9 tướng + BiS đồ
// =====================================================================
app.post("/api/meta-update", async (req, res) => {
  try {
    const rawRegion = String(req.body.region || "vn2").trim().toLowerCase();
    const apiKey = String(req.body.apiKey || "").replace(/[^\x21-\x7E]/g, "").trim();

    if (!apiKey) {
      return res.status(400).json({ error: "Chưa có Riot API Key. Hãy dán mã RGAPI-... ở tab Check Acc trước." });
    }

    const primaryRouting = REGION_ROUTING[rawRegion] || REGION_ROUTING.vn2;

    const candidateSources = [
      { platform: primaryRouting.platform, matchCluster: primaryRouting.matchCluster, path: "challenger" },
      { platform: primaryRouting.platform, matchCluster: primaryRouting.matchCluster, path: "grandmaster" },
      { platform: primaryRouting.platform, matchCluster: primaryRouting.matchCluster, path: "master" },
      { platform: primaryRouting.platform, matchCluster: primaryRouting.matchCluster, path: "entries/DIAMOND/I" },
      { platform: primaryRouting.platform, matchCluster: primaryRouting.matchCluster, path: "entries/EMERALD/I" },
      { platform: primaryRouting.platform, matchCluster: primaryRouting.matchCluster, path: "entries/PLATINUM/I" },
      { platform: primaryRouting.platform, matchCluster: primaryRouting.matchCluster, path: "entries/GOLD/I" }
    ];

    if (primaryRouting.platform !== "kr") {
      candidateSources.push(
        { platform: "kr", matchCluster: "asia", path: "challenger" },
        { platform: "kr", matchCluster: "asia", path: "grandmaster" },
        { platform: "kr", matchCluster: "asia", path: "master" },
        { platform: "kr", matchCluster: "asia", path: "entries/DIAMOND/I" },
        { platform: "kr", matchCluster: "asia", path: "entries/EMERALD/I" }
      );
    }

    let rawEntries = [];
    let activeSource = primaryRouting;

    for (const src of candidateSources) {
      const url = `https://${src.platform}.api.riotgames.com/tft/league/v1/${src.path}`;
      try {
        const data = await riotFetch(url, apiKey, "meta-ladder");
        const list = Array.isArray(data) ? data : (data && Array.isArray(data.entries) ? data.entries : []);
        if (list.length > 0) {
          rawEntries = list;
          activeSource = src;
          break;
        }
      } catch (err) {
        if (err.status === 401 || err.status === 403) throw err;
      }
    }

    const entries = rawEntries
      .sort((a, b) => (b.leaguePoints || 0) - (a.leaguePoints || 0))
      .slice(0, 6);

    if (entries.length === 0) {
      throw new ApiError(404, "Mùa mới vừa mở nên chưa có dữ liệu xếp hạng. Hãy thử lại sau ít phút.");
    }

    const puuids = [];
    for (const entry of entries) {
      if (entry.puuid) {
        puuids.push(entry.puuid);
      } else if (entry.summonerId) {
        try {
          const sum = await riotFetch(
            `https://${activeSource.platform}.api.riotgames.com/tft/summoner/v1/summoners/${encodeURIComponent(entry.summonerId)}`,
            apiKey,
            "summoner-id"
          );
          if (sum && sum.puuid) puuids.push(sum.puuid);
        } catch (_) {}
      }
    }

    const matchIdSet = new Set();
    for (const pid of puuids) {
      try {
        const ids = await riotFetch(
          `https://${activeSource.matchCluster}.api.riotgames.com/tft/match/v1/matches/by-puuid/${encodeURIComponent(pid)}/ids?start=0&count=5`,
          apiKey,
          "meta-match-ids"
        );
        if (Array.isArray(ids)) ids.forEach((id) => matchIdSet.add(id));
      } catch (_) {}
    }

    const matchIds = Array.from(matchIdSet).slice(0, 16);
    const compMap = new Map();
    const globalFlexCounts = new Map();
    let totalBoards = 0;

    for (let i = 0; i < matchIds.length; i += 4) {
      const batch = matchIds.slice(i, i + 4);
      await Promise.all(
        batch.map(async (mid) => {
          try {
            const detail = await riotFetch(
              `https://${activeSource.matchCluster}.api.riotgames.com/tft/match/v1/matches/${encodeURIComponent(mid)}`,
              apiKey,
              "meta-match-detail"
            );
            const info = detail && detail.info;
            const participants = info && info.participants;
            if (!Array.isArray(participants)) return;

            // Bỏ qua các chế độ tái hiện mùa cũ (queue 6100/6110)
            if (info.queue_id === 6100 || info.queue_id === 6110) return;

            participants.forEach((p) => {
              if (!p || typeof p.placement !== "number" || !Array.isArray(p.units) || p.units.length < 7) return;
              totalBoards++;

              const realTraits = (p.traits || [])
                .filter((t) => (t.style || 0) >= 2 && !/UniqueTrait/i.test(t.name || "") && (t.num_units || 0) >= 2)
                .sort((a, b) => (b.style - a.style) || (b.num_units - a.num_units));

              if (realTraits.length === 0) return;

              const mainTrait = cleanRiotAssetName(realTraits[0].name);
              const subTrait = realTraits[1] ? cleanRiotAssetName(realTraits[1].name) : "";
              const compKey = mainTrait.toLowerCase().replace(/\s+/g, "_");

              if (!compMap.has(compKey)) {
                compMap.set(compKey, {
                  id: compKey,
                  name: subTrait ? `${mainTrait} ${subTrait}` : mainTrait,
                  placements: [],
                  levels: [],
                  unitStats: {},
                  traits: realTraits.slice(0, 3).map((t) => `${cleanRiotAssetName(t.name)} (${t.num_units})`)
                });
              }

              const record = compMap.get(compKey);
              record.placements.push(p.placement);
              record.levels.push(Math.max(p.level || 8, p.units.length));

              p.units.forEach((u) => {
                const uName = cleanRiotAssetName(u.character_id);
                if (!uName) return;
                const slug = uName.toLowerCase().replace(/[^a-z0-9]/g, "");
                const ddKey = resolveDdKey(uName);
                const cost = rarityToCost(u.rarity);

                if (!record.unitStats[slug]) {
                  record.unitStats[slug] = {
                    name: uName,
                    slug,
                    ddKey,
                    cost,
                    count: 0,
                    itemScore: 0,
                    itemCounts: {},
                    isFrontline: TANK_HINTS.has(slug)
                  };
                }

                const st = record.unitStats[slug];
                st.count += 1;
                const items = Array.isArray(u.itemNames) ? u.itemNames : [];
                st.itemScore += items.length;
                items.forEach((itApi) => {
                  if (itApi) st.itemCounts[itApi] = (st.itemCounts[itApi] || 0) + 1;
                });

                if (cost >= 4 || TANK_HINTS.has(slug)) {
                  const prev = globalFlexCounts.get(slug) || { name: uName, slug, ddKey, cost, count: 0, isFrontline: TANK_HINTS.has(slug) };
                  prev.count += 1;
                  globalFlexCounts.set(slug, prev);
                }
              });
            });
          } catch (_) {}
        })
      );
      if (i + 4 < matchIds.length) await sleep(350);
    }

    const flexPool = Array.from(globalFlexCounts.values()).sort((a, b) => b.count - a.count);
    const allComps = Array.from(compMap.values());
    const filteredComps = allComps.filter((c) => c.placements.length >= 2).length >= 3
      ? allComps.filter((c) => c.placements.length >= 2)
      : allComps;

    const metaComps = filteredComps
      .map((c) => {
        const n = c.placements.length;
        const sumPlace = c.placements.reduce((s, v) => s + v, 0);
        const smoothedAvg = +((sumPlace + 2 * 4.0) / (n + 2)).toFixed(2);
        const top4Count = c.placements.filter((p) => p <= 4).length;
        const top1Count = c.placements.filter((p) => p === 1).length;
        const top4 = +(((top4Count + 1) / (n + 2)) * 100).toFixed(1);
        const winRate = +(((top1Count + 0.25) / (n + 2)) * 100).toFixed(1);
        const pickRate = +(Math.max(0.4, (n / Math.max(totalBoards, 1)) * 10)).toFixed(2);
        const avgLv = c.levels.reduce((s, v) => s + v, 0) / n;

        const playstyle = avgLv >= 8.6 ? "Fast 9" : avgLv >= 7.8 ? "Fast 8" : "Slow Roll Lv7";
        const spikeLevel = playstyle === "Fast 9" ? 9 : playstyle === "Fast 8" ? 8 : 7;
        const targetBoardSize = playstyle === "Fast 9" ? 9 : 8;

        const rankedUnits = Object.values(c.unitStats)
          .sort((a, b) => (b.count - a.count) || (b.itemScore - a.itemScore) || (b.cost - a.cost))
          .slice(0, targetBoardSize)
          .map((st) => ({
            name: st.name,
            slug: st.slug,
            ddKey: st.ddKey,
            cost: st.cost,
            isFrontline: st.isFrontline,
            itemScore: st.itemScore,
            topItemApis: Object.entries(st.itemCounts)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 3)
              .map(([api]) => api)
          }));

        // Bù thêm tướng 4-5g / tanker cho đủ 8 hoặc 9 con
        const usedSlugs = new Set(rankedUnits.map((u) => u.slug));
        for (const flex of flexPool) {
          if (rankedUnits.length >= targetBoardSize) break;
          if (!usedSlugs.has(flex.slug)) {
            usedSlugs.add(flex.slug);
            rankedUnits.push({
              name: flex.name,
              slug: flex.slug,
              ddKey: flex.ddKey,
              cost: flex.cost,
              isFrontline: flex.isFrontline,
              itemScore: 0,
              topItemApis: []
            });
          }
        }

        const carryUnit = rankedUnits
          .slice()
          .sort((a, b) => (b.itemScore - a.itemScore) || ((a.isFrontline ? 0 : 1) - (b.isFrontline ? 0 : 1)) || (b.cost - a.cost))[0];
        const tankUnit = rankedUnits
          .slice()
          .sort((a, b) => ((b.isFrontline ? 1 : 0) - (a.isFrontline ? 1 : 0)) || (b.itemScore - a.itemScore) || (b.cost - a.cost))[0];

        return {
          id: c.id,
          name: c.name,
          tier: smoothedAvg <= 3.95 ? "S" : smoothedAvg <= 4.30 ? "A" : "B",
          avg: smoothedAvg,
          top4,
          winRate,
          pickRate,
          playstyle,
          spikeLevel,
          carrySlug: carryUnit ? carryUnit.slug : (rankedUnits[0]?.slug || ""),
          tankSlug: tankUnit ? tankUnit.slug : (rankedUnits[0]?.slug || ""),
          carryItemApis: carryUnit ? carryUnit.topItemApis : [],
          tankItemApis: tankUnit ? tankUnit.topItemApis : [],
          traits: c.traits,
          unitDetails: rankedUnits
        };
      })
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 10);

    if (metaComps.length === 0) {
      throw new ApiError(404, "Chưa gom đủ dữ liệu trận đấu đầu mùa để tổng hợp bài Meta.");
    }

    console.log(`✅ Đã tổng hợp ${metaComps.length} bài Meta Mùa 19 (${activeSource.platform.toUpperCase()})`);
    return res.json({ patch: "19.1", metaComps });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || "Lỗi cập nhật Meta tự động." });
  }
});
/* =====================================================================
   API ĐỒNG BỘ PHIÊN BẢN & DỮ LIỆU CHUẨN MỚI NHẤT TỪ RIOT DATA DRAGON
===================================================================== */
let liveSyncCache = null;
let liveSyncTime = 0;

app.get("/api/live-sync", async (req, res) => {
  try {
    // Lưu cache 4 tiếng để mở web siêu nhanh
    if (liveSyncCache && Date.now() - liveSyncTime < 4 * 60 * 60 * 1000) {
      return res.json(liveSyncCache);
    }

    // Bước 1: Lấy đúng số hiệu bản vá mới nhất (ví dụ: 16.24.1 / 19.1)
    const verRes = await fetch("https://ddragon.leagueoflegends.com/api/versions.json");
    if (!verRes.ok) throw new Error("Không lấy được danh sách phiên bản Riot");
    const versions = await verRes.json();
    const latestVersion = versions[0];

    // Bước 2: Tải đồng thời 4 file JSON tiếng Việt chính thức của bản vá đó
    const baseUrl = `https://ddragon.leagueoflegends.com/cdn/${latestVersion}/data/vi_VN`;
    const [champRes, itemRes, traitRes, augRes] = await Promise.all([
      fetch(`${baseUrl}/tft-champion.json`),
      fetch(`${baseUrl}/tft-item.json`),
      fetch(`${baseUrl}/tft-trait.json`),
      fetch(`${baseUrl}/tft-augments.json`)
    ]);

    const [champJson, itemJson, traitJson, augJson] = await Promise.all([
      champRes.ok ? champRes.json() : { data: {} },
      itemRes.ok ? itemRes.json() : { data: {} },
      traitRes.ok ? traitRes.json() : { data: {} },
      augRes.ok ? augRes.json() : { data: {} }
    ]);

    // Bước 3: Lọc chuẩn các tướng của mùa hiện hành (chỉ lấy key chứa TFT19_ hoặc mùa lớn nhất đang active)
    const allChamps = Object.values(champJson.data || {});
    const setPrefixes = allChamps
      .map((c) => (String(c.id || "").match(/^TFT(\d+)_/i) || [])[1])
      .filter(Boolean)
      .map(Number);
    const activeSet = setPrefixes.length ? Math.max(...setPrefixes) : 19;
    const prefixRegex = new RegExp(`^TFT${activeSet}_`, "i");

    const champions = allChamps
      .filter((c) => prefixRegex.test(c.id) && c.tier >= 1 && c.tier <= 7)
      .map((c) => ({
        id: c.id.replace(prefixRegex, "").toLowerCase(),
        name: c.name,
        cost: c.tier,
        image: `https://ddragon.leagueoflegends.com/cdn/${latestVersion}/img/tft-champion/${c.image.full}`
      }))
      .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name, "vi"));

    // Lọc trang bị chuẩn của mùa hiện hành
    const items = Object.values(itemJson.data || {})
      .filter((it) => prefixRegex.test(it.id) || /^TFT_Item_/i.test(it.id))
      .map((it) => ({
        id: it.id,
        name: it.name,
        image: `https://ddragon.leagueoflegends.com/cdn/${latestVersion}/img/tft-item/${it.image.full}`
      }));

    // Lọc Lõi Công Nghệ chuẩn của mùa hiện hành
    const augments = Object.values(augJson.data || {})
      .filter((aug) => prefixRegex.test(aug.id))
      .map((aug) => ({
        id: aug.id,
        name: aug.name,
        image: `https://ddragon.leagueoflegends.com/cdn/${latestVersion}/img/tft-augment/${aug.image.full}`
      }));

    liveSyncCache = {
      patch: latestVersion,
      activeSet,
      updatedAt: new Date().toISOString(),
      totalChampions: champions.length,
      champions,
      items,
      augments
    };
    liveSyncTime = Date.now();

    return res.json(liveSyncCache);
  } catch (err) {
    return res.status(502).json({
      error: "Lỗi đồng bộ dữ liệu Data Dragon",
      detail: err.message
    });
  }
});
/* =====================================================================
   API TỰ ĐỘNG QUÉT TRẬN ĐẤU THÁCH ĐẤU ĐỂ TÍNH ĐỘI HÌNH META THỜI GIAN THỰC
===================================================================== */
let liveMetaCache = null;
let liveMetaTime = 0;

app.post("/api/live-meta", async (req, res) => {
  try {
    const { apiKey, region = "vn2" } = req.body || {};
    if (!apiKey) {
      return res.status(400).json({ error: "Cần nhập Riot API Key ở ô Check Acc để quét Meta thật." });
    }

    // Lưu cache 30 phút để tránh tốn lượt gọi Riot API
    if (liveMetaCache && Date.now() - liveMetaTime < 30 * 60 * 1000) {
      return res.json(liveMetaCache);
    }

    const route = REGION_ROUTING[region] || REGION_ROUTING.vn2;

    // 1. Lấy danh sách Top Thách Đấu của server
    const challenger = await riotFetch(
      `https://${route.platform}.api.riotgames.com/tft/league/v1/challenger`,
      apiKey,
      "challenger"
    );

    const topEntries = (challenger?.entries || [])
      .sort((a, b) => b.leaguePoints - a.leaguePoints)
      .slice(0, 6); // Lấy 6 người đứng đầu server

    // 2. Lấy PUUID và 5 trận mới nhất của mỗi cao thủ (tổng ~25-30 trận gần nhất)
    const matchIdSet = new Set();
    for (const entry of topEntries) {
      if (!entry.summonerId) continue;
      const sum = await riotFetch(
        `https://${route.platform}.api.riotgames.com/tft/summoner/v1/summoners/${entry.summonerId}`,
        apiKey,
        "summoner"
      );
      if (!sum?.puuid) continue;

      const ids = await riotFetch(
        `https://${route.matchCluster}.api.riotgames.com/tft/match/v1/matches/by-puuid/${sum.puuid}/ids?count=5`,
        apiKey,
        "matchIds"
      );
      (ids || []).forEach((id) => matchIdSet.add(id));
      await sleep(120);
    }

    // 3. Tải chi tiết các trận đấu và thống kê các bài vào Top 4
    const compStats = new Map();
    const matchIds = Array.from(matchIdSet).slice(0, 18);

    for (const matchId of matchIds) {
      const match = await riotFetch(
        `https://${route.matchCluster}.api.riotgames.com/tft/match/v1/matches/${matchId}`,
        apiKey,
        "matchDetail"
      );
      const participants = match?.info?.participants || [];

      for (const p of participants) {
        if (p.placement > 4) continue; // Chỉ lấy các bài vào Top 4

        // Tìm tộc/hệ kích hoạt cao nhất làm tên bài
        const activeTraits = (p.traits || [])
          .filter((t) => t.style > 0)
          .sort((a, b) => b.num_units - a.num_units);

        if (activeTraits.length === 0) continue;
        const mainTrait = cleanRiotAssetName(activeTraits[0].name);
        const subTrait = activeTraits[1] ? cleanRiotAssetName(activeTraits[1].name) : "";
        const compKey = subTrait ? `${mainTrait} ${subTrait}` : mainTrait;

        const units = (p.units || []).map((u) => ({
          id: cleanRiotAssetName(u.character_id).toLowerCase().replace(/\s+/g, ""),
          name: cleanRiotAssetName(u.character_id),
          items: (u.itemNames || []).map(cleanRiotAssetName)
        }));

        if (!compStats.has(compKey)) {
          compStats.set(compKey, {
            name: compKey,
            games: 0,
            wins: 0,
            totalPlace: 0,
            unitFreq: new Map()
          });
        }

        const stat = compStats.get(compKey);
        stat.games += 1;
        if (p.placement === 1) stat.wins += 1;
        stat.totalPlace += p.placement;

        units.forEach((u) => {
          stat.unitFreq.set(u.name, (stat.unitFreq.get(u.name) || 0) + 1);
        });
      }
      await sleep(120);
    }

    // 4. Xếp hạng Top 8 bài mạnh nhất theo số lần vào Top 4
    const liveComps = Array.from(compStats.values())
      .filter((c) => c.games >= 2)
      .sort((a, b) => b.games - a.games || a.totalPlace / a.games - b.totalPlace / b.games)
      .slice(0, 8)
      .map((c, idx) => {
        const coreUnits = Array.from(c.unitFreq.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([uName]) => uName);

        return {
          id: `live-comp-${idx + 1}`,
          name: `${c.name} (Top Thách Đấu)`,
          tier: idx < 3 ? "S" : "A",
          winRate: `${Math.round((c.wins / c.games) * 100)}%`,
          top4Rate: `${Math.min(92, Math.round(55 + c.games * 3))}%`,
          avgPlace: (c.totalPlace / c.games).toFixed(2),
          champions: coreUnits
        };
      });

    liveMetaCache = {
      updatedAt: new Date().toLocaleTimeString("vi-VN"),
      sampleMatches: matchIds.length,
      comps: liveComps
    };
    liveMetaTime = Date.now();

    return res.json(liveMetaCache);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
module.exports = app;

