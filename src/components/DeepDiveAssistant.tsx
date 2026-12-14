import React, { useState } from 'react';
import { Check, Copy, Send } from 'lucide-react';
import type { BusinessIdea, DeepDiveMessage, DeepDiveMode } from '../types/business';

interface DeepDiveAssistantProps {
  idea: BusinessIdea;
  messages: DeepDiveMessage[];
  onRunDeepDive: (mode: DeepDiveMode, customQuestion?: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const EXPERT_ACTIONS: { mode: DeepDiveMode; label: string; hint: string }[] = [
  {
    mode: 'stress_test',
    label: 'Стресс-тест модели',
    hint: 'Разбор уязвимостей экономики и причин, почему клиенты могут не купить',
  },
  {
    mode: 'custdev_script',
    label: 'Скрипт CustDev-интервью',
    hint: '7 открытых вопросов для проверки спроса и текст первого сообщения',
  },
  {
    mode: 'first_marketing',
    label: 'Маркетинг до 10 000 ₽',
    hint: '3 конкретных канала для получения первых 20 платящих клиентов',
  },
  {
    mode: 'mvp_spec',
    label: 'Спецификация MVP на 14 дней',
    hint: 'Минимальный набор функций и стек инструментов для быстрого запуска',
  },
];

function renderFormattedAnswer(text: string): React.ReactNode {
  const lines = text.split('\n');
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-700">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={index} className="h-1" />;
        }
        if (trimmed.startsWith('### ') || trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
          const cleanHeading = trimmed.replace(/^#{1,3}\s+/, '').replace(/\*\*/g, '');
          return (
            <h4 key={index} className="text-sm font-semibold text-slate-900 pt-2">
              {cleanHeading}
            </h4>
          );
        }
        const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={index}>
            {parts.map((part, pIdx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={pIdx} className="font-semibold text-slate-900">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              return <React.Fragment key={pIdx}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export const DeepDiveAssistant: React.FC<DeepDiveAssistantProps> = ({
  idea,
  messages,
  onRunDeepDive,
  isLoading,
  error,
}) => {
  const [customInput, setCustomInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim() || isLoading) return;
    const question = customInput.trim();
    setCustomInput('');
    await onRunDeepDive('custom', question);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">
          ИИ-экспертиза и проверка гипотез для «{idea.title}»
        </h3>
        <p className="text-sm text-slate-600 mt-0.5">
          Запустите профильный разбор или задайте конкретный вопрос по экономике, юридическим рискам или привлечению клиентов.
        </p>
      </div>

      {/* Action Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {EXPERT_ACTIONS.map((item) => (
          <button
            key={item.mode}
            type="button"
            disabled={isLoading}
            onClick={() => onRunDeepDive(item.mode)}
            className="p-4 text-left border border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 disabled:opacity-50 rounded-lg transition-colors"
          >
            <div className="text-sm font-semibold text-slate-900">{item.label}</div>
            <div className="text-xs text-slate-600 mt-1">{item.hint}</div>
          </button>
        ))}
      </div>

      {/* Custom Question */}
      <form onSubmit={handleCustomSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          disabled={isLoading}
          placeholder="Спросите по этой идее: например, «Как договориться с первыми 5 партнёрами без бюджета?»"
          className="flex-1 px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
        />
        <button
          type="submit"
          disabled={isLoading || !customInput.trim()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Send className="w-4 h-4" />
          Запросить разбор
        </button>
      </form>

      {error && (
        <div className="p-4 border border-red-200 bg-red-50 rounded-lg text-sm text-red-800">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="p-6 border border-slate-200 rounded-lg space-y-3 animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-1/3" />
          <div className="h-3 bg-slate-100 rounded w-full" />
          <div className="h-3 bg-slate-100 rounded w-5/6" />
          <div className="h-3 bg-slate-100 rounded w-2/3" />
        </div>
      )}

      {/* Results History */}
      {messages.length > 0 ? (
        <div className="space-y-6 pt-2">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="border border-slate-200 rounded-lg bg-white overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
                <div className="text-xs font-semibold text-slate-800">
                  {msg.question}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(msg.id, msg.answer)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                >
                  {copiedId === msg.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Скопировано
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Копировать
                    </>
                  )}
                </button>
              </div>
              <div className="p-5">{renderFormattedAnswer(msg.answer)}</div>
            </div>
          ))}
        </div>
      ) : (
        !isLoading && (
          <div className="py-10 text-center border border-dashed border-slate-200 rounded-lg">
            <p className="text-sm text-slate-600">
              Выберите один из четырёх сценариев анализа выше или задайте собственный вопрос, чтобы получить практический разбор.
            </p>
          </div>
        )
      )}
    </div>
  );
};
