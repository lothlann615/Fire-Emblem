export type EraId = 'gba' | '3ds' | 'three_houses' | 'engage' | 'fortunes_weave';

export type RngType = '1RN' | '2RN' | 'HybridRN';

export type BlazePhase = 'normal' | 'overblaze' | 'burst';

export interface EraMeta {
  id: EraId;
  shortName: string;
  title: string;
  subtitle: string;
  years: string;
  platform: string;
  entries: string;
  rngType: RngType;
  rngLabel: string;
  doublingThreshold: number;
  critMultiplier: number;
  weightMitigationLabel: string;
  formulaSummary: {
    as: string;
    hit: string;
    avoid: string;
    crit: string;
    dodge: string;
    special: string;
  };
  signatureMechanicTitle: string;
  signatureMechanicBrief: string;
  growthPhilosophy: string;
  tacticalMetaImpact: string[];
  keyStatsRank: Array<{
    stat: string;
    weight: number; // 1 to 100 relative strategic value
    reason: string;
  }>;
}

export const ERAS: EraMeta[] = [
  {
    id: 'gba',
    shortName: 'GBA 三部曲',
    title: 'GBA 黄金三部曲',
    subtitle: '硬核资源约束与体格门槛的古典基石',
    years: '2002 – 2004',
    platform: 'Game Boy Advance',
    entries: '封印之剑 / 烈火之剑 / 圣魔之光石',
    rngType: '2RN',
    rngLabel: '2RN 双随机数均值',
    doublingThreshold: 4,
    critMultiplier: 3,
    weightMitigationLabel: '固定体格 Con（不随升级成长）',
    formulaSummary: {
      as: 'AS = 速度 - max(0, 武器重 - 体格Con)',
      hit: 'Hit = 武器命中 + 技×2 + 幸÷2 + 三角(±15)',
      avoid: 'Avo = AS×2 + 幸运 + 地形 + 支援',
      crit: 'Crit = 武器必杀 + 技÷2 + 职阶补正',
      dodge: 'Ddg = 幸运 + 支援',
      special: '武器三角：±1 伤害，±15 命中；救出状态技速减半',
    },
    signatureMechanicTitle: '不可成长的“体格”与2RN高稳健数学',
    signatureMechanicBrief:
      'GBA 世代确立了现代火纹的经典四维公式。最显著的设计约束在于“体格（Con）”除转职外完全无法成长：重武器会直接压低攻速，且由于回避 = 攻速×2，持重武器还会连带造成双倍回避暴跌。同时首次引入 2RN 算法，使 75% 以上命中体感极稳。',
    growthPhilosophy:
      '低数值膨胀、强转职门槛。由于特技极少且几乎没有自由换职，属性成长（尤其是速度、力量、体格匹配度）直接决定单位一生的上限。天马骑士等低体格职业拿重枪会严重掉速，铁枪/细枪反而成为核心主战兵器。',
    tacticalMetaImpact: [
      '速度（Spd）具有极高复利：同时决定攻速追击线与 2 倍回避系数，高速职业天然成为前排回避盾。',
      '救出（Rescue）机制令骑兵与飞行系成为战略调度核心，但救出友军后技、速直接减半，强迫玩家计算接力阵型。',
      '五次支援上限与贴身 3 格支援规则，让强力配对（如三角支援）成为突破高难必杀/命中门槛的关键。',
    ],
    keyStatsRank: [
      { stat: '速度 Spd', weight: 96, reason: '攻速追击 + 2×回避率双重放大，最保值属性。' },
      { stat: '力/魔 Str/Mag', weight: 84, reason: '直接决定破甲线，且低数值上限环境下每点都关键。' },
      { stat: '体格 Con', weight: 78, reason: '无法成长的隐性神属性，决定能否无惩罚驾驭钢/银武器。' },
      { stat: '技巧 Skl', weight: 65, reason: '2×命中与必杀率来源，封印之剑低命中环境下尤为紧缺。' },
      { stat: '防/魔防 Def/Res', weight: 68, reason: '低血量容错下的阵线支点，决定能否吃下两发敌回合集火。' },
      { stat: '幸运 Lck', weight: 40, reason: '仅提供 0.5 命中、1 回避与必避，主要作用是防止敌方杂兵暴击。' },
    ],
  },
  {
    id: '3ds',
    shortName: '3DS 觉醒 / if',
    title: '3DS 双子时代（觉醒 / if）',
    subtitle: '取消武器重量，全面转向攻防阵与特技构筑',
    years: '2012 – 2015',
    platform: 'Nintendo 3DS',
    entries: '觉醒（FE13）/ if 命运（FE14）',
    rngType: 'HybridRN',
    rngLabel: '觉醒 2RN / if 混合 RN',
    doublingThreshold: 5,
    critMultiplier: 3,
    weightMitigationLabel: '无负重体系（攻速 = 速度 + 武器/阵型修正）',
    formulaSummary: {
      as: 'AS = 速度 + 武器速补正 + 防阵后卫速补正',
      hit: 'Hit = 武器命中 + 技×1.5 + 幸×0.5',
      avoid: 'Avo = 速度×1.5 + 幸×0.5 + 地形',
      crit: 'Crit = 武器必杀 + (技 - 4)÷2（if）/ 技÷2（觉醒）',
      dodge: 'Ddg = 幸运÷2（if）/ 幸运（觉醒）',
      special: '攻阵：邻接友军 50% 伤害追击；防阵：阻挡连携并每10格盾挡一次攻击',
    },
    signatureMechanicTitle: '防阵 / 攻阵拆分与特技拼装流水线',
    signatureMechanicBrief:
      '觉醒取消了武器重量并引入“双人合体（Pair Up）”，导致数值膨胀与无双化；《if》随即将其精准拆分为“防阵（单人减伤防追击+全属性挂件+10格绝对格挡）”与“攻阵（邻接友军以半伤无条件协战）”，同时在《if》启用抑制极端高回避的 Hybrid RN。',
    growthPhilosophy:
      '养成重心从单纯“练白值”彻底转向“跨职阶横转拿特技 + 子代遗传最优解 + 挂件属性配比”。由于不存在负重惩罚，勇者武器与高攻重武器可以无负担装备，只受面板惩罚限制。',
    tacticalMetaImpact: [
      '《if》的防阵 10 格能量槽将“概率赌闪避”改造为可精确规划的“确定性无伤接敌次数”。',
      '追击门槛提高至 ≥5 速差，且回避系数从 2×降至 1.5×，配合 Hybrid RN 显著削弱了极端回避盾。',
      '子代系统与无限转职（平行之证/友谊之证）让“疾风迅雷、灭杀、太阳、写轮眼”等特技组合主导战局。',
    ],
    keyStatsRank: [
      { stat: '速度 Spd', weight: 92, reason: '追击线虽升至 5，但防阵后卫可轻松堆叠 +4~+8 速度，阈值博弈激烈。' },
      { stat: '力/魔 Str/Mag', weight: 88, reason: '攻阵连携与特技触发高度依赖单发面板伤害。' },
      { stat: '技巧 Skl', weight: 76, reason: '决定“流星/天空/龙穿/灭杀”等百分比奥义特技的发动率。' },
      { stat: '防/魔防 Def/Res', weight: 74, reason: '防阵+防御药水配合绝对格挡，让物理/魔法重装战术极为稳固。' },
      { stat: '幸运 Lck', weight: 46, reason: 'if 中 Ddg 减半为 Lck/2，但仍关系到“奇迹”发动率与防必杀线。' },
      { stat: '魅力/体格', weight: 15, reason: '本世代无魅力与体格属性，相关策略由防阵与特技接管。' },
    ],
  },
  {
    id: 'three_houses',
    shortName: '风花雪月',
    title: '火焰纹章：风花雪月',
    subtitle: '连携支援、魅力计策与战技驱动的学院养成体系',
    years: '2019',
    platform: 'Nintendo Switch',
    entries: '风花雪月（FE16）',
    rngType: '2RN',
    rngLabel: '2RN 双随机数均值',
    doublingThreshold: 4,
    critMultiplier: 3,
    weightMitigationLabel: '每 5 点力量（Str）抵消 1 点武器重量',
    formulaSummary: {
      as: 'AS = 速度 - max(0, (武器重+饰品重) - floor(力量÷5))',
      hit: '物理 Hit = 武器命中 + 灵巧；魔法 = 法术命中 + (灵巧+幸运)÷2',
      avoid: '物理 Avo = AS + 地形 + 骑士团 + 特技；魔法 = (速+幸)÷2',
      crit: 'Crit = 武器必杀 + (灵巧+幸运)÷2',
      dodge: 'Ddg = 幸运',
      special: '连携：射程覆盖目标的友军(≤3+副官)按支援等级加命中/回避(+3~+15)，仅特定羁绊加威力(+3)；计策 = 基础 + (己方Cha - 敌方Cha)×5',
    },
    signatureMechanicTitle: '全图连携网、魅力计策与战技破甲',
    signatureMechanicBrief:
      '《风花雪月》创造性地把“站位连携（Linked Attacks）”与“骑士团计策（Gambits）”作为破局核心：只要友军的射程覆盖当前目标（哪怕持弓或远距离法术站在 3~10 格外），即可实时叠加命中、回避与威力连携；同时“魅力（Cha）”首次直接主宰计策的命中率与魔兽障壁破除效率。',
    growthPhilosophy:
      '“全员自由转职 + 技能熟练度解锁精通特技（鬼神一击/飞燕一击/命中+20）”让养成自由度达到系列巅峰。力量每 5 点减 1 重的公式使高力量物理手同时收获更高攻速；战技（Combat Arts）消耗武器耐久换取单发高倍率伤害，绕开高速追击依赖（如猎箭齐发、连击）。',
    tacticalMetaImpact: [
      '物理回避公式变为 1× AS（不再是 2×），基础回避偏低，超难模式下必须依靠“警戒姿态+”与“连携/骑士团”构建回避盾。',
      '幸运不再只是防暴击属性：直接与灵巧取平均参与“魔法命中”和“全武器暴击率”计算。',
      '魔兽的多格障壁机制使传统单体集火失效，迫使玩家利用高魅力角色释放大范围计策群控并破盾。',
    ],
    keyStatsRank: [
      { stat: '力/魔 Str/Mag', weight: 94, reason: '高难高血量环境核心；力量同时每5点减免1点重量，兼顾攻速。' },
      { stat: '速度 Spd', weight: 82, reason: '超难敌方速度极高，中速角色常靠“连击/猎箭齐发/风薙”等战技绕过追击门槛。' },
      { stat: '魅力 Cha', weight: 80, reason: '计策命中与回避以 5 倍差值放大，直接决定对魔兽与敌方骑士团的控场成败。' },
      { stat: '灵巧/幸运 Dex/Lck', weight: 72, reason: '共同决定暴击率与魔法命中，高命中+必杀配装（愤怒+埋伏）极其依赖此项。' },
      { stat: '防/魔防 Def/Res', weight: 62, reason: '超难模式下纯坦承压大，铁壁姿势与回避/先手秒杀往往优于硬吃伤害。' },
      { stat: '体格 Con/Bld', weight: 30, reason: '本代无独立体格属性，负重减免由力量（Str÷5）合并承担。' },
    ],
  },
  {
    id: 'engage',
    shortName: 'Engage 契约',
    title: '火焰纹章 Engage',
    subtitle: 'Break 破防、连携真伤与纹章士重构的纯粹战棋',
    years: '2023',
    platform: 'Nintendo Switch',
    entries: '火焰纹章 Engage（FE17）',
    rngType: 'HybridRN',
    rngLabel: 'Hybrid RN 混合随机数',
    doublingThreshold: 5,
    critMultiplier: 3,
    weightMitigationLabel: '独立可成长“体格 Bld”直接抵消武器重量',
    formulaSummary: {
      as: 'AS = 速度 - max(0, 武器重 - 体格Bld)',
      hit: 'Hit = 武器命中 + 技×2 + 幸运÷2',
      avoid: 'Avo = 速度×2 + 幸运÷2 + 地形×兵种补正',
      crit: 'Crit = 武器必杀 + 技÷2（需命中后判定）',
      dodge: 'Ddg = 幸运 + 武器必避',
      special: 'Break：武器克制令对手无法反击；连携兵种(Backup)：战前固定造成敌方 MaxHP 10% 真伤',
    },
    signatureMechanicTitle: '武器克制 Break、连携 10% 真伤与纹章士结合',
    signatureMechanicBrief:
      'Engage 将策略重心彻底拉回“战棋棋盘博弈”：武器克制不再只是加减命中，而是直接触发 Break（对手无法反击至下次交战），创造无损集火窗口；“连携（Backup）”兵种无视防御造成敌方最大 HP 10% 真实伤害，配合露琪娜纹章士可形成恐怖的围殴链；可成长的“体格（Bld）”与“速度×2回避”正式回归。',
    growthPhilosophy:
      '人物自带基础属性+成长+职业修正相对严谨，养成爆发点在于“SP 技能继承”与“12 枚纹章士戒指联动”。由于追击门槛升至 ≥5 速差且无法像风花雪月那样随意转重装全能，体格成长（如里弗戒指加体格）与“速度+5/再移动/羁绊盾”构成了明确的配装经济学。',
    tacticalMetaImpact: [
      '连携（Backup）的 10% 最大HP真伤公式，令高防 Boss 在 3~4 名连携单位围攻下也能被稳定削血。',
      '隐蔽兵种享受地形双倍回避（如森林 +60 Avo），导致超难 AI 在命中率为 0% 时甚至会拒绝攻击，催生精细“控闪避阈值”战术。',
      '重装兵种自带“免疫 Break”特性，与骑兵高机动、气功“羁绊盾”共同建立清晰的兵种职能分工。',
    ],
    keyStatsRank: [
      { stat: '速度 Spd', weight: 95, reason: '追击线 ≥5 且回归 2× 回避系数，是攻防两端的绝对核心。' },
      { stat: '力/魔 Str/Mag', weight: 88, reason: '由于敌方高防且多条复活石（HP槽），单轮输出线需要精准达标。' },
      { stat: '体格 Bld', weight: 82, reason: '可成长但成长率普遍偏低（5%~15%），高体格角色拿重武器自带极大速度红利。' },
      { stat: '技巧/幸运 Dex/Lck', weight: 66, reason: '技×2 支撑命中，但 Crit 仅按 技÷2 计算，对暴击期望要求比前代更苛刻。' },
      { stat: '防/魔防 Def/Res', weight: 74, reason: '重装免疫 Break + 艾克结合减伤，让硬坦流派重新焕发统治力。' },
      { stat: 'SP/纹章士联动', weight: 90, reason: '跨界决定再移动、速+5、双协助等质变被动，是养成规划的另一半核心。' },
    ],
  },
  {
    id: 'fortunes_weave',
    shortName: '万紫千红 / 万缕千丝',
    title: '火焰纹章：万紫千红（万缕千丝）',
    subtitle: '圣焰战技、魂焰“控红线”与芙朵拉传承的次世代博弈',
    years: '2026',
    platform: 'Nintendo Switch 2',
    entries: 'Fire Emblem: Fortune’s Weave（FE18）',
    rngType: '2RN',
    rngLabel: '2RN 双随机数均值',
    doublingThreshold: 4,
    critMultiplier: 3,
    weightMitigationLabel: '无独立体格属性，每 5 点力量 (Str÷5) 抵消 1 点【武器+饰品】总重',
    formulaSummary: {
      as: 'AS = 速度 - max(0, (武器重 + 饰品重) - floor(力量÷5))',
      hit: '物理 Hit = 武器命中 + 技(Dex)；魔法 = 法术命中 + (技+幸)÷2',
      avoid: '物理 Avo = AS + 武器回避 + 地形；魔法 = (速+幸)÷2 + 武器回避',
      crit: 'Crit = 武器必杀 + (技+幸)÷2',
      dodge: 'Ddg = 幸运',
      special: '圣焰爆发(Overblaze)：全基础属性(除HP)+3；爆燃过载(Burst)：本关 MaxHP 减半；保留邻接/射程连携攻击',
    },
    signatureMechanicTitle: '圣焰战技（Blaze Arts）与魂焰“控红线”机制',
    signatureMechanicBrief:
      '作为 2026 年登场的 Switch 2 正统续作，《万紫千红（官方译名：万缕千丝）》全面沿用了《风花雪月》的九维属性面板（无独立体格成长，以力量÷5抵消装备+饰品重量），并推出核心风险-回报系统“圣焰战技”：角色消耗自身 HP 发动高威力、地形覆盖或超远位移的专属圣焰技，同时积攒“魂焰槽”。当槽位过半进入【圣焰爆发 Overblaze】时，角色获得除 HP 外全基础属性 +3（直接逆转攻速追击线与伤害线）并解锁特技质变；但若继续积攒满槽触发【爆燃过载 Burst】，则会导致本关最大 HP 永久减半。',
    growthPhilosophy:
      '养成围绕“HP 续航容量 + 力量减重阈值 + 圣焰爆发窗口”三重维度展开：由于圣焰战技直接扣减 HP 且过载惩罚与最大 HP 挂钩，高 HP 与回复手段成为输出燃料；同时无独立体格属性、由力量÷5同时抵消武器与饰品重量，使得力量每跨越 5 的倍数（尤其搭配 Overblaze +3 跨越整数档）都能同时收获伤害与攻速双重红利。',
    tacticalMetaImpact: [
      '“控红线”战术成为精髓：主C常在 Boss 战前故意攒到半槽进入 Overblaze，利用 +3 全属性（若恰好把力量推过 5 的倍数，还能再白赚 1 点减重，等同于 +4 攻速）强行突破追击阈值，并严格规避满槽 Burst 惩罚。',
      '物理回避沿用 1× AS + 武器回避，彻底杜绝无脑闪避流，强化地形、连携走位与圣焰范围压制。',
      '四主角并行叙事（凯伊、迪特里希、狄奥多拉、蕾达）各自拥有专属焰槽机制（如冥府焰槽/天之泉），并继承芙朵拉遗产与纹章被动。',
    ],
    keyStatsRank: [
      { stat: 'HP 生命值', weight: 90, reason: '圣焰战技直接消费 HP 释放，HP 等价于传统作品的“魔法蓝条/武器耐久”。' },
      { stat: '力/魔 Str/Mag', weight: 93, reason: '力量每 5 点减免 1 点【武器+饰品】总重，兼顾破防与减重提速；法系则依赖魔力单发破防。' },
      { stat: '速度 Spd', weight: 92, reason: '追击门槛为 ≥4，但物理回避仅 1× AS，更多用于卡住攻速追击与防追击线。' },
      { stat: '技/幸 Dex/Lck', weight: 78, reason: '共同决定暴击率 (Dex+Lck)/2 与法术命中，且物理 Hit 完全依赖 Dex 单项。' },
      { stat: '防/魔防 Def/Res', weight: 70, reason: '因消耗 HP 施放战技会降低安全血线，双防直接决定进场控血后的生存容错。' },
      { stat: '圣焰槽管理', weight: 95, reason: '主动触发 Overblaze +3 全属性并规避 Burst 减半惩罚，是实战收益最高的机制杠杆。' },
    ],
  },
];

export interface CombatPreset {
  id: string;
  eraId: EraId;
  name: string;
  summary: string;
  attacker: UnitInput;
  defender: UnitInput;
  context: TacticalContext;
}

export interface UnitInput {
  name: string;
  hp: number;
  maxHp: number;
  strOrMag: number;
  isMagic: boolean;
  dex: number;
  spd: number;
  lck: number;
  def: number;
  res: number;
  bldOrCon: number;
  cha: number;
  wpnMt: number;
  wpnHit: number;
  wpnCrit: number;
  wpnWt: number;
  wpnAvoid: number;
  accWt: number;
}

export type SupportRank = 'none' | 'C' | 'B' | 'A' | 'S';

export const SUPPORT_RANK_BONUS: Record<SupportRank, number> = {
  none: 3, // 可建立支援但尚未解锁等级 (+3 命中/回避)
  C: 5,
  B: 7,
  A: 10,
  S: 15,
};

export interface TacticalContext {
  triangleAdvantage: -1 | 0 | 1; // -1 disadvantage, 0 neutral, 1 advantage
  terrainAvoid: number;
  linkedAllies: number; // 0..3 (or +1 adjutant) for Three Houses / Fortune's Weave
  linkedSupportRank: SupportRank; // Support level for linked allies
  linkedSpecialBondCount: number; // Number of linked allies with special +3 Mt bond (e.g. 主角×三房长)
  backupCount: number; // 0..4 for Engage Backup units
  useCombatArtOrGambit: boolean;
  combatArtMtBonus: number;
  pairUpBonus: number; // 0..6 for 3DS Pair Up
  blazePhase: BlazePhase; // Fortune's Weave
  isDefenderBroken: boolean; // Engage Break
  emblemEngageBonus: number; // 0..5 Engage stat boost
}

export const DEFAULT_PRESETS: CombatPreset[] = [
  {
    id: 'gba-myrmidon-con',
    eraId: 'gba',
    name: 'GBA 剑圣：钢剑负重 vs 细剑追击',
    summary: '低体格高速剑士（Con 6）拿重武器钢剑（Wt 10）会直接掉 4 点攻速与 8 点回避。',
    attacker: {
      name: '剑圣（低体格）',
      hp: 32,
      maxHp: 32,
      strOrMag: 14,
      isMagic: false,
      dex: 20,
      spd: 22,
      lck: 10,
      def: 8,
      res: 6,
      bldOrCon: 6,
      cha: 10,
      wpnMt: 8,
      wpnHit: 75,
      wpnCrit: 15,
      wpnWt: 10,
      wpnAvoid: 0,
      accWt: 0,
    },
    defender: {
      name: '重甲骑士',
      hp: 36,
      maxHp: 36,
      strOrMag: 16,
      isMagic: false,
      dex: 11,
      spd: 14,
      lck: 7,
      def: 17,
      res: 5,
      bldOrCon: 14,
      cha: 8,
      wpnMt: 10,
      wpnHit: 75,
      wpnCrit: 0,
      wpnWt: 12,
      wpnAvoid: 0,
      accWt: 0,
    },
    context: {
      triangleAdvantage: -1,
      terrainAvoid: 10,
      linkedAllies: 0,
      linkedSupportRank: 'C',
      linkedSpecialBondCount: 0,
      backupCount: 0,
      useCombatArtOrGambit: false,
      combatArtMtBonus: 0,
      pairUpBonus: 0,
      blazePhase: 'normal',
      isDefenderBroken: false,
      emblemEngageBonus: 0,
    },
  },
  {
    id: '3ds-pairup',
    eraId: '3ds',
    name: '3DS 防阵挂件与混合 RN 压制',
    summary: '无武器重量惩罚，防阵后卫直接补正面板，Hybrid RN 压低低命中翻盘几率。',
    attacker: {
      name: '暗夜骑士（防阵）',
      hp: 38,
      maxHp: 38,
      strOrMag: 22,
      isMagic: false,
      dex: 19,
      spd: 21,
      lck: 14,
      def: 16,
      res: 12,
      bldOrCon: 0,
      cha: 10,
      wpnMt: 11,
      wpnHit: 80,
      wpnCrit: 5,
      wpnWt: 0,
      wpnAvoid: 0,
      accWt: 0,
    },
    defender: {
      name: '上忍（高回避）',
      hp: 34,
      maxHp: 34,
      strOrMag: 17,
      isMagic: false,
      dex: 22,
      spd: 24,
      lck: 12,
      def: 11,
      res: 15,
      bldOrCon: 0,
      cha: 10,
      wpnMt: 8,
      wpnHit: 85,
      wpnCrit: 10,
      wpnWt: 0,
      wpnAvoid: 0,
      accWt: 0,
    },
    context: {
      triangleAdvantage: 1,
      terrainAvoid: 20,
      linkedAllies: 0,
      linkedSupportRank: 'C',
      linkedSpecialBondCount: 0,
      backupCount: 0,
      useCombatArtOrGambit: false,
      combatArtMtBonus: 0,
      pairUpBonus: 5,
      blazePhase: 'normal',
      isDefenderBroken: false,
      emblemEngageBonus: 0,
    },
  },
  {
    id: '3h-linked-gambit',
    eraId: 'three_houses',
    name: '风花雪月：连携支援 + 魅力计策',
    summary: '力量 25 抵消 5 点武器重量；2 名 B 级射程连携友军提供 +14 命中，其中 1 名特殊羁绊额外提供 +3 威力。',
    attacker: {
      name: '飞龙将（贝雷特）',
      hp: 44,
      maxHp: 44,
      strOrMag: 25,
      isMagic: false,
      dex: 21,
      spd: 23,
      lck: 16,
      def: 18,
      res: 11,
      bldOrCon: 0,
      cha: 24,
      wpnMt: 13,
      wpnHit: 75,
      wpnCrit: 10,
      wpnWt: 11,
      wpnAvoid: 0,
      accWt: 2,
    },
    defender: {
      name: '超难剑圣敌将',
      hp: 52,
      maxHp: 52,
      strOrMag: 24,
      isMagic: false,
      dex: 23,
      spd: 24,
      lck: 14,
      def: 16,
      res: 12,
      bldOrCon: 0,
      cha: 17,
      wpnMt: 12,
      wpnHit: 90,
      wpnCrit: 15,
      wpnWt: 8,
      wpnAvoid: 0,
      accWt: 0,
    },
    context: {
      triangleAdvantage: 0,
      terrainAvoid: 10,
      linkedAllies: 2,
      linkedSupportRank: 'B',
      linkedSpecialBondCount: 1,
      backupCount: 0,
      useCombatArtOrGambit: true,
      combatArtMtBonus: 7,
      pairUpBonus: 0,
      blazePhase: 'normal',
      isDefenderBroken: false,
      emblemEngageBonus: 0,
    },
  },
  {
    id: 'engage-backup-break',
    eraId: 'engage',
    name: 'Engage：连携 10% 真伤破高防 Boss',
    summary: '3 名连携兵种在战前先削去 Boss 30% 最大 HP，再配合克制 Break 实现无损围殴。',
    attacker: {
      name: '勇者（结合艾克）',
      hp: 46,
      maxHp: 46,
      strOrMag: 24,
      isMagic: false,
      dex: 20,
      spd: 22,
      lck: 14,
      def: 19,
      res: 10,
      bldOrCon: 10,
      cha: 10,
      wpnMt: 13,
      wpnHit: 80,
      wpnCrit: 10,
      wpnWt: 12,
      wpnAvoid: 0,
      accWt: 0,
    },
    defender: {
      name: '高防重装 Boss',
      hp: 65,
      maxHp: 65,
      strOrMag: 28,
      isMagic: false,
      dex: 18,
      spd: 14,
      lck: 11,
      def: 29,
      res: 12,
      bldOrCon: 15,
      cha: 10,
      wpnMt: 14,
      wpnHit: 80,
      wpnCrit: 5,
      wpnWt: 15,
      wpnAvoid: 0,
      accWt: 0,
    },
    context: {
      triangleAdvantage: 1,
      terrainAvoid: 0,
      linkedAllies: 0,
      linkedSupportRank: 'C',
      linkedSpecialBondCount: 0,
      backupCount: 3,
      useCombatArtOrGambit: false,
      combatArtMtBonus: 0,
      pairUpBonus: 0,
      blazePhase: 'normal',
      isDefenderBroken: true,
      emblemEngageBonus: 3,
    },
  },
  {
    id: 'fw-overblaze-redline',
    eraId: 'fortunes_weave',
    name: '万紫千红：控红线圣焰爆发逆转追击',
    summary: '常态下力量22减重4、攻速仅15（与敌方持平）；进入圣焰爆发（全属性+3）后，力量升至25额外多减1重、速度升至25，攻速瞬间跃升+4至19，恰好跨越 ≥4 追击线！',
    attacker: {
      name: '凯伊（圣焰爆发）',
      hp: 34,
      maxHp: 44,
      strOrMag: 22,
      isMagic: false,
      dex: 20,
      spd: 22,
      lck: 16,
      def: 14,
      res: 11,
      bldOrCon: 9,
      cha: 15,
      wpnMt: 12,
      wpnHit: 80,
      wpnCrit: 10,
      wpnWt: 9,
      wpnAvoid: 5,
      accWt: 2,
    },
    defender: {
      name: '达古席翁剑斗士',
      hp: 48,
      maxHp: 48,
      strOrMag: 20,
      isMagic: false,
      dex: 19,
      spd: 20,
      lck: 12,
      def: 15,
      res: 10,
      bldOrCon: 10,
      cha: 12,
      wpnMt: 11,
      wpnHit: 82,
      wpnCrit: 5,
      wpnWt: 9,
      wpnAvoid: 0,
      accWt: 0,
    },
    context: {
      triangleAdvantage: 0,
      terrainAvoid: 10,
      linkedAllies: 2,
      linkedSupportRank: 'C',
      linkedSpecialBondCount: 0,
      backupCount: 0,
      useCombatArtOrGambit: false,
      combatArtMtBonus: 8,
      pairUpBonus: 0,
      blazePhase: 'overblaze',
      isDefenderBroken: false,
      emblemEngageBonus: 0,
    },
  },
];
