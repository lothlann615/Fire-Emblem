import React, { useState } from 'react';
import {
  CombatPreset,
  DEFAULT_PRESETS,
  EraId,
  TacticalContext,
  UnitInput,
} from './data/feEras';
import { CombatSandbox } from './components/CombatSandbox';
import { StatMarginalCurve } from './components/StatMarginalCurve';
import { StatGrowthMatrix } from './components/StatGrowthMatrix';
import { EraMechanicsArchive } from './components/EraMechanicsArchive';
import heroCodexImg from './assets/images/hero_tactical_codex_1796789275155.jpg';

const INITIAL_PRESET = DEFAULT_PRESETS[4]; // Default to Fortune's Weave Overblaze preset

export function App() {
  const [selectedEra, setSelectedEra] = useState<EraId>(INITIAL_PRESET.eraId);
  const [compareMode, setCompareMode] = useState<boolean>(true);
  const [compareEra, setCompareEra] = useState<EraId>('three_houses');
  const [attacker, setAttacker] = useState<UnitInput>(INITIAL_PRESET.attacker);
  const [defender, setDefender] = useState<UnitInput>(INITIAL_PRESET.defender);
  const [context, setContext] = useState<TacticalContext>(INITIAL_PRESET.context);
  const [heroImgError, setHeroImgError] = useState<boolean>(false);

  const handleLoadPreset = (preset: CombatPreset) => {
    setSelectedEra(preset.eraId);
    setAttacker({ ...preset.attacker });
    setDefender({ ...preset.defender });
    setContext({ ...preset.context });
    if (preset.eraId === compareEra) {
      setCompareEra(preset.eraId === 'three_houses' ? 'fortunes_weave' : 'three_houses');
    }
  };

  const handleSelectEra = (era: EraId) => {
    setSelectedEra(era);
    if (era === compareEra) {
      setCompareEra(era === 'three_houses' ? 'fortunes_weave' : 'three_houses');
    }
  };

  const handleResetAll = () => {
    handleLoadPreset(INITIAL_PRESET);
    setCompareMode(true);
    setCompareEra('three_houses');
    document.getElementById('sandbox')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-editorial text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            火纹战棋公式研究所
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
            aria-label="主导航"
          >
            <a
              href="#sandbox"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              公式沙盒
            </a>
            <a
              href="#marginal-curves"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              收益曲线
            </a>
            <a
              href="#growth-matrix"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              养成权重
            </a>
            <a
              href="#mechanics"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              世代机制
            </a>
            <a
              href="#formula-table"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              公式总表
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleResetAll}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              重置模拟参数
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
        {/* Editorial Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>GBA 三部曲</span>
              <span aria-hidden="true">·</span>
              <span>3DS 觉醒 / if</span>
              <span aria-hidden="true">·</span>
              <span>风花雪月</span>
              <span aria-hidden="true">·</span>
              <span>Engage</span>
              <span aria-hidden="true">·</span>
              <span>万紫千红（万缕千丝）</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 leading-tight [text-wrap:balance]">
              火焰纹章历代战棋公式、养成属性与战斗机制研究
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              从固定体格与 2RN 的 GBA 时代，到防阵分拆的 3DS 时期、连携与魅力计策主导的《风花雪月》、Break 与 10% 真伤重构的《Engage》，直至 2026 年引入“圣焰战技”与过载红线的《万紫千红》——用实时公式沙盒直观拆解每一代数值如何重塑策略与养成逻辑。
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#sandbox"
                className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                进入实时公式沙盒
              </a>
              <a
                href="#growth-matrix"
                className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:border-slate-400 hover:text-slate-950 transition-colors whitespace-nowrap"
              >
                查看属性养成权重
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="w-full h-full min-h-[240px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 relative">
              {!heroImgError ? (
                <img
                  src={heroCodexImg}
                  alt="火焰纹章历代战棋策略沙盘与兵棋研究桌面"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col justify-end p-6 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 text-white">
                  <div className="text-xs text-slate-300">Tactical Combat Formula Codex</div>
                  <div className="font-editorial text-xl font-bold mt-1">
                    五代战棋数学与养成演化图谱
                  </div>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent p-5">
                <div className="text-xs text-slate-200">
                  攻速负重 · 2RN / Hybrid RN · 连携与圣焰爆发
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column Key Formula Insight Strip below Hero */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 border-y border-slate-200 py-6">
          <div className="space-y-1">
            <div className="text-xs text-slate-500">负重与追击演变</div>
            <div className="font-mono tabular-nums text-lg font-bold text-slate-950">
              Con → Str÷5 → Bld → Str÷5
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              GBA 固定体格与 Engage 可成长体格之外，《风花雪月》与《万紫千红》均无独立体格属性，改以力量÷5抵消装备+饰品重量。
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-slate-500">回避与速度杠杆</div>
            <div className="font-mono tabular-nums text-lg font-bold text-slate-950">
              2×AS ↔ 1×AS
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              GBA/Engage 采用 2×速度构建高回避；风花雪月/万紫千红降至 1×AS 抑制纯闪避盾。
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-slate-500">团队协同机制</div>
            <div className="font-mono tabular-nums text-lg font-bold text-slate-950">
              连携 · Break · 10%真伤
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              防阵合体演变为风花雪月射程连携与 Engage 固定百分比真伤破罐头。
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-slate-500">万紫千红核心机制</div>
            <div className="font-mono tabular-nums text-lg font-bold text-amber-800">
              圣焰爆发 +3 / 过载减半
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              耗 HP 施放圣焰战技蓄槽，卡半槽 Overblaze 全属性 +3，严防满槽 MaxHP 减半。
            </p>
          </div>
        </section>

        {/* Section 1: Interactive Formula Sandbox */}
        <CombatSandbox
          selectedEra={selectedEra}
          onSelectEra={handleSelectEra}
          compareMode={compareMode}
          onToggleCompareMode={() => setCompareMode((prev) => !prev)}
          compareEra={compareEra}
          onSelectCompareEra={setCompareEra}
          attacker={attacker}
          defender={defender}
          context={context}
          onUpdateAttacker={(patch) => setAttacker((prev) => ({ ...prev, ...patch }))}
          onUpdateDefender={(patch) => setDefender((prev) => ({ ...prev, ...patch }))}
          onUpdateContext={(patch) => setContext((prev) => ({ ...prev, ...patch }))}
          onLoadPreset={handleLoadPreset}
        />

        {/* Section 2: Stat Marginal Return Curves (Def X / AS X) */}
        <StatMarginalCurve
          selectedEra={selectedEra}
          onSelectEra={handleSelectEra}
          attacker={attacker}
          defender={defender}
          context={context}
        />

        {/* Section 3: Stat Growth & Dependency Matrix */}
        <StatGrowthMatrix selectedEra={selectedEra} onSelectEra={handleSelectEra} />

        {/* Section 4 & 5: Mechanics Encyclopedia & Cross-Era Table */}
        <EraMechanicsArchive selectedEra={selectedEra} onSelectEra={handleSelectEra} />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>火纹战棋公式研究所 · 覆盖 FE6–FE8、觉醒/if、风花雪月、Engage 与万紫千红（万缕千丝）</span>
          <div className="flex items-center gap-4">
            <a href="#sandbox" className="hover:text-slate-900">
              公式沙盒
            </a>
            <a href="#growth-matrix" className="hover:text-slate-900">
              养成矩阵
            </a>
            <a href="#formula-table" className="hover:text-slate-900">
              公式总表
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
