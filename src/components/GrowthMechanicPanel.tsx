import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, Dices, RotateCcw, TrendingUp } from 'lucide-react';
import { ERAS, EraId } from '../data/feEras';
import {
  ERA_CLASSES,
  GROWTH_STAT_META,
  GrowthStatKey,
  PERSONAL_PRESETS,
  formatSignedPct,
} from '../data/feClasses';

interface GrowthRuleRow {
  eraId: EraId;
  eraName: string;
  growthSource: string;
  levelUpRule: string;
  promotionAndFloor: string;
  fixedOrRng: string;
}

const GROWTH_RULES: GrowthRuleRow[] = [
  {
    eraId: 'gba',
    eraName: 'GBA 三部曲',
    growthSource: '仅角色个人成长率（职业不加成长率）',
    levelUpRule: '每项独立判定 0–99 < 成长率；无保底，可能全属性 +0（空升级）',
    promotionAndFloor: 'Lv10+ 使用转职道具：按目标职业固定加一笔转职补正（含体格 Con）',
    fixedOrRng: '无固定成长；消耗战前/战斗 RN 序列可凹点',
  },
  {
    eraId: '3ds',
    eraName: '3DS 觉醒 / if',
    growthSource: '个人成长率 + 当前职业成长率相加',
    levelUpRule: '每项独立判定（无 2 项保底），但子代/良成长总和极高',
    promotionAndFloor: '横转/转职吃「目标职业基础值 − 原职业基础值」差额，切回低职会扣回',
    fixedOrRng: '《if》疯狂难度锁定预存随机序列，禁止临战 S/L 凹点',
  },
  {
    eraId: 'three_houses',
    eraName: '风花雪月',
    growthSource: '个人成长率 + 职业成长率相加（部分职业带负成长）',
    levelUpRule: '主角与学生升级至少保底提升 2 项属性（不足 2 项按顺序重骰补齐）',
    promotionAndFloor: '考过资格证若白值低于职业最低保底线，永久拉平抬高下限（如重甲 12/17 防）',
    fixedOrRng: '战前固定随机表（天刻悔棋不改本场升级结果）',
  },
  {
    eraId: 'engage',
    eraName: 'Engage 契约',
    growthSource: '个人成长率 + 职业成长率相加（含体格 Bld 成长）',
    levelUpRule: '随机模式下每项独立判定；固定模式下按小数累加满 100% 稳定 +1',
    promotionAndFloor: '内部个人白值独立保存 + 职业基础值修正，无跨考永久拉平保底',
    fixedOrRng: '超难首通强制锁定「固定成长模式」，彻底杜绝凹点与脸黑',
  },
  {
    eraId: 'fortunes_weave',
    eraName: '万紫千红 / 万缕千丝',
    growthSource: '个人基础成长率 + 职业成长率相加（系列首次菜单公开显示）',
    levelUpRule: '延续「至少保底提升 2 项属性（2ピン保証）」机制，防止 0/1 点崩盘',
    promotionAndFloor: '保留职业最低保底线（如重甲 10/13 防、飞翼兵 10 技）与在职固定加成',
    fixedOrRng: '默认绑定存档的预生成随机序列（可通过转职认证考试推进随机指针）',
  },
];

const ZERO_STATS: Record<GrowthStatKey, number> = {
  hp: 0,
  str: 0,
  mag: 0,
  dex: 0,
  spd: 0,
  lck: 0,
  def: 0,
  res: 0,
};

interface LevelLogEntry {
  level: number;
  gains: Record<GrowthStatKey, number>;
  totalGained: number;
  usedGuarantee: boolean;
  modeLabel: string;
}

interface GrowthMechanicPanelProps {
  selectedEra: EraId;
  onSelectEra: (era: EraId) => void;
}

export const GrowthMechanicPanel: React.FC<GrowthMechanicPanelProps> = ({
  selectedEra,
  onSelectEra,
}) => {
  const eraClasses = useMemo(
    () => ERA_CLASSES.filter((c) => c.eraId === selectedEra),
    [selectedEra]
  );
  const eraPresets = useMemo(
    () => PERSONAL_PRESETS.filter((p) => p.eraId === selectedEra),
    [selectedEra]
  );

  const [selectedClassId, setSelectedClassId] = useState<string>(
    () => eraClasses[0]?.id ?? ''
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    () => eraPresets[0]?.id ?? ''
  );
  const [personalGrowths, setPersonalGrowths] = useState<Record<GrowthStatKey, number>>(
    () => ({ ...(eraPresets[0]?.growths ?? PERSONAL_PRESETS[0].growths) })
  );

  const [engageFixedMode, setEngageFixedMode] = useState<boolean>(true);
  const [levelCount, setLevelCount] = useState<number>(0);
  const [totalStats, setTotalStats] = useState<Record<GrowthStatKey, number>>({
    ...ZERO_STATS,
  });
  const [fixedPool, setFixedPool] = useState<Record<GrowthStatKey, number>>({
    ...ZERO_STATS,
  });
  const [logs, setLogs] = useState<LevelLogEntry[]>([]);

  useEffect(() => {
    const nextClass = ERA_CLASSES.find((c) => c.eraId === selectedEra);
    const nextPreset = PERSONAL_PRESETS.find((p) => p.eraId === selectedEra);
    if (nextClass) setSelectedClassId(nextClass.id);
    if (nextPreset) {
      setSelectedPresetId(nextPreset.id);
      setPersonalGrowths({ ...nextPreset.growths });
    }
    setLevelCount(0);
    setTotalStats({ ...ZERO_STATS });
    setFixedPool({ ...ZERO_STATS });
    setLogs([]);
  }, [selectedEra]);

  const activeClass = useMemo(
    () => eraClasses.find((c) => c.id === selectedClassId) ?? eraClasses[0],
    [eraClasses, selectedClassId]
  );

  const combinedGrowths = useMemo(() => {
    const result = {} as Record<GrowthStatKey, number>;
    for (const stat of GROWTH_STAT_META) {
      const personal = personalGrowths[stat.key] ?? 0;
      const clsMod = activeClass?.growthModifiers[stat.key] ?? 0;
      result[stat.key] = Math.max(0, personal + clsMod);
    }
    return result;
  }, [personalGrowths, activeClass]);

  const isTwoPinEra =
    selectedEra === 'three_houses' || selectedEra === 'fortunes_weave';
  const isFixedMode = selectedEra === 'engage' && engageFixedMode;

  const activeEraMeta = useMemo(
    () => ERAS.find((e) => e.id === selectedEra) ?? ERAS[4],
    [selectedEra]
  );

  const resetSim = () => {
    setLevelCount(0);
    setTotalStats({ ...ZERO_STATS });
    setFixedPool({ ...ZERO_STATS });
    setLogs([]);
  };

  const applyPreset = (presetId: string) => {
    const found = eraPresets.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetId(found.id);
    setPersonalGrowths({ ...found.growths });
    resetSim();
  };

  const applyClass = (classId: string) => {
    setSelectedClassId(classId);
    resetSim();
  };

  const simulateLevels = (count: number) => {
    let currLevel = levelCount;
    const nextTotals = { ...totalStats };
    const nextPool = { ...fixedPool };
    const newEntries: LevelLogEntry[] = [];

    const nonZeroStatCount = GROWTH_STAT_META.filter(
      (s) => combinedGrowths[s.key] > 0
    ).length;

    for (let step = 0; step < count; step++) {
      currLevel += 1;
      const gains = { ...ZERO_STATS };
      let usedGuarantee = false;

      if (isFixedMode) {
        for (const stat of GROWTH_STAT_META) {
          const g = combinedGrowths[stat.key];
          const acc = nextPool[stat.key] + g;
          const gained = Math.floor(acc / 100);
          nextPool[stat.key] = acc % 100;
          gains[stat.key] = gained;
          nextTotals[stat.key] += gained;
        }
      } else {
        const rollOnce = () => {
          const roundGains = { ...ZERO_STATS };
          for (const stat of GROWTH_STAT_META) {
            const g = combinedGrowths[stat.key];
            const guaranteed = Math.floor(g / 100);
            const rem = g % 100;
            const extra = Math.random() * 100 < rem ? 1 : 0;
            roundGains[stat.key] = guaranteed + extra;
          }
          return roundGains;
        };

        const round = rollOnce();
        let sum = Object.values(round).reduce((a, b) => a + b, 0);

        if (isTwoPinEra && sum < 2 && nonZeroStatCount >= 2) {
          usedGuarantee = true;
          let safety = 0;
          while (sum < 2 && safety < 20) {
            safety += 1;
            const retry = rollOnce();
            for (const stat of GROWTH_STAT_META) {
              if (round[stat.key] === 0 && retry[stat.key] > 0) {
                round[stat.key] = retry[stat.key];
                sum = Object.values(round).reduce((a, b) => a + b, 0);
                if (sum >= 2) break;
              }
            }
          }
          if (sum < 2) {
            const sorted = [...GROWTH_STAT_META]
              .filter((s) => combinedGrowths[s.key] > 0)
              .sort((a, b) => combinedGrowths[b.key] - combinedGrowths[a.key]);
            for (const s of sorted) {
              if (round[s.key] === 0) {
                round[s.key] = 1;
                sum += 1;
                if (sum >= 2) break;
              }
            }
          }
        }

        for (const stat of GROWTH_STAT_META) {
          gains[stat.key] = round[stat.key];
          nextTotals[stat.key] += round[stat.key];
        }
      }

      const totalGained = Object.values(gains).reduce((a, b) => a + b, 0);
      newEntries.push({
        level: currLevel,
        gains,
        totalGained,
        usedGuarantee,
        modeLabel: isFixedMode
          ? '固定累计'
          : isTwoPinEra
          ? '2项保底'
          : '独立随机',
      });
    }

    setLevelCount(currLevel);
    setTotalStats(nextTotals);
    setFixedPool(nextPool);
    setLogs((prev) => [...newEntries.reverse(), ...prev].slice(0, 8));
  };

  const hasUndisclosedModifiers = useMemo(
    () =>
      activeClass
        ? GROWTH_STAT_META.some((s) => activeClass.growthModifiers[s.key] === null)
        : false,
    [activeClass]
  );

  return (
    <div className="space-y-6">
      {/* 1. Growth & Promotion Rules Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            历代「成长率叠加 × 升级保底 × 职业转职机制」逻辑对照
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            为什么有的作品靠“跨职考重甲白嫖防御保底”，有的靠“2项保底防脸黑”，而有的超难直接锁死“固定成长”
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                  世代
                </th>
                <th className="py-2.5 px-3 font-medium">成长率构成</th>
                <th className="py-2.5 px-3 font-medium">单次升级判定与保底</th>
                <th className="py-2.5 px-3 font-medium">职业固定加成与保底机制</th>
                <th className="py-2.5 pl-3 font-medium">固定成长 / 凹点规则</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {GROWTH_RULES.map((row) => {
                const isSelected = row.eraId === selectedEra;
                return (
                  <tr
                    key={row.eraId}
                    onClick={() => onSelectEra(row.eraId)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-amber-50/50' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="py-3 pr-4 font-semibold text-slate-900 whitespace-nowrap align-top">
                      {row.eraName}
                    </td>
                    <td className="py-3 px-3 text-slate-700 align-top leading-relaxed">
                      {row.growthSource}
                    </td>
                    <td className="py-3 px-3 text-slate-700 align-top leading-relaxed">
                      {row.levelUpRule}
                    </td>
                    <td className="py-3 px-3 text-slate-700 align-top leading-relaxed">
                      {row.promotionAndFloor}
                    </td>
                    <td className="py-3 pl-3 text-slate-700 align-top leading-relaxed">
                      {row.fixedOrRng}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Representative Class Growth Modifiers, Floors & Promotion Bonuses */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              代表职业「成长率补正 · 固定加成 · 保底线」对照表
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedEra === 'gba'
                ? 'GBA 世代职业成长率补正全为 0%，提升靠的是转职瞬间发放的一笔「固定转职加成」'
                : selectedEra === '3ds'
                ? '3DS《if》转职即切换职业基础面板差额，并在升级时直接把职业成长率加到个人成长率上'
                : selectedEra === 'three_houses'
                ? '风花雪月既有「职业成长补正（含负成长）」，考过资格证还会永久将低于职业下限的白值拉平到「保底线」'
                : selectedEra === 'engage'
                ? 'Engage 无考证永久拉平机制；转职仅替换「当前职业基础值」，并在升级时叠加职业成长率'
                : '万紫千红首次在菜单公开「个人 + 职业」成长率，并同时保留「考证永久保底线」与「在职固定修正」'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {ERAS.map((era) => (
              <button
                key={era.id}
                type="button"
                onClick={() => onSelectEra(era.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  era.id === selectedEra
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {era.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-3 font-semibold text-slate-900 whitespace-nowrap">
                  代表职业 / 阶位
                </th>
                {GROWTH_STAT_META.map((s) => (
                  <th
                    key={s.key}
                    className="py-2.5 px-2 font-medium text-right tabular-nums whitespace-nowrap"
                  >
                    {s.short}
                  </th>
                ))}
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                  {selectedEra === 'gba'
                    ? '转职固定加成（一次性）'
                    : selectedEra === 'three_houses'
                    ? '考证保底线 / 在职修正'
                    : selectedEra === 'engage'
                    ? '职业基础值（仅在职有效）'
                    : selectedEra === '3ds'
                    ? '职业基础面板（横转差额）'
                    : '保底线 / 在职固定修正'}
                </th>
                <th className="py-2.5 pl-2 font-medium text-right whitespace-nowrap">
                  实验台联动
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {eraClasses.map((cls) => {
                const isActive = cls.id === activeClass?.id;
                return (
                  <tr
                    key={cls.id}
                    className={isActive ? 'bg-amber-50/50' : 'hover:bg-slate-50/70'}
                  >
                    <td className="py-3 pr-3 align-top">
                      <div className="font-semibold text-slate-900 whitespace-nowrap">
                        {cls.name}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {cls.tier}
                        {cls.extraGrowthNote ? ` · ${cls.extraGrowthNote}` : ''}
                      </div>
                    </td>
                    {GROWTH_STAT_META.map((s) => {
                      const val = cls.growthModifiers[s.key];
                      return (
                        <td
                          key={s.key}
                          className={`py-3 px-2 text-right font-mono tabular-nums align-top whitespace-nowrap ${
                            val === null
                              ? 'text-slate-400'
                              : val > 0
                              ? 'text-slate-950 font-semibold'
                              : val < 0
                              ? 'text-red-700 font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {formatSignedPct(val)}
                        </td>
                      );
                    })}
                    <td className="py-3 px-3 align-top">
                      <div className="font-mono tabular-nums text-slate-800">
                        {cls.floorOrPromotionSummary}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {cls.tacticalNote}
                      </div>
                    </td>
                    <td className="py-3 pl-2 text-right align-top whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => applyClass(cls.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-slate-900 hover:text-slate-950'
                        }`}
                      >
                        <ArrowDownRight className="w-3 h-3" />
                        {isActive ? '已代入' : '代入实验台'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          说明：表格中「—」表示该作品尚未有全网统一的完整解包次要补正表，实验台模拟时仅按已实证公开数值计算，不臆测未公布百分数。
        </p>
      </div>

      {/* 3. Interactive Level-Up Guarantee & Fixed Growth Simulator */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              交互式升级随机与保底实验台（已模拟 {levelCount} 级）
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              当前规则：{activeEraMeta.shortName} ·{' '}
              {isFixedMode
                ? '固定成长（小数累计满 100% 必 +1，0 波动）'
                : isTwoPinEra
                ? '随机判定 + 至少 2 项属性保底补正（2-Pin Guarantee）'
                : '每项独立掷骰判定（无最低跳点数保底，可能出现 0~1 点）'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedEra === 'engage' && (
              <button
                type="button"
                onClick={() => {
                  setEngageFixedMode((v) => !v);
                  resetSim();
                }}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  engageFixedMode
                    ? 'bg-amber-700 text-white border-amber-700'
                    : 'bg-slate-50 text-slate-700 border-slate-300'
                }`}
              >
                Engage 模式：{engageFixedMode ? '固定成长 (超难)' : '随机成长'}
              </button>
            )}
            <button
              type="button"
              onClick={() => simulateLevels(1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Dices className="w-3.5 h-3.5" />
              模拟升级 1 级
            </button>
            <button
              type="button"
              onClick={() => simulateLevels(10)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              连续模拟 10 级
            </button>
            <button
              type="button"
              onClick={resetSim}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重置
            </button>
          </div>
        </div>

        {/* Character Personal Preset + Class Selection */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-800">
              1. 选择角色个人底子（Personal Growths）
            </div>
            <div className="flex flex-wrap gap-1.5">
              {eraPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    selectedPresetId === preset.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              {eraPresets.find((p) => p.id === selectedPresetId)?.subtitle ??
                '拖动下方滑杆可自由微调个人成长率'}
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-800">
              2. 选择当前在职职业（自动叠加职业补正）
            </div>
            <div className="flex flex-wrap gap-1.5">
              {eraClasses.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => applyClass(cls.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    activeClass?.id === cls.id
                      ? 'bg-amber-700 text-white border-amber-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {cls.name.split(' ')[0]}
                </button>
              ))}
            </div>
            {activeClass && (
              <p className="text-[11px] text-slate-600">
                <span className="font-semibold text-slate-900">
                  {activeClass.bonusTypeLabel}：
                </span>
                {activeClass.highlightedThresholds ?? activeClass.floorOrPromotionSummary}
              </p>
            )}
          </div>
        </div>

        {/* Active Class Floor / Promotion Summary Strip */}
        {activeClass && (
          <div className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="font-semibold text-slate-900">
                当前职业 [{activeClass.name}]：
              </span>
              <span className="font-mono tabular-nums">
                {activeClass.floorOrPromotionSummary}
              </span>
            </div>
            {hasUndisclosedModifiers && (
              <span className="text-[11px] text-amber-800 font-medium whitespace-nowrap">
                注：未公开单项按 +0% 参与试算
              </span>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Growth Sliders + Actual vs Expected Tally */}
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs font-semibold text-slate-800">
              个人成长率 + 职业补正 = 合算成长率（实涨点数 vs 数学期望）
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {GROWTH_STAT_META.map((stat) => {
                const personal = personalGrowths[stat.key] ?? 0;
                const clsMod = activeClass?.growthModifiers[stat.key] ?? null;
                const combined = combinedGrowths[stat.key];
                const actual = totalStats[stat.key] ?? 0;
                const expected = ((combined / 100) * levelCount).toFixed(1);
                return (
                  <div
                    key={stat.key}
                    className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold text-slate-900 whitespace-nowrap">
                        {stat.label} 合算 {combined}%
                      </span>
                      <span className="font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        实涨 <strong className="text-slate-950">+{actual}</strong> / 期望 {expected}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500">
                      <span>个人 {personal}%</span>
                      <span
                        className={
                          clsMod === null
                            ? 'text-slate-400'
                            : clsMod > 0
                            ? 'text-slate-900 font-medium'
                            : clsMod < 0
                            ? 'text-red-700 font-medium'
                            : 'text-slate-400'
                        }
                      >
                        职业 {formatSignedPct(clsMod)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={personal}
                      onChange={(e) => {
                        setSelectedPresetId('custom');
                        setPersonalGrowths((prev) => ({
                          ...prev,
                          [stat.key]: Number(e.target.value),
                        }));
                      }}
                      className="tactical-slider w-full"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Level-Up Logs */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="text-xs font-semibold text-slate-800">
              最近升级跳点记录（倒序）
            </div>
            {logs.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 border border-slate-200/80 rounded-lg">
                点击上方「模拟升级 1 级」或「连续模拟 10 级」，对比不同职业叠加后与各世代保底/固定成长的差异。
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {logs.map((entry) => (
                  <div
                    key={entry.level}
                    className="px-3 py-2.5 text-xs bg-white space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        Lv +{entry.level} · 共涨 {entry.totalGained} 项
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          entry.usedGuarantee
                            ? 'text-amber-700'
                            : entry.totalGained <= 1
                            ? 'text-red-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {entry.usedGuarantee
                          ? '触发 2 项保底补正'
                          : entry.totalGained === 0
                          ? '空升级 (0点)'
                          : entry.modeLabel}
                      </span>
                    </div>
                    <div className="font-mono tabular-nums text-[11px] text-slate-600 flex flex-wrap gap-x-2.5 gap-y-0.5">
                      {GROWTH_STAT_META.map((s) => (
                        <span
                          key={s.key}
                          className={
                            entry.gains[s.key] > 0
                              ? 'text-slate-950 font-semibold'
                              : 'text-slate-400'
                          }
                        >
                          {s.short}+{entry.gains[s.key]}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
