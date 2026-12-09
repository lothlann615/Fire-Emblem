import React, { useMemo } from 'react';
import { ArrowLeftRight, Flame, RotateCcw, ShieldAlert, Swords, Users } from 'lucide-react';
import {
  BlazePhase,
  CombatPreset,
  DEFAULT_PRESETS,
  ERAS,
  EraId,
  SUPPORT_RANK_BONUS,
  SupportRank,
  TacticalContext,
  UnitInput,
} from '../data/feEras';
import { calculateCombat } from '../utils/combatMath';
import { RnProbabilityChart } from './RnProbabilityChart';

interface CombatSandboxProps {
  selectedEra: EraId;
  onSelectEra: (era: EraId) => void;
  compareMode: boolean;
  onToggleCompareMode: () => void;
  compareEra: EraId;
  onSelectCompareEra: (era: EraId) => void;
  attacker: UnitInput;
  defender: UnitInput;
  context: TacticalContext;
  onUpdateAttacker: (patch: Partial<UnitInput>) => void;
  onUpdateDefender: (patch: Partial<UnitInput>) => void;
  onUpdateContext: (patch: Partial<TacticalContext>) => void;
  onLoadPreset: (preset: CombatPreset) => void;
}

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (v: number) => void;
}

const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  unit = '',
  onChange,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-xs">
      <label className="font-medium text-slate-700">{label}</label>
      <span className="font-mono tabular-nums font-semibold text-slate-900">
        {value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="tactical-slider w-full"
    />
  </div>
);

const SUPPORT_RANK_OPTIONS: Array<{ id: SupportRank; label: string }> = [
  { id: 'none', label: '无级(+3)' },
  { id: 'C', label: 'C(+5)' },
  { id: 'B', label: 'B(+7)' },
  { id: 'A', label: 'A(+10)' },
  { id: 'S', label: 'S(+15)' },
];

export const CombatSandbox: React.FC<CombatSandboxProps> = ({
  selectedEra,
  onSelectEra,
  compareMode,
  onToggleCompareMode,
  compareEra,
  onSelectCompareEra,
  attacker,
  defender,
  context,
  onUpdateAttacker,
  onUpdateDefender,
  onUpdateContext,
  onLoadPreset,
}) => {
  const [unitTab, setUnitTab] = React.useState<'attacker' | 'defender' | 'tactics'>('attacker');

  const activeEraMeta = useMemo(
    () => ERAS.find((e) => e.id === selectedEra) ?? ERAS[4],
    [selectedEra]
  );
  const compareEraMeta = useMemo(
    () => ERAS.find((e) => e.id === compareEra) ?? ERAS[2],
    [compareEra]
  );

  const primaryResult = useMemo(
    () => calculateCombat(selectedEra, attacker, defender, context),
    [selectedEra, attacker, defender, context]
  );

  const compareResult = useMemo(
    () => (compareMode ? calculateCombat(compareEra, attacker, defender, context) : null),
    [compareMode, compareEra, attacker, defender, context]
  );

  const defenderRemainingHp = Math.max(0, defender.hp - primaryResult.totalExpectedBurstDamage);
  const isLethal = defenderRemainingHp === 0 && primaryResult.displayHit > 0;

  const hasEra = (era: EraId) =>
    selectedEra === era || (compareMode && compareEra === era);

  const supportRankLabel =
    context.linkedSupportRank === 'none'
      ? `无支援等级(+3/人)`
      : `${context.linkedSupportRank} 级支援(+${SUPPORT_RANK_BONUS[context.linkedSupportRank]}/人)`;

  return (
    <section id="sandbox" className="scroll-mt-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            交互式公式沙盒 · 战前预测与代数参数推演
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            01. 历代战斗公式实时演算实验室
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleCompareMode}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              compareMode
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:text-slate-900'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {compareMode ? '关闭跨代同参数对比' : '开启跨代同参数对比'}
          </button>
        </div>
      </div>

      {/* Era Segmented Selector + Quick Presets */}
      <div className="flex flex-col gap-3 mb-6">
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit max-w-full"
          role="tablist"
          aria-label="选择火焰纹章世代"
        >
          {ERAS.map((era) => {
            const active = era.id === selectedEra;
            return (
              <button
                key={era.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectEra(era.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {era.shortName}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="text-slate-500 font-medium shrink-0">经典实战算例：</span>
          {DEFAULT_PRESETS.map((preset) => {
            const isMatchingEra = preset.eraId === selectedEra;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onLoadPreset(preset)}
                className={`text-left underline-offset-4 hover:underline transition-colors cursor-pointer ${
                  isMatchingEra
                    ? 'font-semibold text-amber-800'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Zone Sandbox Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT STAGE: Battle Forecast & Formula Trace (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          {/* Era Header Strip (Unboxed metadata) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{activeEraMeta.platform}</span>
                <span aria-hidden="true">·</span>
                <span>{activeEraMeta.years}</span>
                <span aria-hidden="true">·</span>
                <span>追击差 ≥{primaryResult.doublingThreshold}</span>
                <span aria-hidden="true">·</span>
                <span>{activeEraMeta.rngLabel}</span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mt-1">
                {activeEraMeta.title} — 战前预测面板
              </h3>
            </div>

            {isLethal && (
              <span className="text-xs font-semibold text-emerald-700">
                预期击杀成立
              </span>
            )}
          </div>

          {/* Battle Forecast Core Grid: Attacker vs Defender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Attacker Column */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-red-200 pb-2">
                <div className="flex items-center gap-2">
                  <Swords className="w-4 h-4 text-red-700" />
                  <span className="text-sm font-semibold text-red-800">
                    攻方 · {attacker.name}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-xs text-slate-600">
                  HP {attacker.hp}/{primaryResult.attackerEffectiveMaxHp}
                  {selectedEra === 'fortunes_weave' && context.blazePhase === 'burst' && (
                    <span className="text-red-700 ml-1">(过载减半)</span>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
                <div>
                  <div className="text-xs text-slate-500">单发威力 / 连击</div>
                  <div className="font-mono tabular-nums text-xl font-semibold text-slate-950">
                    {primaryResult.singleHitDamage}{' '}
                    <span className="text-sm font-normal text-slate-600">
                      × {primaryResult.strikes}
                      {primaryResult.canDouble ? ' (追击)' : ''}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">总预期伤害</div>
                  <div className="font-mono tabular-nums text-xl font-semibold text-red-700">
                    {primaryResult.totalExpectedBurstDamage}
                    {primaryResult.chainPreDamage > 0 && (
                      <span className="text-xs font-normal text-slate-500 ml-1">
                        (含连携{primaryResult.chainPreDamage})
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">面板命中 / 真实命中</div>
                  <div className="font-mono tabular-nums font-semibold text-slate-900">
                    {primaryResult.displayHit}%{' '}
                    <span className="text-xs font-normal text-blue-700">
                      (实 {primaryResult.trueHit.toFixed(1)}%)
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">必杀率 (3倍伤害)</div>
                  <div className="font-mono tabular-nums font-semibold text-slate-900">
                    {primaryResult.displayCrit}%
                  </div>
                </div>
              </div>
            </div>

            {/* Defender Column */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-blue-200 pb-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-blue-700" />
                  <span className="text-sm font-semibold text-blue-800">
                    守方 · {defender.name}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-xs text-slate-600">
                  HP {defender.hp} → {defenderRemainingHp}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
                <div>
                  <div className="text-xs text-slate-500">攻方 AS / 守方 AS</div>
                  <div className="font-mono tabular-nums text-xl font-semibold text-slate-950">
                    {primaryResult.attackerAS}{' '}
                    <span className="text-slate-400 font-normal">/</span>{' '}
                    {primaryResult.defenderAS}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">攻速差值判定</div>
                  <div className="font-mono tabular-nums text-sm font-semibold mt-1">
                    {primaryResult.asDiff >= primaryResult.doublingThreshold ? (
                      <span className="text-emerald-700">
                        +{primaryResult.asDiff} ≥ {primaryResult.doublingThreshold}（追击成立）
                      </span>
                    ) : primaryResult.isDoubledByDefender ? (
                      <span className="text-red-700">
                        {primaryResult.asDiff}（被敌方追击）
                      </span>
                    ) : (
                      <span className="text-slate-700">
                        {primaryResult.asDiff >= 0 ? `+${primaryResult.asDiff}` : primaryResult.asDiff}（单发互换）
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">负重攻速惩罚</div>
                  <div className="font-mono tabular-nums font-semibold text-slate-900">
                    攻方 -{primaryResult.weightPenaltyAttacker} / 守方 -{primaryResult.weightPenaltyDefender}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">守方反击状态</div>
                  <div className="text-xs font-semibold mt-1">
                    {!primaryResult.canCounterAttack ? (
                      <span className="text-amber-700">Break 破防 · 无法反击</span>
                    ) : primaryResult.gambitHitRate !== null && context.useCombatArtOrGambit ? (
                      <span className="text-slate-800">
                        计策/战技压制（计策命中 {primaryResult.gambitHitRate}%）
                      </span>
                    ) : (
                      <span className="text-slate-600">可正常反击</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Generation-Specific Status Callout (Unboxed clean hairline row) */}
          {(selectedEra === 'fortunes_weave' ||
            selectedEra === 'three_houses' ||
            selectedEra === 'engage') && (
            <div className="pt-4 border-t border-slate-200 space-y-2 text-xs">
              {selectedEra === 'fortunes_weave' && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Flame className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>
                      圣焰状态：
                      <strong className="text-slate-900 ml-1">
                        {context.blazePhase === 'normal'
                          ? '已关闭爆发（常态，无额外属性加成）'
                          : context.blazePhase === 'overblaze'
                          ? '圣焰爆发 Overblaze（除HP外全战斗属性 +3）'
                          : '爆燃过载 Burst（本关 MaxHP 永久减半）'}
                      </strong>
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-slate-500">
                    总负重 = 武器({attacker.wpnWt}) + 饰品({attacker.accWt})，力量减重 = floor({attacker.strOrMag + (context.blazePhase === 'overblaze' ? 3 : 0)}÷5) = {Math.floor((attacker.strOrMag + (context.blazePhase === 'overblaze' ? 3 : 0)) / 5)}
                  </span>
                </div>
              )}

              {(selectedEra === 'three_houses' || selectedEra === 'fortunes_weave') && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Users className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>
                      连携状态：
                      {context.linkedAllies === 0 ? (
                        <strong className="text-slate-900 ml-1">已关闭（0 名友军连携）</strong>
                      ) : (
                        <strong className="text-slate-900 ml-1">
                          {context.linkedAllies} 名可攻击到敌方的友军 · {supportRankLabel} → 命中 +{primaryResult.linkedHitBonus}
                          {primaryResult.linkedMtBonus > 0 ? `，特绊威力 +${primaryResult.linkedMtBonus}` : ''}
                        </strong>
                      )}
                    </span>
                  </div>
                  {selectedEra === 'three_houses' && primaryResult.gambitHitRate !== null && (
                    <span className="font-mono tabular-nums text-slate-600">
                      计策预期命中：{primaryResult.gambitHitRate}%（魅力差 {attacker.cha - defender.cha} × 5）
                    </span>
                  )}
                </div>
              )}

              {selectedEra === 'engage' && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Users className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      Backup 连携：
                      {context.backupCount === 0
                        ? '已关闭（0 名）'
                        : `${context.backupCount} 名友军战前真伤 ${primaryResult.chainPreDamage}（敌方 MaxHP 的 ${context.backupCount * 10}%）`}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-slate-600">
                    Break 破防：{context.isDefenderBroken ? '已触发（无损先手）' : '未触发'}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Algebraic Formula Trace */}
          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <h4 className="text-xs font-semibold text-slate-700">
              实时算式拆解（基础白值 + 机制补正透明展开）
            </h4>
            <div className="divide-y divide-slate-100">
              {primaryResult.formulaTrace.map((row) => (
                <div
                  key={row.label}
                  className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-baseline gap-2.5 min-w-0">
                    <span className="font-semibold text-slate-800 shrink-0 w-20">
                      {row.label}
                    </span>
                    <span className="font-mono text-slate-600 break-all">
                      {row.expression}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums font-semibold text-slate-950 shrink-0">
                    {row.result}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Side-by-Side Era Comparison Strip */}
          {compareMode && compareResult && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900">
                  同白值跨代对照：{activeEraMeta.shortName} vs {compareEraMeta.shortName}
                </h4>
                <select
                  aria-label="选择对照世代"
                  value={compareEra}
                  onChange={(e) => onSelectCompareEra(e.target.value as EraId)}
                  className="text-xs font-medium bg-slate-50 border border-slate-300 rounded-md px-2.5 py-1.5 text-slate-800"
                >
                  {ERAS.map((e) => (
                    <option key={e.id} value={e.id}>
                      对照：{e.shortName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-medium">核心指标</th>
                      <th className="py-2 px-3 font-medium text-slate-900">
                        {activeEraMeta.shortName}
                      </th>
                      <th className="py-2 px-3 font-medium text-slate-900">
                        {compareEraMeta.shortName}
                      </th>
                      <th className="py-2 pl-3 font-medium text-right">差值</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    <tr>
                      <td className="py-2 pr-3 font-sans text-slate-700">攻方攻速 (AS)</td>
                      <td className="py-2 px-3 font-semibold">{primaryResult.attackerAS}</td>
                      <td className="py-2 px-3 font-semibold">{compareResult.attackerAS}</td>
                      <td className="py-2 pl-3 text-right text-slate-600">
                        {primaryResult.attackerAS - compareResult.attackerAS >= 0 ? '+' : ''}
                        {primaryResult.attackerAS - compareResult.attackerAS}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-sans text-slate-700">追击判定 (AS差 vs 阈值)</td>
                      <td className="py-2 px-3 font-semibold">
                        {primaryResult.canDouble
                          ? `是 (AS差 ${primaryResult.asDiff >= 0 ? `+${primaryResult.asDiff}` : primaryResult.asDiff} ≥ ${primaryResult.doublingThreshold})`
                          : (selectedEra === 'three_houses' || selectedEra === 'fortunes_weave') && context.useCombatArtOrGambit
                          ? '否 (战技禁追击)'
                          : `否 (AS差 ${primaryResult.asDiff >= 0 ? `+${primaryResult.asDiff}` : primaryResult.asDiff} < ${primaryResult.doublingThreshold})`}
                      </td>
                      <td className="py-2 px-3 font-semibold">
                        {compareResult.canDouble
                          ? `是 (AS差 ${compareResult.asDiff >= 0 ? `+${compareResult.asDiff}` : compareResult.asDiff} ≥ ${compareResult.doublingThreshold})`
                          : (compareEra === 'three_houses' || compareEra === 'fortunes_weave') && context.useCombatArtOrGambit
                          ? '否 (战技禁追击)'
                          : `否 (AS差 ${compareResult.asDiff >= 0 ? `+${compareResult.asDiff}` : compareResult.asDiff} < ${compareResult.doublingThreshold})`}
                      </td>
                      <td className="py-2 pl-3 text-right font-sans text-slate-600">
                        {primaryResult.canDouble === compareResult.canDouble ? '一致' : '阈值变化'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-sans text-slate-700">总预期伤害</td>
                      <td className="py-2 px-3 font-semibold">{primaryResult.totalExpectedBurstDamage}</td>
                      <td className="py-2 px-3 font-semibold">{compareResult.totalExpectedBurstDamage}</td>
                      <td className="py-2 pl-3 text-right text-slate-600">
                        {primaryResult.totalExpectedBurstDamage - compareResult.totalExpectedBurstDamage >= 0 ? '+' : ''}
                        {primaryResult.totalExpectedBurstDamage - compareResult.totalExpectedBurstDamage}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-sans text-slate-700">真实命中率</td>
                      <td className="py-2 px-3 font-semibold">{primaryResult.trueHit.toFixed(1)}%</td>
                      <td className="py-2 px-3 font-semibold">{compareResult.trueHit.toFixed(1)}%</td>
                      <td className="py-2 pl-3 text-right text-slate-600">
                        {(primaryResult.trueHit - compareResult.trueHit) >= 0 ? '+' : ''}
                        {(primaryResult.trueHit - compareResult.trueHit).toFixed(1)}%
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-sans text-slate-700">守方回避值</td>
                      <td className="py-2 px-3 font-semibold">{primaryResult.defenderAvoidStat}</td>
                      <td className="py-2 px-3 font-semibold">{compareResult.defenderAvoidStat}</td>
                      <td className="py-2 pl-3 text-right text-slate-600">
                        {primaryResult.defenderAvoidStat - compareResult.defenderAvoidStat >= 0 ? '+' : ''}
                        {primaryResult.defenderAvoidStat - compareResult.defenderAvoidStat}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Live RN Probability Curve */}
          <RnProbabilityChart
            displayHit={primaryResult.displayHit}
            activeRng={primaryResult.rngType}
            compareRng={compareResult ? compareResult.rngType : null}
          />
        </div>

        {/* RIGHT CONTROL DECK: Always-Visible Era Mechanism Quick Switch + Unit Sliders (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          {/* ALWAYS-VISIBLE CURRENT ERA QUICK TOGGLE BAR */}
          <div className="pb-4 border-b border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900">
                当前世代特色开关 · {activeEraMeta.shortName}
              </span>
              <button
                type="button"
                onClick={() => setUnitTab('tactics')}
                className="text-xs font-medium text-amber-800 hover:underline cursor-pointer"
              >
                展开全部战术细项 →
              </button>
            </div>

            {selectedEra === 'fortunes_weave' && (
              <div className="space-y-2.5">
                <div className="space-y-1">
                  <span className="text-[11px] text-slate-500 block">
                    圣焰槽状态（可随时关闭恢复常态）
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { id: 'normal', label: '关闭 (常态)' },
                        { id: 'overblaze', label: '圣焰爆发 +3' },
                        { id: 'burst', label: '过载 HP减半' },
                      ] as Array<{ id: BlazePhase; label: string }>
                    ).map((phase) => (
                      <button
                        key={phase.id}
                        type="button"
                        onClick={() => onUpdateContext({ blazePhase: phase.id })}
                        className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          context.blazePhase === phase.id
                            ? phase.id === 'normal'
                              ? 'bg-white text-slate-950 shadow-sm'
                              : phase.id === 'overblaze'
                              ? 'bg-amber-700 text-white shadow-sm'
                              : 'bg-red-700 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {phase.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateContext({
                        useCombatArtOrGambit: !context.useCombatArtOrGambit,
                      })
                    }
                    className={`py-1.5 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      context.useCombatArtOrGambit
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    圣焰战技：{context.useCombatArtOrGambit ? '开启' : '关闭'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateContext({
                        linkedAllies: context.linkedAllies === 0 ? 2 : 0,
                      })
                    }
                    className={`py-1.5 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      context.linkedAllies > 0
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    连携：{context.linkedAllies > 0 ? `${context.linkedAllies}人(${context.linkedSupportRank === 'none' ? '无级' : context.linkedSupportRank})` : '关闭 (0人)'}
                  </button>
                </div>
              </div>
            )}

            {selectedEra === 'three_houses' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateContext({
                        linkedAllies: context.linkedAllies === 0 ? 2 : 0,
                      })
                    }
                    className={`py-1.5 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      context.linkedAllies > 0
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    连携：{context.linkedAllies > 0 ? `${context.linkedAllies}人(${context.linkedSupportRank === 'none' ? '无级' : context.linkedSupportRank})` : '关闭 (0人)'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateContext({
                        useCombatArtOrGambit: !context.useCombatArtOrGambit,
                      })
                    }
                    className={`py-1.5 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      context.useCombatArtOrGambit
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    战技：{context.useCombatArtOrGambit ? `开启 (+${context.combatArtMtBonus}威力)` : '关闭 (普攻)'}
                  </button>
                </div>
              </div>
            )}

            {selectedEra === 'engage' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateContext({
                      isDefenderBroken: !context.isDefenderBroken,
                    })
                  }
                  className={`py-1.5 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    context.isDefenderBroken
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  Break 破防：{context.isDefenderBroken ? '开启' : '关闭'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateContext({
                      backupCount: context.backupCount === 0 ? 3 : 0,
                    })
                  }
                  className={`py-1.5 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    context.backupCount > 0
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  Backup 连携：{context.backupCount > 0 ? `${context.backupCount}人` : '关闭 (0人)'}
                </button>
              </div>
            )}

            {(selectedEra === 'gba' || selectedEra === '3ds') && (
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {[
                  { val: -1 as const, label: '武器被克制' },
                  { val: 0 as const, label: '无克制' },
                  { val: 1 as const, label: '武器克制' },
                ].map((item) => (
                  <button
                    key={item.val}
                    type="button"
                    onClick={() => onUpdateContext({ triangleAdvantage: item.val })}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      context.triangleAdvantage === item.val
                        ? 'bg-white text-slate-950 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sub-tabs inside control deck */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setUnitTab('attacker')}
              className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                unitTab === 'attacker'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              攻方属性与武器
            </button>
            <button
              type="button"
              onClick={() => setUnitTab('defender')}
              className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                unitTab === 'defender'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              守方防御与地形
            </button>
            <button
              type="button"
              onClick={() => setUnitTab('tactics')}
              className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                unitTab === 'tactics'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              世代战术细项
            </button>
          </div>

          {unitTab === 'attacker' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  攻击类型切换
                </span>
                <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
                  <button
                    type="button"
                    onClick={() => onUpdateAttacker({ isMagic: false })}
                    className={`px-2.5 py-1 text-xs rounded transition-colors cursor-pointer ${
                      !attacker.isMagic
                        ? 'bg-white text-slate-900 font-semibold shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    物理攻击 (Str vs Def)
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateAttacker({ isMagic: true })}
                    className={`px-2.5 py-1 text-xs rounded transition-colors cursor-pointer ${
                      attacker.isMagic
                        ? 'bg-white text-slate-900 font-semibold shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    魔法攻击 (Mag vs Res)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SliderControl
                  label={attacker.isMagic ? '魔力 Mag' : '力量 Str'}
                  value={attacker.strOrMag}
                  min={1}
                  max={50}
                  onChange={(v) => onUpdateAttacker({ strOrMag: v })}
                />
                <SliderControl
                  label="速度 Spd"
                  value={attacker.spd}
                  min={1}
                  max={50}
                  onChange={(v) => onUpdateAttacker({ spd: v })}
                />
                <SliderControl
                  label="技巧 / 灵巧 Dex"
                  value={attacker.dex}
                  min={1}
                  max={50}
                  onChange={(v) => onUpdateAttacker({ dex: v })}
                />
                <SliderControl
                  label="幸运 Lck"
                  value={attacker.lck}
                  min={0}
                  max={45}
                  onChange={(v) => onUpdateAttacker({ lck: v })}
                />
                {(hasEra('gba') || hasEra('engage')) && (
                  <SliderControl
                    label="体格 Con / Bld (仅 GBA / Engage)"
                    value={attacker.bldOrCon}
                    min={1}
                    max={25}
                    onChange={(v) => onUpdateAttacker({ bldOrCon: v })}
                  />
                )}
                {(hasEra('three_houses') || hasEra('fortunes_weave')) && (
                  <SliderControl
                    label="魅力 Cha (风花雪月 / 万紫千红)"
                    value={attacker.cha}
                    min={1}
                    max={45}
                    onChange={(v) => onUpdateAttacker({ cha: v })}
                  />
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SliderControl
                  label="武器威力 Mt"
                  value={attacker.wpnMt}
                  min={1}
                  max={30}
                  onChange={(v) => onUpdateAttacker({ wpnMt: v })}
                />
                <SliderControl
                  label="武器重量 Wt"
                  value={attacker.wpnWt}
                  min={0}
                  max={22}
                  onChange={(v) => onUpdateAttacker({ wpnWt: v })}
                />
                <SliderControl
                  label="武器命中 Hit"
                  value={attacker.wpnHit}
                  min={40}
                  max={120}
                  unit="%"
                  onChange={(v) => onUpdateAttacker({ wpnHit: v })}
                />
                <SliderControl
                  label="武器必杀 Crit"
                  value={attacker.wpnCrit}
                  min={0}
                  max={50}
                  unit="%"
                  onChange={(v) => onUpdateAttacker({ wpnCrit: v })}
                />
                <SliderControl
                  label="饰品重量 (万紫/风花)"
                  value={attacker.accWt}
                  min={0}
                  max={10}
                  onChange={(v) => onUpdateAttacker({ accWt: v })}
                />
                <SliderControl
                  label="攻方最大 HP"
                  value={attacker.maxHp}
                  min={20}
                  max={80}
                  onChange={(v) =>
                    onUpdateAttacker({ maxHp: v, hp: Math.min(attacker.hp, v) })
                  }
                />
              </div>
            </div>
          )}

          {unitTab === 'defender' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SliderControl
                  label="守方当前 HP"
                  value={defender.hp}
                  min={1}
                  max={defender.maxHp}
                  onChange={(v) => onUpdateDefender({ hp: v })}
                />
                <SliderControl
                  label="守方最大 HP"
                  value={defender.maxHp}
                  min={20}
                  max={100}
                  onChange={(v) =>
                    onUpdateDefender({ maxHp: v, hp: Math.min(defender.hp, v) })
                  }
                />
                <SliderControl
                  label="物理防御 Def"
                  value={defender.def}
                  min={0}
                  max={45}
                  onChange={(v) => onUpdateDefender({ def: v })}
                />
                <SliderControl
                  label="魔法防御 Res"
                  value={defender.res}
                  min={0}
                  max={45}
                  onChange={(v) => onUpdateDefender({ res: v })}
                />
                <SliderControl
                  label="守方速度 Spd"
                  value={defender.spd}
                  min={1}
                  max={50}
                  onChange={(v) => onUpdateDefender({ spd: v })}
                />
                <SliderControl
                  label="守方幸运 Lck"
                  value={defender.lck}
                  min={0}
                  max={45}
                  onChange={(v) => onUpdateDefender({ lck: v })}
                />
                {(hasEra('gba') || hasEra('engage')) && (
                  <SliderControl
                    label="守方体格 Con / Bld (GBA / Engage)"
                    value={defender.bldOrCon}
                    min={1}
                    max={25}
                    onChange={(v) => onUpdateDefender({ bldOrCon: v })}
                  />
                )}
                {(hasEra('three_houses') || hasEra('fortunes_weave')) && (
                  <SliderControl
                    label="守方力量 Str (用于力÷5减重)"
                    value={defender.strOrMag}
                    min={1}
                    max={50}
                    onChange={(v) => onUpdateDefender({ strOrMag: v })}
                  />
                )}
                <SliderControl
                  label="守方武器重 Wt"
                  value={defender.wpnWt}
                  min={0}
                  max={22}
                  onChange={(v) => onUpdateDefender({ wpnWt: v })}
                />
                <SliderControl
                  label="守方武器回避 (万紫千红)"
                  value={defender.wpnAvoid}
                  min={0}
                  max={30}
                  unit="%"
                  onChange={(v) => onUpdateDefender({ wpnAvoid: v })}
                />
                <SliderControl
                  label="守方魅力 Cha"
                  value={defender.cha}
                  min={1}
                  max={45}
                  onChange={(v) => onUpdateDefender({ cha: v })}
                />
              </div>

              <div className="pt-4 border-t border-slate-200">
                <SliderControl
                  label="地形回避加成（平地 0% / 森林 +20% / 堡垒 +30%）"
                  value={context.terrainAvoid}
                  min={0}
                  max={60}
                  unit="%"
                  onChange={(v) => onUpdateContext({ terrainAvoid: v })}
                />
              </div>
            </div>
          )}

          {unitTab === 'tactics' && (
            <div className="space-y-5">
              {/* Linked Attacks & Combat Arts (Three Houses / Fortune's Weave) */}
              {(hasEra('three_houses') || hasEra('fortunes_weave')) && (
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-slate-900">
                    风花雪月 / 万紫千红 · 连携与战技细项
                  </div>

                  <SliderControl
                    label="可攻击到敌方的连携友军人数（0 = 关闭连携）"
                    value={context.linkedAllies}
                    min={0}
                    max={4}
                    unit=" 名"
                    onChange={(v) =>
                      onUpdateContext({
                        linkedAllies: v,
                        linkedSpecialBondCount: Math.min(v, context.linkedSpecialBondCount),
                      })
                    }
                  />

                  {context.linkedAllies > 0 && (
                    <>
                      <div className="space-y-1.5">
                        <span className="text-xs font-medium text-slate-700 block">
                          连携友军平均支援等级（决定每名友军提供的命中/回避加成）
                        </span>
                        <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 rounded-lg">
                          {SUPPORT_RANK_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                onUpdateContext({ linkedSupportRank: opt.id })
                              }
                              className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                                context.linkedSupportRank === opt.id
                                  ? 'bg-white text-slate-950 shadow-sm'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <SliderControl
                        label="其中具备“特殊羁绊加威力”的人数（如主角×级长，每名+3威力）"
                        value={context.linkedSpecialBondCount}
                        min={0}
                        max={context.linkedAllies}
                        unit=" 名"
                        onChange={(v) =>
                          onUpdateContext({ linkedSpecialBondCount: v })
                        }
                      />
                    </>
                  )}

                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-700">
                        战技 / 圣焰战技（单发高威力，取消常规追击）
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateContext({
                            useCombatArtOrGambit: !context.useCombatArtOrGambit,
                          })
                        }
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          context.useCombatArtOrGambit
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {context.useCombatArtOrGambit ? '已开启战技' : '已关闭（普攻）'}
                      </button>
                    </div>

                    {context.useCombatArtOrGambit && (
                      <SliderControl
                        label="战技 / 圣焰战技附加威力"
                        value={context.combatArtMtBonus}
                        min={0}
                        max={20}
                        onChange={(v) => onUpdateContext({ combatArtMtBonus: v })}
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Fortune's Weave Blaze Phase */}
              {hasEra('fortunes_weave') && (
                <div className="pt-4 border-t border-slate-200 space-y-2">
                  <span className="text-xs font-semibold text-slate-900 block">
                    万紫千红 · 圣焰槽阶段（Overblaze / Burst 红线切换）
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { id: 'normal', label: '关闭 (常态)' },
                        { id: 'overblaze', label: '圣焰爆发 +3' },
                        { id: 'burst', label: '过载 HP减半' },
                      ] as Array<{ id: BlazePhase; label: string }>
                    ).map((phase) => (
                      <button
                        key={phase.id}
                        type="button"
                        onClick={() => onUpdateContext({ blazePhase: phase.id })}
                        className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          context.blazePhase === phase.id
                            ? 'bg-amber-700 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {phase.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Engage specific */}
              {hasEra('engage') && (
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <div className="text-xs font-semibold text-slate-900">
                    Engage · 连携真伤、纹章士与 Break 开关
                  </div>
                  <SliderControl
                    label="Backup 连携协战人数（0 = 关闭，每名 10% 真伤）"
                    value={context.backupCount}
                    min={0}
                    max={4}
                    unit=" 名"
                    onChange={(v) => onUpdateContext({ backupCount: v })}
                  />
                  <SliderControl
                    label="纹章士结合全属性补正（0 = 未结合）"
                    value={context.emblemEngageBonus}
                    min={0}
                    max={5}
                    onChange={(v) => onUpdateContext({ emblemEngageBonus: v })}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">
                      守方处于 Break 破防状态
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateContext({
                          isDefenderBroken: !context.isDefenderBroken,
                        })
                      }
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        context.isDefenderBroken
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {context.isDefenderBroken ? '已开启 Break' : '已关闭'}
                    </button>
                  </div>
                </div>
              )}

              {/* GBA & 3DS specific */}
              {(hasEra('gba') || hasEra('3ds')) && (
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <div className="text-xs font-semibold text-slate-900">
                    GBA / 3DS · 武器三角克制与防阵补正
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                    {[
                      { val: -1 as const, label: '被克制' },
                      { val: 0 as const, label: '无克制 (关闭)' },
                      { val: 1 as const, label: '克制对方' },
                    ].map((item) => (
                      <button
                        key={item.val}
                        type="button"
                        onClick={() =>
                          onUpdateContext({ triangleAdvantage: item.val })
                        }
                        className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          context.triangleAdvantage === item.val
                            ? 'bg-white text-slate-950 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {hasEra('3ds') && (
                    <SliderControl
                      label="3DS 防阵后卫属性补正（0 = 关闭防阵）"
                      value={context.pairUpBonus}
                      min={0}
                      max={8}
                      onChange={(v) => onUpdateContext({ pairUpBonus: v })}
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {/* Quick Reset Footer inside control deck */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>调整任意参数或开关即时重算</span>
            <button
              type="button"
              onClick={() => {
                const match =
                  DEFAULT_PRESETS.find((p) => p.eraId === selectedEra) ??
                  DEFAULT_PRESETS[4];
                onLoadPreset(match);
              }}
              className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-slate-950 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              还原当前世代算例
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
