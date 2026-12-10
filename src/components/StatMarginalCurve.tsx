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

  // Offense-side enemy targets
  const [enemyDefX, setEnemyDefX] = useState<number>(baseEnemyDef);
  const [enemyAsX, setEnemyAsX] = useState<number>(baseCombat.defenderAS);

  // Defense-side incoming enemy threat parameters
  const baseEnemyAtk = defender.strOrMag + defender.wpnMt;
  const [enemyAtkX, setEnemyAtkX] = useState<number>(baseEnemyAtk);
  const [enemyAsDefY, setEnemyAsDefY] = useState<number>(baseCombat.defenderAS);
  const [enemyIsMagic, setEnemyIsMagic] = useState<boolean>(defender.isMagic);
  const [enemyRawCritZ, setEnemyRawCritZ] = useState<number>(25);

  useEffect(() => {
    setEnemyDefX(attacker.isMagic ? defender.res : defender.def);
  }, [attacker.isMagic, defender.def, defender.res]);

  useEffect(() => {
    setEnemyAsX(baseCombat.defenderAS);
    setEnemyAsDefY(baseCombat.defenderAS);
  }, [baseCombat.defenderAS]);

  useEffect(() => {
    setEnemyAtkX(defender.strOrMag + defender.wpnMt);
    setEnemyIsMagic(defender.isMagic);
  }, [defender.strOrMag, defender.wpnMt, defender.isMagic]);

  const activeEraMeta = ERAS.find((e) => e.id === selectedEra) ?? ERAS[4];

  // ==================== 1. OFFENSE CURVES ====================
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

  const speedCurveData = useMemo(() => {
    const defBaseRes = calculateCombat(selectedEra, attacker, defender, context);
    const weightPenaltyDef = defBaseRes.weightPenaltyDefender;
    const adjustedDefSpd = Math.max(0, enemyAsX + weightPenaltyDef);

    const customDef: UnitInput = {
      ...defender,
      spd: adjustedDefSpd,
    };

    const cleanEnemyContext: TacticalContext = {
      ...context,
      terrainAvoid: 0,
      linkedAllies: 0,
      backupCount: 0,
      useCombatArtOrGambit: false,
      blazePhase: 'normal',
      pairUpBonus: 0,
      emblemEngageBonus: 0,
      isDefenderBroken: false,
      triangleAdvantage: 0,
    };

    const points: Array<{
      delta: number;
      atkAS: number;
      expectedDealt: number;
      expectedTaken: number;
      canDouble: boolean;
      isDoubled: boolean;
    }> = [];

    for (let d = 0; d <= 20; d++) {
      const atkSim: UnitInput = { ...attacker, spd: attacker.spd + d };
      const res = calculateCombat(selectedEra, atkSim, customDef, context);

      const expectedDealt =
        (res.trueHit / 100) *
        res.totalDirectDamage *
        (1 + (res.displayCrit / 100) * 2) +
        res.chainPreDamage;

      const enemyVsUs = calculateCombat(selectedEra, customDef, atkSim, cleanEnemyContext);
      const expectedTaken =
        (enemyVsUs.trueHit / 100) *
        enemyVsUs.totalDirectDamage *
        (1 + (enemyVsUs.displayCrit / 100) * 2);

      points.push({
        delta: d,
        atkAS: res.attackerAS,
        expectedDealt: Number(expectedDealt.toFixed(2)),
        expectedTaken: Number(expectedTaken.toFixed(2)),
        canDouble: res.canDouble,
        isDoubled: enemyVsUs.canDouble,
      });
    }

    return points;
  }, [selectedEra, attacker, defender, context, enemyAsX]);

  // ==================== 2. DEFENSE SURVIVAL CURVES ====================
  const defenseSurvivalData = useMemo(() => {
    const enemyThreat: UnitInput = {
      ...defender,
      strOrMag: enemyAtkX,
      wpnMt: 0,
      isMagic: enemyIsMagic,
      spd: enemyAsDefY,
      wpnWt: 0,
      accWt: 0,
    };

    const cleanDefenseContext: TacticalContext = {
      ...context,
      linkedAllies: 0,
      backupCount: 0,
      useCombatArtOrGambit: false,
      blazePhase: 'normal',
      pairUpBonus: 0,
      emblemEngageBonus: 0,
      isDefenderBroken: false,
      triangleAdvantage: 0,
    };

    const points: Array<{
      delta: number;
      defExpectedTaken: number;
      spdExpectedTaken: number;
      lckExpectedTaken: number;
      defExpectedWithCrit: number;
      enemyDoublesOnDef: boolean;
      enemyDoublesOnSpd: boolean;
      enemyCritAfterLck: number;
      enemyHitOnSpd: number;
    }> = [];

    const calcDodge = (lckVal: number, wpnAvo: number) => {
      if (selectedEra === '3ds') return Math.floor(lckVal / 2);
      if (selectedEra === 'engage') return lckVal + wpnAvo;
      return lckVal;
    };

    for (let d = 0; d <= 20; d++) {
      // A) +d Defense / Resistance (Crit = 0 baseline for pure Def vs Spd chart)
      const unitMoreDef: UnitInput = {
        ...attacker,
        def: enemyIsMagic ? attacker.def : attacker.def + d,
        res: enemyIsMagic ? attacker.res + d : attacker.res,
      };
      const resMoreDef = calculateCombat(
        selectedEra,
        enemyThreat,
        unitMoreDef,
        cleanDefenseContext
      );
      const defExpectedTaken = (resMoreDef.trueHit / 100) * resMoreDef.totalDirectDamage;

      // Against high-Crit Z% enemy (for Chart 2B Def vs Lck comparison)
      const baseCritAfterUnitLck = Math.max(
        0,
        Math.min(100, enemyRawCritZ - calcDodge(attacker.lck, attacker.wpnAvoid))
      );
      const defExpectedWithCrit =
        defExpectedTaken * (1 + (baseCritAfterUnitLck / 100) * 2);

      // B) +d Speed (Avoid + Escaping Enemy Double)
      const unitMoreSpd: UnitInput = {
        ...attacker,
        spd: attacker.spd + d,
      };
      const resMoreSpd = calculateCombat(
        selectedEra,
        enemyThreat,
        unitMoreSpd,
        cleanDefenseContext
      );
      const spdExpectedTaken = (resMoreSpd.trueHit / 100) * resMoreSpd.totalDirectDamage;

      // C) +d Luck (Crit Avoid + minor Avoid)
      const unitMoreLck: UnitInput = {
        ...attacker,
        lck: attacker.lck + d,
      };
      const resMoreLck = calculateCombat(
        selectedEra,
        enemyThreat,
        unitMoreLck,
        cleanDefenseContext
      );
      const enemyCritAfterLck = Math.max(
        0,
        Math.min(100, enemyRawCritZ - calcDodge(unitMoreLck.lck, unitMoreLck.wpnAvoid))
      );
      const lckExpectedTaken =
        (resMoreLck.trueHit / 100) *
        resMoreLck.totalDirectDamage *
        (1 + (enemyCritAfterLck / 100) * 2);

      points.push({
        delta: d,
        defExpectedTaken: Number(defExpectedTaken.toFixed(2)),
        spdExpectedTaken: Number(spdExpectedTaken.toFixed(2)),
        lckExpectedTaken: Number(lckExpectedTaken.toFixed(2)),
        defExpectedWithCrit: Number(defExpectedWithCrit.toFixed(2)),
        enemyDoublesOnDef: resMoreDef.canDouble,
        enemyDoublesOnSpd: resMoreSpd.canDouble,
        enemyCritAfterLck,
        enemyHitOnSpd: resMoreSpd.trueHit,
      });
    }

    return points;
  }, [
    selectedEra,
    attacker,
    defender,
    context,
    enemyAtkX,
    enemyAsDefY,
    enemyIsMagic,
    enemyRawCritZ,
  ]);

  // SVG Layout Constants
  const svgW = 500;
  const svgH = 240;
  const pad = { top: 20, right: 20, bottom: 34, left: 44 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const toXOff = (delta: number) => pad.left + (delta / 20) * plotW;

  // Chart 1A scaling
  const maxYOffense = Math.max(
    10,
    ...offenseCurveData.map((p) => Math.max(p.strExpected, p.dexExpected))
  );
  const niceMaxOffense = Math.ceil(maxYOffense / 10) * 10;
  const toYOff = (val: number) => pad.top + plotH - (val / niceMaxOffense) * plotH;

  const strPath = offenseCurveData
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toXOff(p.delta).toFixed(1)} ${toYOff(p.strExpected).toFixed(1)}`)
    .join(' ');
  const dexPath = offenseCurveData
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toXOff(p.delta).toFixed(1)} ${toYOff(p.dexExpected).toFixed(1)}`)
    .join(' ');

  // Chart 1B scaling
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

  const escapeDoubleDelta = speedCurveData.find((p) => !p.isDoubled)?.delta ?? null;
  const triggerDoubleDelta = speedCurveData.find((p) => p.canDouble)?.delta ?? null;

  const strGainTotal = (
    offenseCurveData[20].strExpected - offenseCurveData[0].strExpected
  ).toFixed(1);
  const dexGainTotal = (
    offenseCurveData[20].dexExpected - offenseCurveData[0].dexExpected
  ).toFixed(1);

  // Chart 2A scaling (Def vs Spd survival)
  const maxYDefSurvival = Math.max(
    10,
    ...defenseSurvivalData.map((p) => Math.max(p.defExpectedTaken, p.spdExpectedTaken))
  );
  const niceMaxDefSurvival = Math.ceil(maxYDefSurvival / 10) * 10;
  const toYDefSurv = (val: number) =>
    pad.top + plotH - (val / niceMaxDefSurvival) * plotH;

  const defSurvPath = defenseSurvivalData
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toXOff(p.delta).toFixed(1)} ${toYDefSurv(p.defExpectedTaken).toFixed(1)}`)
    .join(' ');
  const spdSurvPath = defenseSurvivalData
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toXOff(p.delta).toFixed(1)} ${toYDefSurv(p.spdExpectedTaken).toFixed(1)}`)
    .join(' ');

  const defEscapeDoubleDelta =
    defenseSurvivalData.find((p) => !p.enemyDoublesOnSpd)?.delta ?? null;

  const defDamageSaved = (
    defenseSurvivalData[0].defExpectedTaken - defenseSurvivalData[20].defExpectedTaken
  ).toFixed(1);
  const spdDamageSaved = (
    defenseSurvivalData[0].spdExpectedTaken - defenseSurvivalData[20].spdExpectedTaken
  ).toFixed(1);

  // Chart 2B scaling (Lck vs Def under Crit)
  const maxYCritSurvival = Math.max(
    10,
    ...defenseSurvivalData.map((p) =>
      Math.max(p.lckExpectedTaken, p.defExpectedWithCrit)
    )
  );
  const niceMaxCritSurvival = Math.ceil(maxYCritSurvival / 10) * 10;
  const toYCritSurv = (val: number) =>
    pad.top + plotH - (val / niceMaxCritSurvival) * plotH;

  const lckCritPath = defenseSurvivalData
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toXOff(p.delta).toFixed(1)} ${toYCritSurv(p.lckExpectedTaken).toFixed(1)}`)
    .join(' ');
  const defCritPath = defenseSurvivalData
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toXOff(p.delta).toFixed(1)} ${toYCritSurv(p.defExpectedWithCrit).toFixed(1)}`)
    .join(' ');

  const zeroCritDelta =
    defenseSurvivalData.find((p) => p.enemyCritAfterLck === 0)?.delta ?? null;
  const lckCritSaved = (
    defenseSurvivalData[0].lckExpectedTaken - defenseSurvivalData[20].lckExpectedTaken
  ).toFixed(1);
  const defCritSaved = (
    defenseSurvivalData[0].defExpectedWithCrit - defenseSurvivalData[20].defExpectedWithCrit
  ).toFixed(1);

  const unitCurrentDef = enemyIsMagic ? attacker.res : attacker.def;

  return (
    <section id="marginal-curves" className="scroll-mt-20 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            攻防双向边际收益推演 · 技巧/幸运暴击公式与防追击性价比实测
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            02. 进攻输出与防御承伤的属性收益曲线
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

      {/* ==================== ROW 1: OFFENSE CURVES ==================== */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            一、进攻方视角：打人期望伤害与暴击 / 追击拐点
          </h3>
          <span className="text-xs text-slate-500 font-mono">
            当前暴击规则：{activeEraMeta.formulaSummary.crit}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* CHART 1A: Enemy Def/Res = X -> Str/Mag vs Dex Return Curve */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="text-base font-semibold text-slate-900">
                  敌人{attacker.isMagic ? '魔防' : '防御'} X = {enemyDefX} 时：力量/魔力 vs 技巧收益曲线
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  纵轴计入 {activeEraMeta.rngType} 命中与 3× 暴击期望（技巧：命中 {offenseCurveData[0].dexHit.toFixed(0)}%→{offenseCurveData[20].dexHit.toFixed(0)}%，必杀 {offenseCurveData[0].dexCrit}%→{offenseCurveData[20].dexCrit}%）
                </p>
              </div>
              <div className="text-right font-mono tabular-nums text-xs">
                <div className="text-red-700 font-semibold">+20{attacker.isMagic ? '魔' : '力'} 增益: +{strGainTotal} 期望伤</div>
                <div className="text-blue-700 font-semibold">+20技 增益: +{dexGainTotal} 期望伤</div>
              </div>
            </div>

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

                <path d={strPath} fill="none" stroke="#b91c1c" strokeWidth="2.5" />
                <path
                  d={dexPath}
                  fill="none"
                  stroke="#1d4ed8"
                  strokeWidth="2.5"
                  strokeDasharray="6 3"
                />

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
                  追加属性点数 Δ（基础{attacker.isMagic ? `魔力${attacker.strOrMag}` : `力量${attacker.strOrMag}`} / 基础技巧{attacker.dex} / 幸运{attacker.lck}）
                </text>
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-red-700 inline-block" />
                投入{attacker.isMagic ? '魔力' : '力量'}曲线（稳定破甲{selectedEra === 'three_houses' || selectedEra === 'fortunes_weave' ? ' + 每5点减重跨速' : ''}）
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 border-t-2 border-dashed border-blue-700 inline-block" />
                投入技巧曲线（拉升命中 + {selectedEra === 'three_houses' || selectedEra === 'fortunes_weave' ? '(技+幸)÷2 暴击' : '技÷2 暴击'}）
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
              {offenseCurveData[0].strRawDmg <= 3
                ? '当前面对高防敌人几乎处于“刮痧”边缘：提升技巧即使拉满暴击也难以破防，优先堆叠力量/魔力跨越破防线才是绝对正解。'
                : Number(dexGainTotal) > Number(strGainTotal)
                ? '当前基础伤害已能有效破防，且面板命中/暴击处于上升甜区：此时技巧带来的 2RN 命中爬坡与 3 倍暴击增益反超纯力量收益。'
                : '力量/魔力每次加点都以击数倍增期望伤害；在《风花雪月》与《万紫千红》中，若力量跨过 5 的整数倍触发减重追击，曲线还会出现垂直阶跃暴涨。'}
            </p>
          </div>

          {/* CHART 1B: Enemy AS = X -> Speed Return Curve */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="text-base font-semibold text-slate-900">
                  敌人攻速 AS = {enemyAsX} 时：提升速度的攻防收益曲线
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  观察跨越“防被追击线”与“追击成立线 (≥{baseCombat.doublingThreshold})”时的阶跃变化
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

                <path d={dealtPath} fill="none" stroke="#0f172a" strokeWidth="2.5" />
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
                敌方期望反击伤害（过免追击线腰斩 + 回避缓降）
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
      </div>

      {/* ==================== ROW 2: DEFENDER SURVIVAL CURVES ==================== */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            二、防御方视角：接敌承伤时「堆防御/魔防 vs 堆速度 vs 堆幸运防暴击」性价比（曲线越低越硬）
          </h3>
          <span className="text-xs text-slate-500 font-mono">
            当前我方受击底子：{enemyIsMagic ? `魔防 ${attacker.res}` : `防御 ${attacker.def}`} · AS {baseCombat.attackerAS} · 幸运 {attacker.lck}
          </span>
        </div>

        {/* Shared Defense Threat Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="def-enemy-atk" className="font-semibold text-slate-800">
                敌方攻击力 Atk X
              </label>
              <span className="font-mono tabular-nums font-bold text-slate-950">{enemyAtkX}</span>
            </div>
            <input
              id="def-enemy-atk"
              type="range"
              min={10}
              max={65}
              value={enemyAtkX}
              onChange={(e) => setEnemyAtkX(Number(e.target.value))}
              className="tactical-slider w-full"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="def-enemy-as" className="font-semibold text-slate-800">
                敌方攻速 AS Y
              </label>
              <span className="font-mono tabular-nums font-bold text-slate-950">{enemyAsDefY}</span>
            </div>
            <input
              id="def-enemy-as"
              type="range"
              min={0}
              max={42}
              value={enemyAsDefY}
              onChange={(e) => setEnemyAsDefY(Number(e.target.value))}
              className="tactical-slider w-full"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="def-enemy-crit" className="font-semibold text-slate-800">
                敌方必杀面板 Z%
              </label>
              <span className="font-mono tabular-nums font-bold text-slate-950">{enemyRawCritZ}%</span>
            </div>
            <input
              id="def-enemy-crit"
              type="range"
              min={0}
              max={60}
              step={5}
              value={enemyRawCritZ}
              onChange={(e) => setEnemyRawCritZ(Number(e.target.value))}
              className="tactical-slider w-full"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setEnemyIsMagic(false)}
                className={`py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                  !enemyIsMagic
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                敌方物理 (吃防御)
              </button>
              <button
                type="button"
                onClick={() => setEnemyIsMagic(true)}
                className={`py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                  enemyIsMagic
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                敌方魔法 (吃魔防)
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setEnemyAtkX(baseEnemyAtk);
                setEnemyAsDefY(baseCombat.defenderAS);
                setEnemyIsMagic(defender.isMagic);
              }}
              className="text-[11px] text-slate-600 hover:text-slate-950 underline text-left cursor-pointer"
            >
              一键同步沙盒敌方攻速({baseCombat.defenderAS})与攻击力({baseEnemyAtk})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* CHART 2A: Defender Def/Res vs Speed Survival Cost-Effectiveness */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="text-base font-semibold text-slate-900">
                  防追击 vs 硬抗：提升{enemyIsMagic ? '魔防' : '防御'} vs 速度的期望承伤曲线
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  横轴为守方追加 +0~+20 点属性，纵轴为单次接敌承受的敌方期望总伤害（越低越耐打）
                </p>
              </div>
              <div className="text-right font-mono tabular-nums text-xs">
                <div className="text-red-700 font-semibold">
                  +20{enemyIsMagic ? '魔防' : '防'} 减伤: -{defDamageSaved}
                </div>
                <div className="text-emerald-700 font-semibold">
                  +20速 减伤: -{spdDamageSaved}
                </div>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label="防御方提升防御力与提升速度的期望承伤对比曲线"
              >
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const yVal = Math.round(niceMaxDefSurvival * ratio);
                  return (
                    <g key={ratio}>
                      <line
                        x1={pad.left}
                        y1={toYDefSurv(yVal)}
                        x2={svgW - pad.right}
                        y2={toYDefSurv(yVal)}
                        stroke="#e2e8f0"
                        strokeWidth="1"
                      />
                      <text
                        x={pad.left - 8}
                        y={toYDefSurv(yVal) + 4}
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

                {defEscapeDoubleDelta !== null && defEscapeDoubleDelta > 0 && (
                  <g>
                    <line
                      x1={toXOff(defEscapeDoubleDelta)}
                      y1={pad.top}
                      x2={toXOff(defEscapeDoubleDelta)}
                      y2={svgH - pad.bottom}
                      stroke="#059669"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={Math.min(svgW - 105, toXOff(defEscapeDoubleDelta) + 4)}
                      y={pad.top + 12}
                      className="fill-emerald-700 text-[10px] font-semibold"
                    >
                      免被追击拐点(+{defEscapeDoubleDelta}速)
                    </text>
                  </g>
                )}

                <path d={defSurvPath} fill="none" stroke="#b91c1c" strokeWidth="2.5" />
                <path
                  d={spdSurvPath}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  strokeDasharray="6 3"
                />

                <circle
                  cx={toXOff(20)}
                  cy={toYDefSurv(defenseSurvivalData[20].defExpectedTaken)}
                  r="4"
                  fill="#b91c1c"
                />
                <circle
                  cx={toXOff(20)}
                  cy={toYDefSurv(defenseSurvivalData[20].spdExpectedTaken)}
                  r="4"
                  fill="#059669"
                />

                <text
                  x={pad.left + plotW / 2}
                  y={svgH - 4}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px]"
                >
                  守方追加投入点数 Δ（基础{enemyIsMagic ? `魔防${unitCurrentDef}` : `防御${unitCurrentDef}`} / 基础 AS {baseCombat.attackerAS}）
                </text>
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-red-700 inline-block" />
                投入{enemyIsMagic ? '魔防' : '防御'}（被追击时每 +1 减伤 2 点，不吃追击时减伤 1 点，直到降为 0 伤）
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 border-t-2 border-dashed border-emerald-600 inline-block" />
                投入速度（过免追击线瞬间伤害腰斩，后续靠 {selectedEra === 'gba' || selectedEra === 'engage' ? '2×' : selectedEra === '3ds' ? '1.5×' : '1×'} 回避降敌命中）
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
              {defenseSurvivalData[0].enemyDoublesOnDef
                ? defEscapeDoubleDelta !== null && defEscapeDoubleDelta <= 10
                  ? `当前正被敌方追击（差 ${defEscapeDoubleDelta} 速即可脱险）：此时补 ${defEscapeDoubleDelta} 点速度直接砍掉敌方第 2 击，等价于瞬间白赚半管血的防御力，是全盘最高性价比拐点！`
                  : '当前被高速敌人大幅压速（20 点内或高投入才免追击）：若无法在几级内补到免追击线，直接堆防御在“被追击状态下每点防减免 2 点伤害”的线性收益反而极高（直到敌方破不了防）。'
                : selectedEra === 'three_houses' || selectedEra === 'fortunes_weave'
                ? `当前已不会被追击：在${activeEraMeta.shortName}“1×AS 回避”机制下，堆防御稳定线性压低单发伤害（+1防稳减1伤）通常比靠 1× 回避赌脸更可靠；但需留意战技/斧系最低保底伤或过载血线。`
                : `当前已不会被追击：在${activeEraMeta.shortName}“${selectedEra === '3ds' ? '1.5×' : '2×'} 速度回避”下，若敌方命中已在 50%~80% 区间，继续叠速度通过 2RN/Hybrid RN 压低真实命中往往能与堆防御分庭抗礼。`}
            </p>
          </div>

          {/* CHART 2B: Crit Formula & Luck (Dodge) vs Defense */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="text-base font-semibold text-slate-900">
                  暴击率机制与防暴毙：幸运(必避) vs 防御收益曲线
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  面对高必杀敌方（面板 Crit = {enemyRawCritZ}%）：对比“堆幸运消零暴击”与“堆防御降伤”
                </p>
              </div>
              <div className="text-right font-mono tabular-nums text-xs">
                <div className="text-amber-700 font-semibold">
                  零暴击安全线：{zeroCritDelta === 0 ? '已0%暴击' : zeroCritDelta !== null ? `+${zeroCritDelta} 幸` : '需>20幸'}
                </div>
                <div className="text-slate-800 font-semibold">
                  +20幸 -{lckCritSaved} / +20防 -{defCritSaved}
                </div>
              </div>
            </div>

            {/* Era Crit / Dodge Role Reference Strip */}
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg text-xs text-slate-700 space-y-1">
              <div className="font-semibold text-slate-900">
                {activeEraMeta.shortName} · 技巧与幸运在「必杀 / 必避」中的精确分工：
              </div>
              <div className="font-mono text-[11px] text-slate-700 leading-relaxed">
                {selectedEra === 'three_houses' || selectedEra === 'fortunes_weave'
                  ? '己方必杀 = 武器 + (技巧 + 幸运)÷2 ｜ 守方必避 = 幸运（幸运同时管暴击、法术命中与防暴毙！）'
                  : selectedEra === '3ds'
                  ? '《if》必杀 = 武器 + (技巧 - 4)÷2（觉醒为 技÷2）｜ 守方必避 = 幸运÷2（if 中防暴需更高幸运）'
                  : selectedEra === 'engage'
                  ? '己方必杀 = 武器 + 技巧÷2（幸运不加暴击！）｜ 守方必避 = 幸运 + 武器必避纹章/刻印'
                  : '己方必杀 = 武器 + 技巧÷2（剑圣/狂战士+15%）｜ 守方必避 = 幸运 + 支援补正'}
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label="高必杀敌方下提升幸运与提升防御的期望承伤对比曲线"
              >
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const yVal = Math.round(niceMaxCritSurvival * ratio);
                  return (
                    <g key={ratio}>
                      <line
                        x1={pad.left}
                        y1={toYCritSurv(yVal)}
                        x2={svgW - pad.right}
                        y2={toYCritSurv(yVal)}
                        stroke="#e2e8f0"
                        strokeWidth="1"
                      />
                      <text
                        x={pad.left - 8}
                        y={toYCritSurv(yVal) + 4}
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

                {zeroCritDelta !== null && zeroCritDelta > 0 && (
                  <g>
                    <line
                      x1={toXOff(zeroCritDelta)}
                      y1={pad.top}
                      x2={toXOff(zeroCritDelta)}
                      y2={svgH - pad.bottom}
                      stroke="#b45309"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={Math.min(svgW - 105, toXOff(zeroCritDelta) + 4)}
                      y={pad.top + 12}
                      className="fill-amber-700 text-[10px] font-semibold"
                    >
                      0% 暴击安全线(+{zeroCritDelta}幸)
                    </text>
                  </g>
                )}

                <path d={defCritPath} fill="none" stroke="#0f172a" strokeWidth="2.5" />
                <path
                  d={lckCritPath}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="2.5"
                  strokeDasharray="6 3"
                />

                <circle
                  cx={toXOff(20)}
                  cy={toYCritSurv(defenseSurvivalData[20].defExpectedWithCrit)}
                  r="4"
                  fill="#0f172a"
                />
                <circle
                  cx={toXOff(20)}
                  cy={toYCritSurv(defenseSurvivalData[20].lckExpectedTaken)}
                  r="4"
                  fill="#d97706"
                />

                <text
                  x={pad.left + plotW / 2}
                  y={svgH - 4}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px]"
                >
                  守方追加投入点数 Δ（初始敌必杀：{defenseSurvivalData[0].enemyCritAfterLck}% → +20幸后 {defenseSurvivalData[20].enemyCritAfterLck}%）
                </text>
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-slate-900 inline-block" />
                投入{enemyIsMagic ? '魔防' : '防御'}（同时压低常规伤 1× 与暴击爆发伤 3×）
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 border-t-2 border-dashed border-amber-600 inline-block" />
                投入幸运（{selectedEra === '3ds' ? '《if》每 2 点消除 1% 暴击' : '每 1 点消除 1% 暴击方差'}，到达 0% 暴击安全线后斜率趋平）
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
              {defenseSurvivalData[0].enemyCritAfterLck === 0
                ? '当前我方幸运已完全压住敌方必杀（敌 Crit = 0%）：此时再堆幸运几乎无减伤收益，投入防御才是实打实的生存保障。'
                : '期望伤害曲线只反映平均值——但战棋最怕的是“敌方 8% 必杀出 3 倍暴击直接满血带走”。在越过「0% 暴击安全线」之前，幸运的防猝死战略价值远大于均值数字本身；一旦压到 0% 暴击后，防御的性价比立刻全面胜出。'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
