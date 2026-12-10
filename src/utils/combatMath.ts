import {
  EraId,
  RngType,
  SUPPORT_RANK_BONUS,
  TacticalContext,
  UnitInput,
} from '../data/feEras';

// Exact discrete 2RN and Hybrid RN True Hit lookup tables (0..100%)
const TWO_RN_TABLE: number[] = (() => {
  const table = new Array<number>(101).fill(0);
  for (let h = 0; h <= 100; h++) {
    let wins = 0;
    for (let r1 = 0; r1 < 100; r1++) {
      for (let r2 = 0; r2 < 100; r2++) {
        if ((r1 + r2) / 2 < h) wins++;
      }
    }
    table[h] = (wins / 10000) * 100;
  }
  return table;
})();

const HYBRID_RN_TABLE: number[] = (() => {
  const table = new Array<number>(101).fill(0);
  for (let h = 0; h <= 100; h++) {
    if (h < 50) {
      table[h] = h;
    } else {
      let wins = 0;
      for (let r1 = 0; r1 < 100; r1++) {
        for (let r2 = 0; r2 < 100; r2++) {
          if ((3 * r1 + r2) / 4 < h) wins++;
        }
      }
      table[h] = (wins / 10000) * 100;
    }
  }
  return table;
})();

export function getTrueHit(displayHit: number, rngType: RngType): number {
  const clamped = Math.max(0, Math.min(100, Math.round(displayHit)));
  if (rngType === '1RN') return clamped;
  if (rngType === '2RN') return Number(TWO_RN_TABLE[clamped].toFixed(2));
  return Number(HYBRID_RN_TABLE[clamped].toFixed(2));
}

export function getRnCurvePoints(rngType: RngType): Array<{ display: number; actual: number }> {
  const pts: Array<{ display: number; actual: number }> = [];
  for (let d = 0; d <= 100; d += 2) {
    pts.push({ display: d, actual: getTrueHit(d, rngType) });
  }
  return pts;
}

export interface CombatCalculationResult {
  eraId: EraId;
  rngType: RngType;
  attackerEffectiveMaxHp: number;
  attackerAS: number;
  defenderAS: number;
  asDiff: number;
  doublingThreshold: number;
  canDouble: boolean;
  isDoubledByDefender: boolean;
  strikes: number;
  rawAttack: number;
  targetMitigation: number;
  singleHitDamage: number;
  totalDirectDamage: number;
  chainPreDamage: number;
  totalExpectedBurstDamage: number;
  attackerHitStat: number;
  defenderAvoidStat: number;
  displayHit: number;
  trueHit: number;
  attackerCritStat: number;
  defenderDodgeStat: number;
  displayCrit: number;
  critMultiplier: number;
  gambitHitRate: number | null;
  weightPenaltyAttacker: number;
  weightPenaltyDefender: number;
  canCounterAttack: boolean;
  linkedHitBonus: number;
  linkedMtBonus: number;
  formulaTrace: Array<{
    label: string;
    expression: string;
    result: string;
  }>;
}

export function calculateCombat(
  eraId: EraId,
  attacker: UnitInput,
  defender: UnitInput,
  context: TacticalContext
): CombatCalculationResult {
  const formulaTrace: CombatCalculationResult['formulaTrace'] = [];

  // Overblaze / PairUp / Engage modifiers for Attacker
  const overblazeBonus =
    eraId === 'fortunes_weave' && context.blazePhase === 'overblaze' ? 3 : 0;
  const burstHpFactor =
    eraId === 'fortunes_weave' && context.blazePhase === 'burst' ? 0.5 : 1;
  const pairUpAtkSpd = eraId === '3ds' ? context.pairUpBonus : 0;
  const engageBoost = eraId === 'engage' ? context.emblemEngageBonus : 0;

  const effStr = attacker.strOrMag + overblazeBonus + pairUpAtkSpd + engageBoost;
  const effDex = attacker.dex + overblazeBonus + pairUpAtkSpd + engageBoost;
  const effSpd = attacker.spd + overblazeBonus + pairUpAtkSpd + engageBoost;
  const effLck = attacker.lck + overblazeBonus + pairUpAtkSpd;
  const effBld = attacker.bldOrCon + overblazeBonus + Math.floor(engageBoost / 2);
  const attackerEffectiveMaxHp = Math.max(1, Math.floor(attacker.maxHp * burstHpFactor));

  const formatStatPart = (base: number, name: string) => {
    const parts = [`${name}${base}`];
    if (overblazeBonus) parts.push(`圣焰+${overblazeBonus}`);
    if (pairUpAtkSpd) parts.push(`防阵+${pairUpAtkSpd}`);
    if (engageBoost) parts.push(`结合+${engageBoost}`);
    return parts.length > 1 ? `(${parts.join(' ')})` : `${base}`;
  };

  // Linked Attacks (Three Houses & Fortune's Weave)
  const supportsLinked = eraId === 'three_houses' || eraId === 'fortunes_weave';
  const activeLinkedCount = supportsLinked ? Math.max(0, context.linkedAllies) : 0;
  const perAllyHit = SUPPORT_RANK_BONUS[context.linkedSupportRank] ?? 5;
  const linkedHitBonus = activeLinkedCount * perAllyHit;
  const effectiveSpecialBonds = Math.min(activeLinkedCount, context.linkedSpecialBondCount);
  const linkedMtBonus = effectiveSpecialBonds * 3;

  // Weapon Triangle
  const triHit =
    eraId === 'gba'
      ? context.triangleAdvantage * 15
      : eraId === '3ds'
      ? context.triangleAdvantage * 10
      : 0;
  const triMt =
    eraId === 'gba' || eraId === '3ds' ? context.triangleAdvantage * 1 : 0;

  // Weight penalty & Attack Speed
  let weightPenaltyAttacker = 0;
  let weightPenaltyDefender = 0;
  let attackerAS = effSpd;
  let defenderAS = defender.spd;
  let doublingThreshold = 4;

  if (eraId === 'gba') {
    weightPenaltyAttacker = Math.max(0, attacker.wpnWt - attacker.bldOrCon);
    weightPenaltyDefender = Math.max(0, defender.wpnWt - defender.bldOrCon);
    attackerAS = attacker.spd - weightPenaltyAttacker;
    defenderAS = defender.spd - weightPenaltyDefender;
    doublingThreshold = 4;
    formulaTrace.push({
      label: '攻速 AS',
      expression: `速度 ${attacker.spd} - max(0, 武器重 ${attacker.wpnWt} - 体格 ${attacker.bldOrCon})`,
      result: `${attackerAS}（敌方 ${defenderAS}，追击门槛 ≥4）`,
    });
  } else if (eraId === '3ds') {
    weightPenaltyAttacker = 0;
    weightPenaltyDefender = 0;
    attackerAS = effSpd;
    defenderAS = defender.spd;
    doublingThreshold = 5;
    formulaTrace.push({
      label: '攻速 AS',
      expression: `速度 ${attacker.spd}${pairUpAtkSpd ? ` + 防阵补正 ${pairUpAtkSpd}` : ''}（无武器负重）`,
      result: `${attackerAS}（敌方 ${defenderAS}，追击门槛 ≥5）`,
    });
  } else if (eraId === 'three_houses') {
    const atkMit = Math.floor(effStr / 5);
    const defMit = Math.floor(defender.strOrMag / 5);
    const totalWtAtk = attacker.wpnWt + attacker.accWt;
    const totalWtDef = defender.wpnWt + defender.accWt;
    weightPenaltyAttacker = Math.max(0, totalWtAtk - atkMit);
    weightPenaltyDefender = Math.max(0, totalWtDef - defMit);
    attackerAS = effSpd - weightPenaltyAttacker;
    defenderAS = defender.spd - weightPenaltyDefender;
    doublingThreshold = 4;
    formulaTrace.push({
      label: '攻速 AS',
      expression: `速度 ${effSpd} - max(0, (武器${attacker.wpnWt}+饰品${attacker.accWt}) - floor(力量${effStr}÷5)=${atkMit})`,
      result: `${attackerAS}（敌方 ${defenderAS}，追击门槛 ≥4）`,
    });
  } else if (eraId === 'engage') {
    weightPenaltyAttacker = Math.max(0, attacker.wpnWt - effBld);
    weightPenaltyDefender = Math.max(0, defender.wpnWt - defender.bldOrCon);
    attackerAS = effSpd - weightPenaltyAttacker;
    defenderAS = defender.spd - weightPenaltyDefender;
    doublingThreshold = 5;
    const bldBoost = Math.floor(engageBoost / 2);
    formulaTrace.push({
      label: '攻速 AS',
      expression: `${formatStatPart(attacker.spd, '速')} - max(0, 武器重 ${attacker.wpnWt} - 体格 ${attacker.bldOrCon}${bldBoost ? `+结合${bldBoost}` : ''})`,
      result: `${attackerAS}（敌方 ${defenderAS}，追击门槛 ≥5）`,
    });
  } else {
    // Fortune's Weave (uses floor(Str / 5) weight mitigation just like Three Houses)
    const atkMit = Math.floor(effStr / 5);
    const defMit = Math.floor(defender.strOrMag / 5);
    const totalWtAtk = attacker.wpnWt + attacker.accWt;
    const totalWtDef = defender.wpnWt + defender.accWt;
    weightPenaltyAttacker = Math.max(0, totalWtAtk - atkMit);
    weightPenaltyDefender = Math.max(0, totalWtDef - defMit);
    attackerAS = effSpd - weightPenaltyAttacker;
    defenderAS = defender.spd - weightPenaltyDefender;
    doublingThreshold = 4;
    formulaTrace.push({
      label: '攻速 AS',
      expression: `${formatStatPart(attacker.spd, '速')} - max(0, (武器${attacker.wpnWt}+饰品${attacker.accWt}) - floor(力${effStr}÷5)=${atkMit})`,
      result: `${attackerAS}（敌方 ${defenderAS}，追击门槛 ≥4）`,
    });
  }

  const asDiff = attackerAS - defenderAS;
  const artBlocksFollowUp =
    (eraId === 'three_houses' || eraId === 'fortunes_weave') &&
    context.useCombatArtOrGambit;

  const canDouble = !artBlocksFollowUp && asDiff >= doublingThreshold;
  const isDoubledByDefender =
    !artBlocksFollowUp && defenderAS - attackerAS >= doublingThreshold;
  const strikes = canDouble ? 2 : 1;

  // Attack & Damage
  const artMt =
    (eraId === 'three_houses' || eraId === 'fortunes_weave') &&
    context.useCombatArtOrGambit
      ? context.combatArtMtBonus
      : 0;
  const rawAttack = effStr + attacker.wpnMt + triMt + linkedMtBonus + artMt;
  const targetMitigation = attacker.isMagic ? defender.res : defender.def;
  const singleHitDamage = Math.max(0, rawAttack - targetMitigation);
  const totalDirectDamage = singleHitDamage * strikes;

  // Engage Backup Chain Attack (10% Max HP true damage per backup unit)
  const chainPreDamage =
    eraId === 'engage'
      ? Math.floor(defender.maxHp * 0.1) * context.backupCount
      : 0;
  const totalExpectedBurstDamage = totalDirectDamage + chainPreDamage;

  formulaTrace.push({
    label: '单发伤害',
    expression: `(${formatStatPart(attacker.strOrMag, attacker.isMagic ? '魔' : '力')} + 武器${attacker.wpnMt}${artMt ? ` + 战技${artMt}` : ''}${linkedMtBonus ? ` + 连携特绊${linkedMtBonus}(${effectiveSpecialBonds}人×3)` : ''}${triMt ? ` + 克制${triMt}` : ''}) - 敌方${attacker.isMagic ? '魔防' : '防御'} ${targetMitigation}`,
    result: `${singleHitDamage} × ${strikes}击${artBlocksFollowUp ? '(战技不追击)' : ''}${chainPreDamage ? ` + 连携真伤 ${chainPreDamage}` : ''}`,
  });

  // Hit & Avoid
  let attackerHitStat = 0;
  let defenderAvoidStat = 0;

  if (eraId === 'gba') {
    attackerHitStat = attacker.wpnHit + effDex * 2 + Math.floor(effLck / 2) + triHit;
    defenderAvoidStat = defenderAS * 2 + defender.lck + context.terrainAvoid;
    formulaTrace.push({
      label: '命中 / 回避',
      expression: `命中(武${attacker.wpnHit} + 技${effDex}×2 + 幸${effLck}÷2${triHit ? ` + 克制${triHit}` : ''}) = ${attackerHitStat} ｜ 回避(AS ${defenderAS}×2 + 幸${defender.lck} + 地形${context.terrainAvoid}) = ${defenderAvoidStat}`,
      result: `面板 ${Math.max(0, Math.min(100, attackerHitStat - defenderAvoidStat))}%`,
    });
  } else if (eraId === '3ds') {
    attackerHitStat = attacker.wpnHit + Math.floor(effDex * 1.5 + effLck * 0.5) + triHit;
    defenderAvoidStat = Math.floor(defenderAS * 1.5 + defender.lck * 0.5) + context.terrainAvoid;
    formulaTrace.push({
      label: '命中 / 回避',
      expression: `命中(武${attacker.wpnHit} + ${formatStatPart(attacker.dex, '技')}×1.5 + ${formatStatPart(attacker.lck, '幸')}×0.5${triHit ? ` + 克制${triHit}` : ''}) = ${attackerHitStat} ｜ 回避(AS×1.5 + 幸×0.5 + 地形${context.terrainAvoid}) = ${defenderAvoidStat}`,
      result: `面板 ${Math.max(0, Math.min(100, attackerHitStat - defenderAvoidStat))}%`,
    });
  } else if (eraId === 'three_houses') {
    const linkedHitText = linkedHitBonus
      ? ` + 连携命中${linkedHitBonus}(${activeLinkedCount}人×${context.linkedSupportRank === 'none' ? '无级+3' : `${context.linkedSupportRank}级+${perAllyHit}`})`
      : '';
    attackerHitStat =
      attacker.wpnHit +
      (attacker.isMagic ? Math.floor((effDex + effLck) / 2) : effDex) +
      linkedHitBonus;
    defenderAvoidStat =
      (attacker.isMagic
        ? Math.floor((defender.spd + defender.lck) / 2)
        : defenderAS) + context.terrainAvoid;
    formulaTrace.push({
      label: '命中 / 回避',
      expression: `命中(武${attacker.wpnHit} + ${attacker.isMagic ? `(技${effDex}+幸${effLck})÷2` : `灵巧${effDex}`}${linkedHitText}) = ${attackerHitStat} ｜ 回避(${attacker.isMagic ? `(速+幸)÷2` : `AS ${defenderAS}`} + 地形${context.terrainAvoid}) = ${defenderAvoidStat}`,
      result: `面板 ${Math.max(0, Math.min(100, attackerHitStat - defenderAvoidStat))}%`,
    });
  } else if (eraId === 'engage') {
    attackerHitStat = attacker.wpnHit + effDex * 2 + Math.floor(effLck / 2);
    defenderAvoidStat = defenderAS * 2 + Math.floor(defender.lck / 2) + context.terrainAvoid;
    formulaTrace.push({
      label: '命中 / 回避',
      expression: `命中(武${attacker.wpnHit} + ${formatStatPart(attacker.dex, '技')}×2 + 幸${effLck}÷2) = ${attackerHitStat} ｜ 回避(AS ${defenderAS}×2 + 幸÷2 + 地形${context.terrainAvoid}) = ${defenderAvoidStat}`,
      result: `面板 ${Math.max(0, Math.min(100, attackerHitStat - defenderAvoidStat))}%`,
    });
  } else {
    // Fortune's Weave
    const linkedHitText = linkedHitBonus
      ? ` + 连携命中${linkedHitBonus}(${activeLinkedCount}人×${context.linkedSupportRank === 'none' ? '无级+3' : `${context.linkedSupportRank}级+${perAllyHit}`})`
      : '';
    attackerHitStat =
      attacker.wpnHit +
      (attacker.isMagic ? Math.floor((effDex + effLck) / 2) : effDex) +
      linkedHitBonus;
    defenderAvoidStat =
      defender.wpnAvoid +
      (attacker.isMagic
        ? Math.floor((defender.spd + defender.lck) / 2)
        : defenderAS) +
      context.terrainAvoid;
    formulaTrace.push({
      label: '命中 / 回避',
      expression: `命中(武${attacker.wpnHit} + ${attacker.isMagic ? `(技${effDex}+幸${effLck})÷2` : formatStatPart(attacker.dex, '技')}${linkedHitText}) = ${attackerHitStat} ｜ 回避(武避${defender.wpnAvoid} + ${attacker.isMagic ? `(速+幸)÷2` : `AS ${defenderAS}`} + 地形${context.terrainAvoid}) = ${defenderAvoidStat}`,
      result: `面板 ${Math.max(0, Math.min(100, attackerHitStat - defenderAvoidStat))}%`,
    });
  }

  const displayHit = Math.max(0, Math.min(100, attackerHitStat - defenderAvoidStat));
  const rngType: RngType =
    eraId === '3ds' || eraId === 'engage' ? 'HybridRN' : '2RN';
  const trueHit = getTrueHit(displayHit, rngType);

  // Crit & Dodge
  let attackerCritStat = 0;
  let defenderDodgeStat = defender.lck;
  let critExpr = '';

  if (eraId === 'gba') {
    attackerCritStat = attacker.wpnCrit + Math.floor(effDex / 2);
    defenderDodgeStat = defender.lck;
    critExpr = `必杀(武${attacker.wpnCrit} + 技${effDex}÷2) = ${attackerCritStat} ｜ 必避(幸${defender.lck}) = ${defenderDodgeStat}`;
  } else if (eraId === '3ds') {
    attackerCritStat = attacker.wpnCrit + Math.max(0, Math.floor((effDex - 4) / 2));
    defenderDodgeStat = Math.floor(defender.lck / 2);
    critExpr = `必杀(武${attacker.wpnCrit} + (${formatStatPart(attacker.dex, '技')}-4)÷2) = ${attackerCritStat} ｜ 必避(幸${defender.lck}÷2) = ${defenderDodgeStat}`;
  } else if (eraId === 'three_houses' || eraId === 'fortunes_weave') {
    attackerCritStat = attacker.wpnCrit + Math.floor((effDex + effLck) / 2);
    defenderDodgeStat = defender.lck;
    critExpr = `必杀(武${attacker.wpnCrit} + (${formatStatPart(attacker.dex, '技')}+${formatStatPart(attacker.lck, '幸')})÷2) = ${attackerCritStat} ｜ 必避(幸${defender.lck}) = ${defenderDodgeStat}`;
  } else {
    // Engage
    attackerCritStat = attacker.wpnCrit + Math.floor(effDex / 2);
    defenderDodgeStat = defender.lck + defender.wpnAvoid;
    critExpr = `必杀(武${attacker.wpnCrit} + ${formatStatPart(attacker.dex, '技')}÷2) = ${attackerCritStat} ｜ 必避(幸${defender.lck}+武避${defender.wpnAvoid}) = ${defenderDodgeStat}`;
  }

  const displayCrit = Math.max(0, Math.min(100, attackerCritStat - defenderDodgeStat));
  const critMultiplier = 3;

  formulaTrace.push({
    label: '必杀 / 必避',
    expression: critExpr,
    result: `${displayCrit}%（暴击 ${singleHitDamage * critMultiplier} 伤害）`,
  });

  // Three Houses Gambit Hit
  const gambitHitRate =
    eraId === 'three_houses'
      ? Math.max(
          0,
          Math.min(
            100,
            55 + (attacker.cha - defender.cha) * 5 + linkedHitBonus
          )
        )
      : null;

  const canCounterAttack = !(eraId === 'engage' && context.isDefenderBroken);

  return {
    eraId,
    rngType,
    attackerEffectiveMaxHp,
    attackerAS,
    defenderAS,
    asDiff,
    doublingThreshold,
    canDouble,
    isDoubledByDefender,
    strikes,
    rawAttack,
    targetMitigation,
    singleHitDamage,
    totalDirectDamage,
    chainPreDamage,
    totalExpectedBurstDamage,
    attackerHitStat,
    defenderAvoidStat,
    displayHit,
    trueHit,
    attackerCritStat,
    defenderDodgeStat,
    displayCrit,
    critMultiplier,
    gambitHitRate,
    weightPenaltyAttacker,
    weightPenaltyDefender,
    canCounterAttack,
    linkedHitBonus,
    linkedMtBonus,
    formulaTrace,
  };
}
