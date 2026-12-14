import React, { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Download,
  Printer,
} from 'lucide-react';
import type {
  BusinessIdea,
  DeepDiveMessage,
  DeepDiveMode,
  UnitEconomicsPreset,
} from '../types/business';
import { buildIdeaMarkdown, downloadIdeaMarkdown } from '../utils/exportIdea';
import { DeepDiveAssistant } from './DeepDiveAssistant';
import { UnitEconomicsPanel } from './UnitEconomicsPanel';

interface IdeaDetailWorkspaceProps {
  idea: BusinessIdea;
  baselineEconomics: UnitEconomicsPreset;
  isSaved: boolean;
  onToggleSave: (idea: BusinessIdea) => void;
  onUpdateEconomics: (ideaId: string, next: UnitEconomicsPreset) => void;
  deepDiveMessages: DeepDiveMessage[];
  onRunDeepDive: (idea: BusinessIdea, mode: DeepDiveMode, customQuestion?: string) => Promise<void>;
  isDeepDiveLoading: boolean;
  deepDiveError: string | null;
}

type DetailTab = 'overview' | 'economics' | 'roadmap' | 'assistant';

export const IdeaDetailWorkspace: React.FC<IdeaDetailWorkspaceProps> = ({
  idea,
  baselineEconomics,
  isSaved,
  onToggleSave,
  onUpdateEconomics,
  deepDiveMessages,
  onRunDeepDive,
  isDeepDiveLoading,
  deepDiveError,
}) => {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [copiedMd, setCopiedMd] = useState(false);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildIdeaMarkdown(idea));
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header Zone */}
      <div className="p-6 lg:p-8 border-b border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{idea.niche}</span>
              <span aria-hidden="true">·</span>
              <span>{idea.businessModel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Старт {idea.estimatedLaunchBudget}</span>
              <span aria-hidden="true">·</span>
              <span>Окупаемость {idea.paybackMonthsEstimate}</span>
            </div>
            <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight text-slate-900">
              {idea.title}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">{idea.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
            <button
              type="button"
              onClick={() => onToggleSave(idea)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  В портфеле
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  Сохранить идею
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {copiedMd ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Скопировано
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Копировать бриф
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => downloadIdeaMarkdown(idea)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Скачать .md
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              Печать
            </button>
          </div>
        </div>

        {/* Workspace Section Tabs */}
        <div className="mt-6 flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto no-print">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'overview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Концепция и Lean Canvas
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('economics')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'economics'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Юнит-экономика
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('roadmap')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'roadmap'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            План запуска и риски
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('assistant')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'assistant'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ИИ-стресс-тест и CustDev
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-6 lg:p-8">
        {activeTab === 'overview' && (
          <div className="space-y-10">
            {/* Core Thesis Grid (Separated by whitespace & hairlines, no nested cards) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">Боль рынка</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{idea.problem}</p>
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">Механика решения</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{idea.solution}</p>
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">Первые платящие клиенты</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{idea.targetSegment}</p>
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">Конкурентное преимущество</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{idea.competitorsGap}</p>
              </div>
            </div>

            {/* Lean Canvas Matrix */}
            <div className="pt-8 border-t border-slate-200">
              <div className="mb-5">
                <h3 className="text-lg font-semibold text-slate-900">Структура Lean Canvas</h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Ключевые опоры бизнес-модели для презентации и быстрой валидации.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 border border-slate-200 rounded-lg divide-y md:divide-y-0 md:divide-x divide-slate-200">
                <div className="p-5 space-y-5">
                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-1.5">
                      Уникальная ценность (УТП)
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {idea.leanCanvas.uniqueValueProposition}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-100">
                    <div className="text-xs font-semibold text-slate-500 mb-1.5">
                      Скрытое преимущество
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {idea.leanCanvas.unfairAdvantage}
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-5">
                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-2">
                      Каналы привлечения
                    </div>
                    <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                      {idea.leanCanvas.acquisitionChannels.map((ch, idx) => (
                        <li key={idx}>{ch}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-4 border-t border-slate-100">
                    <div className="text-xs font-semibold text-slate-500 mb-2">
                      Ключевые метрики
                    </div>
                    <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                      {idea.leanCanvas.keyMetrics.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-5 space-y-5">
                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-2">
                      Потоки выручки
                    </div>
                    <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                      {idea.leanCanvas.revenueStreams.map((rev, idx) => (
                        <li key={idx}>{rev}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-4 border-t border-slate-100">
                    <div className="text-xs font-semibold text-slate-500 mb-2">
                      Структура затрат
                    </div>
                    <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                      {idea.leanCanvas.costStructure.map((cost, idx) => (
                        <li key={idx}>{cost}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'economics' && (
          <UnitEconomicsPanel
            preset={idea.unitEconomics}
            baseline={baselineEconomics}
            onChange={(next) => onUpdateEconomics(idea.id, next)}
          />
        )}

        {activeTab === 'roadmap' && (
          <div className="space-y-10">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                План проверки и запуска на 4 недели
              </h3>
              <p className="text-sm text-slate-600 mt-0.5 mb-6">
                Последовательность действий с фокусом на получение первых оплат до масштабной разработки.
              </p>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {idea.launchRoadmap.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                  >
                    <div className="md:col-span-3">
                      <div className="text-xs font-mono tabular-nums text-blue-600 font-medium">
                        0{idx + 1}. {step.week}
                      </div>
                      <div className="text-sm font-semibold text-slate-900 mt-1">
                        {step.title}
                      </div>
                    </div>
                    <div className="md:col-span-5 text-sm text-slate-700 leading-relaxed">
                      {step.action}
                    </div>
                    <div className="md:col-span-4 text-xs text-slate-600 bg-slate-50 p-3 rounded-md border border-slate-200/80">
                      <span className="font-semibold text-slate-800 block mb-0.5">
                        Результат этапа
                      </span>
                      {step.deliverable}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">
                Матрица ключевых рисков
              </h3>
              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                      <th className="py-3 px-4 w-1/3">Риск</th>
                      <th className="py-3 px-4 w-32">Влияние</th>
                      <th className="py-3 px-4">Способ снижения</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {idea.risks.map((r, idx) => (
                      <tr key={idx}>
                        <td className="py-3.5 px-4 font-medium text-slate-900 align-top">
                          {r.risk}
                        </td>
                        <td className="py-3.5 px-4 align-top whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                              r.impact === 'Высокий'
                                ? 'text-red-700'
                                : r.impact === 'Средний'
                                ? 'text-amber-700'
                                : 'text-slate-600'
                            }`}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {r.impact}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 leading-relaxed align-top">
                          {r.mitigation}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'assistant' && (
          <DeepDiveAssistant
            idea={idea}
            messages={deepDiveMessages}
            onRunDeepDive={(mode, q) => onRunDeepDive(idea, mode, q)}
            isLoading={isDeepDiveLoading}
            error={deepDiveError}
          />
        )}
      </div>
    </div>
  );
};
