import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import type { BusinessIdea, DeepDiveMode, GenerationParams } from './src/types/business.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw === 'MISSING_API_KEY') {
    return {
      status: 500,
      message: 'API-ключ Gemini не настроен. Укажите GEMINI_API_KEY в панели Settings > Secrets.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403') || raw.includes('400')) {
    return {
      status: 400,
      message: 'Ошибка авторизации Gemini API. Проверьте корректность GEMINI_API_KEY в Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Превышен лимит запросов к модели. Повторите попытку через несколько секунд.',
    };
  }
  return {
    status: 500,
    message: `Не удалось выполнить запрос к ИИ: ${raw}`,
  };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'MISSING_API_KEY' || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
        throw err;
      }
      if (i < retries) {
        await new Promise((resolve) => setTimeout(resolve, 600 * (i + 1)));
      }
    }
  }
  throw lastError;
}

const ideaSchema = {
  type: Type.OBJECT,
  properties: {
    ideas: {
      type: Type.ARRAY,
      description: 'Ровно 3 разноплановые, реалистичные и экономически обоснованные бизнес-идеи.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Чёткое, современное название проекта или концепции (2-5 слов).' },
          tagline: { type: Type.STRING, description: 'Суть ценности в одном предложении (до 120 символов).' },
          niche: { type: Type.STRING, description: 'Короткое название отрасли/сегмента (2-3 слова).' },
          businessModel: { type: Type.STRING, description: 'Модель монетизации, например: Подписка SaaS, Комиссия маркетплейса, Проектная услуга.' },
          estimatedLaunchBudget: { type: Type.STRING, description: 'Реалистичная оценка стартовых вложений в рублях, например: 150 000 ₽.' },
          paybackMonthsEstimate: { type: Type.STRING, description: 'Оценка срока окупаемости, например: 4–6 месяцев.' },
          problem: { type: Type.STRING, description: 'Конкретная, измеримая боль клиента без воды (2-3 предложения).' },
          solution: { type: Type.STRING, description: 'Как именно работает продукт или сервис и почему это удобнее текущих альтернатив (2-3 предложения).' },
          targetSegment: { type: Type.STRING, description: 'Детальный портрет первых платящих клиентов и сценарий покупки.' },
          competitorsGap: { type: Type.STRING, description: 'В чём текущие конкуренты проигрывают и за счёт чего новая идея забирает долю.' },
          leanCanvas: {
            type: Type.OBJECT,
            properties: {
              uniqueValueProposition: { type: Type.STRING },
              unfairAdvantage: { type: Type.STRING },
              acquisitionChannels: { type: Type.ARRAY, items: { type: Type.STRING } },
              revenueStreams: { type: Type.ARRAY, items: { type: Type.STRING } },
              costStructure: { type: Type.ARRAY, items: { type: Type.STRING } },
              keyMetrics: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'uniqueValueProposition',
              'unfairAdvantage',
              'acquisitionChannels',
              'revenueStreams',
              'costStructure',
              'keyMetrics',
            ],
          },
          unitEconomics: {
            type: Type.OBJECT,
            description: 'Адекватные реалистичные числовые оценки для финансового симулятора в рублях.',
            properties: {
              currencyLabel: { type: Type.STRING, description: 'Всегда "₽"' },
              averageCheckRub: { type: Type.INTEGER, description: 'Средний чек с одного клиента в месяц или за покупку в рублях (например, от 1500 до 80000).' },
              cogsPercent: { type: Type.INTEGER, description: 'Переменные затраты / себестоимость в процентах от чека (от 5 до 70).' },
              cacRub: { type: Type.INTEGER, description: 'Стоимость привлечения одного клиента в рублях (реалистично меньше среднего чека или окупается за 2-3 месяца).' },
              fixedCostsMonthlyRub: { type: Type.INTEGER, description: 'Ежемесячные постоянные расходы (ФОТ, сервисы, аренда) в рублях.' },
              initialCustomersMonth1: { type: Type.INTEGER, description: 'Реалистичное число клиентов в первый месяц работы (от 3 до 50).' },
              monthlyGrowthPercent: { type: Type.INTEGER, description: 'Ожидаемый рост клиентской базы в месяц в % (от 10 до 45).' },
              retentionMonths: { type: Type.INTEGER, description: 'Средний срок жизни клиента в месяцах (LTV-горизонт, от 2 до 24).' },
            },
            required: [
              'currencyLabel',
              'averageCheckRub',
              'cogsPercent',
              'cacRub',
              'fixedCostsMonthlyRub',
              'initialCustomersMonth1',
              'monthlyGrowthPercent',
              'retentionMonths',
            ],
          },
          launchRoadmap: {
            type: Type.ARRAY,
            description: '4 последовательных этапа запуска на первые 4 недели.',
            items: {
              type: Type.OBJECT,
              properties: {
                week: { type: Type.STRING, description: 'Например: Неделя 1' },
                title: { type: Type.STRING },
                action: { type: Type.STRING },
                deliverable: { type: Type.STRING, description: 'Конкретный измеримый результат этапа.' },
              },
              required: ['week', 'title', 'action', 'deliverable'],
            },
          },
          risks: {
            type: Type.ARRAY,
            description: '3 ключевых риска и план минимизации.',
            items: {
              type: Type.OBJECT,
              properties: {
                risk: { type: Type.STRING },
                impact: { type: Type.STRING, description: 'Одно из: Высокий, Средний, Низкий' },
                mitigation: { type: Type.STRING },
              },
              required: ['risk', 'impact', 'mitigation'],
            },
          },
        },
        required: [
          'title',
          'tagline',
          'niche',
          'businessModel',
          'estimatedLaunchBudget',
          'paybackMonthsEstimate',
          'problem',
          'solution',
          'targetSegment',
          'competitorsGap',
          'leanCanvas',
          'unitEconomics',
          'launchRoadmap',
          'risks',
        ],
      },
    },
  },
  required: ['ideas'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ideas/generate', async (req, res) => {
    try {
      const params = req.body as GenerationParams;
      if (!params || !params.domain || !params.domain.trim()) {
        res.status(400).json({ error: 'Укажите сферу интересов, проблему или направление бизнеса.' });
        return;
      }

      const ai = getGeminiClient();

      const prompt = `Сгенерируй ровно 3 сильные, проработанные и отличающиеся друг от друга бизнес-идеи под следующие вводные:
- Сфера / запрос / тренд: ${params.domain}
- Стартовый бюджет: ${params.budgetRub || 'До 300 000 ₽'}
- Целевая аудитория: ${params.audience || 'B2C'}
- География и масштаб: ${params.market || 'Россия и СНГ'}
- Навыки и ресурсы команды: ${params.skills || 'Базовые навыки в цифровых продуктах и продажах'}
- Формат бизнеса: ${params.ambition || 'Технологический стартап'}
- Дополнительные ограничения и пожелания: ${params.constraints || 'Быстрый выход на первые продажи за 4 недели'}

Требования к качеству:
1. Никаких шаблонных клише ("маркетплейс всего для всех", "ещё один агрегатор скидок без дифференциации"). Идеи должны учитывать реальную экономику и поведение клиентов на указанном рынке.
2. Предложи 3 разных угла зрения: например, (1) быстрый сервисно-продуктовый запуск с минимальным риском, (2) цифровой SaaS/инструмент автоматизации, (3) нишевая бизнес-модель с высоким чеком или подпиской.
3. Все цифры в unitEconomics должны сходиться по здравому смыслу под указанный бюджет и аудиторию (для B2B чеки и CAC выше, для B2C — ниже, постоянные расходы реалистичные для старта).
4. Пиши на грамотном, деловом русском языке, без канцелярита и воды.`;

      const result = await withRetry(async () => {
        return await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'Ты — старший венчурный аналитик и продакт-стратег. Ты помогаешь предпринимателям находить жизнеспособные бизнес-модели с понятной экономикой, первыми каналами продаж и реальным планом проверки гипотез за 30 дней.',
            responseMimeType: 'application/json',
            responseSchema: ideaSchema,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MEDIUM,
            },
          },
        });
      });

      const rawText = (result.text ?? '').trim();
      const parsed = JSON.parse(rawText) as { ideas?: Omit<BusinessIdea, 'id' | 'createdAt' | 'sourceParams'>[] };

      if (!parsed.ideas || !Array.isArray(parsed.ideas) || parsed.ideas.length === 0) {
        throw new Error('Модель вернула пустой список концепций.');
      }

      const now = new Date().toISOString();
      const enriched: BusinessIdea[] = parsed.ideas.map((item, idx) => ({
        ...item,
        id: `idea_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 7)}`,
        createdAt: now,
        sourceParams: params,
      }));

      res.json({ ideas: enriched });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ideas/deep-dive', async (req, res) => {
    try {
      const { idea, mode, customQuestion } = req.body as {
        idea: BusinessIdea;
        mode: DeepDiveMode;
        customQuestion?: string;
      };

      if (!idea || !idea.title) {
        res.status(400).json({ error: 'Не передана выбранная бизнес-идея для анализа.' });
        return;
      }

      const modeInstructions: Record<DeepDiveMode, string> = {
        stress_test:
          'Проведи жёсткий, но конструктивный стресс-тест этой бизнес-идеи как опытный инвестор. Разбери: 1) Где экономика может не сойтись (скрытые расходы, дорогой CAC, низкая частота покупок); 2) Почему клиенты могут НЕ покупать; 3) Что нужно изменить в позиционировании или модели прямо сейчас, чтобы снизить риск провала.',
        custdev_script:
          'Составь практический сценарий проверки спроса (CustDev) до написания кода или закупки товара: 1) Кого именно и где найти для первых 10 интервью; 2) 7 открытых вопросов про прошлый опыт и текущие траты без наводящих "купили бы вы..."; 3) Готовый короткий текст первого сообщения/оффера для холодного контакта или тестового лендинга.',
        first_marketing:
          'Разработай пошаговый план привлечения первых 20 платящих клиентов с микро-бюджетом (до 10 000 ₽ или бесплатно): 3 конкретных канала под эту аудиторию, примеры рабочих заходов/офферов и какую метрику считать успехом в первую неделю.',
        mvp_spec:
          'Опиши минимально жизнеспособный продукт (MVP) на 14 дней: что должно войти в первую версию (максимум 3 функции), от чего нужно категорически отказаться на старте, какие готовые no-code/low-code инструменты использовать и как принимать первые оплаты.',
        custom: customQuestion?.trim() || 'Дай практическую рекомендацию по запуску этого бизнеса.',
      };

      const ai = getGeminiClient();

      const contextPrompt = `Бизнес-идея: «${idea.title}» (${idea.niche}, модель: ${idea.businessModel}).
Суть: ${idea.tagline}
Проблема: ${idea.problem}
Решение: ${idea.solution}
Целевая аудитория: ${idea.targetSegment}
УТП: ${idea.leanCanvas.uniqueValueProposition}
Базовая экономика: средний чек ${idea.unitEconomics.averageCheckRub} ₽, CAC ${idea.unitEconomics.cacRub} ₽, себестоимость ${idea.unitEconomics.cogsPercent}%, постоянные расходы ${idea.unitEconomics.fixedCostsMonthlyRub} ₽/мес.

Задача:
${modeInstructions[mode]}`;

      const result = await withRetry(async () => {
        return await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: contextPrompt,
          config: {
            systemInstruction:
              'Ты — опытный трекер стартапов и директор по продукту. Отвечай структурированно, по делу, с конкретными цифрами, формулировками и действиями. Используй чистые списки и подзаголовки без воды. Пиши на русском языке.',
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });
      });

      const answer = (result.text ?? '').trim();
      if (!answer) {
        throw new Error('Пустой ответ от модели.');
      }

      res.json({ answer });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
