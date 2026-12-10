import { EraId } from './feEras';

export type GrowthStatKey =
  | 'hp'
  | 'str'
  | 'mag'
  | 'dex'
  | 'spd'
  | 'lck'
  | 'def'
  | 'res';

export const GROWTH_STAT_META: { key: GrowthStatKey; label: string; short: string }[] = [
  { key: 'hp', label: 'HP', short: 'HP' },
  { key: 'str', label: '力量', short: '力' },
  { key: 'mag', label: '魔力', short: '魔' },
  { key: 'dex', label: '技巧', short: '技' },
  { key: 'spd', label: '速度', short: '速' },
  { key: 'lck', label: '幸运', short: '幸' },
  { key: 'def', label: '防御', short: '防' },
  { key: 'res', label: '魔防', short: '魔防' },
];

export interface ClassGrowthRow {
  id: string;
  eraId: EraId;
  name: string;
  tier: string;
  /** Class growth modifier (%) added to personal growth; null if undisclosed/not published */
  growthModifiers: Record<GrowthStatKey, number | null>;
  extraGrowthNote?: string;
  /** Human-readable summary of base floor, promotion bonus, or flat class modifiers */
  floorOrPromotionSummary: string;
  /** Type of structural stat bonus used by this era */
  bonusTypeLabel: string;
  /** Optional class minimums / promotion gains for simulator preview */
  highlightedThresholds?: string;
  tacticalNote: string;
}

export interface PersonalGrowthPreset {
  id: string;
  eraId: EraId;
  name: string;
  subtitle: string;
  growths: Record<GrowthStatKey, number>;
}

export const PERSONAL_PRESETS: PersonalGrowthPreset[] = [
  {
    id: 'gba-lyn',
    eraId: 'gba',
    name: '琳 (Lyn · FE7)',
    subtitle: '高技高速脆皮剑主，典型吃“职业0成长、全靠转职补正”代表',
    growths: { hp: 70, str: 40, mag: 0, dex: 60, spd: 60, lck: 55, def: 20, res: 30 },
  },
  {
    id: 'gba-hector',
    eraId: 'gba',
    name: '赫克托尔 (Hector · FE7)',
    subtitle: '高血高力高防重装领主，HP 90% / 力 60%',
    growths: { hp: 90, str: 60, mag: 0, dex: 50, spd: 45, lck: 30, def: 50, res: 25 },
  },
  {
    id: '3ds-corrin',
    eraId: '3ds',
    name: '神威 (Corrin 中性 · if)',
    subtitle: '均衡型主角个人成长，叠加职业成长后可走物理或魔法分支',
    growths: { hp: 45, str: 45, mag: 30, dex: 40, spd: 45, lck: 45, def: 35, res: 25 },
  },
  {
    id: '3h-byleth',
    eraId: 'three_houses',
    name: '贝雷特 / 贝雷丝 (风花雪月)',
    subtitle: '标准全能型底子（另带魅力 +45%），极易对照职业加减成长',
    growths: { hp: 45, str: 45, mag: 35, dex: 45, spd: 45, lck: 45, def: 35, res: 30 },
  },
  {
    id: 'engage-alear',
    eraId: 'engage',
    name: '琉尔 (Alear · Engage)',
    subtitle: '高速泛用型主角（另带体格 +5%），固定模式极度依赖职业补正',
    growths: { hp: 60, str: 35, mag: 20, dex: 45, spd: 50, lck: 25, def: 40, res: 25 },
  },
  {
    id: 'fw-dietrich',
    eraId: 'fortunes_weave',
    name: '迪特里希 (Dietrich · 万紫千红)',
    subtitle: '典型剑系主役（官方/wiki实测高技高敏：HP 50 / 力 45 / 技 60 / 速 50）',
    growths: { hp: 50, str: 45, mag: 15, dex: 60, spd: 50, lck: 35, def: 30, res: 25 },
  },
];

export const ERA_CLASSES: ClassGrowthRow[] = [
  // ================= GBA (FE7 / FE8) =================
  {
    id: 'gba-swordmaster',
    eraId: 'gba',
    name: '剑圣 Swordmaster',
    tier: '上级（剑士转职）',
    growthModifiers: { hp: 0, str: 0, mag: 0, dex: 0, spd: 0, lck: 0, def: 0, res: 0 },
    bonusTypeLabel: '转职固定加成（FE8）',
    floorOrPromotionSummary: 'HP+5 · 力+2 · 技+0 · 速+0 · 防+2 · 魔防+1 · 体格+1 · 移动+1',
    highlightedThresholds: '职业不加成长率；转职固定补正外还永久解锁「必杀率 +15%」职业特技',
    tacticalNote: '经典 GBA 机制：升级跳点全看角色个人率，但转职时一次性补足体格与防御短板。',
  },
  {
    id: 'gba-paladin',
    eraId: 'gba',
    name: '圣骑士 Paladin',
    tier: '上级（轻骑士转职）',
    growthModifiers: { hp: 0, str: 0, mag: 0, dex: 0, spd: 0, lck: 0, def: 0, res: 0 },
    bonusTypeLabel: '转职固定加成（FE7/8）',
    floorOrPromotionSummary: 'HP+2 · 力+1 · 技+1 · 速+1 · 防+2 · 魔防+1 · 体格+2 · 移动+1',
    highlightedThresholds: '体格一次性 +2 相当于直接多扛 2 点武器重量，8 移动再移动统治战场',
    tacticalNote: 'GBA 骑兵强在转职后体格 +2 配合多武器救出再移动，而非成长率补正。',
  },
  {
    id: 'gba-hero',
    eraId: 'gba',
    name: '勇者 Hero',
    tier: '上级（佣兵转职）',
    growthModifiers: { hp: 0, str: 0, mag: 0, dex: 0, spd: 0, lck: 0, def: 0, res: 0 },
    bonusTypeLabel: '转职固定加成（FE8）',
    floorOrPromotionSummary: 'HP+4 · 力+1 · 技+2 · 速+2 · 防+2 · 魔防+2 · 体格+2 · 移动+1',
    highlightedThresholds: '全盘正收益 + 武器解禁斧 D，体格 +2 让主力剑/投斧几乎无攻速惩罚',
    tacticalNote: '佣兵转勇者是 GBA 公认性价比最高的固定转职加成模板之一。',
  },
  {
    id: 'gba-wyvern-lord',
    eraId: 'gba',
    name: '龙骑领主 Wyvern Lord',
    tier: '上级（龙骑士转职）',
    growthModifiers: { hp: 0, str: 0, mag: 0, dex: 0, spd: 0, lck: 0, def: 0, res: 0 },
    bonusTypeLabel: '转职固定加成（FE8）',
    floorOrPromotionSummary: 'HP+4 · 力+2 · 技+2 · 速+0 · 防+2 · 魔防+0 · 体格+1 · 移动+1',
    highlightedThresholds: '高力防飞行底子，FE7 版转职加 技+2 / 速+2 / 魔防+2（力+0 / 防+0）',
    tacticalNote: '各代 GBA 微调略有差异，但均严格遵循“职业成长 0%，转职一次发包”。',
  },
  {
    id: 'gba-sage',
    eraId: 'gba',
    name: '贤者 Sage',
    tier: '上级（魔道士转职）',
    growthModifiers: { hp: 0, str: 0, mag: 0, dex: 0, spd: 0, lck: 0, def: 0, res: 0 },
    bonusTypeLabel: '转职固定加成（FE8）',
    floorOrPromotionSummary: 'HP+3 · 魔+1 · 技+1 · 速+1 · 防+3 · 魔防+3 · 体格+1 · 移动+1',
    highlightedThresholds: '防御 +3 / 魔防 +3 + 杖 D 解禁，大幅弥补脆皮法师前中期生存',
    tacticalNote: '魔道士转贤者后拿到杖与体格 +1，使用重型理魔法不再被严重拖累攻速。',
  },

  // ================= 3DS (if / Fates) =================
  {
    id: '3ds-swordmaster',
    eraId: '3ds',
    name: '剑圣 Swordmaster',
    tier: '上级职',
    growthModifiers: { hp: 10, str: 10, mag: 5, dex: 15, spd: 20, lck: 15, def: 0, res: 10 },
    bonusTypeLabel: '职业基础面板（横转差额）',
    floorOrPromotionSummary: 'HP 18 · 力 6 · 魔 2 · 技 7 · 速 11 · 幸 4 · 防 5 · 魔防 5 · 移动 6',
    highlightedThresholds: '自带必杀 +10 / 回避 +10，技+15% 速+20% 让流星剑奥义极高频率触发',
    tacticalNote: '3DS 转职吃的是「新职业基础面板 − 旧职业基础面板」差额，切回低速职会扣回速度。',
  },
  {
    id: '3ds-master-ninja',
    eraId: '3ds',
    name: '上忍 Master Ninja',
    tier: '上级职',
    growthModifiers: { hp: 5, str: 5, mag: 0, dex: 20, spd: 20, lck: 0, def: 5, res: 20 },
    bonusTypeLabel: '职业基础面板（横转差额）',
    floorOrPromotionSummary: 'HP 17 · 力 5 · 魔 0 · 技 10 · 速 11 · 幸 2 · 防 4 · 魔防 8 · 移动 6',
    highlightedThresholds: '技+20% / 速+20% / 魔防+20% 且手里剑自带 1~2 射程减防削弱效果',
    tacticalNote: '《if》暗夜/白夜核心对策职业，用职业高技高魔防直接把角色改造成法师杀手。',
  },
  {
    id: '3ds-paladin',
    eraId: '3ds',
    name: '圣骑士 Paladin',
    tier: '上级职',
    growthModifiers: { hp: 10, str: 15, mag: 0, dex: 10, spd: 10, lck: 15, def: 10, res: 10 },
    bonusTypeLabel: '职业基础面板（横转差额）',
    floorOrPromotionSummary: 'HP 19 · 力 8 · 魔 1 · 技 7 · 速 7 · 幸 4 · 防 7 · 魔防 6 · 移动 8',
    highlightedThresholds: '全能水桶成长（总和 +80%）+ 8 移动，几乎没有任何成长负数惩罚',
    tacticalNote: '适合在全期稳步发育，不会因转职导致某项关键成长归零。',
  },
  {
    id: '3ds-wyvern-lord',
    eraId: '3ds',
    name: '龙骑领主 Wyvern Lord',
    tier: '上级职',
    growthModifiers: { hp: 15, str: 20, mag: 0, dex: 10, spd: 10, lck: 0, def: 20, res: 0 },
    bonusTypeLabel: '职业基础面板（横转差额）',
    floorOrPromotionSummary: 'HP 24 · 力 8 · 魔 0 · 技 6 · 速 7 · 幸 0 · 防 9 · 魔防 1 · 移动 8',
    highlightedThresholds: '力 +20% / 防 +20% 极高物理压制力，但魔防基础仅 1 且无魔防成长',
    tacticalNote: '《if》暗夜线经典物理大核，靠转职面板直接抬高力与防的即战力。',
  },
  {
    id: '3ds-sorcerer',
    eraId: '3ds',
    name: '暗黑法师 Sorcerer',
    tier: '上级职',
    growthModifiers: { hp: 0, str: 0, mag: 25, dex: 0, spd: 10, lck: 0, def: 5, res: 15 },
    bonusTypeLabel: '职业基础面板（横转差额）',
    floorOrPromotionSummary: 'HP 18 · 力 0 · 魔 9 · 技 4 · 速 6 · 幸 0 · 防 4 · 魔防 9 · 移动 5',
    highlightedThresholds: '全游戏顶尖的 魔+25% 职业成长，外加魔法 S 上限与职业自带必杀/命中修正',
    tacticalNote: '典型偏科爆发职业：魔力与魔防突出，但 HP 与技巧成长均为 0%。',
  },

  // ================= 风花雪月 (Three Houses) =================
  {
    id: '3h-wyvern-lord',
    eraId: 'three_houses',
    name: '飞龙将领 Wyvern Lord',
    tier: '最上级（Lv30+）',
    growthModifiers: { hp: 30, str: 15, mag: -5, dex: 0, spd: 10, lck: 0, def: 5, res: -5 },
    extraGrowthNote: '魅力 +5%',
    bonusTypeLabel: '考证永久保底线 + 8 移动',
    floorOrPromotionSummary: '保底：HP 32 · 力 18 · 魔 10 · 技 14 · 速 20 · 防 14 · 魔防 6 · 魅 14',
    highlightedThresholds: '考过即永久把 速拉到至少 20、力拉到至少 18；在职再享力/速/防与回避+10',
    tacticalNote: '风花雪月公认最强物理终点，成长正收益最高且无速度扣减。',
  },
  {
    id: '3h-fortress-knight',
    eraId: 'three_houses',
    name: '要塞骑士 Fortress Knight',
    tier: '上级（Lv20+）',
    growthModifiers: { hp: 30, str: 10, mag: 0, dex: 0, spd: -10, lck: 0, def: 15, res: 0 },
    extraGrowthNote: '魅力 +5%',
    bonusTypeLabel: '考证永久保底线 + 在职修正',
    floorOrPromotionSummary: '保底：HP 35 · 力 17 · 防 17（在职额外 HP+5 · 防+10 · 速-6）',
    highlightedThresholds: '著名「考证蹭防」神器：考过资格证即可把偏科脆皮的防御白值永久拉平到 17',
    tacticalNote: '在职升级会扣 10% 速度成长，因此常见玩法是“只考证不转入或考完立刻切回高速职”。',
  },
  {
    id: '3h-assassin',
    eraId: 'three_houses',
    name: '暗杀者 Assassin',
    tier: '上级（Lv20+）',
    growthModifiers: { hp: 0, str: 10, mag: -10, dex: 10, spd: 20, lck: 0, def: -5, res: 0 },
    extraGrowthNote: '魅力 +15%',
    bonusTypeLabel: '考证永久保底线',
    floorOrPromotionSummary: '保底：HP 27 · 力 13 · 技 12 · 速 16 · 幸 8 · 防 9 · 魔防 7 · 移动 6',
    highlightedThresholds: '速度成长高达 +20%（仅次于剑圣/刀客路线），且自带「忍足」不轻易被敌方优先锁定',
    tacticalNote: '中期补足慢速物理角色速度成长与 16 速保底线的绝佳中转站。',
  },
  {
    id: '3h-sniper',
    eraId: 'three_houses',
    name: '狙击手 Sniper',
    tier: '上级（Lv20+）',
    growthModifiers: { hp: 10, str: 5, mag: 0, dex: 20, spd: 0, lck: 10, def: 0, res: 0 },
    extraGrowthNote: '魅力 +5%',
    bonusTypeLabel: '考证永久保底线 + 在职修正',
    floorOrPromotionSummary: '保底：HP 30 · 力 17 · 技 12 · 速 14 · 防 12（在职 力+1 · 技+5 · 幸+3）',
    highlightedThresholds: '技巧 +20% + 精通战技「猎箭齐发（强行二连击）」无视敌我攻速差直接双发斩杀',
    tacticalNote: '低速高力角色的救星，靠必杀与固定二连战技完全绕开追击阈值。',
  },
  {
    id: '3h-gremory',
    eraId: 'three_houses',
    name: '格莫瑞 Gremory',
    tier: '最上级（Lv30+·女性限定）',
    growthModifiers: { hp: 10, str: 0, mag: 10, dex: 10, spd: 0, lck: 0, def: 0, res: 5 },
    extraGrowthNote: '魅力 +10%',
    bonusTypeLabel: '考证永久保底线 + 双倍魔法次数',
    floorOrPromotionSummary: '保底：HP 32 · 力 8 · 魔 17 · 技 14 · 速 16 · 幸 12 · 防 13 · 魔防 16',
    highlightedThresholds: '把体质单薄的法师 HP/防一口气拉平到 32/13，同时黑/暗/白魔法全次数翻倍',
    tacticalNote: '法系考证白嫖 HP 32 / 防 13 保底价值极高，几乎相当于送了半个护符。',
  },

  // ================= Engage 契约 =================
  {
    id: 'engage-hero',
    eraId: 'engage',
    name: '勇者 Hero',
    tier: '上级职（连携型）',
    growthModifiers: { hp: 15, str: 15, mag: 0, dex: 10, spd: 15, lck: 15, def: 0, res: 10 },
    extraGrowthNote: '体格 +0%',
    bonusTypeLabel: '职业基础值（非永久保底）',
    floorOrPromotionSummary: '职业基础：HP 23 · 力 8 · 技 8 · 速 9 · 幸 3 · 防 5 · 魔防 2 · 体格 7',
    highlightedThresholds: '满血触发「助太刀」连携打两次（固定两次 10% 真实伤害），对高防 Boss 极强',
    tacticalNote: 'Engage 无考证拉平机制，切职业只替换“当前职业基础值”，角色内部白值独立累计。',
  },
  {
    id: 'engage-griffon',
    eraId: 'engage',
    name: '狮鹫骑士 Griffon Knight',
    tier: '上级职（飞行型）',
    growthModifiers: { hp: 0, str: 10, mag: 15, dex: 15, spd: 20, lck: 15, def: 0, res: 15 },
    extraGrowthNote: '体格 +0%',
    bonusTypeLabel: '职业基础值（非永久保底）',
    floorOrPromotionSummary: '职业基础：HP 22 · 力 7 · 魔 3 · 技 10 · 速 11 · 幸 5 · 防 4 · 魔防 9 · 体格 5',
    highlightedThresholds: '全游顶级 速+20% / 技+15% / 魔+15% 成长补正，超难固定模式下最稳的追击位',
    tacticalNote: '体格基础值偏低（5），需靠纹章士或轻量武器避免超重降速。',
  },
  {
    id: 'engage-wyvern',
    eraId: 'engage',
    name: '飞龙骑士 Wyvern Knight',
    tier: '上级职（飞行型）',
    growthModifiers: { hp: 20, str: 20, mag: 0, dex: 10, spd: 5, lck: 5, def: 20, res: 5 },
    extraGrowthNote: '体格 +5%',
    bonusTypeLabel: '职业基础值（含体格成长）',
    floorOrPromotionSummary: '职业基础：HP 25 · 力 9 · 魔 1 · 技 8 · 速 9 · 幸 3 · 防 6 · 魔防 5 · 体格 6',
    highlightedThresholds: '力 +20% / 防 +20% / 体格 +5%，兼顾飞行机动与物理耐久的核心主力职',
    tacticalNote: '由于自带 体格+5% 成长与较高力基数，适合力量偏低但速度够用的角色转型。',
  },
  {
    id: 'engage-warrior',
    eraId: 'engage',
    name: '勇士 Warrior',
    tier: '上级职（连携型·斧+长弓）',
    growthModifiers: { hp: 25, str: 20, mag: 0, dex: 10, spd: 15, lck: 0, def: 10, res: 5 },
    extraGrowthNote: '体格 +5%',
    bonusTypeLabel: '职业基础值（含体格成长）',
    floorOrPromotionSummary: '职业基础：HP 27 · 力 12 · 技 7 · 速 7 · 幸 2 · 防 4 · 魔防 3 · 体格 8',
    highlightedThresholds: '全游戏最强物理面板模板之一（职业力基础高达 12、体格 8），还可拿长弓 3 格连携',
    tacticalNote: 'Engage 超难固定成长模式最受欢迎的全能物理职：长弓连携 + 高力 + 高体格。',
  },
  {
    id: 'engage-sage',
    eraId: 'engage',
    name: '贤者 Sage',
    tier: '上级职（魔法型）',
    growthModifiers: { hp: 0, str: 0, mag: 30, dex: 5, spd: 0, lck: 15, def: 0, res: 30 },
    extraGrowthNote: '体格 +0%',
    bonusTypeLabel: '职业基础值',
    floorOrPromotionSummary: '职业基础：HP 20 · 力 1 · 魔 9 · 技 8 · 速 7 · 幸 3 · 防 3 · 魔防 9 · 体格 5',
    highlightedThresholds: '魔力 +30% / 魔防 +30% 极端魔法炮台成长，配合 3 格雷魔法或重火力法术清场',
    tacticalNote: '注意职业速度成长为 0%，在固定模式下需要高初始速角色或纹章士补速才好追击。',
  },

  // ================= 万紫千红 / 万缕千丝 (Fortune's Weave) =================
  {
    id: 'fw-swordmaster',
    eraId: 'fortunes_weave',
    name: '剑圣 Sword Master',
    tier: '大师级 Master（第3部）',
    growthModifiers: { hp: 15, str: 10, mag: 0, dex: 15, spd: 20, lck: null, def: null, res: null },
    extraGrowthNote: '高技高敏剑系终极职业（部分次要成长维尚未全量公开）',
    bonusTypeLabel: '在职固定修正（菜单实装展示）',
    floorOrPromotionSummary: '在职固定修正：HP+5 · 力+2 · 技+7 · 速+7（其他待补充）',
    highlightedThresholds: '技巧+7 / 速度+7 的在职修正配合 速+20% / 技+15% 成长，完美契合剑系 1.2× 追击与高必杀环境',
    tacticalNote: '万紫千红中速度与技巧权重暴涨，剑圣既是追击主力也是稳定避击模版。',
  },
  {
    id: 'fw-high-savant',
    eraId: 'fortunes_weave',
    name: '高阶贤者 High Savant',
    tier: '大师级 Master',
    growthModifiers: { hp: 10, str: 15, mag: 15, dex: 5, spd: 10, lck: 5, def: 5, res: 5 },
    extraGrowthNote: '魅力 +5%（全 9 维全量实测公开，零负成长）',
    bonusTypeLabel: '在职固定修正',
    floorOrPromotionSummary: '在职固定修正：HP+5 · 力+2 · 魔+2 · 技+3 · 速+3 · 防+2',
    highlightedThresholds: '力 +15% / 魔 +15% / 速 +10% 的罕见全正数双修大师职，不牺牲攻速即可用物/魔双打点',
    tacticalNote: '既能凭借高力量把 Str/5 负重减免拉高，也能同时享受魔法克重甲红利。',
  },
  {
    id: 'fw-armored-knight',
    eraId: 'fortunes_weave',
    name: '重甲骑士 Armored Knight',
    tier: '特化级 Specialty（Lv20）',
    growthModifiers: { hp: 10, str: 10, mag: -5, dex: 5, spd: -5, lck: 0, def: 25, res: -5 },
    extraGrowthNote: '魅力 +5% · 重甲 E+ / 斧 C / 枪 C',
    bonusTypeLabel: '考证永久保底线 + 在职修正',
    floorOrPromotionSummary: '考证保底：防御 ≥ 10 ｜ 在职修正：HP+2 · 力+1 · 速-2 · 防+4',
    highlightedThresholds: '延续风花雪月“考重甲补短板”思路：防御低于 10 时考过即永久抬升至 10 防',
    tacticalNote: '自带“敌先手防 +3”与额外战技槽，是第 2 部性价比极高的全员垫防资格证。',
  },
  {
    id: 'fw-dreadnought',
    eraId: 'fortunes_weave',
    name: '无畏重铠 Dreadnought',
    tier: '上级级 Advanced（重甲上位）',
    growthModifiers: { hp: null, str: null, mag: null, dex: null, spd: -10, lck: null, def: 30, res: null },
    extraGrowthNote: '已知核心补正：防御 +30% / 速度 -10%',
    bonusTypeLabel: '考证永久保底线',
    floorOrPromotionSummary: '已知考证保底：防御 ≥ 13（4 移动重装墙）',
    highlightedThresholds: '进阶把防御保底线从 10 再拉高到 13，配合 +30% 防御成长打造正面物理壁垒',
    tacticalNote: '扣 10% 速度成长，若非纯重坦或只想蹭 13 防保底，考证后建议视路线切回高机动职。',
  },
  {
    id: 'fw-ornius-rider',
    eraId: 'fortunes_weave',
    name: '奥尼乌斯骑兵 Ornius Rider',
    tier: '初级 Beginner（坐骑系）',
    growthModifiers: { hp: 10, str: 0, mag: 0, dex: 5, spd: 10, lck: 5, def: null, res: null },
    extraGrowthNote: '名驹/坐骑羁绊等级提升后还可额外叠加乘骑成长率',
    bonusTypeLabel: '在职固定修正 + 坐骑羁绊',
    floorOrPromotionSummary: '在职固定修正：技+1 · 速+3 · 幸+1（前期稳定提速）',
    highlightedThresholds: '万紫千红独有机制：除职业成长外，与坐骑培养羁绊会再叠一层额外属性成长与耐力加成',
    tacticalNote: '凯（Cai）路线招牌前期过渡职，兼顾行动力与速+3 在职补正。',
  },
  {
    id: 'fw-wing-soldier',
    eraId: 'fortunes_weave',
    name: '飞翼兵 Wing Soldier',
    tier: '特化级 Specialty（飞行系）',
    growthModifiers: { hp: null, str: 0, mag: null, dex: null, spd: null, lck: null, def: null, res: null },
    extraGrowthNote: '力量成长补正偏保守（+0% 档），部分具体数值以游戏内面板为准',
    bonusTypeLabel: '考证永久保底线（第 2 部核心）',
    floorOrPromotionSummary: '已知考证保底：技巧 Dex ≥ 10',
    highlightedThresholds: '专门用于第 2 部抢救“力量够但技巧偏低”的物理单位，考过即把技巧永久补到 10',
    tacticalNote: '配合本作技巧同时影响命中、必杀与防具克制的机制，10 技保底极具战略价值。',
  },
];

export function formatSignedPct(val: number | null): string {
  if (val === null) return '—';
  if (val === 0) return '0%';
  return val > 0 ? `+${val}%` : `${val}%`;
}
