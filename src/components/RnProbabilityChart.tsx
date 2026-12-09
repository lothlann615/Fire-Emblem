import React, { useMemo } from 'react';
import { RngType } from '../data/feEras';
import { getRnCurvePoints, getTrueHit } from '../utils/combatMath';

interface RnProbabilityChartProps {
  displayHit: number;
  activeRng: RngType;
  compareRng?: RngType | null;
}

export const RnProbabilityChart: React.FC<RnProbabilityChartProps> = ({
  displayHit,
  activeRng,
  compareRng = null,
}) => {
  const width = 480;
  const height = 220;
  const pad = { top: 18, right: 20, bottom: 32, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const toX = (val: number) => pad.left + (val / 100) * plotW;
  const toY = (val: number) => pad.top + plotH - (val / 100) * plotH;

  const curves = useMemo(() => {
    const buildPath = (pts: Array<{ display: number; actual: number }>) =>
      pts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.display).toFixed(1)} ${toY(p.actual).toFixed(1)}`)
        .join(' ');

    return {
      '1RN': buildPath(getRnCurvePoints('1RN')),
      '2RN': buildPath(getRnCurvePoints('2RN')),
      HybridRN: buildPath(getRnCurvePoints('HybridRN')),
    };
  }, []);

  const currentActual = getTrueHit(displayHit, activeRng);
  const compareActual = compareRng ? getTrueHit(displayHit, compareRng) : null;
  const cx = toX(displayHit);
  const cy = toY(currentActual);

  const delta = (currentActual - displayHit).toFixed(2);
  const deltaSign = currentActual - displayHit >= 0 ? '+' : '';

  return (
    <div className="pt-4 border-t border-slate-200">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">
            真实命中概率曲线（1RN vs 2RN vs Hybrid RN）
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            当前算法：{activeRng === '2RN' ? '2RN 双随机数均值' : activeRng === 'HybridRN' ? 'Hybrid RN（≥50% 启用 3A+B 混合）' : '1RN 线性'}
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-700">
          面板 {displayHit}% → 实际{' '}
          <span className="font-semibold text-slate-950">{currentActual.toFixed(1)}%</span>
          <span className="text-slate-500 ml-1">({deltaSign}{delta}%)</span>
          {compareRng && compareActual !== null && (
            <span className="text-slate-500 ml-2">
              / 对照 {compareRng}: {compareActual.toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-56 select-none"
          role="img"
          aria-label="火焰纹章历代真实命中率概率分布图"
        >
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick}>
              <line
                x1={pad.left}
                y1={toY(tick)}
                x2={width - pad.right}
                y2={toY(tick)}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={toY(tick) + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-mono tabular-nums"
              >
                {tick}%
              </text>
              <line
                x1={toX(tick)}
                y1={pad.top}
                x2={toX(tick)}
                y2={height - pad.bottom}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={toX(tick)}
                y={height - pad.bottom + 14}
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-mono tabular-nums"
              >
                {tick}%
              </text>
            </g>
          ))}

          {/* 50% threshold divider */}
          <line
            x1={toX(50)}
            y1={pad.top}
            x2={toX(50)}
            y2={height - pad.bottom}
            stroke="#cbd5e1"
            strokeDasharray="3 3"
            strokeWidth="1"
          />

          {/* 1RN baseline */}
          <path
            d={curves['1RN']}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* 2RN curve */}
          <path
            d={curves['2RN']}
            fill="none"
            stroke="#1d4ed8"
            strokeWidth={activeRng === '2RN' ? '2.75' : '1.5'}
            strokeOpacity={activeRng === '2RN' ? 1 : 0.45}
          />

          {/* HybridRN curve */}
          <path
            d={curves['HybridRN']}
            fill="none"
            stroke="#b45309"
            strokeWidth={activeRng === 'HybridRN' ? '2.75' : '1.5'}
            strokeOpacity={activeRng === 'HybridRN' ? 1 : 0.45}
          />

          {/* Crosshair for current hit */}
          <line
            x1={cx}
            y1={pad.top}
            x2={cx}
            y2={height - pad.bottom}
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <line
            x1={pad.left}
            y1={cy}
            x2={width - pad.right}
            y2={cy}
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <circle
            cx={cx}
            cy={cy}
            r="5"
            fill={activeRng === 'HybridRN' ? '#b45309' : '#1d4ed8'}
            stroke="#ffffff"
            strokeWidth="2"
          />

          {/* Axis captions */}
          <text
            x={pad.left + plotW / 2}
            y={height - 3}
            textAnchor="middle"
            className="fill-slate-500 text-[10px]"
          >
            战前预测面板命中率 (Display Hit)
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-5 mt-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 border-t border-dashed border-slate-400 inline-block" />
          1RN 线性基准
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-blue-700 inline-block" />
          2RN（GBA / 觉醒 / 风花雪月 / 万紫千红）
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-amber-700 inline-block" />
          Hybrid RN（if / Engage）
        </span>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 leading-relaxed">
        <div>
          <span className="font-semibold text-slate-900">什么是 2RN（双随机数均值）？</span>
          系统判定命中时，并非只抽 1 个 0–99 的随机数，而是连续抽取两个随机数 R₁、R₂ 并取平均值 <span className="font-mono text-slate-800">(R₁+R₂)/2 &lt; 面板命中</span>。由于均值向中间聚拢（三角分布），高命中更稳、低命中更难打中。
        </div>
        <div className="font-mono tabular-nums text-[11px] text-slate-700 space-y-1">
          <div>典型偏差：面板 20% → 2RN 实际 <strong className="text-slate-950">8.2%</strong>（几乎必躲）</div>
          <div>典型偏差：面板 80% → 2RN 实际 <strong className="text-slate-950">92.2%</strong>（极稳）｜ 90% → <strong className="text-slate-950">98.1%</strong></div>
          <div>Hybrid RN：50% 以下用 1RN，50% 以上用 (3R₁+R₂)/4 温和加权</div>
        </div>
      </div>
    </div>
  );
};
