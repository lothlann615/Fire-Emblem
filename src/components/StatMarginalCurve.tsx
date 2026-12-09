import React, { useEffect, useMemo, useState } from 'react';
import { ERAS, EraId, TacticalContext, UnitInput } from '../data/feEras';
import { calculateCombat } from '../utils/combatMath';

interface StatMarginalCurveProps {
  selectedEra: EraId;
  onSelectEra: (era: EraId) => void;
  attacker: UnitInput;
  defender: UnitInput;
  context: TacticalContext;
}

export const StatMarginalCurve: React.FC<StatMarginalCurveProps> = ({
  selectedEra,
  onSelectEra,
  attacker,
  defender,
  context,
}) => {
  const baseEnemyDef = attacker.isMagic ? defender.res : defender.def;
  const baseCombat = useMemo(
    () => calculateCombat(selectedEra, attacker, defender, context),
    [selectedEra, attacker, defender, context]
  );

  const [enemyDefX, setEnemyDefX] = useState<number>(baseEnemyDef);
  const [enemyAsX, setEnemyAsX] = useState<number>(baseCombat.defenderAS);

  // Sync automatically when preset/era changes markedly or user clicks sync
  useEffect(() => {
    setEnemyDefX(attacker.isMagic ? defender.res : defender.def);
  }, [attacker.isMagic, defender.def, defender.res]);

  useEffect(() => {
    setEnemyAsX(baseCombat.defenderAS);
  }, [baseCombat.defenderAS]);

  const activeEraMeta = ERAS.find((e) => e.id === selectedEra) ?? ERAS[4];

  // 1. Curve Data for Chart A: Delta +0..+20 invested into Str/Mag vs Dex
  const offenseCurveData = useMemo(() => {
    const customDef: UnitInput = {
      ...defender,
      def: attacker.isMagic ? defender.def : enemyDefX,
      res: attacker.isMagic ? enemyDefX : defender.res,
    };

    const points: Array<{
      delta: number;
      strExpected: number;
      dexExpected: number;
      strRawDmg: number;
      strStrikes: number;
      dexHit: number;
      dexCrit: number;
    }> = [];

    for (let d = 0; d <= 20; d++) {
      const resStr = calculateCombat(
        selectedEra,
        { ...attacker, strOrMag: attacker.strOrMag + d },
        customDef,
        context
      );
      const strExpected =
        (resStr.trueHit / 100) *
        resStr.totalDirectDamage *
        (1 + (resStr.displayCrit / 100) * 2) +
        resStr.chainPreDamage;

      const resDex = calculateCombat(
        selectedEra,
        { ...attacker, dex: attacker.dex + d },
        customDef,
        context
      );
      const dexExpected =
        (resDex.trueHit / 100) *
        resDex.totalDirectDamage *
        (1 + (resDex.displayCrit / 100) * 2) +
        resDex.chainPreDamage;

      points.push({
        delta: d,
        strExpected: Number(strExpected.toFixed(2)),
        dexExpected: Number(dexExpected.toFixed(2)),
        strRawDmg: resStr.singleHitDamage,
        strStrikes: resStr.strikes,
        dexHit: resDex.trueHit,
        dexCrit: resDex.displayCrit,
      });
    }
    return points;
  }, [selectedEra, attacker, defender, context, enemyDefX]);

  // 2. Curve Data for Chart B: Delta +0..+20 invested into Speed vs Enemy AS = X
  const speedCurveData = useMemo(() => {
    // Construct a defender whose resulting defenderAS equals enemyAsX cleanly
    // Reverse-engineer defender base spd to hit enemyAsX for the selected era
    const defBaseRes = calculateCombat(selectedEra, attacker, defender, context);
    const weightPenaltyDef = defBaseRes.weightPenaltyDefender;
    const adjustedDefSpd = Math.max(0, enemyAsX + weightPenaltyDef);

    const customDef: UnitInput = {
      ...defender,
      spd: adjustedDefSpd,
    };

    const points: Array<{
      delta: number;
      atkAS: number;
      expectedDealt: number;
      expectedTaken: number;
      canDouble: boolean;
      isDoubled: boolean;
      enemyTrueHit: number;
    }> = [];

    for (let d = 0; d <= 20; d++) {
      const atkSim: UnitInput = { ...attacker, spd: attacker.spd + d };
      const res = calculateCombat(selectedEra, atkSim, customDef, context);

      const expectedDealt =
        (res.trueHit / 100) *
        res.totalDirectDamage *
        (1 + (res.displayCrit / 100) * 2) +
        res.chainPreDamage;

      // Enemy counter-attack / enemy-phase expected damage taken against our unit
      const enemyRawDmg = Math.max(
        0,
        customDef.strOrMag + customDef.wpnMt - (customDef.isMagic ? attacker.res : attacker.def)
      );
      const enemyStrikes = res.isDoubledByDefender ? 2 : 1;

      // Calculate our unit's Avoid using the same era rules
      const ourAS = res.attackerAS;
      let ourAvoid = 0;
      if (selectedEra === 'gba' || selectedEra === 'engage') {
        ourAvoid = ourAS * 2 + (selectedEra === 'gba' ? attacker.lck : Math.floor(attacker.lck / 2));
      } else if (selectedEra === '3ds') {
        ourAvoid = Math.floor(ourAS * 1.5 + attacker.lck * 0.5);
      } else {
        ourAvoid = ourAS + attacker.wpnAvoid;
      }

      const enemyHitStat =
        selectedEra === 'gba' || selectedEra === 'engage'
          ? customDef.wpnHit + customDef.dex * 2 + Math.floor(customDef.lck / 2)
          : selectedEra === '3ds'
          ? customDef.wpnHit + Math.floor(customDef.dex * 1.5 + customDef.lck * 0.5)
          : customDef.wpnHit + customDef.dex;

      const enemyDisplayHit = Math.max(0, Math.min(100, enemyHitStat - ourAvoid));
      // Use same RN lookup via combatMath reverse or approximate directly from getTrueHit
      const enemyTrueHit = calculateCombat(selectedEra, customDef, atkSim, {
        ...context,
        terrainAvoid: 0,
        linkedAllies: 0,
        backupCount: 0,
        useCombatArtOrGambit: false,
        blazePhase: 'normal',
        pairUpBonus: 0,
        emblemEngageBonus: 0,
      }).trueHit;
      // If defender is Broken (Engage) and we initiate, enemy cannot counter; still show enemy-phase threat label clearly
      const expectedTaken = (enemyTrueHit / 100) * enemyRawDmg * enemyStrikes;

      points.push({
        delta: d,
        atkAS: ourAS,
        expectedDealt: Number(expectedDealt.toFixed(2)),
        expectedTaken: Number(expectedTaken.toFixed(2)),
        canDouble: res.canDouble,
        isDoubled: res.isDoubledByDefender,
        enemyTrueHit: Number(enemyDisplayHit > 0 ? enemyTrueHit.toFixed(1) : '0'),
      });
    }

    return points;
  }, [selectedEra, attacker, defender, context, enemyAsX]);

  // SVG Layout Constants
  const svgW = 500;
  const svgH = 240;
  const pad = { top: 20, right: 20, bottom: 34, left: 44 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  // Chart A scaling
  const maxYOffense = Math.max(
    10,
    ...offenseCurveData.map((p) => Math.max(p.strExpected, p.dexExpected))
  );
  const niceMaxOffense = Math.ceil(maxYOffense / 10) * 10;
  const toXOff = (delta: number) => pad.left + (delta / 20) * plotW;
  const toYOff = (val: number) => pad.top + plotH - (val / niceMaxOffense) * plotH;

  const strPath = offenseCurveData
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toXOff(p.delta).toFixed(1)} ${toYOff(p.strExpected).toFixed(1)}`)
    .join(' ');
  const dexPath = offenseCurveData
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toXOff(p.delta).toFixed(1)} ${toYOff(p.dexExpected).toFixed(1)}`)
    .join(' ');

  // Chart B scaling
  const maxYSpeed = Math.max(
    10,
    ...speedCurveData.map((p) => Math.max(p.expectedDealt, p.expectedTaken))
  );
  const niceMaxSpeed = Math.ceil(maxYSpeed / 10) * 10;
  const toYSpd = (val: number) => pad.top + plotH - (val / niceMaxSpeed) * plotH;

  const dealtPath = speedCurveData
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toXOff(p.delta).toFixed(1)} ${toYSpd(p.expectedDealt).toFixed(1)}`)
    .join(' ');
  const takenPath = speedCurveData
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toXOff(p.delta).toFixed(1)} ${toYSpd(p.expectedTaken).toFixed(1)}`)
    .join(' ');

  // Threshold markers for Speed Chart
  const escapeDoubleDelta = speedCurveData.find((p) => !p.isDoubled)?.delta ?? null;
  const triggerDoubleDelta = speedCurveData.find((p) => p.canDouble)?.delta ?? null;

  const strGainTotal = (
    offenseCurveData[20].strExpected - offenseCurveData[0].strExpected
  ).toFixed(1);
  const dexGainTotal = (
    offenseCurveData[20].dexExpected - offenseCurveData[0].dexExpected
  ).toFixed(1);

  return (
    <section id="marginal-curves" className="scroll-mt-20 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            属性边际收益推演 · 面对不同防御/攻速阈值时的加点回报曲线
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            02. 敌方防御 X 与攻速 X 下的属性收益曲线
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CHART A: Enemy Def/Res = X -> Str/Mag vs Dex Return Curve */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                敌人{attacker.isMagic ? '魔防' : '防御'} X = {enemyDefX} 时：力量/魔力 vs 技巧收益曲线
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                横轴为追加投入 0~20 点属性，纵轴为计入 {activeEraMeta.rngType} 命中与 3× 暴击后的单回合期望伤害
              </p>
            </div>
            <div className="text-right font-mono tabular-nums text-xs">
              <div className="text-red-700 font-semibold">+20{attacker.isMagic ? '魔' : '力'} 增益: +{strGainTotal} 期望伤</div>
              <div className="text-blue-700 font-semibold">+20技 增益: +{dexGainTotal} 期望伤</div>
            </div>
          </div>

          {/* Slider for Enemy Defense X */}
          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="enemy-def-x" className="font-semibold text-slate-800">
                设定敌人{attacker.isMagic ? '魔防 Res' : '防御 Def'} X
              </label>
              <div className="flex items-center gap-3">
                <span className="font-mono tabular-nums font-bold text-slate-950">
                  X = {enemyDefX}
                </span>
                <button
                  type="button"
                  onClick={() => setEnemyDefX(baseEnemyDef)}
                  className="text-[11px] text-slate-600 hover:text-slate-950 underline cursor-pointer"
                >
                  同步沙盒守方({baseEnemyDef})
                </button>
              </div>
            </div>
            <input
              id="enemy-def-x"
              type="range"
              min={0}
              max={45}
              value={enemyDefX}
              onChange={(e) => setEnemyDefX(Number(e.target.value))}
              className="tactical-slider w-full"
            />
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto select-none"
              role="img"
              aria-label="提升力量魔力与技巧的期望伤害收益对比曲线"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const yVal = Math.round(niceMaxOffense * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={pad.left}
                      y1={toYOff(yVal)}
                      x2={svgW - pad.right}
                      y2={toYOff(yVal)}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                    <text
                      x={pad.left - 8}
                      y={toYOff(yVal) + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono tabular-nums"
                    >
                      {yVal}
                    </text>
                  </g>
                );
              })}

              {[0, 5, 10, 15, 20].map((d) => (
                <g key={d}>
                  <line
                    x1={toXOff(d)}
                    y1={pad.top}
                    x2={toXOff(d)}
                    y2={svgH - pad.bottom}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                  />
                  <text
                    x={toXOff(d)}
                    y={svgH - pad.bottom + 14}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono tabular-nums"
                  >
                    +{d}
                  </text>
                </g>
              ))}

              {/* Str/Mag Curve */}
              <path
                d={strPath}
                fill="none"
                stroke="#b91c1c"
                strokeWidth="2.5"
              />
              {/* Dex Curve */}
              <path
                d={dexPath}
                fill="none"
                stroke="#1d4ed8"
                strokeWidth="2.5"
                strokeDasharray="6 3"
              />

              {/* End markers */}
              <circle
                cx={toXOff(20)}
                cy={toYOff(offenseCurveData[20].strExpected)}
                r="4"
                fill="#b91c1c"
              />
              <circle
                cx={toXOff(20)}
                cy={toYOff(offenseCurveData[20].dexExpected)}
                r="4"
                fill="#1d4ed8"
              />

              <text
                x={pad.left + plotW / 2}
                y={svgH - 4}
                textAnchor="middle"
                className="fill-slate-500 text-[10px]"
              >
                追加属性点数 Δ（基础{attacker.isMagic ? `魔力${attacker.strOrMag}` : `力量${attacker.strOrMag}`} / 基础技巧{attacker.dex}）
              </text>
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5 bg-red-700 inline-block" />
              投入{attacker.isMagic ? '魔力' : '力量'}曲线（稳定破甲{selectedEra === 'three_houses' || selectedEra === 'fortunes_weave' ? ' + 每5点减重跨速阶跃' : ''}）
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5 border-t-2 border-dashed border-blue-700 inline-block" />
              投入技巧曲线（拉升命中与暴击期望）
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
            {offenseCurveData[0].strRawDmg <= 3
              ? '当前面对高防敌人几乎处于“刮痧”边缘：提升技巧即使拉满暴击也难以破防，优先堆叠力量/魔力跨越破防线才是绝对正解。'
              : Number(dexGainTotal) > Number(strGainTotal)
              ? '当前基础伤害已能有效破防，且面板命中/暴击处于上升甜区：此时技巧带来的 2RN 命中爬坡与 3 倍暴击增益反超纯力量收益。'
              : '力量/魔力每次加点都以击数倍增期望伤害；在《风花雪月》与《万紫千红》中，若力量跨过 5 的整数倍（如 25/30）触发减重追击，曲线还会出现垂直阶跃暴涨。'}
          </p>
        </div>

        {/* CHART B: Enemy AS = X -> Speed Return Curve */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                敌人攻速 AS = {enemyAsX} 时：提升速度的攻防收益曲线
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                观察跨越“防被追击线”与“追击成立线 (≥{baseCombat.doublingThreshold})”时的阶跃变化，以及后续回避边际斜率
              </p>
            </div>
            <div className="text-right font-mono tabular-nums text-xs">
              <div className="text-slate-900 font-semibold">
                追击拐点：{triggerDoubleDelta !== null ? `+${triggerDoubleDelta} 速` : '20点内未达'}
              </div>
              <div className="text-emerald-700 font-semibold">
                免被追击：{escapeDoubleDelta === 0 ? '已安全' : escapeDoubleDelta !== null ? `+${escapeDoubleDelta} 速` : '仍被追击'}
              </div>
            </div>
          </div>

          {/* Slider for Enemy AS X */}
          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="enemy-as-x" className="font-semibold text-slate-800">
                设定敌人实际攻速 AS X
              </label>
              <div className="flex items-center gap-3">
                <span className="font-mono tabular-nums font-bold text-slate-950">
                  X = {enemyAsX}
                </span>
                <button
                  type="button"
                  onClick={() => setEnemyAsX(baseCombat.defenderAS)}
                  className="text-[11px] text-slate-600 hover:text-slate-950 underline cursor-pointer"
                >
                  同步沙盒敌速({baseCombat.defenderAS})
                </button>
              </div>
            </div>
            <input
              id="enemy-as-x"
              type="range"
              min={0}
              max={42}
              value={enemyAsX}
              onChange={(e) => setEnemyAsX(Number(e.target.value))}
              className="tactical-slider w-full"
            />
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto select-none"
              role="img"
              aria-label="提升速度的期望输出与期望受击收益曲线"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const yVal = Math.round(niceMaxSpeed * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={pad.left}
                      y1={toYSpd(yVal)}
                      x2={svgW - pad.right}
                      y2={toYSpd(yVal)}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                    <text
                      x={pad.left - 8}
                      y={toYSpd(yVal) + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono tabular-nums"
                    >
                      {yVal}
                    </text>
                  </g>
                );
              })}

              {[0, 5, 10, 15, 20].map((d) => (
                <g key={d}>
                  <line
                    x1={toXOff(d)}
                    y1={pad.top}
                    x2={toXOff(d)}
                    y2={svgH - pad.bottom}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                  />
                  <text
                    x={toXOff(d)}
                    y={svgH - pad.bottom + 14}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono tabular-nums"
                  >
                    +{d}
                  </text>
                </g>
              ))}

              {/* Threshold vertical markers */}
              {escapeDoubleDelta !== null && escapeDoubleDelta > 0 && (
                <g>
                  <line
                    x1={toXOff(escapeDoubleDelta)}
                    y1={pad.top}
                    x2={toXOff(escapeDoubleDelta)}
                    y2={svgH - pad.bottom}
                    stroke="#059669"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={toXOff(escapeDoubleDelta) + 4}
                    y={pad.top + 12}
                    className="fill-emerald-700 text-[10px] font-semibold"
                  >
                    免追击线(+{escapeDoubleDelta})
                  </text>
                </g>
              )}

              {triggerDoubleDelta !== null && triggerDoubleDelta > 0 && (
                <g>
                  <line
                    x1={toXOff(triggerDoubleDelta)}
                    y1={pad.top}
                    x2={toXOff(triggerDoubleDelta)}
                    y2={svgH - pad.bottom}
                    stroke="#b45309"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={Math.min(svgW - 85, toXOff(triggerDoubleDelta) + 4)}
                    y={pad.top + 26}
                    className="fill-amber-700 text-[10px] font-semibold"
                  >
                    追击线(+{triggerDoubleDelta})
                  </text>
                </g>
              )}

              {/* Expected Dealt Curve */}
              <path
                d={dealtPath}
                fill="none"
                stroke="#0f172a"
                strokeWidth="2.5"
              />

              {/* Expected Taken Curve */}
              <path
                d={takenPath}
                fill="none"
                stroke="#0284c7"
                strokeWidth="2"
                strokeDasharray="5 3"
              />

              <text
                x={pad.left + plotW / 2}
                y={svgH - 4}
                textAnchor="middle"
                className="fill-slate-500 text-[10px]"
              >
                追加速度点数 Δ（当前攻方基础速度 {attacker.spd} / 当前 AS {baseCombat.attackerAS}）
              </text>
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5 bg-slate-900 inline-block" />
              我方期望输出伤害（过追击线瞬间翻倍）
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5 border-t-2 border-dashed border-sky-600 inline-block" />
              敌方期望反击/敌回合伤害（过免追击线腰斩 + 回避缓降）
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
            {selectedEra === 'gba' || selectedEra === 'engage'
              ? `${activeEraMeta.shortName} 采用“2×速度回避”：速度在突破追击线后，依然能通过双倍回避系数大幅压低敌方期望伤害，高速度兼具顶级坦度。`
              : `${activeEraMeta.shortName} 物理回避系数降至“1×AS”：速度收益高度集中在“免被追击”和“触发追击”两大阶跃阈值处；一旦稳稳跨过追击线，继续堆速度的生存边际收益显著趋缓。`}
            {((selectedEra === 'three_houses' || selectedEra === 'fortunes_weave') && context.useCombatArtOrGambit)
              ? '（注意：当前已开启战技，因战技禁用常规追击，输出曲线呈平直状态。）'
              : ''}
          </p>
        </div>
      </div>
    </section>
  );
};
