import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search, Trash2 } from 'lucide-react';
import type { BusinessIdea } from '../types/business';
import { calculateUnitEconomics, formatRub } from '../utils/economics';

interface PortfolioViewProps {
  savedIdeas: BusinessIdea[];
  onSelectIdea: (idea: BusinessIdea) => void;
  onRemoveIdea: (id: string) => void;
  onGoToGenerator: () => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  savedIdeas,
  onSelectIdea,
  onRemoveIdea,
  onGoToGenerator,
}) => {
  const [search, setSearch] = useState('');
  const [nicheFilter, setNicheFilter] = useState<string>('all');

  const niches = useMemo(() => {
    const unique = Array.from(new Set(savedIdeas.map((i) => i.niche)));
    return unique;
  }, [savedIdeas]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return savedIdeas.filter((idea) => {
      const matchesNiche = nicheFilter === 'all' || idea.niche === nicheFilter;
      const matchesQuery =
        !q ||
        idea.title.toLowerCase().includes(q) ||
        idea.tagline.toLowerCase().includes(q) ||
        idea.niche.toLowerCase().includes(q) ||
        idea.businessModel.toLowerCase().includes(q);
      return matchesNiche && matchesQuery;
    });
  }, [savedIdeas, search, nicheFilter]);

  if (savedIdeas.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Портфель сохранённых идей пуст</h2>
        <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
          После генерации нажмите «Сохранить идею» на любой понравившейся концепции. Она сохранится в браузере для дальнейшей проработки и сравнения.
        </p>
        <button
          type="button"
          onClick={onGoToGenerator}
          className="mt-5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
        >
          Создать первую бизнес-идею
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Сохранённый портфель идей</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Всего в архиве: <span className="font-mono tabular-nums">{savedIdeas.length}</span>
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию или нише..."
              className="w-full pl-9 pr-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
        </div>

        {niches.length > 1 && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setNicheFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                nicheFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Все отрасли
            </button>
            {niches.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setNicheFilter(n)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  nicheFilter === n
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600">По вашему запросу ничего не найдено.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((idea) => {
            const econ = calculateUnitEconomics(idea.unitEconomics);
            const created = new Date(idea.createdAt).toLocaleDateString('ru-RU', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });
            return (
              <div
                key={idea.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{idea.niche}</span>
                    <span aria-hidden="true">·</span>
                    <span>{idea.businessModel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{created}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{idea.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{idea.tagline}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-600">
                    <span>Чек {formatRub(idea.unitEconomics.averageCheckRub)}</span>
                    <span>LTV/CAC {econ.ltvCacRatio}x</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRemoveIdea(idea.id)}
                      aria-label={`Удалить ${idea.title}`}
                      className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectIdea(idea)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Открыть
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
