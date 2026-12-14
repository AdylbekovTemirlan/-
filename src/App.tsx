import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Compass,
  Layers,
  Menu,
  Plus,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import { ComparisonMatrix } from './components/ComparisonMatrix';
import { GeneratorForm } from './components/GeneratorForm';
import { IdeaDetailWorkspace } from './components/IdeaDetailWorkspace';
import { PortfolioView } from './components/PortfolioView';
import type {
  BusinessIdea,
  DeepDiveMessage,
  DeepDiveMode,
  GenerationParams,
  UnitEconomicsPreset,
} from './types/business';

type WorkspaceView = 'generator' | 'compare' | 'portfolio';

const STORAGE_SAVED_KEY = 'osnova_saved_ideas_v1';
const STORAGE_SESSION_KEY = 'osnova_current_batch_v1';
const STORAGE_DEEPDIVE_KEY = 'osnova_deepdive_v1';

const DEFAULT_PARAMS: GenerationParams = {
  domain: '',
  budgetRub: 'До 300 000 ₽',
  audience: 'B2C',
  market: 'Россия и СНГ',
  skills: '',
  ambition: 'Технологический стартап',
  constraints: '',
};

const DEEPDIVE_TITLES: Record<DeepDiveMode, string> = {
  stress_test: 'Стресс-тест бизнес-модели',
  custdev_script: 'Скрипт CustDev-интервью и первый оффер',
  first_marketing: 'План привлечения первых 20 клиентов до 10 000 ₽',
  mvp_spec: 'Спецификация MVP на 14 дней',
  custom: 'Индивидуальный запрос',
};

export default function App() {
  const [activeView, setActiveView] = useState<WorkspaceView>('generator');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [params, setParams] = useState<GenerationParams>(DEFAULT_PARAMS);
  const [generatedIdeas, setGeneratedIdeas] = useState<BusinessIdea[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SESSION_KEY);
      return raw ? (JSON.parse(raw) as BusinessIdea[]) : [];
    } catch {
      return [];
    }
  });
  const [savedIdeas, setSavedIdeas] = useState<BusinessIdea[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      return raw ? (JSON.parse(raw) as BusinessIdea[]) : [];
    } catch {
      return [];
    }
  });
  const [deepDiveMap, setDeepDiveMap] = useState<Record<string, DeepDiveMessage[]>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DEEPDIVE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, DeepDiveMessage[]>) : {};
    } catch {
      return {};
    }
  });
  const [baselines, setBaselines] = useState<Record<string, UnitEconomicsPreset>>(() => {
    const initial: Record<string, UnitEconomicsPreset> = {};
    try {
      const rawBatch = localStorage.getItem(STORAGE_SESSION_KEY);
      if (rawBatch) {
        for (const item of JSON.parse(rawBatch) as BusinessIdea[]) {
          initial[item.id] = item.unitEconomics;
        }
      }
      const rawSaved = localStorage.getItem(STORAGE_SAVED_KEY);
      if (rawSaved) {
        for (const item of JSON.parse(rawSaved) as BusinessIdea[]) {
          if (!initial[item.id]) initial[item.id] = item.unitEconomics;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return initial;
  });

  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SESSION_KEY);
      const parsed = raw ? (JSON.parse(raw) as BusinessIdea[]) : [];
      return parsed[0]?.id ?? null;
    } catch {
      return null;
    }
  });

  const [showBriefForm, setShowBriefForm] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SESSION_KEY);
      const parsed = raw ? (JSON.parse(raw) as BusinessIdea[]) : [];
      return parsed.length === 0;
    } catch {
      return true;
    }
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const [isDeepDiveLoading, setIsDeepDiveLoading] = useState(false);
  const [deepDiveError, setDeepDiveError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIdeas));
    } catch {
      // Ignore quota errors
    }
  }, [savedIdeas]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(generatedIdeas));
    } catch {
      // Ignore quota errors
    }
  }, [generatedIdeas]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DEEPDIVE_KEY, JSON.stringify(deepDiveMap));
    } catch {
      // Ignore quota errors
    }
  }, [deepDiveMap]);

  const allUniqueIdeas = useMemo(() => {
    const map = new Map<string, BusinessIdea>();
    for (const idea of generatedIdeas) map.set(idea.id, idea);
    for (const idea of savedIdeas) {
      if (!map.has(idea.id)) map.set(idea.id, idea);
    }
    return Array.from(map.values());
  }, [generatedIdeas, savedIdeas]);

  const activeIdea = useMemo(() => {
    if (!selectedIdeaId) return generatedIdeas[0] ?? null;
    return (
      generatedIdeas.find((i) => i.id === selectedIdeaId) ||
      savedIdeas.find((i) => i.id === selectedIdeaId) ||
      generatedIdeas[0] ||
      null
    );
  }, [selectedIdeaId, generatedIdeas, savedIdeas]);

  const savedIdSet = useMemo(() => new Set(savedIdeas.map((i) => i.id)), [savedIdeas]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!params.domain.trim() || isGenerating) return;

    setIsGenerating(true);
    setGenerateError(null);
    setShowBriefForm(false);

    try {
      const response = await fetch('/api/ideas/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = (await response.json()) as { ideas?: BusinessIdea[]; error?: string };

      if (!response.ok || !data.ideas) {
        throw new Error(data.error || 'Не удалось сгенерировать бизнес-идеи.');
      }

      setGeneratedIdeas(data.ideas);
      setBaselines((prev) => {
        const next = { ...prev };
        for (const idea of data.ideas!) {
          next[idea.id] = { ...idea.unitEconomics };
        }
        return next;
      });
      setSelectedIdeaId(data.ideas[0]?.id ?? null);
      setActiveView('generator');
    } catch (err) {
      setShowBriefForm(true);
      setGenerateError(
        err instanceof Error ? err.message : 'Произошла ошибка при обращении к серверу.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleSave = (idea: BusinessIdea) => {
    setSavedIdeas((prev) => {
      if (prev.some((item) => item.id === idea.id)) {
        return prev.filter((item) => item.id !== idea.id);
      }
      return [idea, ...prev];
    });
  };

  const handleRemoveSaved = (id: string) => {
    setSavedIdeas((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateEconomics = (ideaId: string, nextPreset: UnitEconomicsPreset) => {
    setGeneratedIdeas((prev) =>
      prev.map((item) => (item.id === ideaId ? { ...item, unitEconomics: nextPreset } : item))
    );
    setSavedIdeas((prev) =>
      prev.map((item) => (item.id === ideaId ? { ...item, unitEconomics: nextPreset } : item))
    );
  };

  const handleRunDeepDive = async (
    idea: BusinessIdea,
    mode: DeepDiveMode,
    customQuestion?: string
  ) => {
    setIsDeepDiveLoading(true);
    setDeepDiveError(null);

    try {
      const response = await fetch('/api/ideas/deep-dive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea, mode, customQuestion }),
      });
      const data = (await response.json()) as { answer?: string; error?: string };

      if (!response.ok || !data.answer) {
        throw new Error(data.error || 'Не удалось выполнить запрос анализа.');
      }

      const newMessage: DeepDiveMessage = {
        id: `dd_${Date.now()}`,
        mode,
        question: mode === 'custom' && customQuestion ? customQuestion : DEEPDIVE_TITLES[mode],
        answer: data.answer,
        createdAt: new Date().toISOString(),
      };

      setDeepDiveMap((prev) => ({
        ...prev,
        [idea.id]: [newMessage, ...(prev[idea.id] ?? [])],
      }));
    } catch (err) {
      setDeepDiveError(
        err instanceof Error ? err.message : 'Ошибка при выполнении глубокого разбора.'
      );
    } finally {
      setIsDeepDiveLoading(false);
    }
  };

  const handleOpenIdea = (idea: BusinessIdea) => {
    if (!baselines[idea.id]) {
      setBaselines((prev) => ({ ...prev, [idea.id]: { ...idea.unitEconomics } }));
    }
    setSelectedIdeaId(idea.id);
    setShowBriefForm(false);
    setActiveView('generator');
    setMobileMenuOpen(false);
  };

  const breadcrumbLabel =
    activeView === 'generator'
      ? showBriefForm
        ? 'Студия генерации / Новый бриф'
        : activeIdea
        ? `Студия генерации / ${activeIdea.title}`
        : 'Студия генерации'
      : activeView === 'compare'
      ? 'Аналитика / Сравнительная матрица'
      : 'Портфель / Сохранённые идеи';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setActiveView('generator');
            setShowBriefForm(true);
            setMobileMenuOpen(false);
          }}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Основа
        </a>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
          aria-label="Закрыть меню"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="p-3 space-y-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => {
            setActiveView('generator');
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
            activeView === 'generator'
              ? 'bg-slate-900 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Compass className="w-4 h-4 shrink-0" />
          Студия генерации
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveView('compare');
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
            activeView === 'compare'
              ? 'bg-slate-900 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Table2 className="w-4 h-4 shrink-0" />
            Сравнение идей
          </span>
          <span
            className={`text-xs font-mono tabular-nums ${
              activeView === 'compare' ? 'text-slate-300' : 'text-slate-400'
            }`}
          >
            {allUniqueIdeas.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveView('portfolio');
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
            activeView === 'portfolio'
              ? 'bg-slate-900 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Bookmark className="w-4 h-4 shrink-0" />
            Портфель идей
          </span>
          <span
            className={`text-xs font-mono tabular-nums ${
              activeView === 'portfolio' ? 'text-slate-300' : 'text-slate-400'
            }`}
          >
            {savedIdeas.length}
          </span>
        </button>
      </nav>

      {/* Saved Ideas Quick Access */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="px-2 py-1.5 text-xs font-medium text-slate-500">
          Сохранённые проекты
        </div>
        {savedIdeas.length === 0 ? (
          <div className="px-2 py-3 text-xs text-slate-400 leading-relaxed">
            Сохраняйте удачные концепции для быстрого переключения и сравнения.
          </div>
        ) : (
          <div className="space-y-1 mt-1">
            {savedIdeas.map((idea) => {
              const isSelected = activeView === 'generator' && !showBriefForm && activeIdea?.id === idea.id;
              return (
                <div
                  key={idea.id}
                  className={`group flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                    isSelected
                      ? 'bg-blue-50 text-blue-900 font-medium'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenIdea(idea)}
                    className="flex-1 text-left truncate"
                    title={idea.title}
                  >
                    {idea.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveSaved(idea.id)}
                    aria-label={`Удалить ${idea.title}`}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-slate-400 hover:text-red-600 transition-opacity shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-200 text-xs text-slate-500">
        Данные сохраняются локально в браузере
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAFAFB] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
              aria-label="Открыть навигацию"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-600 truncate">{breadcrumbLabel}</div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveView('generator');
              setShowBriefForm(true);
              setGenerateError(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Новый бриф
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto space-y-6">
          {activeView === 'generator' && (
            <>
              {generateError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800 flex items-center justify-between gap-4">
                  <span>{generateError}</span>
                  <button
                    type="button"
                    onClick={() => setGenerateError(null)}
                    className="text-xs font-medium underline shrink-0"
                  >
                    Скрыть
                  </button>
                </div>
              )}

              {showBriefForm ? (
                <div className="space-y-6">
                  <GeneratorForm
                    params={params}
                    onChange={setParams}
                    onSubmit={handleGenerate}
                    onReset={() => setParams(DEFAULT_PARAMS)}
                    isLoading={isGenerating}
                  />

                  {generatedIdeas.length > 0 && (
                    <div className="flex items-center justify-between px-5 py-4 bg-white border border-slate-200 rounded-xl">
                      <div className="text-sm text-slate-700">
                        У вас открыта предыдущая серия из{' '}
                        <span className="font-mono tabular-nums font-semibold">
                          {generatedIdeas.length}
                        </span>{' '}
                        сгенерированных концепций.
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowBriefForm(false)}
                        className="px-3.5 py-2 text-xs font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Вернуться к результатам
                      </button>
                    </div>
                  )}
                </div>
              ) : isGenerating ? (
                <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6 animate-pulse">
                  <div className="space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-48" />
                    <div className="h-8 bg-slate-200 rounded w-2/3" />
                    <div className="h-4 bg-slate-100 rounded w-1/2" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                    <div className="h-28 bg-slate-100 rounded-lg" />
                    <div className="h-28 bg-slate-100 rounded-lg" />
                    <div className="h-28 bg-slate-100 rounded-lg" />
                  </div>
                  <div className="text-xs text-slate-500">
                    Модель подбирает три бизнес-концепции, рассчитывает базовую экономику и дорожную карту...
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Concept Selector Bar if we have current generated batch or viewing an idea */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {generatedIdeas.length > 0 ? (
                      <div className="flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-lg overflow-x-auto">
                        {generatedIdeas.map((item, idx) => {
                          const isCurrent = activeIdea?.id === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setSelectedIdeaId(item.id)}
                              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                                isCurrent
                                  ? 'bg-slate-900 text-white'
                                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                              }`}
                            >
                              0{idx + 1}. {item.title}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Layers className="w-4 h-4" />
                        Просмотр сохранённой концепции
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowBriefForm(true)}
                      className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                    >
                      Изменить параметры брифа
                    </button>
                  </div>

                  {activeIdea ? (
                    <IdeaDetailWorkspace
                      idea={activeIdea}
                      baselineEconomics={baselines[activeIdea.id] ?? activeIdea.unitEconomics}
                      isSaved={savedIdSet.has(activeIdea.id)}
                      onToggleSave={handleToggleSave}
                      onUpdateEconomics={handleUpdateEconomics}
                      deepDiveMessages={deepDiveMap[activeIdea.id] ?? []}
                      onRunDeepDive={handleRunDeepDive}
                      isDeepDiveLoading={isDeepDiveLoading}
                      deepDiveError={deepDiveError}
                    />
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                      <p className="text-sm text-slate-600">
                        Создайте новый бриф для генерации бизнес-идей.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {activeView === 'compare' && (
            <ComparisonMatrix
              ideas={allUniqueIdeas}
              onSelectIdea={handleOpenIdea}
              onGoToGenerator={() => {
                setActiveView('generator');
                setShowBriefForm(true);
              }}
            />
          )}

          {activeView === 'portfolio' && (
            <PortfolioView
              savedIdeas={savedIdeas}
              onSelectIdea={handleOpenIdea}
              onRemoveIdea={handleRemoveSaved}
              onGoToGenerator={() => {
                setActiveView('generator');
                setShowBriefForm(true);
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
