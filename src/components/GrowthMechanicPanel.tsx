import React, { useMemo, useState } from 'react';
import { Dices, RotateCcw, TrendingUp } from 'lucide-react';
import { ERAS, EraId } from '../data/feEras';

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
    promotionAndFloor: '保留职业最低保底线（可借特定职业修正短板）与当前职业基础加成',
    fixedOrRng: '默认绑定存档的预生成随机序列（可通过转职认证考试推进随机指针）',
  },
];

interface SimStat {
  key: 'hp' | 'str' | 'dex' | 'spd' | 'lck' | 'def';
  label: string;
  growth: number;
}

const DEFAULT_GROWTHS: SimStat[] = [
  { key: 'hp', label: 'HP', growth: 65 },
  { key: 'str', label: '力量', growth: 45 },
  { key: 'dex', label: '技巧', growth: 50 },
  { key: 'spd', label: '速度', growth: 50 },
  { key: 'lck', label: '幸运', growth: 35 },
  { key: 'def', label: '防御', growth: 25 },
];

interface LevelLogEntry {
  level: number;
  gains: Record<string, number>;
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
  const [growths, setGrowths] = useState<Record<string, number>>(() =>
    Object.fromEntries(DEFAULT_GROWTHS.map((s) => [s.key, s.growth]))
  );
  const [engageFixedMode, setEngageFixedMode] = useState<boolean>(true);
  const [levelCount, setLevelCount] = useState<number>(0);
  const [totalStats, setTotalStats] = useState<Record<string, number>>({
    hp: 0,
    str: 0,
    dex: 0,
    spd: 0,
    lck: 0,
    def: 0,
  });
  const [fixedPool, setFixedPool] = useState<Record<string, number>>({
    hp: 0,
    str: 0,
    dex: 0,
    spd: 0,
    lck: 0,
    def: 0,
  });
  const [logs, setLogs] = useState<LevelLogEntry[]>([]);

  const isTwoPinEra =
    selectedEra === 'three_houses' || selectedEra === 'fortunes_weave';
  const isFixedMode = selectedEra === 'engage' && engageFixedMode;

  const activeEraMeta = useMemo(
    () => ERAS.find((e) => e.id === selectedEra) ?? ERAS[4],
    [selectedEra]
  );

  const simulateLevels = (count: number) => {
    let currLevel = levelCount;
    const nextTotals = { ...totalStats };
    const nextPool = { ...fixedPool };
    const newEntries: LevelLogEntry[] = [];

    for (let step = 0; step < count; step++) {
      currLevel += 1;
      const gains: Record<string, number> = {};
      let usedGuarantee = false;

      if (isFixedMode) {
        for (const stat of DEFAULT_GROWTHS) {
          const g = growths[stat.key] ?? 0;
          const acc = nextPool[stat.key] + g;
          const gained = Math.floor(acc / 100);
          nextPool[stat.key] = acc % 100;
          gains[stat.key] = gained;
          nextTotals[stat.key] += gained;
        }
      } else {
        const rollOnce = () => {
          const roundGains: Record<string, number> = {};
          for (const stat of DEFAULT_GROWTHS) {
            const g = growths[stat.key] ?? 0;
            const guaranteed = Math.floor(g / 100);
            const rem = g % 100;
            const extra = Math.random() * 100 < rem ? 1 : 0;
            roundGains[stat.key] = guaranteed + extra;
          }
          return roundGains;
        };

        let round = rollOnce();
        let sum = Object.values(round).reduce((a, b) => a + b, 0);

        if (isTwoPinEra && sum < 2) {
          usedGuarantee = true;
          // Re-roll remaining stats sequentially until >= 2 stats increase (2-Pin guarantee)
          let safety = 0;
          while (sum < 2 && safety < 15) {
            safety += 1;
            const retry = rollOnce();
            for (const stat of DEFAULT_GROWTHS) {
              if (round[stat.key] === 0 && retry[stat.key] > 0) {
                round[stat.key] = retry[stat.key];
                sum = Object.values(round).reduce((a, b) => a + b, 0);
                if (sum >= 2) break;
              }
            }
          }
          // Fallback deterministic highest growth if extreme tail occurs
          if (sum < 2) {
            const sorted = [...DEFAULT_GROWTHS].sort(
              (a, b) => (growths[b.key] ?? 0) - (growths[a.key] ?? 0)
            );
            for (const s of sorted) {
              if (round[s.key] === 0) {
                round[s.key] = 1;
                sum += 1;
                if (sum >= 2) break;
              }
            }
          }
        }

        for (const stat of DEFAULT_GROWTHS) {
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

  const resetSim = () => {
    setLevelCount(0);
    setTotalStats({ hp: 0, str: 0, dex: 0, spd: 0, lck: 0, def: 0 });
    setFixedPool({ hp: 0, str: 0, dex: 0, spd: 0, lck: 0, def: 0 });
    setLogs([]);
  };

  const handleSelectEraAndReset = (era: EraId) => {
    onSelectEra(era);
    resetSim();
  };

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
                    className={
                      isSelected ? 'bg-amber-50/40' : 'hover:bg-slate-50/70'
                    }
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

      {/* 2. Interactive Level-Up Guarantee & Fixed Growth Simulator */}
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

        {/* Era Quick Switch for Simulator */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-500 mr-1">切换模拟规则：</span>
          {ERAS.map((era) => (
            <button
              key={era.id}
              type="button"
              onClick={() => handleSelectEraAndReset(era.id)}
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Growth Sliders + Actual vs Expected Tally */}
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs font-semibold text-slate-800">
              设定合算成长率（个人 + 职业）并对比「实涨点数 vs 数学期望」
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DEFAULT_GROWTHS.map((stat) => {
                const g = growths[stat.key] ?? 0;
                const actual = totalStats[stat.key] ?? 0;
                const expected = ((g / 100) * levelCount).toFixed(1);
                return (
                  <div
                    key={stat.key}
                    className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">
                        {stat.label} 成长率 {g}%
                      </span>
                      <span className="font-mono tabular-nums text-slate-700">
                        实涨 <strong className="text-slate-950">+{actual}</strong> / 期望 {expected}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={110}
                      step={5}
                      value={g}
                      onChange={(e) =>
                        setGrowths((prev) => ({
                          ...prev,
                          [stat.key]: Number(e.target.value),
                        }))
                      }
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
                点击上方「模拟升级 1 级」或「连续模拟 10 级」，观察不同世代保底与固定成长的差异。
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
                      {DEFAULT_GROWTHS.map((s) => (
                        <span
                          key={s.key}
                          className={
                            entry.gains[s.key] > 0
                              ? 'text-slate-950 font-semibold'
                              : 'text-slate-400'
                          }
                        >
                          {s.label}+{entry.gains[s.key]}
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
