import React, { useState } from 'react';
import { ERAS, EraId } from '../data/feEras';
import { GrowthMechanicPanel } from './GrowthMechanicPanel';

interface StatCrossEraInsight {
  id: string;
  label: string;
  shortDesc: string;
  eraNotes: Record<EraId, { role: string; weight: number }>;
}

const STAT_INSIGHTS: StatCrossEraInsight[] = [
  {
    id: 'spd',
    label: '速度 Speed',
    shortDesc: '决定攻速追击线与回避权重的历代核心属性',
    eraNotes: {
      gba: { role: '追击门槛 ≥4，同时以 2× 系数放大回避率，攻防双收益极高。', weight: 96 },
      '3ds': { role: '追击门槛升至 ≥5，回避系数降至 1.5×，但防阵后卫可成倍叠加。', weight: 92 },
      three_houses: { role: '回避降至 1× AS，超难敌速极高，中速手转而用战技绕过追击。', weight: 82 },
      engage: { role: '追击门槛 ≥5 且回归 2× 回避，配合速度+5继承稳居第一梯队。', weight: 95 },
      fortunes_weave: { role: '追击门槛回落至 ≥4，但回避仅 1× AS；圣焰爆发 +3 速常作阈值拐点。', weight: 92 },
    },
  },
  {
    id: 'str_mag',
    label: '力量 / 魔力 Str / Mag',
    shortDesc: '单发破防线与部分世代负重减免的基石',
    eraNotes: {
      gba: { role: '纯输出属性；低数值上限下每 1 点力量决定能否两刀带走高防步兵。', weight: 84 },
      '3ds': { role: '决定攻阵 50% 追击面板与各路特技斩杀线。', weight: 88 },
      three_houses: { role: '神级复利：每 5 点力量抵消 1 点武器重，兼顾破甲与减重提速。', weight: 94 },
      engage: { role: '敌方多条复活石与高防环境下，需要高单发力魔避免刮痧。', weight: 88 },
      fortunes_weave: { role: '沿用风花雪月：每 5 点力量抵消 1 点【武器+饰品】总重，圣焰爆发 +3 力量还能额外跨档提速。', weight: 93 },
    },
  },
  {
    id: 'bld_con',
    label: '体格 Con / Bld',
    shortDesc: '从“不可成长的宿命”到“力量折算减重”的代际摇摆',
    eraNotes: {
      gba: { role: '除转职外终身固定，低体格职业拿重枪会遭双倍回避与攻速惩罚。', weight: 78 },
      '3ds': { role: '本世代完全移除武器负重与体格概念。', weight: 10 },
      three_houses: { role: '无独立体格属性，由力量 Str÷5 替代承担减重职能。', weight: 25 },
      engage: { role: '作为可成长属性复活，决定能否无降速挥动银武/重武器。', weight: 82 },
      fortunes_weave: { role: '回归无独立体格属性设计（九维面板同风花雪月），由力量 Str÷5 折算负重抵消。', weight: 25 },
    },
  },
  {
    id: 'lck',
    label: '幸运 Luck',
    shortDesc: '从防暴击边角料蜕变为暴击与魔法命中的核心拼图',
    eraNotes: {
      gba: { role: '仅 0.5 命中、1 回避与必避，主要作用是防止敌方小概率必杀翻车。', weight: 40 },
      '3ds': { role: 'if 中必避减半为 Lck÷2，存在感进一步集中在触发“奇迹”等技能。', weight: 46 },
      three_houses: { role: '地位跃升：(灵巧+幸运)÷2 直接驱动暴击率与魔法命中率。', weight: 72 },
      engage: { role: '回归 0.5 命中/0.5 回避与 1 必避，暴击公式不再吃幸运。', weight: 52 },
      fortunes_weave: { role: '继承风花雪月：(技+幸)÷2 同时决定暴击与魔法命中，高幸角色暴击收益高。', weight: 76 },
    },
  },
  {
    id: 'hp',
    label: '生命值 HP',
    shortDesc: '在《万紫千红》中从纯坦度指标转化为“战技燃料槽”',
    eraNotes: {
      gba: { role: '经典低血量容错底座，天使衣往往是脆皮主力最抢手的道具。', weight: 68 },
      '3ds': { role: '防阵盾挡可抵消伤害，HP 更多决定吃下双人集火的底线。', weight: 64 },
      three_houses: { role: '超难模式高伤害下，高 HP 配合“复仇”战技可转化为惊人斩杀伤害。', weight: 70 },
      engage: { role: '依靠阵型 Break 与艾克减伤控制战损，HP 主要防止被连携破防秒杀。', weight: 68 },
      fortunes_weave: { role: '质变：圣焰战技直接消费自身 HP 施放，过载惩罚更是直接把 MaxHP 砍半。', weight: 90 },
    },
  },
  {
    id: 'cha',
    label: '魅力 Charm / 专属机制轴',
    shortDesc: '风花雪月独有的计策倍率杠杆 vs 万紫千红魂焰槽',
    eraNotes: {
      gba: { role: '无魅力属性；团队协同由 3 格支援等级与救出指令实现。', weight: 20 },
      '3ds': { role: '无魅力属性；防阵后卫好感度提供精准的双属性与防御补正。', weight: 20 },
      three_houses: { role: '唯一核心代：计策命中按 (己方Cha - 敌方Cha)×5 放大，差 10 点即差 50% 命中。', weight: 82 },
      engage: { role: '无魅力属性；战略资源转移到 SP 继承与纹章士结合槽。', weight: 20 },
      fortunes_weave: { role: '重心转向“魂焰槽红线控制”：半槽 Overblaze +3 全属性，满槽 Burst 惩罚。', weight: 95 },
    },
  },
];

const MATRIX_ROWS = [
  {
    stat: '力 / 魔 (Str / Mag)',
    gba: '物理/魔法伤害',
    '3ds': '物理/魔法伤害',
    three_houses: '伤害 + 每5点减1重量',
    engage: '伤害 + 法杖命中',
    fortunes_weave: '伤害 + 每5点力量减1【武+饰】重',
  },
  {
    stat: '速度 (Spd)',
    gba: 'AS + 2×回避',
    '3ds': 'AS + 1.5×回避',
    three_houses: 'AS + 1×物理回避',
    engage: 'AS + 2×回避',
    fortunes_weave: 'AS + 1×物理回避',
  },
  {
    stat: '技 / 灵巧 (Skl / Dex)',
    gba: '2×命中 + 0.5×必杀',
    '3ds': '1.5×命中 + 0.5×必杀 + 奥义率',
    three_houses: '1×物理命中 + 0.5×(魔命/必杀)',
    engage: '2×命中 + 0.5×必杀',
    fortunes_weave: '1×物理命中 + 0.5×(魔命/必杀)',
  },
  {
    stat: '幸运 (Lck)',
    gba: '0.5×命中 + 1×回避 + 1×必避',
    '3ds': '0.5×命中 + 0.5×回避 + 必避',
    three_houses: '0.5×魔命 + 0.5×必杀 + 1×必避',
    engage: '0.5×命中 + 0.5×回避 + 1×必避',
    fortunes_weave: '0.5×魔命 + 0.5×必杀 + 1×必避',
  },
  {
    stat: '体格 (Con / Bld)',
    gba: '抵消武器重 (不可成长)',
    '3ds': '— (无负重体系)',
    three_houses: '— (由 Str÷5 替代)',
    engage: '抵消武器重 (可成长)',
    fortunes_weave: '— (由 Str÷5 替代)',
  },
  {
    stat: 'HP / 魅力 / 机制资源',
    gba: '纯生存容错',
    '3ds': '防阵 10 格护盾槽',
    three_houses: 'Cha 决定计策命中(×5)',
    engage: 'Backup 连携(10%真伤) + SP',
    fortunes_weave: 'HP 作圣焰战技消耗 + Overblaze +3',
  },
];

interface StatGrowthMatrixProps {
  selectedEra: EraId;
  onSelectEra: (era: EraId) => void;
}

export const StatGrowthMatrix: React.FC<StatGrowthMatrixProps> = ({
  selectedEra,
  onSelectEra,
}) => {
  const [focusedStatId, setFocusedStatId] = useState<string>('spd');
  const activeStat =
    STAT_INSIGHTS.find((s) => s.id === focusedStatId) ?? STAT_INSIGHTS[0];
  const activeEra = ERAS.find((e) => e.id === selectedEra) ?? ERAS[4];

  return (
    <section id="growth-matrix" className="scroll-mt-20 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            属性养成经济学 · 公式系数如何决定角色培养价值
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            03. 养成属性权重与战斗衍生关联矩阵
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {ERAS.map((era) => (
            <button
              key={era.id}
              type="button"
              onClick={() => onSelectEra(era.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                era.id === selectedEra
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {era.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Top Split: Stat Cross-Era Explorer & Active Era Growth Philosophy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Cross-Era Stat Value Evolution (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              单项属性跨代价值变迁分析
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              点击任意属性，查看该属性在历代公式中的系数演化与实战定位变化
            </p>

            <div className="flex flex-wrap gap-1.5 mt-4">
              {STAT_INSIGHTS.map((stat) => (
                <button
                  key={stat.id}
                  type="button"
                  onClick={() => setFocusedStatId(stat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    stat.id === focusedStatId
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {stat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                {activeStat.label}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{activeStat.shortDesc}</p>
            </div>

            <div className="space-y-3">
              {ERAS.map((era) => {
                const note = activeStat.eraNotes[era.id];
                const isSelected = era.id === selectedEra;
                return (
                  <div
                    key={era.id}
                    className={`py-2 px-3 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-amber-50/50 border-amber-300'
                        : 'bg-slate-50/60 border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1.5">
                      <span className="text-xs font-semibold text-slate-900">
                        {era.shortName}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="w-28 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isSelected ? 'bg-amber-700' : 'bg-slate-700'
                            }`}
                            style={{ width: `${note.weight}%` }}
                          />
                        </div>
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-800 w-7 text-right">
                          {note.weight}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {note.role}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Active Era Stat Priority Ranking & Growth Philosophy (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-200">
              <div className="text-xs text-slate-500">
                当前聚焦世代 · {activeEra.entries}
              </div>
              <h3 className="text-base font-semibold text-slate-900 mt-1">
                {activeEra.shortName} · 养成属性优先级评估
              </h3>
            </div>

            <div className="space-y-3">
              {activeEra.keyStatsRank.map((item) => (
                <div key={item.stat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">{item.stat}</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      战略权重 {item.weight}/100
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-900 rounded-full"
                      style={{ width: `${item.weight}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <div className="text-xs font-semibold text-slate-900 mb-1">
              本代养成底层逻辑总结
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {activeEra.growthPhilosophy}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Dependency Matrix Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            基础成长属性 → 战斗衍生指标映射总表
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            横向对比同一属性在不同作品中分别向哪些战斗公式输送系数
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                  成长属性
                </th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">GBA 三部曲</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">3DS 觉醒 / if</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">风花雪月</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Engage 契约</th>
                <th className="py-2.5 pl-3 font-semibold text-amber-900 whitespace-nowrap">
                  万紫千红 / 万缕千丝
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MATRIX_ROWS.map((row) => (
                <tr key={row.stat} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                    {row.stat}
                  </td>
                  <td className="py-3 px-3 text-slate-700 font-mono">{row.gba}</td>
                  <td className="py-3 px-3 text-slate-700 font-mono">{row['3ds']}</td>
                  <td className="py-3 px-3 text-slate-700 font-mono">
                    {row.three_houses}
                  </td>
                  <td className="py-3 px-3 text-slate-700 font-mono">{row.engage}</td>
                  <td className="py-3 pl-3 text-slate-950 font-mono font-medium">
                    {row.fortunes_weave}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Growth & Level-Up Guarantee + Promotion Mechanics */}
      <GrowthMechanicPanel selectedEra={selectedEra} onSelectEra={onSelectEra} />
    </section>
  );
};
