import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { AmbitionMode, AudienceType, GenerationParams, MarketScope } from '../types/business';

interface GeneratorFormProps {
  params: GenerationParams;
  onChange: (next: GenerationParams) => void;
  onSubmit: (e: React.FormEvent) => void;
  onReset: () => void;
  isLoading: boolean;
}

const BUDGET_OPTIONS = ['До 50 000 ₽', 'До 300 000 ₽', 'До 1 000 000 ₽', 'От 1 000 000 ₽'];
const AUDIENCE_OPTIONS: AudienceType[] = ['B2C', 'B2B', 'B2B2C', 'Нишевые сообщества'];
const MARKET_OPTIONS: MarketScope[] = ['Локальный город', 'Россия и СНГ', 'Международный рынок'];
const AMBITION_OPTIONS: AmbitionMode[] = [
  'Малый устойчивый бизнес',
  'Технологический стартап',
  'Нишевый сервис',
];

const QUICK_PRESETS: { label: string; data: Partial<GenerationParams> }[] = [
  {
    label: 'Автоматизация локальных кофеен',
    data: {
      domain: 'Сервисы и автоматизация для независимых кофеен и небольших пекарен: снижение списаний, предзаказы, удержание гостей',
      budgetRub: 'До 300 000 ₽',
      audience: 'B2B',
      market: 'Россия и СНГ',
      skills: 'Веб-разработка, базовый продакт-менеджмент, могу лично обходить владельцев заведений',
      ambition: 'Технологический стартап',
      constraints: 'Нужен запуск MVP за 2–3 недели без дорогой разработки',
    },
  },
  {
    label: 'EdTech-продукт для студентов',
    data: {
      domain: 'Подготовка к стажировкам, пет-проектам и первым собеседованиям для студентов технических и экономических специальностей',
      budgetRub: 'До 50 000 ₽',
      audience: 'B2C',
      market: 'Россия и СНГ',
      skills: 'Контент, сообщество, ноу-код инструменты, Telegram-боты',
      ambition: 'Нишевый сервис',
      constraints: 'Минимальные расходы на маркетинг, опора на органику и вузовские чаты',
    },
  },
  {
    label: 'Локальный бытовой сервис в городе',
    data: {
      domain: 'Уход за домом, умный ремонт или подписка на регулярное техобслуживание квартир для занятых семей',
      budgetRub: 'До 300 000 ₽',
      audience: 'B2C',
      market: 'Локальный город',
      skills: 'Операционное управление, поиск подрядчиков, таргетированная реклама',
      ambition: 'Малый устойчивый бизнес',
      constraints: 'Выход на операционную прибыль в первые 2 месяца',
    },
  },
];

export const GeneratorForm: React.FC<GeneratorFormProps> = ({
  params,
  onChange,
  onSubmit,
  onReset,
  isLoading,
}) => {
  const updateField = <K extends keyof GenerationParams>(key: K, value: GenerationParams[K]) => {
    onChange({ ...params, [key]: value });
  };

  const applyPreset = (presetData: Partial<GenerationParams>) => {
    onChange({
      ...params,
      ...presetData,
    });
  };

  return (
    <form
      onSubmit={onSubmit}
      className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Параметры бизнес-поиска
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Задайте ограничения по бюджету, целевой аудитории и компетенциям. Система сформирует три разноплановые концепции с Lean Canvas, экономикой и планом проверки спроса.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Очистить бриф
        </button>
      </div>

      {/* Быстрые сценарии */}
      <div className="pt-5 pb-6 border-b border-slate-100">
        <div className="text-xs font-medium text-slate-500 mb-2.5">
          Примеры вводных для быстрого старта
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isLoading}
              onClick={() => applyPreset(preset.data)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
        {/* Основной запрос */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <label htmlFor="domain-input" className="block text-sm font-medium text-slate-900 mb-1.5">
              Отрасль, проблема или направление <span className="text-red-600">*</span>
            </label>
            <textarea
              id="domain-input"
              required
              rows={3}
              value={params.domain}
              onChange={(e) => updateField('domain', e.target.value)}
              placeholder="Например: цифровые инструменты для частных стоматологий, экологичная упаковка для локальных доставок, сервис аренды спортинвентаря..."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors resize-y"
            />
          </div>

          <div>
            <label htmlFor="skills-input" className="block text-sm font-medium text-slate-900 mb-1.5">
              Ваши навыки, опыт и стартовые ресурсы
            </label>
            <input
              id="skills-input"
              type="text"
              value={params.skills}
              onChange={(e) => updateField('skills', e.target.value)}
              placeholder="Например: разработка на Python/React, опыт в продажах B2B, 20 часов в неделю"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="constraints-input" className="block text-sm font-medium text-slate-900 mb-1.5">
              Ограничения или особые пожелания
            </label>
            <input
              id="constraints-input"
              type="text"
              value={params.constraints}
              onChange={(e) => updateField('constraints', e.target.value)}
              placeholder="Например: без лицензирования, удалённая работа, первая выручка за 30 дней"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
            />
          </div>
        </div>

        {/* Сегментированные параметры */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <span className="block text-sm font-medium text-slate-900 mb-2">
              Стартовый бюджет
            </span>
            <div className="grid grid-cols-2 gap-2">
              {BUDGET_OPTIONS.map((opt) => {
                const active = params.budgetRub === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => updateField('budgetRub', opt)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors whitespace-nowrap truncate ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-900 mb-2">
              Целевая аудитория
            </span>
            <div className="grid grid-cols-2 gap-2">
              {AUDIENCE_OPTIONS.map((opt) => {
                const active = params.audience === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => updateField('audience', opt)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors whitespace-nowrap truncate ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="market-select" className="block text-sm font-medium text-slate-900 mb-1.5">
                Рынок
              </label>
              <select
                id="market-select"
                value={params.market}
                onChange={(e) => updateField('market', e.target.value as MarketScope)}
                className="w-full px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {MARKET_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ambition-select" className="block text-sm font-medium text-slate-900 mb-1.5">
                Формат модели
              </label>
              <select
                id="ambition-select"
                value={params.ambition}
                onChange={(e) => updateField('ambition', e.target.value as AmbitionMode)}
                className="w-full px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {AMBITION_OPTIONS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs text-slate-500">
          Результат: 3 концепции · Lean Canvas · Интерактивная юнит-экономика · План на 4 недели
        </div>
        <button
          type="submit"
          disabled={isLoading || !params.domain.trim()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          {isLoading ? 'Формируем концепции...' : 'Сгенерировать 3 бизнес-идеи'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};
