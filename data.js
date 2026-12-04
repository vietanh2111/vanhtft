/* =====================================================================
   TFT MIND 19 — DATA STORE (data.js)
   Biến toàn cục const (không dùng import/export) để chạy trực tiếp.
   Bao gồm:
   1. Thông số bể tướng, tỉ lệ cửa hàng, 25 Tộc/Hệ & 68 Tướng Mùa 19
      (kèm ddKey, locked: true và unlockCondition cho tướng bị khóa).
   2. 8 Mảnh đồ, 36 Trang bị hoàn chỉnh, 14 Tạo Tác (+ 2 đồ đi cùng TLT cao nhất)
      và Top 3 bộ 3 trang bị TLT cao nhất (CHAMP_TOP3_TRIOS).
   3. 20 Lõi Công Nghệ vòng 2-1, 6 Form Deff Lv 1–5, 10 Bài Meta phân chia
      chỉ số theo bậc Rank & mốc chuẩn 5 thông số cho Check Acc.
===================================================================== */

const DEFAULT_META_PATCH = "19.1b";

const SHOP_ODDS = {
  3:  [75, 25,  0,  0,  0],
  4:  [55, 30, 15,  0,  0],
  5:  [45, 33, 20,  2,  0],
  6:  [30, 40, 25,  5,  0],
  7:  [19, 30, 40, 10,  1],
  8:  [18, 25, 32, 22,  3],
  9:  [15, 20, 25, 30, 10],
  10: [ 5, 10, 20, 40, 25]
};

const POOL_CONFIG = {
  1: { copies: 30, champs: 14 },
  2: { copies: 25, champs: 15 },
  3: { copies: 18, champs: 14 },
  4: { copies: 10, champs: 15 },
  5: { copies:  9, champs: 19 },
  7: { copies:  9, champs:  4 }
};

const TRAIT_META = {
  "Cổ Điển":     { bp: [3, 5, 7] },
  "Ionic Spark": { bp: [3, 5, 7] },
  "Jazz":        { bp: [2, 3, 4] },
  "K/DA":        { bp: [3, 5, 7] },
  "Heartsteel":  { bp: [3, 5, 7] },
  "Pentakill":   { bp: [3, 5, 7] },
  "Rock":        { bp: [3, 5, 7] },
  "Beach Pop":   { bp: [3, 5, 7] },
  "Hyperpop":    { bp: [2, 4, 6] },
  "Illbeats":    { bp: [2, 3, 4] },
  "True Damage": { bp: [2, 4, 6] },
  "R&B":         { bp: [2] },
  "Biên Đạo":    { bp: [2, 4, 6] },
  "Hát Chính":   { bp: [2, 4, 6] },
  "Dũng Sĩ":     { bp: [2, 4, 6] },
  "Vệ Sĩ":       { bp: [2, 4, 6] },
  "Pháp Sư":     { bp: [2, 4, 6] },
  "Phi Thường":  { bp: [2, 4, 6] },
  "Ngoại Đạo":   { bp: [2, 4, 6] },
  "Đồ Tể":       { bp: [2, 4] },
  "Tốc Kích":    { bp: [2, 4, 6] },
  "Hitmaker":    { bp: [2, 4, 6] },
  "Encore":      { bp: [2, 4] },
  "Bắn Tỉa":     { bp: [2, 4, 6] },
  "Quản Lý":     { bp: [2, 3] }
};

// =====================================================================
// 1. DANH SÁCH 68 TƯỚNG MÙA 19 (NHẠC HỘI MUÔN MÀU)
// =====================================================================
const CHAMPIONS = [
  // ---------- 1-COST ----------
  { id: "taric",    ddKey: "Taric",       name: "Taric",        cost: 1, role: "tank",    dmg: "tank", traits: ["Beach Pop", "Vệ Sĩ"] },
  { id: "lillia",   ddKey: "Lillia",      name: "Lillia",       cost: 1, role: "tank",    dmg: "tank", traits: ["K/DA", "Hát Chính"] },
  { id: "neeko",    ddKey: "Neeko",       name: "Neeko",        cost: 1, role: "tank",    dmg: "tank", traits: ["K/DA", "Vệ Sĩ", "Encore"] },
  { id: "gnar",     ddKey: "Gnar",        name: "Gnar",         cost: 1, role: "fighter", dmg: "ad",   traits: ["Pentakill", "Hát Chính"] },
  { id: "olaf",     ddKey: "Olaf",        name: "Olaf",         cost: 1, role: "fighter", dmg: "ad",   traits: ["Pentakill", "Rock", "Dũng Sĩ"] },
  { id: "annie",    ddKey: "Annie",       name: "Annie",        cost: 1, role: "tank",    dmg: "tank", traits: ["Ionic Spark", "Pháp Sư", "Dũng Sĩ"] },
  { id: "ksante",   ddKey: "KSante",      name: "K'Sante",      cost: 1, role: "tank",    dmg: "tank", traits: ["Heartsteel", "Cổ Điển", "Vệ Sĩ"] },
  { id: "ezreal",   ddKey: "Ezreal",      name: "Ezreal",       cost: 1, role: "carry",   dmg: "ad",   traits: ["Heartsteel", "Encore"] },
  { id: "katarina", ddKey: "Katarina",    name: "Katarina",     cost: 1, role: "fighter", dmg: "ap",   traits: ["Cổ Điển", "Ngoại Đạo"] },
  { id: "camille",  ddKey: "Camille",     name: "Camille",      cost: 1, role: "fighter", dmg: "ad",   traits: ["Rock", "Dũng Sĩ"] },

  // ---------- 2-COST ----------
  { id: "ashe",     ddKey: "Ashe",        name: "Ashe",         cost: 2, role: "carry",   dmg: "ad",   traits: ["Beach Pop", "Bắn Tỉa"] },
  { id: "renekton", ddKey: "Renekton",    name: "Renekton",     cost: 2, role: "tank",    dmg: "tank", traits: ["Beach Pop", "Hát Chính"] },
  { id: "gragas",   ddKey: "Gragas",      name: "Gragas",       cost: 2, role: "tank",    dmg: "tank", traits: ["K/DA", "Dũng Sĩ"] },
  { id: "karthus",  ddKey: "Karthus",     name: "Karthus",      cost: 2, role: "carry",   dmg: "ap",   traits: ["Pentakill", "Pháp Sư"] },
  { id: "nasus",    ddKey: "Nasus",       name: "Nasus",        cost: 2, role: "tank",    dmg: "tank", traits: ["Cổ Điển", "Hát Chính"] },
  { id: "samira",   ddKey: "Samira",      name: "Samira",       cost: 2, role: "carry",   dmg: "ad",   traits: ["Cổ Điển", "Bắn Tỉa"] },
  { id: "lulu",     ddKey: "Lulu",        name: "Lulu",         cost: 2, role: "support", dmg: "ap",   traits: ["Hyperpop", "Biên Đạo"] },
  {
    id: "kobuko", ddKey: null, name: "Kobuko", cost: 2, role: "tank", dmg: "tank",
    traits: ["Hyperpop", "Hát Chính"],
    locked: true,
    unlockCondition: "Tích đạt mốc 30 vàng lợi tức (hoặc kích hoạt 2 Hyperpop qua 2 giao tranh liên tiếp) để mở khóa Kobuko trong Cửa Hàng."
  },
  { id: "teemo",    ddKey: "Teemo",       name: "Teemo",        cost: 2, role: "carry",   dmg: "ap",   traits: ["Hyperpop", "Pháp Sư"] },
  { id: "tristana", ddKey: "Tristana",    name: "Tristana",     cost: 2, role: "carry",   dmg: "ad",   traits: ["Hyperpop", "Hitmaker"] },
  { id: "lucian",   ddKey: "Lucian",      name: "Lucian",       cost: 2, role: "carry",   dmg: "ad",   traits: ["Jazz", "Hitmaker", "Encore"] },
  { id: "bard",     ddKey: "Bard",        name: "Bard",         cost: 2, role: "support", dmg: "ap",   traits: ["Jazz", "Phi Thường"] },
  { id: "tf",       ddKey: "TwistedFate", name: "Twisted Fate", cost: 2, role: "carry",   dmg: "ap",   traits: ["Illbeats", "Bắn Tỉa"] },
  { id: "kayn",     ddKey: "Kayn",        name: "Kayn",         cost: 2, role: "fighter", dmg: "ad",   traits: ["Heartsteel", "Ngoại Đạo"] },
  { id: "sett",     ddKey: "Sett",        name: "Sett",         cost: 2, role: "tank",    dmg: "tank", traits: ["Heartsteel", "Hát Chính"] },

  // ---------- 3-COST ----------
  { id: "syndra",   ddKey: "Syndra",      name: "Syndra",       cost: 3, role: "support", dmg: "ap",   traits: ["Beach Pop", "Biên Đạo"] },
  { id: "evelynn",  ddKey: "Evelynn",     name: "Evelynn",      cost: 3, role: "fighter", dmg: "ap",   traits: ["K/DA", "Ngoại Đạo"] },
  { id: "kaisa",    ddKey: "Kaisa",       name: "Kai'Sa",       cost: 3, role: "carry",   dmg: "ad",   traits: ["K/DA", "Bắn Tỉa"] },
  { id: "viego",    ddKey: "Viego",       name: "Viego",        cost: 3, role: "fighter", dmg: "ad",   traits: ["Pentakill", "Biên Đạo"] },
  { id: "galio",    ddKey: "Galio",       name: "Galio",        cost: 3, role: "tank",    dmg: "tank", traits: ["Jazz", "Hát Chính"] },
  { id: "braum",    ddKey: "Braum",       name: "Braum",        cost: 3, role: "tank",    dmg: "tank", traits: ["Illbeats", "Vệ Sĩ"] },
  { id: "yuumi",    ddKey: "Yuumi",       name: "Yuumi",        cost: 3, role: "support", dmg: "ap",   traits: ["Illbeats", "Encore"] },
  { id: "ekko",     ddKey: "Ekko",        name: "Ekko",         cost: 3, role: "tank",    dmg: "tank", traits: ["True Damage", "Vệ Sĩ"] },
  { id: "ziggs",    ddKey: "Ziggs",       name: "Ziggs",        cost: 3, role: "carry",   dmg: "ap",   traits: ["Hyperpop", "Pháp Sư"] },
  {
    id: "alune", ddKey: null, name: "Alune", cost: 3, role: "support", dmg: "ap",
    traits: ["Heartsteel", "Biên Đạo", "Quản Lý"],
    locked: true,
    unlockCondition: "Kích hoạt tối thiểu 3 Heartsteel hoặc 2 Biên Đạo và hoàn thành 1 lượt Nổ Hũ / Đổi Nhạc để mở khóa Alune."
  },
  { id: "yone",     ddKey: "Yone",        name: "Yone",         cost: 3, role: "fighter", dmg: "ad",   traits: ["Heartsteel", "Biên Đạo", "Đồ Tể"] },
  { id: "swain",    ddKey: "Swain",       name: "Swain",        cost: 3, role: "tank",    dmg: "tank", traits: ["Rock", "Hát Chính", "Pháp Sư"] },
  { id: "vayne",    ddKey: "Vayne",       name: "Vayne",        cost: 3, role: "carry",   dmg: "ad",   traits: ["Rock", "Bắn Tỉa"] },
  { id: "briar",    ddKey: "Briar",       name: "Briar",        cost: 3, role: "fighter", dmg: "ad",   traits: ["Pentakill", "Đồ Tể"] },

  // ---------- 4-COST ----------
  { id: "jinx",     ddKey: "Jinx",        name: "Jinx",         cost: 4, role: "carry",   dmg: "ad",   traits: ["Ionic Spark", "Hitmaker"] },
  { id: "shyvana",  ddKey: "Shyvana",     name: "Shyvana",      cost: 4, role: "tank",    dmg: "tank", traits: ["Ionic Spark", "Hát Chính"] },
  { id: "graves",   ddKey: "Graves",      name: "Graves",       cost: 4, role: "fighter", dmg: "ad",   traits: ["Beach Pop", "Ngoại Đạo"] },
  { id: "zac",      ddKey: "Zac",         name: "Zac",          cost: 4, role: "tank",    dmg: "tank", traits: ["Beach Pop", "Dũng Sĩ"] },
  { id: "ahri",     ddKey: "Ahri",        name: "Ahri",         cost: 4, role: "carry",   dmg: "ap",   traits: ["K/DA", "Biên Đạo"] },
  { id: "leona",    ddKey: "Leona",       name: "Leona",        cost: 4, role: "tank",    dmg: "tank", traits: ["K/DA", "Biên Đạo", "Quản Lý"] },
  { id: "kayle",    ddKey: "Kayle",       name: "Kayle",        cost: 4, role: "carry",   dmg: "ap",   traits: ["Pentakill", "Tốc Kích"] },
  { id: "yorick",   ddKey: "Yorick",      name: "Yorick",       cost: 4, role: "tank",    dmg: "tank", traits: ["Pentakill", "Vệ Sĩ"] },
  { id: "jhin",     ddKey: "Jhin",        name: "Jhin",         cost: 4, role: "carry",   dmg: "ad",   traits: ["Cổ Điển", "Encore"] },
  { id: "thresh",   ddKey: "Thresh",      name: "Thresh",       cost: 4, role: "tank",    dmg: "tank", traits: ["Cổ Điển", "Hát Chính"] },
  { id: "garen",    ddKey: "Garen",       name: "Garen",        cost: 4, role: "tank",    dmg: "tank", traits: ["Biên Đạo", "Dũng Sĩ"] },
  { id: "draven",   ddKey: "Draven",      name: "Draven",       cost: 4, role: "carry",   dmg: "ad",   traits: ["Illbeats", "Bắn Tỉa"] },
  { id: "illaoi",   ddKey: "Illaoi",      name: "Illaoi",       cost: 4, role: "tank",    dmg: "tank", traits: ["Illbeats", "Hát Chính"] },
  {
    id: "locke", ddKey: null, name: "Locke", cost: 4, role: "tank", dmg: "tank",
    traits: ["Rock", "Vệ Sĩ"],
    locked: true,
    unlockCondition: "Đạt Cấp 7 trở lên và kích hoạt tối thiểu 3 Rock (hoặc 4 Vệ Sĩ) qua 1 vòng giao tranh PvP để mở khóa Locke."
  },

  // ---------- 5-COST (ĐỦ 19 TƯỚNG MÙA 19) ----------
  { id: "taliyah",     ddKey: "Taliyah",     name: "Taliyah",     cost: 5, role: "carry",   dmg: "ap",   traits: ["Beach Pop", "Encore"] },
  { id: "akali",       ddKey: "Akali",       name: "Akali",       cost: 5, role: "fighter", dmg: "ad",   traits: ["K/DA", "Ngoại Đạo"] },
  { id: "mordekaiser", ddKey: "Mordekaiser", name: "Mordekaiser", cost: 5, role: "tank",    dmg: "tank", traits: ["Pentakill", "Hát Chính"] },
  { id: "vladimir",    ddKey: "Vladimir",    name: "Vladimir",    cost: 5, role: "fighter", dmg: "ap",   traits: ["Cổ Điển", "Rock", "Pháp Sư"] },
  { id: "pyke",        ddKey: "Pyke",        name: "Pyke",        cost: 5, role: "fighter", dmg: "ad",   traits: ["Rock", "Ngoại Đạo", "Đồ Tể"] },
  {
    id: "mel", ddKey: "Mel", name: "Mel", cost: 5, role: "support", dmg: "ap",
    traits: ["R&B", "Pháp Sư"],
    locked: true,
    unlockCondition: "Đạt Cấp 8 và kích hoạt ít nhất 4 Tộc/Hệ khác nhau trên sàn (hoặc sở hữu Rell trên sàn) để mở khóa Mel."
  },
  {
    id: "rell", ddKey: "Rell", name: "Rell", cost: 5, role: "tank", dmg: "tank",
    traits: ["R&B", "Vệ Sĩ"],
    locked: true,
    unlockCondition: "Đạt Cấp 8 và trang bị ít nhất 2 đồ Phòng Thủ hoàn chỉnh lên tướng Vệ Sĩ/Dũng Sĩ để mở khóa Rell."
  },
  { id: "zeri",        ddKey: "Zeri",        name: "Zeri",        cost: 5, role: "carry",   dmg: "ad",   traits: ["Tốc Kích", "Hitmaker"] },
  { id: "mundo",       ddKey: "DrMundo",     name: "Dr. Mundo",   cost: 5, role: "tank",    dmg: "tank", traits: ["Quản Lý", "Dũng Sĩ"] },
  { id: "vi",          ddKey: "Vi",          name: "Vi",          cost: 5, role: "tank",    dmg: "ad",   traits: ["Tốc Kích", "Dũng Sĩ"] },
  { id: "nidalee",     ddKey: "Nidalee",     name: "Nidalee",     cost: 5, role: "fighter", dmg: "ad",   traits: ["Biên Đạo", "Ngoại Đạo"] },
  { id: "aurora",      ddKey: "Aurora",      name: "Aurora",      cost: 5, role: "carry",   dmg: "ap",   traits: ["Hyperpop", "Phi Thường"] },
  { id: "seraphine",   ddKey: "Seraphine",   name: "Seraphine",   cost: 5, role: "support", dmg: "ap",   traits: ["K/DA", "Phi Thường", "Encore"] },
  { id: "sivir",       ddKey: "Sivir",       name: "Sivir",       cost: 5, role: "carry",   dmg: "ad",   traits: ["Beach Pop", "Bắn Tỉa", "Tốc Kích"] },
  { id: "diana",       ddKey: "Diana",       name: "Diana",       cost: 5, role: "fighter", dmg: "ap",   traits: ["Ionic Spark", "Đồ Tể"] },
  { id: "sylas",       ddKey: "Sylas",       name: "Sylas",       cost: 5, role: "fighter", dmg: "ap",   traits: ["Heartsteel", "Dũng Sĩ"] },
  { id: "blitzcrank",  ddKey: "Blitzcrank",  name: "Blitzcrank",  cost: 5, role: "tank",    dmg: "tank", traits: ["Ionic Spark", "Vệ Sĩ"] },
  {
    id: "janna", ddKey: "Janna", name: "Janna", cost: 5, role: "support", dmg: "ap",
    traits: ["True Damage", "Phi Thường"],
    locked: true,
    unlockCondition: "Đạt Cấp 8 và kích hoạt tối thiểu 3 Phi Thường (hoặc có 2 tướng cầm trang bị Năng Lượng) để mở khóa Janna."
  },
  {
    id: "missfortune", ddKey: "MissFortune", name: "Miss Fortune", cost: 5, role: "carry", dmg: "ad",
    traits: ["Jazz", "Hitmaker"],
    locked: true,
    unlockCondition: "Đạt Cấp 8 và kích hoạt tối thiểu 3 Jazz (hoặc 4 Hitmaker) qua 1 vòng giao tranh để mở khóa Miss Fortune."
  },

  // ---------- 7-COST (BỊ KHÓA — CẦN MỞ KHÓA) ----------
  {
    id: "smeech", ddKey: null, name: "Smeech", cost: 7, role: "fighter", dmg: "ad",
    traits: ["Jazz", "Đồ Tể"],
    locked: true,
    unlockCondition: "Đạt Cấp 9 (hoặc Cấp 8 đang kích hoạt 3+ Jazz) và sở hữu ít nhất 1 tướng 4 vàng 2★ trên sàn để mở khóa Smeech (7g)."
  },
  {
    id: "sona", ddKey: "Sona", name: "Sona", cost: 7, role: "support", dmg: "ap",
    traits: ["Phi Thường", "Encore"],
    locked: true,
    unlockCondition: "Đạt Cấp 9 và kích hoạt tối thiểu 5 Tộc/Hệ trên sàn (hoặc 2 Encore + 1 đồ Năng Lượng) để mở khóa Sona (7g)."
  },
  {
    id: "rakan", ddKey: "Rakan", name: "Rakan", cost: 7, role: "tank", dmg: "tank",
    traits: ["Jazz", "Vệ Sĩ"],
    locked: true,
    unlockCondition: "Đạt Cấp 9 và kích hoạt 2 Jazz + 2 Vệ Sĩ (hoặc thắng 3 giao tranh liên tiếp từ Stage 4) để mở khóa Rakan (7g)."
  },
  {
    id: "baron", ddKey: null, name: "Baron Nashor", cost: 7, role: "tank", dmg: "tank",
    traits: ["Rock", "Dũng Sĩ"],
    locked: true,
    unlockCondition: "Đạt Cấp 9 và kích hoạt tối thiểu 5 Rock hoặc 4 Dũng Sĩ trong giao tranh PvP để triệu hồi mở khóa Baron Nashor (7g)."
  }
];

const CHAMP_MAP = Object.fromEntries(CHAMPIONS.map(c => [c.id, c]));

// =====================================================================
// 2. 8 MẢNH ĐỒ, 36 TRANG BỊ HOÀN CHỈNH & 14 TẠO TÁC (+2 ĐỒ ĐI CÙNG)
// =====================================================================
const COMPONENTS = [
  { id: "bf",    api: "TFT_Item_BFSword",            lolIcon: "1038", name: "Kiếm B.F.",        enName: "B.F. Sword",           isComponent: true, stats: ["+10% SMCK"],           desc: "Mảnh trang bị cơ bản tăng Sức Mạnh Công Kích cho tướng chủ lực vật lý." },
  { id: "bow",   api: "TFT_Item_RecurveBow",         lolIcon: "1043", name: "Cung Gỗ",          enName: "Recurve Bow",          isComponent: true, stats: ["+10% Tốc Đánh"],       desc: "Mảnh trang bị cơ bản tăng Tốc Độ Đánh." },
  { id: "rod",   api: "TFT_Item_NeedlesslyLargeRod", lolIcon: "1058", name: "Gậy Quá Khổ",      enName: "Needlessly Large Rod", isComponent: true, stats: ["+10 SMPT"],            desc: "Mảnh trang bị cơ bản tăng Sức Mạnh Phép Thuật." },
  { id: "tear",  api: "TFT_Item_TearOfTheGoddess",   lolIcon: "3070", name: "Nước Mắt Nữ Thần", enName: "Tear of the Goddess",  isComponent: true, stats: ["+15 Năng Lượng"],      desc: "Mảnh trang bị cơ bản tăng Năng Lượng khởi đầu." },
  { id: "vest",  api: "TFT_Item_ChainVest",          lolIcon: "1031", name: "Giáp Lưới",        enName: "Chain Vest",           isComponent: true, stats: ["+20 Giáp"],            desc: "Mảnh trang bị phòng thủ tăng Giáp chống sát thương vật lý." },
  { id: "cloak", api: "TFT_Item_NegatronCloak",      lolIcon: "1057", name: "Áo Choàng Bạc",    enName: "Negatron Cloak",       isComponent: true, stats: ["+20 Kháng Phép"],      desc: "Mảnh trang bị phòng thủ tăng Kháng Phép." },
  { id: "belt",  api: "TFT_Item_GiantsBelt",         lolIcon: "1011", name: "Đai Khổng Lồ",     enName: "Giant's Belt",         isComponent: true, stats: ["+150 Máu"],            desc: "Mảnh trang bị tăng Máu tối đa cho tuyến trước." },
  { id: "glove", api: "TFT_Item_SparringGloves",     lolIcon: "1051", name: "Găng Đấu Tập",     enName: "Sparring Gloves",      isComponent: true, stats: ["+20% Tỉ Lệ Chí Mạng"], desc: "Mảnh trang bị tăng Tỉ Lệ Chí Mạng." }
];

const COMP_MAP = Object.fromEntries(COMPONENTS.map(c => [c.id, c]));

const COMPLETED_ITEMS = [
  { id: "deathblade", api: "TFT_Item_Deathblade",         lolIcon: "3031", name: "Kiếm Tử Thần",          enName: "Deathblade",         recipe: ["bf", "bf"],       stats: ["+55% SMCK", "+10% Khuếch Đại ST"],                    desc: "Cung cấp lượng lớn Sức Mạnh Công Kích thuần và Khuếch Đại Sát Thương cho xạ thủ đánh tay." },
  { id: "gs",         api: "TFT_Item_MadredsBloodrazor",  lolIcon: "3036", name: "Diệt Khổng Lồ",         enName: "Giant Slayer",       recipe: ["bf", "bow"],      stats: ["+25% SMCK", "+25 SMPT", "+10% Tốc Đánh"],              desc: "Gây thêm 25% sát thương lên kẻ địch có trên 1750 Máu tối đa." },
  { id: "gunblade",   api: "TFT_Item_HextechGunblade",    lolIcon: "3146", name: "Kiếm Súng Hextech",     enName: "Hextech Gunblade",   recipe: ["bf", "rod"],      stats: ["+20% SMCK", "+20 SMPT", "+20% Hút Máu Toàn Phần"],     desc: "Hồi máu cho đồng minh thấp máu nhất bằng 20% sát thương gây ra." },
  { id: "shojin",     api: "TFT_Item_SpearOfShojin",      lolIcon: "3161", name: "Ngọn Giáo Shojin",      enName: "Spear of Shojin",    recipe: ["bf", "tear"],     stats: ["+15% SMCK", "+15 SMPT", "+15 Năng Lượng"],             desc: "Đòn đánh thường hồi thêm 5 Năng Lượng, giúp tướng tung chiêu liên tục." },
  { id: "eon",        api: "TFT_Item_GuardianAngel",      lolIcon: "3026", name: "Áo Choàng Bóng Tối",    enName: "Edge of Night",      recipe: ["bf", "vest"],     stats: ["+10% SMCK", "+20 Giáp"],                               desc: "Khi còn 60% Máu, tàng hình trong chốc lát, giải mọi hiệu ứng bất lợi và nhận +15% Tốc Đánh." },
  { id: "bt",         api: "TFT_Item_Bloodthirster",      lolIcon: "3072", name: "Huyết Kiếm",            enName: "Bloodthirster",      recipe: ["bf", "cloak"],    stats: ["+20% SMCK", "+15 SMPT", "+20 Kháng Phép", "+20% Hút Máu"], desc: "Khi còn 40% Máu, nhận lá chắn bằng 25% Máu tối đa tồn tại trong 5 giây." },
  { id: "sterak",     api: "TFT_Item_SteraksGage",        lolIcon: "3053", name: "Móng Vuốt Sterak",      enName: "Sterak's Gage",      recipe: ["bf", "belt"],     stats: ["+15% SMCK", "+200 Máu"],                               desc: "Khi còn 60% Máu, tăng 25% Máu tối đa và +35% SMCK cho đến hết giao tranh." },
  { id: "ie",         api: "TFT_Item_InfinityEdge",       lolIcon: "3031", name: "Vô Cực Kiếm",           enName: "Infinity Edge",      recipe: ["bf", "glove"],    stats: ["+35% SMCK", "+35% Tỉ Lệ Chí Mạng"],                    desc: "Kỹ năng có thể chí mạng. Nếu kỹ năng vốn đã có thể chí mạng, tăng thêm 10% Sát Thương Chí Mạng." },
  { id: "redbuff",    api: "TFT_Item_RapidFireCannon",    lolIcon: "3094", name: "Bùa Đỏ",                enName: "Red Buff",           recipe: ["bow", "bow"],     stats: ["+40% Tốc Đánh", "+6% Khuếch Đại ST"],                  desc: "Đòn đánh và kỹ năng thiêu đốt 1% Máu tối đa/giây và giảm 33% Hồi Máu trong 5 giây." },
  { id: "guinsoo",    api: "TFT_Item_GuinsoosRageblade",  lolIcon: "3124", name: "Cuồng Đao Guinsoo",     enName: "Guinsoo's Rageblade",recipe: ["bow", "rod"],     stats: ["+10% Tốc Đánh", "+10 SMPT"],                           desc: "Mỗi đòn đánh tăng cộng dồn +5% Tốc Đánh vô hạn đến hết giao tranh." },
  { id: "statikk",    api: "TFT_Item_StatikkShiv",        lolIcon: "3087", name: "Dao Điện Statikk",      enName: "Statikk Shiv",       recipe: ["bow", "tear"],    stats: ["+15% Tốc Đánh", "+15 SMPT", "+15 Năng Lượng"],         desc: "Mỗi đòn đánh thứ 3 giật sét 4 kẻ địch, gây sát thương phép và giảm 30% Kháng Phép trong 5 giây." },
  { id: "titan",      api: "TFT_Item_TitansResolve",      lolIcon: "3074", name: "Quyền Năng Khổng Lồ",   enName: "Titan's Resolve",    recipe: ["bow", "vest"],    stats: ["+10% Tốc Đánh", "+20 Giáp"],                           desc: "Tấn công hoặc chịu sát thương tích +2% SMCK & +2 SMPT (tối đa 25 cộng dồn). Đủ 25 cộng dồn nhận +20 Giáp & Kháng Phép." },
  { id: "runaan",     api: "TFT_Item_RunaansHurricane",   lolIcon: "3085", name: "Cuồng Cung Runaan",     enName: "Runaan's Hurricane", recipe: ["bow", "cloak"],   stats: ["+25% SMCK", "+10% Tốc Đánh", "+20 Kháng Phép"],        desc: "Đòn đánh bắn thêm 1 tia đạn vào kẻ địch gần đó, gây 55% SMCK sát thương vật lý." },
  { id: "nashor",     api: "TFT_Item_Leviathan",          lolIcon: "3115", name: "Nanh Nashor",           enName: "Nashor's Tooth",     recipe: ["bow", "belt"],    stats: ["+10% Tốc Đánh", "+25 SMPT", "+150 Máu"],               desc: "Sau khi tung kỹ năng, nhận +40% Tốc Đánh trong 5 giây." },
  { id: "lw",         api: "TFT_Item_LastWhisper",        lolIcon: "3035", name: "Cung Xanh",             enName: "Last Whisper",       recipe: ["bow", "glove"],   stats: ["+15% SMCK", "+20% Tốc Đánh", "+20% Chí Mạng"],         desc: "Gây sát thương vật lý giảm 30% Giáp của mục tiêu trong 3 giây." },
  { id: "rabadon",    api: "TFT_Item_RabadonsDeathcap",   lolIcon: "3089", name: "Mũ Phù Thủy Rabadon",   enName: "Rabadon's Deathcap", recipe: ["rod", "rod"],     stats: ["+50 SMPT", "+15% Khuếch Đại ST"],                      desc: "Gia tăng lượng Sức Mạnh Phép Thuật khổng lồ cho pháp sư dồn sát thương." },
  { id: "archangel",  api: "TFT_Item_ArchangelsStaff",    lolIcon: "3003", name: "Quyền Trượng Thiên Thần", enName: "Archangel's Staff",recipe: ["rod", "tear"],    stats: ["+20 SMPT", "+15 Năng Lượng"],                          desc: "Mỗi 5 giây trong giao tranh, nhận cộng dồn +30 SMPT." },
  { id: "crownguard", api: "TFT_Item_Crownguard",         lolIcon: "4644", name: "Vương Miện Hoàng Gia",  enName: "Crownguard",         recipe: ["rod", "vest"],    stats: ["+20 SMPT", "+20 Giáp", "+100 Máu"],                    desc: "Bắt đầu giao tranh nhận lá chắn 25% Máu trong 8 giây. Khi lá chắn hết, nhận +25 SMPT." },
  { id: "spark",      api: "TFT_Item_IonicSpark",         lolIcon: "3001", name: "Nỏ Sét",                enName: "Ionic Spark",        recipe: ["rod", "cloak"],   stats: ["+15 SMPT", "+25 Kháng Phép", "+150 Máu"],              desc: "Giảm 30% Kháng Phép kẻ địch trong 2 ô và giật sát thương phép mỗi khi chúng tung chiêu." },
  { id: "morello",    api: "TFT_Item_Morellonomicon",     lolIcon: "3165", name: "Quỷ Thư Morello",       enName: "Morellonomicon",     recipe: ["rod", "belt"],    stats: ["+25 SMPT", "+150 Máu", "+10% Tốc Đánh"],               desc: "Đòn đánh và kỹ năng thiêu đốt 1% Máu/giây và giảm 33% Hồi Máu trong 10 giây." },
  { id: "jg",         api: "TFT_Item_JeweledGauntlet",    lolIcon: "3152", name: "Găng Bảo Thạch",        enName: "Jeweled Gauntlet",   recipe: ["rod", "glove"],   stats: ["+35 SMPT", "+35% Tỉ Lệ Chí Mạng"],                     desc: "Kỹ năng phép thuật có thể chí mạng." },
  { id: "blue",       api: "TFT_Item_BlueBuff",           lolIcon: "3070", name: "Bùa Xanh",              enName: "Blue Buff",          recipe: ["tear", "tear"],   stats: ["+30 Năng Lượng", "+20% SMCK", "+20 SMPT"],             desc: "Giảm 10 Năng Lượng tối đa. Tham gia hạ gục giúp tăng 8% Sát Thương trong 8 giây." },
  { id: "vow",        api: "TFT_Item_FrozenHeart",        lolIcon: "3110", name: "Lời Thề Hộ Vệ",         enName: "Protector's Vow",    recipe: ["tear", "vest"],   stats: ["+30 Năng Lượng", "+20 Giáp"],                          desc: "Khi còn 40% Máu, nhận lá chắn 25% Máu trong 5 giây và +20 Giáp & Kháng Phép vĩnh viễn." },
  { id: "adaptive",   api: "TFT_Item_AdaptiveHelm",       lolIcon: "3194", name: "Mũ Thích Nghi",         enName: "Adaptive Helm",      recipe: ["tear", "cloak"],  stats: ["+15 Năng Lượng", "+15 SMPT", "+20 Kháng Phép"],        desc: "Hàng 1–2: +40 Giáp & Kháng Phép, hồi thêm mana khi chịu đòn. Hàng 3–4: +20 SMPT & hồi 10 Mana mỗi 3 giây." },
  { id: "redemption", api: "TFT_Item_Redemption",         lolIcon: "3107", name: "Dây Chuyền Chuộc Tội",  enName: "Redemption",         recipe: ["tear", "belt"],   stats: ["+15 Năng Lượng", "+150 Máu"],                          desc: "Mỗi 5 giây hồi 15% Máu đã mất cho đồng minh trong 1 ô và giảm 10% sát thương diện rộng nhận vào." },
  { id: "hoj",        api: "TFT_Item_UnstableConcoction", lolIcon: "3142", name: "Bàn Tay Công Lý",       enName: "Hand of Justice",    recipe: ["tear", "glove"],  stats: ["+15 Năng Lượng", "+20% Chí Mạng"],                     desc: "Nhận +15% SMCK/SMPT và +15% Hút Máu Toàn Phần. Mỗi vòng ngẫu nhiên nhân đôi 1 trong 2 hiệu ứng." },
  { id: "bramble",    api: "TFT_Item_BrambleVest",        lolIcon: "3075", name: "Áo Choàng Gai",         enName: "Bramble Vest",       recipe: ["vest", "vest"],   stats: ["+55 Giáp", "+5% Máu tối đa"],                          desc: "Giảm 8% sát thương từ đòn đánh thường và gây sát thương phép diện rộng khi bị đánh." },
  { id: "gargoyle",   api: "TFT_Item_GargoyleStoneplate", lolIcon: "3193", name: "Thú Tượng Thạch Giáp",  enName: "Gargoyle Stoneplate",recipe: ["vest", "cloak"],  stats: ["+25 Giáp", "+25 Kháng Phép", "+100 Máu"],              desc: "Nhận thêm +10 Giáp và +10 Kháng Phép cho mỗi kẻ địch đang nhắm vào tướng trang bị." },
  { id: "sunfire",    api: "TFT_Item_RedBuff",            lolIcon: "3068", name: "Giáp Lửa",              enName: "Sunfire Cape",       recipe: ["vest", "belt"],   stats: ["+20 Giáp", "+250 Máu"],                                desc: "Mỗi 2 giây thiêu đốt 1 kẻ địch trong 2 ô và giảm 33% Hồi Máu trong 10 giây." },
  { id: "steadfast",  api: "TFT_Item_NightHarvester",     lolIcon: "3742", name: "Trái Tim Kiên Định",    enName: "Steadfast Heart",    recipe: ["vest", "glove"],  stats: ["+20 Giáp", "+200 Máu", "+20% Chí Mạng"],               desc: "Giảm 8% sát thương nhận vào. Khi trên 50% Máu, giảm 15% sát thương nhận vào." },
  { id: "dclaw",      api: "TFT_Item_DragonsClaw",        lolIcon: "3065", name: "Vuốt Rồng",             enName: "Dragon's Claw",      recipe: ["cloak", "cloak"], stats: ["+65 Kháng Phép", "+9% Máu tối đa"],                    desc: "Mỗi 2 giây hồi lại 5% Máu tối đa." },
  { id: "evenshroud", api: "TFT_Item_SpectralGauntlet",   lolIcon: "3001", name: "Giáp Vai Nguyệt Thần",  enName: "Evenshroud",         recipe: ["cloak", "belt"],  stats: ["+20 Kháng Phép", "+150 Máu"],                          desc: "Giảm 30% Giáp kẻ địch trong 2 ô. Nhận +25 Giáp & Kháng Phép trong 10 giây đầu giao tranh." },
  { id: "qss",        api: "TFT_Item_Quicksilver",        lolIcon: "3140", name: "Áo Choàng Thủy Ngân",   enName: "Quicksilver",        recipe: ["cloak", "glove"], stats: ["+30% Tốc Đánh", "+20 Kháng Phép", "+20% Chí Mạng"],    desc: "Miễn nhiễm khống chế trong 14 giây đầu và nhận +4% Tốc Đánh mỗi 2 giây." },
  { id: "warmog",     api: "TFT_Item_WarmogsArmor",       lolIcon: "3083", name: "Giáp Máu Warmog",       enName: "Warmog's Armor",     recipe: ["belt", "belt"],   stats: ["+600 Máu", "+12% Máu tối đa"],                         desc: "Cung cấp lượng Máu tối đa lớn nhất cho tanker chống chịu hàng đầu." },
  { id: "guard",      api: "TFT_Item_PowerGauntlet",      lolIcon: "3071", name: "Chùy Xuyên Phá",        enName: "Guardbreaker",       recipe: ["belt", "glove"],  stats: ["+150 Máu", "+20% Tốc Đánh", "+20% Chí Mạng"],          desc: "Sau khi đánh trúng kẻ địch có Lá Chắn, tăng 25% Sát Thương gây ra trong 3 giây." },
  { id: "tg",         api: "TFT_Item_ThiefsGloves",       lolIcon: "3046", name: "Găng Đạo Tặc",          enName: "Thief's Gloves",     recipe: ["glove", "glove"], stats: ["+150 Máu", "+20% Chí Mạng"],                           desc: "Mỗi vòng đấu tự trang bị ngẫu nhiên 2 trang bị hoàn chỉnh." }
];

const ARTIFACTS = [
  {
    id: "art_flicker", api: "TFT_Item_Artifact_WitsEnd", lolIcon: "3091", keywords: ["WitsEnd", "Wits"],
    name: "Đao Chớp", enName: "Wit's End", isArtifact: true,
    stats: ["+30% Tốc Đánh", "+30 Kháng Phép"],
    desc: "Đòn đánh gây thêm sát thương phép theo cấp độ và hồi máu bằng 35% lượng sát thương phép đó.",
    holders: [
      { id: "zeri",  tlt: 68.4, avg: 3.42, delta: -0.68, pair: ["guinsoo", "ie"] },
      { id: "kayle", tlt: 66.1, avg: 3.55, delta: -0.59, pair: ["guinsoo", "rabadon"] },
      { id: "jinx",  tlt: 64.5, avg: 3.64, delta: -0.49, pair: ["guinsoo", "lw"] },
      { id: "vayne", tlt: 62.8, avg: 3.74, delta: -0.42, pair: ["guinsoo", "redbuff"] }
    ]
  },
  {
    id: "art_lich", api: "TFT_Item_Artifact_LichBane", lolIcon: "3100", keywords: ["LichBane", "Lich"],
    name: "Kiếm Tai Ương", enName: "Lich Bane", isArtifact: true,
    stats: ["+30 SMPT", "+15 Năng Lượng"],
    desc: "Đòn đánh đầu tiên sau mỗi lần tung chiêu gây lượng lớn sát thương phép cộng thêm.",
    holders: [
      { id: "ahri",    tlt: 67.8, avg: 3.46, delta: -0.64, pair: ["blue", "jg"] },
      { id: "ziggs",   tlt: 65.2, avg: 3.60, delta: -0.52, pair: ["shojin", "morello"] },
      { id: "taliyah", tlt: 63.9, avg: 3.68, delta: -0.46, pair: ["shojin", "jg"] },
      { id: "mel",     tlt: 61.5, avg: 3.81, delta: -0.33, pair: ["blue", "morello"] }
    ]
  },
  {
    id: "art_sniper", api: "TFT9_Item_OrnnSnipersFocus", lolIcon: "3094", keywords: ["SnipersFocus", "Sniper"],
    name: "Kính Nhắm Thiện Xạ", enName: "Sniper's Focus", isArtifact: true,
    stats: ["+15% SMCK", "+15 SMPT", "+15% Tốc Đánh", "+1 Tầm Đánh"],
    desc: "Tăng +1 tầm đánh và gây thêm 9% sát thương cho mỗi ô khoảng cách tới mục tiêu.",
    holders: [
      { id: "jhin",   tlt: 69.2, avg: 3.38, delta: -0.71, pair: ["ie", "lw"] },
      { id: "zeri",   tlt: 67.5, avg: 3.48, delta: -0.62, pair: ["guinsoo", "ie"] },
      { id: "jinx",   tlt: 65.4, avg: 3.59, delta: -0.51, pair: ["guinsoo", "ie"] },
      { id: "draven", tlt: 62.7, avg: 3.75, delta: -0.39, pair: ["guinsoo", "lw"] }
    ]
  },
  {
    id: "art_zhonya", api: "TFT9_Item_OrnnZhonyasParadox", lolIcon: "3157", keywords: ["ZhonyasParadox", "Zhonya"],
    name: "Đồng Hồ Cát Zhonya", enName: "Zhonya's Paradox", isArtifact: true,
    stats: ["+45 SMPT", "+30 Giáp", "+30 Kháng Phép"],
    desc: "Khi còn 40% Máu trở nên bất tử trong 3 giây, miễn nhiễm mọi sát thương và hiệu ứng.",
    holders: [
      { id: "vladimir", tlt: 67.1, avg: 3.50, delta: -0.61, pair: ["bt", "archangel"] },
      { id: "akali",    tlt: 65.8, avg: 3.57, delta: -0.55, pair: ["bt", "titan"] },
      { id: "mel",      tlt: 64.2, avg: 3.65, delta: -0.47, pair: ["blue", "rabadon"] },
      { id: "swain",    tlt: 61.4, avg: 3.82, delta: -0.31, pair: ["warmog", "spark"] }
    ]
  },
  {
    id: "art_blight", api: "TFT_Item_Artifact_BlightingJewel", lolIcon: "3135", keywords: ["BlightingJewel", "Blighting"],
    name: "Đá Hắc Hóa", enName: "Blighting Jewel", isArtifact: true,
    stats: ["+40 SMPT"],
    desc: "Sát thương phép trừ 4 Kháng Phép của mục tiêu. Khi Kháng Phép về 0, hồi 3 Năng Lượng mỗi lần đánh trúng.",
    holders: [
      { id: "mel",     tlt: 68.0, avg: 3.45, delta: -0.66, pair: ["morello", "shojin"] },
      { id: "sona",    tlt: 66.5, avg: 3.53, delta: -0.58, pair: ["shojin", "guinsoo"] },
      { id: "ziggs",   tlt: 64.9, avg: 3.62, delta: -0.50, pair: ["shojin", "morello"] },
      { id: "taliyah", tlt: 63.4, avg: 3.70, delta: -0.43, pair: ["shojin", "jg"] }
    ]
  },
  {
    id: "art_prowler", api: "TFT_Item_Artifact_ProwlersClaw", lolIcon: "6693", keywords: ["ProwlersClaw", "Prowler"],
    name: "Móng Vuốt Ám Muội", enName: "Prowler's Claw", isArtifact: true,
    stats: ["+35% SMCK", "+50% Chí Mạng"],
    desc: "Sau khi hạ gục mục tiêu, giải hiệu ứng bất lợi và lướt sang kẻ địch xa nhất trong 4 ô, 2 đòn tiếp theo chắc chắn chí mạng.",
    holders: [
      { id: "smeech",  tlt: 70.1, avg: 3.31, delta: -0.76, pair: ["ie", "bt"] },
      { id: "pyke",    tlt: 67.2, avg: 3.49, delta: -0.60, pair: ["ie", "hoj"] },
      { id: "akali",   tlt: 65.6, avg: 3.58, delta: -0.53, pair: ["bt", "eon"] },
      { id: "nidalee", tlt: 63.8, avg: 3.68, delta: -0.44, pair: ["bt", "titan"] }
    ]
  },
  {
    id: "art_mogul", api: "TFT9_Item_OrnnMogulsMail", lolIcon: "3742", keywords: ["MogulsMail", "Mogul"],
    name: "Giáp Đại Hãn", enName: "Mogul's Mail", isArtifact: true,
    stats: ["+150 Máu"],
    desc: "Chịu sát thương tích cộng dồn Giáp, Kháng Phép & Máu (tối đa 35). Đủ cộng dồn rơi vàng liên tục mỗi 6 giây.",
    holders: [
      { id: "baron",  tlt: 68.8, avg: 3.40, delta: -0.69, pair: ["warmog", "dclaw"] },
      { id: "mundo",  tlt: 66.9, avg: 3.51, delta: -0.59, pair: ["warmog", "gargoyle"] },
      { id: "rakan",  tlt: 65.3, avg: 3.60, delta: -0.51, pair: ["warmog", "redemption"] },
      { id: "thresh", tlt: 63.7, avg: 3.69, delta: -0.43, pair: ["gargoyle", "dclaw"] }
    ]
  },
  {
    id: "art_talisman", api: "TFT_Item_Artifact_TalismanOfAscension", lolIcon: "3069", keywords: ["TalismanOfAscension", "Talisman"],
    name: "Bùa Thăng Hoa", enName: "Talisman Of Ascension", isArtifact: true,
    stats: ["+400 Máu", "+20% SMCK", "+20 SMPT"],
    desc: "Sau 22 giây giao tranh, nhận thêm 100% Máu tối đa và tăng 120% Sát Thương đến hết vòng đấu.",
    holders: [
      { id: "baron",       tlt: 69.5, avg: 3.35, delta: -0.73, pair: ["warmog", "dclaw"] },
      { id: "mundo",       tlt: 67.4, avg: 3.47, delta: -0.62, pair: ["warmog", "gargoyle"] },
      { id: "mordekaiser", tlt: 65.1, avg: 3.61, delta: -0.49, pair: ["bt", "titan"] },
      { id: "zac",         tlt: 63.6, avg: 3.69, delta: -0.42, pair: ["warmog", "gargoyle"] }
    ]
  },
  {
    id: "art_dd", api: "TFT9_Item_OrnnDeathsDefiance", lolIcon: "6333", keywords: ["DeathsDefiance", "Defiance"],
    name: "Vũ Điệu Tử Thần", enName: "Death's Defiance", isArtifact: true,
    stats: ["+10% SMCK", "+25% Tốc Đánh", "+30 Giáp", "+25% Hút Máu"],
    desc: "50% sát thương nhận vào được chuyển hóa thành sát thương chảy máu không gây chí tử trong 4 giây.",
    holders: [
      { id: "smeech", tlt: 68.7, avg: 3.41, delta: -0.67, pair: ["ie", "titan"] },
      { id: "vi",     tlt: 66.2, avg: 3.55, delta: -0.56, pair: ["sterak", "titan"] },
      { id: "pyke",   tlt: 64.8, avg: 3.62, delta: -0.48, pair: ["ie", "hoj"] },
      { id: "yone",   tlt: 61.9, avg: 3.80, delta: -0.33, pair: ["titan", "qss"] }
    ]
  },
  {
    id: "art_hull", api: "TFT9_Item_OrnnHullbreaker", lolIcon: "3181", keywords: ["Hullbreaker", "Hullcrusher", "Hull"],
    name: "Búa Tiến Công", enName: "Hullcrusher", isArtifact: true,
    stats: ["+35 Giáp", "+35 Kháng Phép", "+25% Tốc Đánh"],
    desc: "Bắt đầu giao tranh, nếu không đứng cạnh đồng minh nào, nhận thêm +600 Máu tối đa.",
    holders: [
      { id: "rakan",   tlt: 67.9, avg: 3.45, delta: -0.65, pair: ["gargoyle", "warmog"] },
      { id: "garen",   tlt: 65.7, avg: 3.57, delta: -0.54, pair: ["warmog", "dclaw"] },
      { id: "shyvana", tlt: 64.3, avg: 3.65, delta: -0.46, pair: ["gargoyle", "sunfire"] },
      { id: "yorick",  tlt: 62.9, avg: 3.74, delta: -0.39, pair: ["warmog", "bramble"] }
    ]
  },
  {
    id: "art_silvermere", api: "TFT_Item_Artifact_SilvermereDawn", lolIcon: "6035", keywords: ["SilvermereDawn", "Silvermere"],
    name: "Chùy Bạch Ngân", enName: "Silvermere Dawn", isArtifact: true,
    stats: ["+110% SMCK", "+50 Giáp", "+50 Kháng Phép"],
    desc: "Miễn nhiễm làm choáng. Đòn đánh làm choáng mục tiêu 0.8 giây nhưng cố định Tốc Độ Đánh ở 0.5.",
    holders: [
      { id: "smeech",      tlt: 67.6, avg: 3.47, delta: -0.61, pair: ["bt", "sterak"] },
      { id: "vi",          tlt: 65.5, avg: 3.58, delta: -0.52, pair: ["bt", "sterak"] },
      { id: "mordekaiser", tlt: 64.1, avg: 3.66, delta: -0.45, pair: ["bt", "warmog"] },
      { id: "graves",      tlt: 62.4, avg: 3.77, delta: -0.36, pair: ["bt", "ie"] }
    ]
  },
  {
    id: "art_fishbones", api: "TFT_Item_Artifact_Fishbones", lolIcon: "3031", keywords: ["Fishbones"],
    name: "Khẩu Pháo Xương Cá", enName: "Fishbones", isArtifact: true,
    stats: ["+20% SMCK", "+40% Tốc Đánh"],
    desc: "Gấp đôi tầm đánh của tướng và mỗi đòn tấn công sẽ bắn ngẫu nhiên vào 1 kẻ địch trên sàn.",
    holders: [
      { id: "jinx",   tlt: 68.1, avg: 3.44, delta: -0.65, pair: ["guinsoo", "ie"] },
      { id: "zeri",   tlt: 66.8, avg: 3.51, delta: -0.58, pair: ["guinsoo", "lw"] },
      { id: "draven", tlt: 64.7, avg: 3.63, delta: -0.47, pair: ["guinsoo", "ie"] },
      { id: "vayne",  tlt: 63.1, avg: 3.72, delta: -0.40, pair: ["guinsoo", "redbuff"] }
    ]
  },
  {
    id: "art_manazane", api: "TFT9_Item_OrnnMuramana", lolIcon: "3042", keywords: ["Manazane", "Muramana"],
    name: "Thánh Kiếm Manazane", enName: "Manazane", isArtifact: true,
    stats: ["+15% SMCK", "+15 SMPT", "+15 Năng Lượng"],
    desc: "Mỗi trận 1 lần: Sau lần tung kỹ năng đầu tiên, hồi 120 Năng Lượng trong 5 giây.",
    holders: [
      { id: "sona",    tlt: 69.8, avg: 3.33, delta: -0.74, pair: ["guinsoo", "rabadon"] },
      { id: "ahri",    tlt: 67.9, avg: 3.45, delta: -0.64, pair: ["jg", "rabadon"] },
      { id: "taliyah", tlt: 66.0, avg: 3.56, delta: -0.55, pair: ["jg", "morello"] },
      { id: "mel",     tlt: 64.6, avg: 3.63, delta: -0.48, pair: ["morello", "rabadon"] }
    ]
  },
  {
    id: "art_trickster", api: "TFT9_Item_OrnnTrickstersGlass", lolIcon: "3152", keywords: ["TrickstersGlass", "Trickster"],
    name: "Gương Lừa Gạt", enName: "Trickster's Glass", isArtifact: true,
    stats: ["+15 Giáp", "+15 Kháng Phép", "+15% Tốc Đánh", "+15% Chí Mạng"],
    desc: "Triệu hồi 1 bản sao với 70% Máu tối đa và tăng 30% Năng Lượng tối đa (không mang trang bị).",
    holders: [
      { id: "rakan",  tlt: 67.3, avg: 3.49, delta: -0.60, pair: ["warmog", "gargoyle"] },
      { id: "baron",  tlt: 66.4, avg: 3.54, delta: -0.56, pair: ["warmog", "dclaw"] },
      { id: "illaoi", tlt: 64.5, avg: 3.64, delta: -0.47, pair: ["warmog", "sunfire"] },
      { id: "thresh", tlt: 62.0, avg: 3.78, delta: -0.34, pair: ["gargoyle", "dclaw"] }
    ]
  }
];

const ALL_ITEMS = [...COMPLETED_ITEMS, ...ARTIFACTS];
const ITEM_MAP = Object.fromEntries(ALL_ITEMS.map(i => [i.id, i]));

// =====================================================================
// 3. TOP 3 BỘ 3 TRANG BỊ TLT CAO NHẤT CHO TỪNG TƯỚNG CHỦ LỰC & TANK
//    (Tướng còn lại được script.js tự sinh chuẩn theo vai trò + Tạo Tác)
// =====================================================================
const CHAMP_TOP3_TRIOS = {
  jhin: [
    { label: "Bộ Tạo Tác Thiện Xạ",   items: ["art_sniper", "ie", "lw"],         tlt: 70.6, avg: 3.28, delta: -0.78, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["ie", "lw", "guard"],              tlt: 66.2, avg: 3.52, delta: -0.58, hasArtifact: false },
    { label: "Bộ Sát Thương Thuần",   items: ["ie", "deathblade", "lw"],         tlt: 64.1, avg: 3.65, delta: -0.46, hasArtifact: false }
  ],
  jinx: [
    { label: "Bộ Tạo Tác Xương Cá",   items: ["art_fishbones", "guinsoo", "ie"], tlt: 69.5, avg: 3.34, delta: -0.72, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["guinsoo", "ie", "lw"],            tlt: 66.4, avg: 3.51, delta: -0.59, hasArtifact: false },
    { label: "Bộ Tốc Đánh Diệt Tank", items: ["guinsoo", "ie", "gs"],            tlt: 63.9, avg: 3.67, delta: -0.44, hasArtifact: false }
  ],
  ahri: [
    { label: "Bộ Tạo Tác Manazane",   items: ["art_manazane", "jg", "rabadon"],  tlt: 69.4, avg: 3.36, delta: -0.71, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["blue", "jg", "rabadon"],          tlt: 66.0, avg: 3.54, delta: -0.56, hasArtifact: false },
    { label: "Bộ Xả Chiêu Nhanh",     items: ["blue", "jg", "nashor"],           tlt: 64.2, avg: 3.64, delta: -0.47, hasArtifact: false }
  ],
  zeri: [
    { label: "Bộ Tạo Tác Đao Chớp",   items: ["art_flicker", "guinsoo", "ie"],   tlt: 70.1, avg: 3.31, delta: -0.75, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["guinsoo", "ie", "lw"],            tlt: 67.3, avg: 3.46, delta: -0.63, hasArtifact: false },
    { label: "Bộ Kéo Giao Tranh",     items: ["guinsoo", "redbuff", "ie"],       tlt: 65.0, avg: 3.60, delta: -0.50, hasArtifact: false }
  ],
  vayne: [
    { label: "Bộ Tạo Tác Xương Cá",   items: ["art_fishbones", "guinsoo", "redbuff"], tlt: 65.4, avg: 3.58, delta: -0.53, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["guinsoo", "ie", "redbuff"],       tlt: 64.6, avg: 3.63, delta: -0.49, hasArtifact: false },
    { label: "Bộ Xuyên Giáp",         items: ["guinsoo", "lw", "gs"],            tlt: 62.3, avg: 3.76, delta: -0.37, hasArtifact: false }
  ],
  draven: [
    { label: "Bộ Tạo Tác Xương Cá",   items: ["art_fishbones", "guinsoo", "ie"], tlt: 66.2, avg: 3.53, delta: -0.56, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["guinsoo", "ie", "lw"],            tlt: 64.4, avg: 3.64, delta: -0.48, hasArtifact: false },
    { label: "Bộ Hút Máu Trụ Lâu",    items: ["guinsoo", "bt", "ie"],            tlt: 62.0, avg: 3.78, delta: -0.35, hasArtifact: false }
  ],
  kayle: [
    { label: "Bộ Tạo Tác Đao Chớp",   items: ["art_flicker", "guinsoo", "rabadon"], tlt: 67.8, avg: 3.45, delta: -0.64, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["guinsoo", "rabadon", "redbuff"],  tlt: 64.9, avg: 3.61, delta: -0.51, hasArtifact: false },
    { label: "Bộ Sát Thương Phép",    items: ["guinsoo", "nashor", "jg"],        tlt: 62.7, avg: 3.74, delta: -0.39, hasArtifact: false }
  ],
  taliyah: [
    { label: "Bộ Tạo Tác Manazane",   items: ["art_manazane", "jg", "morello"],  tlt: 67.5, avg: 3.47, delta: -0.62, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["shojin", "jg", "morello"],        tlt: 64.8, avg: 3.62, delta: -0.50, hasArtifact: false },
    { label: "Bộ Dồn Phép Diện Rộng", items: ["shojin", "rabadon", "jg"],        tlt: 63.0, avg: 3.72, delta: -0.41, hasArtifact: false }
  ],
  ziggs: [
    { label: "Bộ Tạo Tác Tai Ương",   items: ["art_lich", "shojin", "morello"],  tlt: 66.8, avg: 3.51, delta: -0.58, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["shojin", "morello", "statikk"],   tlt: 64.5, avg: 3.64, delta: -0.48, hasArtifact: false },
    { label: "Bộ Nổ Chí Mạng",        items: ["shojin", "jg", "nashor"],         tlt: 62.4, avg: 3.76, delta: -0.38, hasArtifact: false }
  ],
  akali: [
    { label: "Bộ Tạo Tác Zhonya",     items: ["art_zhonya", "bt", "titan"],      tlt: 67.4, avg: 3.48, delta: -0.61, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["bt", "titan", "eon"],             tlt: 65.1, avg: 3.60, delta: -0.51, hasArtifact: false },
    { label: "Bộ Ám Sát Chí Mạng",    items: ["bt", "ie", "hoj"],                tlt: 63.2, avg: 3.71, delta: -0.42, hasArtifact: false }
  ],
  vladimir: [
    { label: "Bộ Tạo Tác Zhonya",     items: ["art_zhonya", "bt", "archangel"],  tlt: 68.5, avg: 3.41, delta: -0.67, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["bt", "archangel", "titan"],       tlt: 65.3, avg: 3.59, delta: -0.52, hasArtifact: false },
    { label: "Bộ Hồi Phục Trâu Bò",   items: ["bt", "crownguard", "spark"],      tlt: 63.1, avg: 3.72, delta: -0.41, hasArtifact: false }
  ],
  pyke: [
    { label: "Bộ Tạo Tác Ám Muội",    items: ["art_prowler", "ie", "hoj"],       tlt: 68.6, avg: 3.40, delta: -0.68, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["ie", "hoj", "eon"],               tlt: 65.0, avg: 3.61, delta: -0.50, hasArtifact: false },
    { label: "Bộ Đấu Sĩ Sát Thủ",     items: ["bt", "ie", "sterak"],             tlt: 62.9, avg: 3.73, delta: -0.40, hasArtifact: false }
  ],
  mel: [
    { label: "Bộ Tạo Tác Đá Hắc Hóa", items: ["art_blight", "morello", "shojin"], tlt: 69.3, avg: 3.36, delta: -0.71, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["blue", "morello", "rabadon"],     tlt: 65.8, avg: 3.56, delta: -0.55, hasArtifact: false },
    { label: "Bộ Hỗ Trợ Sát Thương",  items: ["shojin", "statikk", "jg"],        tlt: 63.6, avg: 3.69, delta: -0.44, hasArtifact: false }
  ],
  smeech: [
    { label: "Bộ Tạo Tác Ám Muội",    items: ["art_prowler", "ie", "bt"],        tlt: 71.8, avg: 3.21, delta: -0.84, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["bt", "ie", "titan"],              tlt: 68.2, avg: 3.42, delta: -0.66, hasArtifact: false },
    { label: "Bộ Bền Bỉ Càn Quét",    items: ["bt", "sterak", "eon"],            tlt: 66.1, avg: 3.54, delta: -0.56, hasArtifact: false }
  ],
  sona: [
    { label: "Bộ Tạo Tác Manazane",   items: ["art_manazane", "guinsoo", "rabadon"], tlt: 71.2, avg: 3.25, delta: -0.80, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["shojin", "guinsoo", "morello"],   tlt: 67.9, avg: 3.44, delta: -0.64, hasArtifact: false },
    { label: "Bộ Xả Chiêu Vô Hạn",    items: ["shojin", "nashor", "archangel"],  tlt: 65.7, avg: 3.56, delta: -0.54, hasArtifact: false }
  ],
  rakan: [
    { label: "Bộ Tạo Tác Búa Tiến Công", items: ["art_hull", "gargoyle", "warmog"], tlt: 69.4, avg: 3.35, delta: -0.72, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",          items: ["warmog", "gargoyle", "redemption"], tlt: 66.8, avg: 3.50, delta: -0.60, hasArtifact: false },
    { label: "Bộ Khống Chế Liên Tục",    items: ["vow", "warmog", "dclaw"],      tlt: 64.9, avg: 3.61, delta: -0.50, hasArtifact: false }
  ],
  baron: [
    { label: "Bộ Tạo Tác Thăng Hoa",  items: ["art_talisman", "warmog", "dclaw"], tlt: 71.0, avg: 3.26, delta: -0.79, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["warmog", "gargoyle", "dclaw"],    tlt: 67.6, avg: 3.46, delta: -0.63, hasArtifact: false },
    { label: "Bộ Đấu Sĩ Bất Tử",      items: ["warmog", "bt", "titan"],          tlt: 65.5, avg: 3.58, delta: -0.53, hasArtifact: false }
  ],
  thresh: [
    { label: "Bộ Tạo Tác Giáp Đại Hãn", items: ["art_mogul", "gargoyle", "dclaw"], tlt: 65.2, avg: 3.59, delta: -0.52, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["warmog", "gargoyle", "dclaw"],    tlt: 64.0, avg: 3.66, delta: -0.46, hasArtifact: false },
    { label: "Bộ Chống Sốc Đấu Sĩ",   items: ["warmog", "bramble", "redemption"], tlt: 62.1, avg: 3.77, delta: -0.36, hasArtifact: false }
  ],
  shyvana: [
    { label: "Bộ Tạo Tác Búa Tiến Công", items: ["art_hull", "gargoyle", "sunfire"], tlt: 65.8, avg: 3.56, delta: -0.55, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["gargoyle", "warmog", "sunfire"],  tlt: 64.3, avg: 3.65, delta: -0.47, hasArtifact: false },
    { label: "Bộ Hỗ Trợ Phá Giáp",    items: ["warmog", "evenshroud", "dclaw"],  tlt: 62.5, avg: 3.75, delta: -0.38, hasArtifact: false }
  ],
  garen: [
    { label: "Bộ Tạo Tác Búa Tiến Công", items: ["art_hull", "warmog", "dclaw"], tlt: 67.0, avg: 3.49, delta: -0.60, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["warmog", "gargoyle", "spark"],    tlt: 64.7, avg: 3.62, delta: -0.49, hasArtifact: false },
    { label: "Bộ Tường Sắt",          items: ["warmog", "bramble", "dclaw"],     tlt: 62.8, avg: 3.73, delta: -0.39, hasArtifact: false }
  ],
  mundo: [
    { label: "Bộ Tạo Tác Thăng Hoa",  items: ["art_talisman", "warmog", "gargoyle"], tlt: 69.0, avg: 3.38, delta: -0.69, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["warmog", "gargoyle", "evenshroud"], tlt: 66.2, avg: 3.53, delta: -0.57, hasArtifact: false },
    { label: "Bộ Siêu Hồi Phục",      items: ["warmog", "dclaw", "redemption"],  tlt: 64.4, avg: 3.64, delta: -0.48, hasArtifact: false }
  ],
  neeko: [
    { label: "Bộ Chuẩn BiS #1",       items: ["warmog", "gargoyle", "bramble"],  tlt: 64.1, avg: 3.66, delta: -0.46, hasArtifact: false },
    { label: "Bộ Chống Phép",         items: ["warmog", "dclaw", "spark"],       tlt: 62.5, avg: 3.75, delta: -0.38, hasArtifact: false },
    { label: "Bộ Hồi Phục",           items: ["gargoyle", "redemption", "sunfire"], tlt: 61.2, avg: 3.83, delta: -0.30, hasArtifact: false }
  ],
  kobuko: [
    { label: "Bộ Chuẩn BiS #1",       items: ["warmog", "gargoyle", "dclaw"],    tlt: 64.6, avg: 3.63, delta: -0.48, hasArtifact: false },
    { label: "Bộ Giảm Hồi Máu",       items: ["warmog", "sunfire", "redemption"], tlt: 62.8, avg: 3.74, delta: -0.39, hasArtifact: false },
    { label: "Bộ Siêu Tường",         items: ["warmog", "bramble", "steadfast"], tlt: 61.4, avg: 3.82, delta: -0.31, hasArtifact: false }
  ],
  braum: [
    { label: "Bộ Chuẩn BiS #1",       items: ["warmog", "gargoyle", "sunfire"],  tlt: 64.2, avg: 3.65, delta: -0.47, hasArtifact: false },
    { label: "Bộ Phá Giáp Cho Bắn Tỉa", items: ["warmog", "evenshroud", "dclaw"], tlt: 62.9, avg: 3.73, delta: -0.40, hasArtifact: false },
    { label: "Bộ Tường Khiên",        items: ["gargoyle", "bramble", "vow"],     tlt: 61.5, avg: 3.81, delta: -0.32, hasArtifact: false }
  ],
  swain: [
    { label: "Bộ Tạo Tác Zhonya",     items: ["art_zhonya", "warmog", "spark"],  tlt: 65.0, avg: 3.61, delta: -0.50, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["warmog", "gargoyle", "dclaw"],    tlt: 63.8, avg: 3.68, delta: -0.44, hasArtifact: false },
    { label: "Bộ Đốt Sát Thương",     items: ["warmog", "sunfire", "crownguard"], tlt: 61.9, avg: 3.79, delta: -0.34, hasArtifact: false }
  ],
  zac: [
    { label: "Bộ Tạo Tác Thăng Hoa",  items: ["art_talisman", "warmog", "gargoyle"], tlt: 65.4, avg: 3.58, delta: -0.53, hasArtifact: true },
    { label: "Bộ Chuẩn BiS #1",       items: ["warmog", "gargoyle", "dclaw"],    tlt: 63.7, avg: 3.69, delta: -0.43, hasArtifact: false },
    { label: "Bộ Hồi Phục Sóng Biển", items: ["warmog", "redemption", "sunfire"], tlt: 61.8, avg: 3.80, delta: -0.33, hasArtifact: false }
  ]
};

// =====================================================================
// 4. DANH SÁCH 20 LÕI CÔNG NGHỆ VÒNG 2-1 (BẠC / VÀNG / KIM CƯƠNG)
// =====================================================================
const AUGMENTS_21 = [
  // ---------- BẠC (SILVER) ----------
  {
    id: "aug_s_pandora_bench", tier: "silver", tierLabel: "Bạc",
    name: "Hàng Chờ Pandora",
    effect: "Nhận 2 vàng. Bắt đầu mỗi vòng, 3 tướng bên phải cùng hàng chờ biến đổi ngẫu nhiên thành tướng cùng giá tiền.",
    hint: "Rất mạnh cho bài Slow Roll 2–3 vàng (K/DA, Hyperpop, Illbeats).",
    playstyleTag: "Slow Roll",
    recommendedComps: ["kda_ngoisao", "hyperpop_phankhich", "illbeats_bantia"]
  },
  {
    id: "aug_s_silver_spoon", tier: "silver", tierLabel: "Bạc",
    name: "Ngậm Thìa Vàng",
    effect: "Nhận ngay 10 Kinh Nghiệm giúp lên cấp 4 sớm giữ chuỗi thắng ngay từ vòng 2-1.",
    hint: "Ưu tiên đánh chuỗi thắng lên Fast 8/9.",
    playstyleTag: "Fast 8/9",
    recommendedComps: ["codien_jazz", "ionic_jazz", "tockich_zeri"]
  },
  {
    id: "aug_s_rolling_days", tier: "silver", tierLabel: "Bạc",
    name: "Đổi Lại Miễn Phí",
    effect: "Nhận ngay 11 lượt Đổi Cửa Hàng miễn phí dùng xuyên suốt trận đấu.",
    hint: "Linh hoạt giữ máu đầu trận hoặc dát vàng 3★.",
    playstyleTag: "Slow Roll",
    recommendedComps: ["kda_ngoisao", "hyperpop_phankhich", "rock_vayne"]
  },
  {
    id: "aug_s_item_grab", tier: "silver", tierLabel: "Bạc",
    name: "Túi Đồ Hạng Nhẹ",
    effect: "Nhận ngẫu nhiên 1 Trang Bị Hoàn Chỉnh và 1 Búa Rèn.",
    hint: "Giúp tối ưu chuỗi thắng 2-1 với đồ chuẩn sớm.",
    playstyleTag: "Chuỗi Thắng",
    recommendedComps: ["ionic_jazz", "biendao_ahri", "pentakill_huydiet"]
  },
  {
    id: "aug_s_tiny_titans", tier: "silver", tierLabel: "Bạc",
    name: "Khổng Lồ Tí Hon",
    effect: "Hồi 2 Máu Linh Thú sau mỗi vòng giao tranh PvP và nhận thêm 1 vàng mỗi vòng.",
    hint: "An toàn đánh chuỗi thua tích 50v đẩy Fast 9.",
    playstyleTag: "Eco / Fast 9",
    recommendedComps: ["tockich_zeri", "codien_jazz", "beachpop_songbien"]
  },
  {
    id: "aug_s_branching_out", tier: "silver", tierLabel: "Bạc",
    name: "Rẽ Nhánh Sân Khấu",
    effect: "Nhận 1 Ấn Tộc/Hệ ngẫu nhiên và 1 Búa Rèn.",
    hint: "Mở mốc 7 Tộc/Hệ sớm hoặc mở khóa tướng bị khóa dễ hơn.",
    playstyleTag: "Tộc/Hệ Dọc",
    recommendedComps: ["kda_ngoisao", "pentakill_huydiet", "rock_vayne"]
  },

  // ---------- VÀNG (GOLD) ----------
  {
    id: "aug_g_portable_forge", tier: "gold", tierLabel: "Vàng",
    name: "Lò Rèn Di Động",
    effect: "Mở Kho Vũ Khí chọn 1 trong 4 Trang Bị Tạo Tác Ornn ngay lập tức.",
    hint: "Mở tab [⚔️ Đồ → ⚡ Tạo Tác] để chốt chủ lực + 2 đồ đi cùng TLT cao nhất!",
    playstyleTag: "Tạo Tác",
    recommendedComps: ["codien_jazz", "ionic_jazz", "tockich_zeri", "biendao_ahri"]
  },
  {
    id: "aug_g_patient_study", tier: "gold", tierLabel: "Vàng",
    name: "Học Tập Chăm Chỉ",
    effect: "Sau giao tranh PvP nhận 2 KN nếu thắng, hoặc 3 KN nếu thua.",
    hint: "Cực mạnh để lên thẳng Cấp 8/9 sớm hơn cả lobby 2–3 vòng.",
    playstyleTag: "Fast 9",
    recommendedComps: ["tockich_zeri", "codien_jazz", "ionic_jazz"]
  },
  {
    id: "aug_g_trade_sector", tier: "gold", tierLabel: "Vàng",
    name: "Khu Giao Dịch",
    effect: "Nhận 1 lượt Đổi Cửa Hàng miễn phí mỗi vòng và 4 vàng ngay lập tức.",
    hint: "Lõi Vàng S-Tier cho các bài Slow Roll Lv 5–7.",
    playstyleTag: "Slow Roll",
    recommendedComps: ["kda_ngoisao", "hyperpop_phankhich", "illbeats_bantia"]
  },
  {
    id: "aug_g_raining_gold", tier: "gold", tierLabel: "Vàng",
    name: "Mưa Vàng",
    effect: "Nhận 9 vàng ngay lập tức và nhận thêm 1 vàng sau mỗi vòng đấu.",
    hint: "Dư dả kinh tế đẩy cấp 8 ở 4-1 hoặc roll chốt form mạnh.",
    playstyleTag: "Fast 8/9",
    recommendedComps: ["codien_jazz", "biendao_ahri", "rock_vayne"]
  },
  {
    id: "aug_g_jazz_encore", tier: "gold", tierLabel: "Vàng",
    name: "Giai Điệu Jazz Bất Tận",
    effect: "Nhận 1 Ấn Jazz và 1 Lucian. Mỗi Tộc/Hệ kích hoạt tăng thêm +2% Máu và +1.5% Khuếch Đại ST.",
    hint: "Đỉnh cao cho Cổ Điển Jazz & Ionic Spark Jazz, mở khóa Smeech/Rakan cực nhanh.",
    playstyleTag: "Jazz Exodia",
    recommendedComps: ["codien_jazz", "ionic_jazz", "tockich_zeri"]
  },
  {
    id: "aug_g_rock_stage", tier: "gold", tierLabel: "Vàng",
    name: "Sân Khấu Rock Nặng",
    effect: "Nhận 1 Ấn Rock và 1 Swain. Tướng Rock nhận thêm lá chắn đầu giao tranh.",
    hint: "Đẩy thẳng mốc 7 Rock và sớm triệu hồi Baron Nashor (7g).",
    playstyleTag: "Rock Dọc",
    recommendedComps: ["rock_vayne", "pentakill_huydiet"]
  },
  {
    id: "aug_g_jeweled_lotus", tier: "gold", tierLabel: "Vàng",
    name: "Khảm Bảo Thạch II",
    effect: "Kỹ năng của cả đội hình có thể Chí Mạng và nhận thêm +20% Tỉ Lệ Chí Mạng.",
    hint: "Tiết kiệm 1 slot Vô Cực / Găng Bảo Thạch cho Ahri, Jhin, Taliyah.",
    playstyleTag: "Combat",
    recommendedComps: ["biendao_ahri", "codien_jazz", "beachpop_songbien"]
  },
  {
    id: "aug_g_heroic_grab", tier: "gold", tierLabel: "Vàng",
    name: "Túi Anh Hùng",
    effect: "Nhận 2 Máy Sao Chép Tướng Cỡ Nhỏ và 9 vàng.",
    hint: "Chốt 3★ siêu nhanh cho Vayne, Ziggs, Braum hoặc Kai'Sa.",
    playstyleTag: "Slow Roll",
    recommendedComps: ["illbeats_bantia", "hyperpop_phankhich", "rock_vayne"]
  },

  // ---------- KIM CƯƠNG (PRISMATIC) ----------
  {
    id: "aug_p_level_up", tier: "prismatic", tierLabel: "Kim Cương",
    name: "Khuyến Mãi Kinh Nghiệm!",
    effect: "Khi mua KN nhận thêm 2 KN phụ trội. Nhận ngay 12 KN khi chọn Lõi.",
    hint: "Bắt buộc hướng tới Fast 9 Exodia (Zeri / Smeech / Sona / Baron).",
    playstyleTag: "Fast 9 Exodia",
    recommendedComps: ["tockich_zeri", "codien_jazz", "ionic_jazz"]
  },
  {
    id: "aug_p_hedge_fund", tier: "prismatic", tierLabel: "Kim Cương",
    name: "Quỹ Đầu Tư",
    effect: "Nhận ngay 22 vàng. Lợi tức tối đa tăng lên 10 vàng (mốc 100 vàng).",
    hint: "Tích chuỗi thắng/thua lên 70–100v rồi bùng nổ Cấp 9–10.",
    playstyleTag: "Fast 9/10",
    recommendedComps: ["tockich_zeri", "codien_jazz", "rock_vayne"]
  },
  {
    id: "aug_p_prismatic_ticket", tier: "prismatic", tierLabel: "Kim Cương",
    name: "Vé Kim Cương",
    effect: "Mỗi khi Đổi Cửa Hàng có 45% cơ hội nhận thêm 1 lượt đổi miễn phí.",
    hint: "Vua của các bài Reroll 1–3 vàng (K/DA, Hyperpop, Illbeats).",
    playstyleTag: "Hyper Reroll",
    recommendedComps: ["kda_ngoisao", "hyperpop_phankhich", "illbeats_bantia"]
  },
  {
    id: "aug_p_living_forge", tier: "prismatic", tierLabel: "Kim Cương",
    name: "Lò Rèn Bất Tận",
    effect: "Nhận ngay 1 Gói Trang Bị Tạo Tác và nhận thêm 1 Tạo Tác sau mỗi 10 giao tranh PvP.",
    hint: "Kết hợp trực tiếp với tab ⚡ Tạo Tác để snowball tuyệt đối.",
    playstyleTag: "Tạo Tác",
    recommendedComps: ["tockich_zeri", "codien_jazz", "ionic_jazz", "biendao_ahri"]
  },
  {
    id: "aug_p_new_recruit", tier: "prismatic", tierLabel: "Kim Cương",
    name: "Tân Binh Đa Tài",
    effect: "Nhận +1 Quy Mô Đội Hình (Xẻng/Vương Miện) và 1 Máy Sao Chép Tướng.",
    hint: "Cực mạnh cho mọi bài Fast 8/9 kẹp thêm 5–7 vàng ở Stage 5.",
    playstyleTag: "Cap Trần Cao",
    recommendedComps: ["codien_jazz", "ionic_jazz", "biendao_ahri", "tockich_zeri"]
  },
  {
    id: "aug_p_radiant_relics", tier: "prismatic", tierLabel: "Kim Cương",
    name: "Kho Báu Ánh Sáng",
    effect: "Mở Kho chọn 1 trong 5 Trang Bị Ánh Sáng và nhận 1 Nam Châm Ma Thuật.",
    hint: "Lắp ngay cho chủ lực 4–5 vàng để thắng tuyệt đối Stage 4.",
    playstyleTag: "Combat Mạnh",
    recommendedComps: ["biendao_ahri", "ionic_jazz", "pentakill_huydiet"]
  }
];

const AUGMENT_MAP = Object.fromEntries(AUGMENTS_21.map(a => [a.id, a]));

// =====================================================================
// 5. BẬC RANK & MỐC CHUẨN 5 THÔNG SỐ (DÙNG CHO META & TAB CHECK ACC)
// =====================================================================
const RANK_BRACKETS = [
  { key: "all",        label: "Tất cả",                  shortLabel: "Tất cả" },
  { key: "platinum",   label: "Vàng - Bạch Kim",         shortLabel: "Vàng - BK" },
  { key: "diamond",    label: "Lục Bảo - Kim Cương",     shortLabel: "LB - KC" },
  { key: "master",     label: "Cao Thủ",                 shortLabel: "Cao Thủ" },
  { key: "challenger", label: "Đại Cao Thủ - Thách Đấu", shortLabel: "ĐCT - TĐ" }
];

const RANK_BRACKET_MAP = Object.fromEntries(RANK_BRACKETS.map(r => [r.key, r]));

const ACC_RANK_BENCHMARKS = {
  platinum: {
    key: "platinum", label: "Vàng - Bạch Kim", shortLabel: "Vàng - BK",
    avgPlace: 4.35, top4Rate: 51.0, top1Rate: 11.5, totalGames: 60, recentAvg: 4.30
  },
  diamond: {
    key: "diamond", label: "Lục Bảo - Kim Cương", shortLabel: "LB - KC",
    avgPlace: 4.12, top4Rate: 55.5, top1Rate: 13.8, totalGames: 100, recentAvg: 4.05
  },
  master: {
    key: "master", label: "Cao Thủ", shortLabel: "Cao Thủ",
    avgPlace: 3.92, top4Rate: 60.0, top1Rate: 16.5, totalGames: 150, recentAvg: 3.85
  },
  challenger: {
    key: "challenger", label: "Đại Cao Thủ - Thách Đấu", shortLabel: "ĐCT - TĐ",
    avgPlace: 3.65, top4Rate: 65.0, top1Rate: 21.0, totalGames: 200, recentAvg: 3.55
  }
};

// =====================================================================
// 6. 10 BÀI META MÙA 19 (CHỈ SỐ RIÊNG THEO TỪNG BẬC RANK & LỘ TRÌNH LV 4–9)
// =====================================================================
const META_COMPS = [
  {
    id: "codien_jazz", name: "Cổ Điển Jazz", tier: "S", avg: 3.94, playstyle: "Fast 8/9", spikeLevel: 8,
    coreCarry: "jhin", coreTank: "thresh", bisCarry: ["ie", "lw", "guard"], bisTank: ["warmog", "gargoyle", "dclaw"],
    rankStats: {
      all:        { tier: "S", avg: 3.94, top4: 59.8, win: 16.4, pick: 1.18 },
      platinum:   { tier: "S", avg: 3.88, top4: 61.2, win: 17.5, pick: 1.05 },
      diamond:    { tier: "S", avg: 3.92, top4: 60.1, win: 16.6, pick: 1.24 },
      master:     { tier: "S", avg: 3.96, top4: 59.4, win: 16.1, pick: 1.32 },
      challenger: { tier: "S", avg: 3.89, top4: 61.0, win: 17.2, pick: 1.45 }
    },
    units: [
      { id: "thresh", r: 0, c: 3 }, { id: "nasus", r: 0, c: 2 }, { id: "galio", r: 0, c: 4 }, { id: "ksante", r: 0, c: 1 },
      { id: "vladimir", r: 1, c: 4 }, { id: "smeech", r: 1, c: 5 }, { id: "mel", r: 3, c: 2 }, { id: "lucian", r: 3, c: 4 }, { id: "jhin", r: 3, c: 6 }
    ],
    levels: {
      lv4: { units: ["ksante", "nasus", "katarina", "samira"], holder: "Samira cầm đồ Jhin", tip: "Kích 3 Cổ Điển ngay vòng 2-1. Lắp Vô Cực / Cung Xanh cho Samira giữ chuỗi thắng." },
      lv5: { units: ["ksante", "nasus", "katarina", "samira", "lucian"], holder: "Samira / Lucian", tip: "Kẹp Lucian lấy thêm sát thương hàng sau. Không bấm D, tích 50 vàng." },
      lv6: { units: ["ksante", "nasus", "galio", "katarina", "samira", "lucian"], holder: "Samira", tip: "Lên cấp 6 ở 3-2, kẹp Galio kích 2 Jazz + 2 Hát Chính giữ máu cực tốt." },
      lv7: { units: ["ksante", "nasus", "galio", "thresh", "bard", "samira", "lucian"], holder: "Samira", tip: "Nếu ra sớm Thresh kẹp vào thay Katarina, giữ lợi tức đẩy cấp 8 ở 4-2." },
      lv8: { units: ["thresh", "nasus", "galio", "ksante", "vladimir", "bard", "lucian", "jhin"], holder: "Jhin 2★ + Thresh 2★", tip: "Xả tiền ở 4-2 bắt Jhin 2★ + Thresh 2★. Bán Samira chuyển toàn bộ đồ sang Jhin." },
      lv9: { units: ["thresh", "nasus", "galio", "rakan", "vladimir", "smeech", "mel", "lucian", "jhin"], holder: "Jhin + Smeech", tip: "Cap Exodia: kẹp Smeech (7g) + Rakan (7g) + Mel (5g) để đạt ngưỡng Top 1." }
    },
    gameplan: "Đầu trận đánh Cổ Điển (Samira cầm đồ Jhin). Lên 8 ở 4-2 roll Jhin 2★ + Thresh 2★, rồi đẩy cấp 9 kẹp Smeech + Rakan."
  },
  {
    id: "ionic_jazz", name: "Ionic Spark Jazz", tier: "S", avg: 3.91, playstyle: "Fast 8/9", spikeLevel: 8,
    coreCarry: "jinx", coreTank: "shyvana", bisCarry: ["guinsoo", "ie", "lw"], bisTank: ["gargoyle", "warmog", "sunfire"],
    rankStats: {
      all:        { tier: "S", avg: 3.91, top4: 60.4, win: 16.9, pick: 1.26 },
      platinum:   { tier: "S", avg: 3.84, top4: 61.9, win: 18.1, pick: 1.38 },
      diamond:    { tier: "S", avg: 3.90, top4: 60.5, win: 17.0, pick: 1.31 },
      master:     { tier: "S", avg: 3.95, top4: 59.6, win: 16.2, pick: 1.19 },
      challenger: { tier: "S", avg: 3.98, top4: 59.1, win: 15.8, pick: 1.08 }
    },
    units: [
      { id: "shyvana", r: 0, c: 3 }, { id: "braum", r: 0, c: 2 }, { id: "galio", r: 0, c: 4 }, { id: "annie", r: 0, c: 1 },
      { id: "smeech", r: 1, c: 5 }, { id: "yuumi", r: 3, c: 1 }, { id: "mel", r: 3, c: 3 }, { id: "lucian", r: 3, c: 4 }, { id: "jinx", r: 3, c: 6 }
    ],
    levels: {
      lv4: { units: ["annie", "olaf", "tristana", "lucian"], holder: "Lucian cầm đồ Jinx", tip: "Kích 2 Dũng Sĩ + 2 Hitmaker sớm, ghép Cuồng Đao cho Lucian." },
      lv5: { units: ["annie", "braum", "galio", "tristana", "lucian"], holder: "Lucian", tip: "Kẹp Galio kích 2 Jazz. Đánh chuỗi thắng giữ 50 vàng." },
      lv6: { units: ["annie", "braum", "galio", "yuumi", "tristana", "lucian"], holder: "Lucian", tip: "Lên 6 ở 3-2 kẹp Yuumi kích Encore + Illbeats nhẹ giữ máu." },
      lv7: { units: ["annie", "braum", "galio", "shyvana", "yuumi", "lucian", "jinx"], holder: "Jinx 1★", tip: "Nếu thấy Jinx/Shyvana sớm ở 7 thì thay Tristana, không roll cạn tiền." },
      lv8: { units: ["shyvana", "braum", "galio", "annie", "yuumi", "bard", "lucian", "jinx"], holder: "Jinx 2★ + Shyvana 2★", tip: "Roll mạnh ở 4-2 chốt Jinx 2★ + Shyvana 2★ vượt qua Stage 4." },
      lv9: { units: ["shyvana", "braum", "galio", "rakan", "smeech", "yuumi", "mel", "lucian", "jinx"], holder: "Jinx + Smeech", tip: "Lên 9 bổ sung Rakan (7g) + Smeech (7g) + Mel (5g) hoàn thiện Exodia." }
    },
    gameplan: "Giữ máu bằng Lucian + Annie. Lên cấp 8 ở 4-2 xả tiền bắt Jinx 2★ + Shyvana 2★. Khi ổn định đẩy cấp 9 kẹp Smeech + Rakan."
  },
  {
    id: "biendao_ahri", name: "Biên Đạo Ahri", tier: "S", avg: 4.02, playstyle: "Fast 8", spikeLevel: 8,
    coreCarry: "ahri", coreTank: "garen", bisCarry: ["blue", "jg", "rabadon"], bisTank: ["warmog", "gargoyle", "spark"],
    rankStats: {
      all:        { tier: "S", avg: 4.02, top4: 58.1, win: 14.9, pick: 1.09 },
      platinum:   { tier: "S", avg: 3.97, top4: 59.0, win: 15.6, pick: 1.15 },
      diamond:    { tier: "S", avg: 4.01, top4: 58.3, win: 15.1, pick: 1.12 },
      master:     { tier: "A", avg: 4.08, top4: 56.8, win: 14.2, pick: 0.98 },
      challenger: { tier: "A", avg: 4.14, top4: 55.6, win: 13.4, pick: 0.86 }
    },
    units: [
      { id: "garen", r: 0, c: 3 }, { id: "leona", r: 0, c: 2 }, { id: "yone", r: 0, c: 4 }, { id: "nidalee", r: 1, c: 5 },
      { id: "lulu", r: 3, c: 1 }, { id: "alune", r: 3, c: 2 }, { id: "syndra", r: 3, c: 4 }, { id: "ahri", r: 3, c: 6 }
    ],
    levels: {
      lv4: { units: ["neeko", "lillia", "lulu", "syndra"], holder: "Syndra cầm đồ Ahri", tip: "Ghép Bùa Xanh / Găng Bảo Thạch cho Syndra giữ máu đầu trận." },
      lv5: { units: ["neeko", "lillia", "yone", "lulu", "syndra"], holder: "Syndra", tip: "Kẹp Yone tăng dàn chắn hàng đầu, giữ 50 vàng." },
      lv6: { units: ["neeko", "yone", "alune", "lulu", "syndra", "kaisa"], holder: "Syndra", tip: "Kích 4 Biên Đạo ở cấp 6 để tăng sát thương toàn đội hình." },
      lv7: { units: ["leona", "yone", "neeko", "alune", "lulu", "syndra", "ahri"], holder: "Ahri 1★", tip: "Lên 7 tìm Leona/Ahri, giữ tiền đẩy thẳng cấp 8 ở 4-2." },
      lv8: { units: ["garen", "leona", "yone", "nidalee", "lulu", "alune", "syndra", "ahri"], holder: "Ahri 2★ + Garen 2★", tip: "Roll chốt 6 Biên Đạo với Garen 2★ (lắp Nỏ Sét) + Ahri 2★." },
      lv9: { units: ["garen", "leona", "yone", "nidalee", "lulu", "alune", "syndra", "ahri", "sona"], holder: "Ahri + Sona", tip: "Kẹp thêm Sona (7g) buff tốc đánh & năng lượng cực mạnh." }
    },
    gameplan: "Ghép sớm Bùa Xanh / Găng Bảo Thạch cho Syndra giữ máu. Lên 8 ở 4-2 roll Ahri 2★ + Garen 2★ + Nidalee."
  },
  {
    id: "rock_vayne", name: "Rock Vayne Thần Tượng", tier: "S", avg: 4.08, playstyle: "Fast 8/9", spikeLevel: 8,
    coreCarry: "vayne", coreTank: "swain", bisCarry: ["guinsoo", "ie", "redbuff"], bisTank: ["warmog", "gargoyle", "dclaw"],
    rankStats: {
      all:        { tier: "S", avg: 4.08, top4: 56.9, win: 14.3, pick: 0.96 },
      platinum:   { tier: "S", avg: 3.99, top4: 58.6, win: 15.8, pick: 1.12 },
      diamond:    { tier: "S", avg: 4.06, top4: 57.2, win: 14.6, pick: 1.01 },
      master:     { tier: "S", avg: 4.05, top4: 57.5, win: 14.4, pick: 0.92 },
      challenger: { tier: "S", avg: 3.99, top4: 58.8, win: 15.5, pick: 0.95 }
    },
    units: [
      { id: "swain", r: 0, c: 3 }, { id: "locke", r: 0, c: 2 }, { id: "rell", r: 0, c: 4 }, { id: "olaf", r: 0, c: 1 },
      { id: "camille", r: 0, c: 5 }, { id: "vladimir", r: 1, c: 4 }, { id: "pyke", r: 1, c: 6 }, { id: "vayne", r: 3, c: 6 }
    ],
    levels: {
      lv4: { units: ["olaf", "camille", "ashe", "vayne"], holder: "Vayne", tip: "Kích 2 Dũng Sĩ + 2 Bắn Tỉa. Lắp Cuồng Đao cho Vayne từ sớm." },
      lv5: { units: ["olaf", "camille", "swain", "ashe", "vayne"], holder: "Vayne", tip: "Kích 3 Rock với Swain. Tích tiền lên cấp 7 hoặc 8." },
      lv6: { units: ["olaf", "camille", "swain", "taric", "ashe", "vayne"], holder: "Vayne", tip: "Bổ sung Taric làm dàn chắn, giữ máu ổn định qua Stage 3." },
      lv7: { units: ["olaf", "camille", "swain", "locke", "ashe", "vayne", "kaisa"], holder: "Vayne 2★/3★", tip: "Nếu ra nhiều Vayne có thể slowroll cấp 7 lên 3★, không thì đẩy 8." },
      lv8: { units: ["swain", "locke", "rell", "olaf", "camille", "vladimir", "pyke", "vayne"], holder: "Vayne + Pyke", tip: "Kích tối đa mốc Rock với Vladimir + Pyke + Locke cực trâu." },
      lv9: { units: ["baron", "swain", "locke", "rell", "olaf", "vladimir", "pyke", "vayne", "zeri"], holder: "Vayne + Baron", tip: "Kẹp Baron Nashor (7g) siêu tanker hàng đầu + Zeri phụ sát thương." }
    },
    gameplan: "Kích sớm mốc Rock + Bắn Tỉa. Lên 8 kẹp Vladimir + Pyke + Rell, lên 9 mở khóa Baron Nashor (7g)."
  },
  {
    id: "tockich_zeri", name: "Tốc Kích Zeri Fast 9", tier: "S", avg: 3.85, playstyle: "Fast 9", spikeLevel: 9,
    coreCarry: "zeri", coreTank: "mundo", bisCarry: ["guinsoo", "ie", "lw"], bisTank: ["warmog", "gargoyle", "evenshroud"],
    rankStats: {
      all:        { tier: "S", avg: 3.85, top4: 61.8, win: 20.4, pick: 0.88 },
      platinum:   { tier: "A", avg: 4.18, top4: 54.5, win: 16.9, pick: 0.62 },
      diamond:    { tier: "S", avg: 3.94, top4: 59.8, win: 19.2, pick: 0.85 },
      master:     { tier: "S", avg: 3.76, top4: 63.4, win: 21.8, pick: 1.14 },
      challenger: { tier: "S", avg: 3.64, top4: 66.1, win: 24.5, pick: 1.48 }
    },
    units: [
      { id: "mundo", r: 0, c: 3 }, { id: "vi", r: 0, c: 2 }, { id: "rell", r: 0, c: 4 }, { id: "vladimir", r: 1, c: 2 },
      { id: "smeech", r: 1, c: 5 }, { id: "bard", r: 3, c: 1 }, { id: "mel", r: 3, c: 3 }, { id: "zeri", r: 3, c: 6 }
    ],
    levels: {
      lv4: { units: ["olaf", "gragas", "tristana", "lucian"], holder: "Tristana cầm đồ Zeri", tip: "Đánh khung mạnh nhất giữ chuỗi thắng, ghép Cuồng Đao sớm." },
      lv5: { units: ["olaf", "gragas", "neeko", "tristana", "lucian"], holder: "Tristana", tip: "Giữ máu cao nhất có thể, không roll ở đầu trận." },
      lv6: { units: ["olaf", "gragas", "braum", "bard", "tristana", "lucian"], holder: "Tristana", tip: "Kẹp Jazz + Dũng Sĩ giữ thế trận ổn định." },
      lv7: { units: ["shyvana", "gragas", "braum", "bard", "lucian", "jinx", "tristana"], holder: "Jinx cầm hộ", tip: "Lên 7 giữ máu, chỉ roll nhẹ nếu quá yếu, mục tiêu chính là cấp 9." },
      lv8: { units: ["mundo", "vi", "rell", "shyvana", "bard", "lucian", "jinx", "zeri"], holder: "Jinx / Zeri 1★", tip: "Dùng Jinx gánh tạm khi chưa thấy Zeri 2★, tích tiền đẩy thẳng cấp 9." },
      lv9: { units: ["baron", "mundo", "vi", "rell", "rakan", "smeech", "mel", "sona", "zeri"], holder: "Zeri 2★ + Exodia", tip: "Xả toàn bộ tiền ở cấp 9 dát vàng dàn 5–7 vàng xoay quanh Zeri 2★." }
    },
    gameplan: "Đánh chuỗi thắng giữ máu. Xả mạnh khi lên cấp 9 để dát vàng dàn 5–7 vàng xoay quanh Zeri 2★."
  },
  {
    id: "kda_ngoisao", name: "K/DA Ngôi Sao Mới", tier: "S", avg: 4.06, playstyle: "Slow Roll Lv5/6", spikeLevel: 6,
    coreCarry: "ahri", coreTank: "neeko", bisCarry: ["blue", "jg", "nashor"], bisTank: ["warmog", "gargoyle", "bramble"],
    rankStats: {
      all:        { tier: "S", avg: 4.06, top4: 57.6, win: 14.1, pick: 1.04 },
      platinum:   { tier: "S", avg: 3.89, top4: 60.9, win: 16.5, pick: 1.32 },
      diamond:    { tier: "S", avg: 4.03, top4: 58.0, win: 14.4, pick: 1.08 },
      master:     { tier: "A", avg: 4.15, top4: 55.4, win: 12.8, pick: 0.84 },
      challenger: { tier: "B", avg: 4.31, top4: 51.9, win: 10.6, pick: 0.58 }
    },
    units: [
      { id: "neeko", r: 0, c: 3 }, { id: "gragas", r: 0, c: 2 }, { id: "lillia", r: 0, c: 4 }, { id: "leona", r: 0, c: 1 },
      { id: "evelynn", r: 1, c: 5 }, { id: "akali", r: 1, c: 6 }, { id: "kaisa", r: 3, c: 1 }, { id: "ahri", r: 3, c: 6 }
    ],
    levels: {
      lv4: { units: ["neeko", "lillia", "gragas", "evelynn"], holder: "Evelynn", tip: "Kích 3 K/DA sớm, không mua kinh nghiệm để giữ tỉ lệ 1 vàng." },
      lv5: { units: ["neeko", "lillia", "gragas", "evelynn", "kaisa"], holder: "Kai'Sa / Evelynn", tip: "Slowroll trên 50 vàng ở cấp 5 kiếm Neeko 3★ + Lillia 3★." },
      lv6: { units: ["neeko", "lillia", "gragas", "evelynn", "kaisa", "ahri"], holder: "Ahri / Kai'Sa", tip: "Sau khi có Neeko 3★, đẩy cấp 6 kẹp thêm Ahri hoặc Leona." },
      lv7: { units: ["neeko", "lillia", "gragas", "leona", "evelynn", "kaisa", "ahri"], holder: "Ahri", tip: "Kích 5–7 K/DA, tích tiền lên cấp 8." },
      lv8: { units: ["neeko", "gragas", "lillia", "leona", "evelynn", "akali", "kaisa", "ahri"], holder: "Ahri 2★ + Akali 2★", tip: "Hoàn thiện full khung 7 K/DA." },
      lv9: { units: ["neeko", "gragas", "lillia", "leona", "evelynn", "akali", "kaisa", "ahri", "sona"], holder: "Ahri + Sona", tip: "Kẹp Sona (7g) kích Encore + buff toàn đội hình." }
    },
    gameplan: "Slowroll ở cấp 5–6 trên 50 vàng để lên 3★ Neeko + Lillia. Sau đó đẩy cấp 8 kẹp Ahri + Akali hoàn thiện 7 K/DA."
  },
  {
    id: "hyperpop_phankhich", name: "Hyperpop Phấn Khích", tier: "S", avg: 4.10, playstyle: "Slow Roll Lv6", spikeLevel: 6,
    coreCarry: "ziggs", coreTank: "kobuko", bisCarry: ["shojin", "morello", "statikk"], bisTank: ["warmog", "gargoyle", "dclaw"],
    rankStats: {
      all:        { tier: "S", avg: 4.10, top4: 56.5, win: 13.7, pick: 0.91 },
      platinum:   { tier: "S", avg: 3.95, top4: 59.4, win: 15.2, pick: 1.09 },
      diamond:    { tier: "S", avg: 4.07, top4: 57.1, win: 13.9, pick: 0.96 },
      master:     { tier: "A", avg: 4.16, top4: 55.2, win: 12.6, pick: 0.79 },
      challenger: { tier: "A", avg: 4.22, top4: 53.8, win: 11.9, pick: 0.68 }
    },
    units: [
      { id: "kobuko", r: 0, c: 3 }, { id: "ekko", r: 0, c: 2 }, { id: "swain", r: 0, c: 4 }, { id: "annie", r: 0, c: 1 },
      { id: "lulu", r: 3, c: 1 }, { id: "teemo", r: 3, c: 2 }, { id: "tristana", r: 3, c: 4 }, { id: "ziggs", r: 3, c: 6 }
    ],
    levels: {
      lv4: { units: ["kobuko", "annie", "lulu", "teemo"], holder: "Teemo cầm đồ Ziggs", tip: "Kích Hyperpop + Pháp Sư từ sớm." },
      lv5: { units: ["kobuko", "annie", "lulu", "teemo", "tristana"], holder: "Teemo", tip: "Giữ 50 vàng chuẩn bị lên cấp 6 slowroll." },
      lv6: { units: ["kobuko", "annie", "lulu", "teemo", "tristana", "ziggs"], holder: "Ziggs", tip: "Slowroll trên 50 vàng ở cấp 6 kiếm Kobuko 3★ + Lulu 3★." },
      lv7: { units: ["kobuko", "ekko", "annie", "lulu", "teemo", "tristana", "ziggs"], holder: "Ziggs 3★", tip: "Lên 7 kẹp Ekko, tiếp tục dát vàng Ziggs 3★." },
      lv8: { units: ["kobuko", "ekko", "swain", "annie", "lulu", "teemo", "tristana", "ziggs"], holder: "Ziggs 3★", tip: "Đặt Lulu sát cạnh Ziggs để bơm năng lượng liên tục." },
      lv9: { units: ["kobuko", "ekko", "swain", "annie", "lulu", "teemo", "tristana", "ziggs", "sona"], holder: "Ziggs + Sona", tip: "Kẹp Sona (7g) tối đa tốc đánh & năng lượng." }
    },
    gameplan: "Slowroll ở cấp 6 kiếm Kobuko 3★ + Lulu 3★, sau đó lên cấp 7 hoàn thiện Ziggs 3★."
  },
  {
    id: "illbeats_bantia", name: "Illbeats Bắn Tỉa", tier: "S", avg: 4.12, playstyle: "Slow Roll Lv7", spikeLevel: 7,
    coreCarry: "draven", coreTank: "braum", bisCarry: ["guinsoo", "ie", "lw"], bisTank: ["warmog", "gargoyle", "sunfire"],
    rankStats: {
      all:        { tier: "S", avg: 4.12, top4: 56.1, win: 13.4, pick: 0.87 },
      platinum:   { tier: "S", avg: 4.01, top4: 58.2, win: 14.8, pick: 1.02 },
      diamond:    { tier: "A", avg: 4.11, top4: 56.3, win: 13.5, pick: 0.90 },
      master:     { tier: "A", avg: 4.18, top4: 54.9, win: 12.7, pick: 0.78 },
      challenger: { tier: "A", avg: 4.24, top4: 53.5, win: 11.8, pick: 0.64 }
    },
    units: [
      { id: "braum", r: 0, c: 3 }, { id: "illaoi", r: 0, c: 2 }, { id: "yuumi", r: 2, c: 3 }, { id: "tf", r: 3, c: 1 },
      { id: "samira", r: 3, c: 2 }, { id: "vayne", r: 3, c: 4 }, { id: "kaisa", r: 3, c: 5 }, { id: "draven", r: 3, c: 6 }
    ],
    levels: {
      lv4: { units: ["taric", "braum", "ashe", "samira"], holder: "Samira cầm đồ Draven", tip: "Kích 2 Vệ Sĩ + 2 Bắn Tỉa giữ máu đầu trận." },
      lv5: { units: ["taric", "braum", "tf", "ashe", "samira"], holder: "Samira", tip: "Kích Illbeats sớm, giữ 50 vàng." },
      lv6: { units: ["braum", "illaoi", "tf", "yuumi", "samira", "vayne"], holder: "Vayne / Samira", tip: "Lên 6 ở 3-2, ưu tiên giữ kinh tế đẩy cấp 7." },
      lv7: { units: ["braum", "illaoi", "yuumi", "tf", "vayne", "kaisa", "draven"], holder: "Draven 2★", tip: "Slowroll cấp 7 kiếm Braum 3★ + Vayne/Kai'Sa 3★ và Draven 2★." },
      lv8: { units: ["braum", "illaoi", "yuumi", "tf", "samira", "vayne", "kaisa", "draven"], holder: "Draven 2★", tip: "Kích tối đa mốc Bắn Tỉa + 4 Illbeats." },
      lv9: { units: ["braum", "illaoi", "rakan", "yuumi", "tf", "samira", "vayne", "kaisa", "draven"], holder: "Draven + Rakan", tip: "Kẹp Rakan (7g) bảo kê dàn Bắn Tỉa tuyến sau." }
    },
    gameplan: "Giữ 50 vàng lên cấp 7 slowroll Braum 3★ + Kai'Sa/Vayne 3★, đồng thời bắt Draven 2★ + Illaoi 2★."
  },
  {
    id: "beachpop_songbien", name: "Beach Pop Sóng Biển", tier: "A", avg: 4.19, playstyle: "Fast 8", spikeLevel: 8,
    coreCarry: "taliyah", coreTank: "zac", bisCarry: ["shojin", "jg", "morello"], bisTank: ["warmog", "gargoyle", "dclaw"],
    rankStats: {
      all:        { tier: "A", avg: 4.19, top4: 54.6, win: 12.6, pick: 0.74 },
      platinum:   { tier: "A", avg: 4.24, top4: 53.7, win: 12.1, pick: 0.69 },
      diamond:    { tier: "A", avg: 4.18, top4: 54.8, win: 12.8, pick: 0.76 },
      master:     { tier: "A", avg: 4.12, top4: 56.0, win: 13.5, pick: 0.82 },
      challenger: { tier: "S", avg: 4.04, top4: 57.8, win: 14.9, pick: 0.91 }
    },
    units: [
      { id: "zac", r: 0, c: 3 }, { id: "renekton", r: 0, c: 2 }, { id: "taric", r: 0, c: 4 }, { id: "pyke", r: 1, c: 5 },
      { id: "graves", r: 1, c: 1 }, { id: "ashe", r: 3, c: 1 }, { id: "syndra", r: 3, c: 3 }, { id: "taliyah", r: 3, c: 6 }
    ],
    levels: {
      lv4: { units: ["taric", "renekton", "ashe", "syndra"], holder: "Syndra cầm đồ Taliyah", tip: "Kích 3 Beach Pop sớm, lắp Shojin / Quỷ Thư cho Syndra." },
      lv5: { units: ["taric", "renekton", "ashe", "syndra", "ezreal"], holder: "Syndra", tip: "Giữ chuỗi thắng bằng dàn Beach Pop 2★." },
      lv6: { units: ["taric", "renekton", "zac", "ashe", "syndra", "graves"], holder: "Syndra", tip: "Kích 5 Beach Pop nếu ra sớm Zac/Graves." },
      lv7: { units: ["taric", "renekton", "zac", "graves", "ashe", "syndra", "taliyah"], holder: "Taliyah 1★", tip: "Giữ tiền đẩy cấp 8 ở 4-2." },
      lv8: { units: ["zac", "renekton", "taric", "pyke", "graves", "ashe", "syndra", "taliyah"], holder: "Taliyah 2★ + Zac 2★", tip: "Hoàn thiện Zac 2★ + Graves 2★ + Taliyah 2★." },
      lv9: { units: ["zac", "renekton", "taric", "rakan", "pyke", "graves", "syndra", "taliyah", "sona"], holder: "Taliyah + Sona", tip: "Lên 9 kẹp Rakan + Sona kích Encore + Vệ Sĩ." }
    },
    gameplan: "Đánh khung Beach Pop từ đầu với Renekton + Taric + Ashe. Lên cấp 8 ở 4-2 tìm Zac 2★ + Graves 2★ + Taliyah."
  },
  {
    id: "pentakill_huydiet", name: "Pentakill Hủy Diệt", tier: "A", avg: 4.21, playstyle: "Fast 8", spikeLevel: 8,
    coreCarry: "kayle", coreTank: "yorick", bisCarry: ["guinsoo", "rabadon", "redbuff"], bisTank: ["warmog", "gargoyle", "bramble"],
    rankStats: {
      all:        { tier: "A", avg: 4.21, top4: 54.2, win: 12.2, pick: 0.78 },
      platinum:   { tier: "A", avg: 4.09, top4: 56.6, win: 13.8, pick: 0.94 },
      diamond:    { tier: "A", avg: 4.19, top4: 54.5, win: 12.4, pick: 0.81 },
      master:     { tier: "B", avg: 4.29, top4: 52.3, win: 11.1, pick: 0.63 },
      challenger: { tier: "B", avg: 4.38, top4: 50.4, win:  9.8, pick: 0.49 }
    },
    units: [
      { id: "yorick", r: 0, c: 3 }, { id: "mordekaiser", r: 0, c: 4 }, { id: "olaf", r: 0, c: 2 }, { id: "gnar", r: 0, c: 1 },
      { id: "briar", r: 0, c: 5 }, { id: "viego", r: 1, c: 5 }, { id: "karthus", r: 3, c: 1 }, { id: "kayle", r: 3, c: 6 }
    ],
    levels: {
      lv4: { units: ["olaf", "gnar", "karthus", "viego"], holder: "Olaf cầm đồ Kayle", tip: "Kích 3 Pentakill đè máu lobby đầu trận." },
      lv5: { units: ["olaf", "gnar", "briar", "karthus", "viego"], holder: "Olaf / Gnar", tip: "Kích 5 Pentakill sớm đánh chuỗi thắng dài." },
      lv6: { units: ["olaf", "gnar", "briar", "yorick", "karthus", "viego"], holder: "Gnar / Karthus", tip: "Kẹp Yorick làm tank chính, giữ 50 vàng." },
      lv7: { units: ["olaf", "gnar", "briar", "yorick", "viego", "karthus", "kayle"], holder: "Kayle 1★", tip: "Đẩy thẳng cấp 8 ở 4-2 tìm Kayle 2★ + Mordekaiser." },
      lv8: { units: ["yorick", "mordekaiser", "olaf", "gnar", "briar", "viego", "karthus", "kayle"], holder: "Kayle 2★", tip: "Full 7 Pentakill với Kayle 2★ bắn tan hàng tank." },
      lv9: { units: ["baron", "yorick", "mordekaiser", "olaf", "gnar", "briar", "viego", "karthus", "kayle"], holder: "Kayle + Baron", tip: "Kẹp Baron Nashor (7g) siêu chống chịu." }
    },
    gameplan: "Giữ chuỗi bằng Olaf + Gnar + Karthus. Đẩy cấp 8 ở 4-2 tìm Kayle 2★ + Yorick 2★ và Mordekaiser."
  }
];

const DEFAULT_META_COMPS_SNAPSHOT = JSON.parse(JSON.stringify(META_COMPS));

// =====================================================================
// 7. 6 FORM DEFF ĐẦU GAME (CẤP 1–5: LV 3 → LV 4 → LV 5)
// =====================================================================
const DEFF_COMPS = [
  {
    id: "deff_codien_ad", name: "Cổ Điển + Vệ Sĩ (Giữ Đồ AD)", tag: "Đồ AD / Chí Mạng",
    lv12: "Ưu tiên mua cặp K'Sante 2★ + Katarina 2★ ở vòng 1-3 / 1-4.",
    holder: "Samira (cầm Vô Cực, Cung Xanh, Cuồng Đao)",
    pivots: "Xoay mượt sang: Cổ Điển Jazz (Jhin), Illbeats Bắn Tỉa (Draven)",
    lv3: ["ksante", "katarina", "samira"],
    lv4: ["ksante", "nasus", "katarina", "samira"],
    lv5: ["ksante", "nasus", "taric", "katarina", "samira"]
  },
  {
    id: "deff_ap_kda", name: "K/DA + Pháp Sư (Giữ Đồ AP)", tag: "Đồ AP / Năng Lượng",
    lv12: "Ưu tiên mua Neeko 2★ + Lillia 2★ làm tường chắn siêu lì.",
    holder: "Syndra hoặc Teemo (cầm Bùa Xanh, Shojin, Quỷ Thư)",
    pivots: "Xoay mượt sang: Biên Đạo Ahri, K/DA Ngôi Sao Mới, Beach Pop",
    lv3: ["neeko", "lillia", "lulu"],
    lv4: ["neeko", "lillia", "lulu", "syndra"],
    lv5: ["neeko", "lillia", "gragas", "lulu", "syndra"]
  },
  {
    id: "deff_hitmaker", name: "Dũng Sĩ + Hitmaker (Giữ Cuồng Đao)", tag: "Đồ Tốc Đánh",
    lv12: "Ưu tiên Annie 2★ + Olaf 2★ hàng đầu, Ezreal/Tristana hàng sau.",
    holder: "Lucian hoặc Tristana (cầm Cuồng Đao, Vô Cực, Bùa Đỏ)",
    pivots: "Xoay mượt sang: Ionic Spark Jazz (Jinx), Tốc Kích Zeri Fast 9",
    lv3: ["annie", "olaf", "tristana"],
    lv4: ["annie", "olaf", "tristana", "lucian"],
    lv5: ["annie", "olaf", "gragas", "tristana", "lucian"]
  },
  {
    id: "deff_rock_sniper", name: "Rock + Bắn Tỉa (Chuỗi Thắng Mạnh)", tag: "Đồ AD + Tank",
    lv12: "Ưu tiên Olaf 2★ + Camille 2★ kích 2 Dũng Sĩ từ rất sớm.",
    holder: "Vayne hoặc Ashe (cầm Cuồng Đao, Bùa Đỏ, Diệt Khổng Lồ)",
    pivots: "Xoay mượt sang: Rock Vayne Thần Tượng, Pentakill Hủy Diệt",
    lv3: ["olaf", "camille", "ashe"],
    lv4: ["olaf", "camille", "ashe", "vayne"],
    lv5: ["olaf", "camille", "swain", "ashe", "vayne"]
  },
  {
    id: "deff_pentakill", name: "Pentakill Đấu Sĩ (Đè Máu Lobby)", tag: "Đồ Đấu Sĩ / Hút Máu",
    lv12: "Ưu tiên Olaf 2★ + Gnar 2★ lắp Huyết Kiếm / Quyền Năng sớm.",
    holder: "Olaf / Gnar (đồ Đấu Sĩ) hoặc Karthus (đồ AP)",
    pivots: "Xoay mượt sang: Pentakill Hủy Diệt (Kayle), Rock Vayne",
    lv3: ["olaf", "gnar", "karthus"],
    lv4: ["olaf", "gnar", "karthus", "viego"],
    lv5: ["olaf", "gnar", "briar", "karthus", "viego"]
  },
  {
    id: "deff_hyperpop", name: "Hyperpop + Jazz (Tích Kinh Tế)", tag: "Linh Hoạt / Eco",
    lv12: "Ưu tiên Annie 2★ + Kobuko 2★ giữ máu cực tốt mà rẻ tiền.",
    holder: "Teemo (đồ AP) hoặc Lucian (đồ AD)",
    pivots: "Xoay mượt sang: Hyperpop Phấn Khích (Ziggs), Cổ Điển Jazz",
    lv3: ["kobuko", "annie", "lulu"],
    lv4: ["kobuko", "annie", "lulu", "teemo"],
    lv5: ["kobuko", "annie", "lulu", "teemo", "lucian"]
  }
];
