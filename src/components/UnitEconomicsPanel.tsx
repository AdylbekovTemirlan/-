import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { UnitEconomicsPreset } from '../types/business';
import { calculateUnitEconomics, formatRub } from '../utils/economics';

interface UnitEconomicsPanelProps {
  preset: UnitEconomicsPreset;
  baseline: UnitEconomicsPreset;
  onChange: (next: UnitEconomicsPreset) => void;
}

export const UnitEconomicsPanel: React.FC<UnitEconomicsPanelProps> = ({
  preset,
  baseline,
  onChange,
}) => {
  const summary = calculateUnitEconomics(preset);

  const updateNum = (field: keyof UnitEconomicsPreset, val: number) => {
    onChange({
      ...preset,
      [field]: Number.isFinite(val) ? val : 0,
    });
  };

  const maxChartAbs = Math.max(
    1,
    ...summary.projections.map((p) => Math.max(Math.abs(p.revenue), Math.abs(p.netProfit)))
  );

  const ltvHealthy = summary.ltvCacRatio >= 3;
  const ltvWarning = summary.ltvCacRatio >= 1.5 && summary.ltvCacRatio < 3;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Симулятор юнит-экономики и денежного потока
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Изменяйте параметры привлечения, чека и расходов, чтобы проверить устойчивость модели до запуска.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange(baseline)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Сбросить к оценке ИИ
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/60">
          <div className="text-xs text-slate-500">Валовая маржа с клиента</div>
          <div className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-slate-900">
            {formatRub(summary.grossMarginPerClient)}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            После {preset.cogsPercent}% себестоимости
          </div>
        </div>

        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/60">
          <div className="text-xs text-slate-500">Соотношение LTV / CAC</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-xl font-semibold font-mono tabular-nums text-slate-900">
              {summary.ltvCacRatio}x
            </span>
            <span
              className={`text-xs font-medium ${
                ltvHealthy ? 'text-emerald-700' : ltvWarning ? 'text-amber-700' : 'text-red-700'
              }`}
            >
              {ltvHealthy ? 'Устойчиво' : ltvWarning ? 'На грани' : 'Убыточно'}
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            LTV {formatRub(summary.ltv)}
          </div>
        </div>

        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/60">
          <div className="text-xs text-slate-500">Точка безубыточности</div>
          <div className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-slate-900">
            {summary.breakEvenCustomers ? `${summary.breakEvenCustomers} кл./мес` : 'Нет'}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Для покрытия {formatRub(preset.fixedCostsMonthlyRub)}
          </div>
        </div>

        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/60">
          <div className="text-xs text-slate-500">Чистая прибыль (6-й месяц)</div>
          <div
            className={`mt-1.5 text-xl font-semibold font-mono tabular-nums ${
              summary.projections[5].netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {formatRub(summary.projections[5].netProfit)}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {summary.projections[5].customers} активных клиентов
          </div>
        </div>
      </div>

      {/* Controls + Chart Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Editable Inputs */}
        <div className="lg:col-span-5 space-y-4">
          <div className="text-sm font-semibold text-slate-900">Входные переменные</div>

          <div className="space-y-3.5">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="ue-check" className="text-slate-700 font-medium">
                  Средний чек
                </label>
                <span className="font-mono tabular-nums text-slate-900 font-medium">
                  {formatRub(preset.averageCheckRub)}
                </span>
              </div>
              <input
                id="ue-check"
                type="number"
                min={100}
                step={500}
                value={preset.averageCheckRub}
                onChange={(e) => updateNum('averageCheckRub', Number(e.target.value))}
                className="w-full px-3 py-1.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="ue-cac" className="text-slate-700 font-medium">
                  Стоимость привлечения (CAC)
                </label>
                <span className="font-mono tabular-nums text-slate-900 font-medium">
                  {formatRub(preset.cacRub)}
                </span>
              </div>
              <input
                id="ue-cac"
                type="number"
                min={0}
                step={100}
                value={preset.cacRub}
                onChange={(e) => updateNum('cacRub', Number(e.target.value))}
                className="w-full px-3 py-1.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="ue-cogs" className="text-slate-700 font-medium">
                    COGS, %
                  </label>
                  <span className="font-mono tabular-nums text-slate-900">
                    {preset.cogsPercent}%
                  </span>
                </div>
                <input
                  id="ue-cogs"
                  type="range"
                  min={0}
                  max={85}
                  value={preset.cogsPercent}
                  onChange={(e) => updateNum('cogsPercent', Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="ue-retention" className="text-slate-700 font-medium">
                    Срок жизни (мес.)
                  </label>
                  <span className="font-mono tabular-nums text-slate-900">
                    {preset.retentionMonths} мес.
                  </span>
                </div>
                <input
                  id="ue-retention"
                  type="range"
                  min={1}
                  max={36}
                  value={preset.retentionMonths}
                  onChange={(e) => updateNum('retentionMonths', Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="ue-fixed" className="text-slate-700 font-medium">
                  Постоянные расходы в месяц
                </label>
                <span className="font-mono tabular-nums text-slate-900 font-medium">
                  {formatRub(preset.fixedCostsMonthlyRub)}
                </span>
              </div>
              <input
                id="ue-fixed"
                type="number"
                min={0}
                step={5000}
                value={preset.fixedCostsMonthlyRub}
                onChange={(e) => updateNum('fixedCostsMonthlyRub', Number(e.target.value))}
                className="w-full px-3 py-1.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ue-init" className="block text-xs text-slate-700 font-medium mb-1">
                  Клиенты в 1-й мес.
                </label>
                <input
                  id="ue-init"
                  type="number"
                  min={1}
                  max={5000}
                  value={preset.initialCustomersMonth1}
                  onChange={(e) => updateNum('initialCustomersMonth1', Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label htmlFor="ue-growth" className="block text-xs text-slate-700 font-medium mb-1">
                  Рост базы, % / мес.
                </label>
                <input
                  id="ue-growth"
                  type="number"
                  min={0}
                  max={200}
                  value={preset.monthlyGrowthPercent}
                  onChange={(e) => updateNum('monthlyGrowthPercent', Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Chart + Dense Ledger Table */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-slate-900">
                Динамика выручки и чистой прибыли (1–6 мес.)
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-slate-800 inline-block rounded-xs" />
                  Выручка
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-blue-600 inline-block rounded-xs" />
                  Прибыль
                </span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-4 bg-white">
              <div className="grid grid-cols-6 gap-3 h-44 items-end pt-4">
                {summary.projections.map((p) => {
                  const revH = Math.max(4, Math.round((p.revenue / maxChartAbs) * 100));
                  const profH = Math.max(4, Math.round((Math.abs(p.netProfit) / maxChartAbs) * 100));
                  const isLoss = p.netProfit < 0;
                  return (
                    <div key={p.month} className="flex flex-col items-center h-full justify-end">
                      <div className="w-full flex items-end justify-center gap-1.5 flex-1">
                        <div
                          title={`Выручка: ${formatRub(p.revenue)}`}
                          style={{ height: `${revH}%` }}
                          className="w-4 bg-slate-800 rounded-t-xs transition-all"
                        />
                        <div
                          title={`Чистая прибыль: ${formatRub(p.netProfit)}`}
                          style={{ height: `${profH}%` }}
                          className={`w-4 rounded-t-xs transition-all ${
                            isLoss ? 'bg-red-500' : 'bg-blue-600'
                          }`}
                        />
                      </div>
                      <div className="mt-2 text-xs font-mono tabular-nums text-slate-500">
                        М{p.month}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dense Table */}
          <div className="border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-2.5 px-3">Месяц</th>
                  <th className="py-2.5 px-3 text-right">Клиенты</th>
                  <th className="py-2.5 px-3 text-right">Выручка</th>
                  <th className="py-2.5 px-3 text-right">Расходы</th>
                  <th className="py-2.5 px-3 text-right">Прибыль</th>
                  <th className="py-2.5 px-3 text-right">Накопит.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-mono tabular-nums">
                {summary.projections.map((p) => {
                  const totalExpenses = p.cogs + p.marketingCost + p.fixedCost;
                  return (
                    <tr key={p.month} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-sans font-medium text-slate-800">
                        Месяц {p.month}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-700">{p.customers}</td>
                      <td className="py-2.5 px-3 text-right text-slate-900">
                        {formatRub(p.revenue)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600">
                        {formatRub(totalExpenses)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-medium ${
                          p.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {formatRub(p.netProfit)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right ${
                          p.cumulativeProfit >= 0 ? 'text-slate-900' : 'text-slate-500'
                        }`}
                      >
                        {formatRub(p.cumulativeProfit)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
