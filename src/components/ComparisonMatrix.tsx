import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { BusinessIdea } from '../types/business';
import { calculateUnitEconomics, formatRub } from '../utils/economics';

interface ComparisonMatrixProps {
  ideas: BusinessIdea[];
  onSelectIdea: (idea: BusinessIdea) => void;
  onGoToGenerator: () => void;
}

export const ComparisonMatrix: React.FC<ComparisonMatrixProps> = ({
  ideas,
  onSelectIdea,
  onGoToGenerator,
}) => {
  if (ideas.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Нет идей для сравнения</h2>
        <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
          Сгенерируйте первую тройку бизнес-концепций или сохраните понравившиеся проекты в портфель, чтобы сравнить их экономику в единой таблице.
        </p>
        <button
          type="button"
          onClick={onGoToGenerator}
          className="mt-5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
        >
          Перейти к генератору
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-6 lg:p-8 border-b border-slate-200">
        <h2 className="text-xl font-semibold text-slate-900">
          Сравнительная матрица бизнес-идей
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Сопоставление стартовых затрат, юнит-экономики и прогноза прибыли на 6-й месяц по всем активным и сохранённым концепциям.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
              <th className="py-3 px-4 min-w-[220px]">Концепция</th>
              <th className="py-3 px-4 whitespace-nowrap">Модель</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Старт</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Средний чек</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">CAC</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">LTV / CAC</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Безубыт.</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Прибыль (6 мес.)</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Открыть</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {ideas.map((idea) => {
              const econ = calculateUnitEconomics(idea.unitEconomics);
              const month6Profit = econ.projections[5].netProfit;
              return (
                <tr
                  key={idea.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{idea.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{idea.niche}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700">{idea.businessModel}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                    {idea.estimatedLaunchBudget}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-900 whitespace-nowrap">
                    {formatRub(idea.unitEconomics.averageCheckRub)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                    {formatRub(idea.unitEconomics.cacRub)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs font-medium whitespace-nowrap">
                    <span
                      className={
                        econ.ltvCacRatio >= 3
                          ? 'text-emerald-700'
                          : econ.ltvCacRatio >= 1.5
                          ? 'text-amber-700'
                          : 'text-red-700'
                      }
                    >
                      {econ.ltvCacRatio}x
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                    {econ.breakEvenCustomers ? `${econ.breakEvenCustomers} кл.` : '—'}
                  </td>
                  <td
                    className={`py-3.5 px-4 text-right font-mono tabular-nums text-xs font-medium whitespace-nowrap ${
                      month6Profit >= 0 ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {formatRub(month6Profit)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectIdea(idea)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 whitespace-nowrap"
                    >
                      Разбор
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
