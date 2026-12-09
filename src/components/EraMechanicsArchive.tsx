import React, { useState } from 'react';
import { ERAS, EraId } from '../data/feEras';
import crestBlazeImg from '../assets/images/crest_blaze_emblem_1796789276382.jpg';

interface EraMechanicsArchiveProps {
  selectedEra: EraId;
  onSelectEra: (era: EraId) => void;
}

export const EraMechanicsArchive: React.FC<EraMechanicsArchiveProps> = ({
  selectedEra,
  onSelectEra,
}) => {
  const [crestImgError, setCrestImgError] = useState(false);

  return (
    <>
      {/* SECTION 3: Generation Mechanics Encyclopedia */}
      <section id="mechanics" className="scroll-mt-20 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              从古典体格约束到连携、Break 与圣焰红线博弈
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
              04. 五大世代核心战斗机制深度图鉴
            </h2>
          </div>
        </div>

        {/* Highlighted Spotlight: Fortune's Weave Blaze Arts + Three Houses Linked Attacks */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 aspect-square max-h-72 w-full rounded-lg overflow-hidden bg-slate-900 relative mx-auto">
            {!crestImgError ? (
              <img
                src={crestBlazeImg}
                alt="圣焰战技与纹章徽记视觉示意"
                referrerPolicy="no-referrer"
                onError={() => setCrestImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 text-amber-100">
                <span className="font-editorial text-xl font-bold">
                  圣焰战技 · Blaze Arts
                </span>
                <span className="text-xs text-amber-300/80 mt-2">
                  Overblaze (+3 全属性) / Burst (MaxHP 减半)
                </span>
              </div>
            )}
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="text-xs text-slate-500">
              机制演进焦点 · 风花雪月（连携与计策） → Engage（Break 与 10% 真伤） → 万紫千红（圣焰战技与过载红线）
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              从“站位连携网”到“圣焰红线经济学”：现代火纹的破局机制进化
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              传统战棋最易陷入“高防高攻角色单骑无双”的数值单一解。Switch 以来连续三代作品分别用不同数学杠杆打破僵局：
              <strong className="text-slate-900">《风花雪月》</strong>通过射程全图连携（Linked Attacks）与魅力计策把“队形覆盖面”和“魅力白值”变成硬通货；
              <strong className="text-slate-900">《Engage》</strong>借由 Break 破防与连携兵种 10% 最大 HP 固定真伤，让多兵种围殴彻底优于无双单刷；
              而 2026 年的<strong className="text-slate-900">《万紫千红 / 万缕千丝》</strong>则将资源消耗内化到角色自身血条与魂焰槽——通过消耗 HP 释放跨地形/大范围“圣焰战技”，并利用半槽<span className="font-semibold text-amber-800">“圣焰爆发（Overblaze：全战斗属性+3）”</span>抢占攻速追击线，同时警惕满槽<span className="font-semibold text-red-700">“爆燃过载（Burst：最大HP减半）”</span>的风险惩罚。
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-200 text-xs">
              <div>
                <div className="font-semibold text-slate-900">风花雪月 · 连携与计策</div>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  射程覆盖敌方的友军按支援等级（无+3 / C+5 / B+7 / A+10 / S+15）叠加命中回避，仅特定羁绊额外加 +3 威力；计策命中受 (己方Cha - 敌方Cha)×5 放大。
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-900">Engage · Break 与 Backup</div>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  克制击中触发不可反击；Backup 单位战前无视防御固定削去敌方 10% 最大生命值。
                </p>
              </div>
              <div>
                <div className="font-semibold text-amber-900">万紫千红 · 圣焰战技与控红线</div>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  耗 HP 发动专属范围/位移战技；半槽 Overblaze 全属性 +3 跨越追击阈值；避免 6 格满槽过载。
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-900">
                为什么《风花雪月》与《万紫千红》底层公式相近，实战中《万紫千红》却更吃「技巧」与「速度」？
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-slate-600 leading-relaxed">
                <div>
                  <span className="font-semibold text-slate-800 block">1. 失去骑士团与全员“命中+20”兜底</span>
                  《风花雪月》可用骑士团（+15~30 命中）和弓箭手精通“命中+20”轻易抹平低技巧缺陷；《万紫千红》取消了传统骑士团补正，命中回归武器与技巧（Dex）硬白值。
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">2. 无法全员靠“必二连战技”逃课速度</span>
                  《风花雪月》中速手能靠「连击 / 猎箭齐发」强行二连击绕过追击判定；《万紫千红》重新收紧无条件二连击手段，速度与圣焰爆发 +3 成了抢追击线的核心途径。
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">3. 剑系追击 1.2× 放大速度红利</span>
                  《万紫千红》引入武器固有特性（如剑在触发追击时第二击伤害提升至 1.2 倍、斧保底 5 伤），让高速追击直接转化为独立乘区爆发。
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">4. 叠层型战技与暴击收益抬头</span>
                  本作战技与精通特技更鼓励局内滚雪球（如越打越准的叠技、越打越快的叠速以及暴击附带固定增伤），令技巧同时主导命中下限与暴击上限。
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Era Deep-Dive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ERAS.map((era) => {
            const isActive = era.id === selectedEra;
            return (
              <article
                key={era.id}
                className={`bg-white border rounded-xl p-6 flex flex-col justify-between transition-colors ${
                  isActive ? 'border-slate-900' : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {era.years} · {era.platform}
                    </span>
                    <span className="font-mono">{era.rngType}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">{era.title}</h3>
                  <p className="text-xs font-medium text-slate-700">
                    {era.signatureMechanicTitle}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {era.signatureMechanicBrief}
                  </p>

                  <div className="pt-3 border-t border-slate-100 space-y-1.5">
                    <div className="text-xs font-semibold text-slate-800">
                      实战生态影响：
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
                      {era.tacticalMetaImpact.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-slate-400 shrink-0">
                            0{idx + 1}.
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500 truncate max-w-[65%]">
                    {era.entries}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectEra(era.id);
                      document
                        .getElementById('sandbox')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-xs font-semibold text-slate-900 hover:text-amber-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    载入公式沙盒 →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: Cross-Era Formula Reference Table */}
      <section id="formula-table" className="scroll-mt-20 space-y-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            全世代核心算法横向对照 · 一表速查
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            05. 火焰纹章历代战斗公式总表
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-3 pr-4 font-semibold text-slate-900">世代 / 作品</th>
                <th className="py-3 px-3 font-medium">攻速 (AS) 与负重</th>
                <th className="py-3 px-3 font-medium">追击差</th>
                <th className="py-3 px-3 font-medium">命中公式 (Hit)</th>
                <th className="py-3 px-3 font-medium">回避公式 (Avoid)</th>
                <th className="py-3 px-3 font-medium">必杀公式 (Crit)</th>
                <th className="py-3 pl-3 font-medium">随机数机制</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ERAS.map((era) => (
                <tr
                  key={era.id}
                  className={
                    era.id === selectedEra ? 'bg-amber-50/40' : 'hover:bg-slate-50/70'
                  }
                >
                  <td className="py-3.5 pr-4 align-top">
                    <div className="font-semibold text-slate-900 whitespace-nowrap">
                      {era.shortName}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {era.years}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 align-top font-mono text-slate-800">
                    {era.formulaSummary.as}
                  </td>
                  <td className="py-3.5 px-3 align-top font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                    ≥ {era.doublingThreshold}
                  </td>
                  <td className="py-3.5 px-3 align-top font-mono text-slate-800">
                    {era.formulaSummary.hit}
                  </td>
                  <td className="py-3.5 px-3 align-top font-mono text-slate-800">
                    {era.formulaSummary.avoid}
                  </td>
                  <td className="py-3.5 px-3 align-top font-mono text-slate-800">
                    {era.formulaSummary.crit}
                  </td>
                  <td className="py-3.5 pl-3 align-top font-mono text-slate-700 whitespace-nowrap">
                    {era.rngLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};
