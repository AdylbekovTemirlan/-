import type { BusinessIdea } from '../types/business';
import { calculateUnitEconomics, formatRub } from './economics';

export function buildIdeaMarkdown(idea: BusinessIdea): string {
  const econ = calculateUnitEconomics(idea.unitEconomics);

  return [
    `# ${idea.title}`,
    `> ${idea.tagline}`,
    '',
    `- **Отрасль:** ${idea.niche}`,
    `- **Модель монетизации:** ${idea.businessModel}`,
    `- **Оценка стартового бюджета:** ${idea.estimatedLaunchBudget}`,
    `- **Оценка окупаемости:** ${idea.paybackMonthsEstimate}`,
    '',
    `## Проблема и решение`,
    `**Боль рынка:** ${idea.problem}`,
    '',
    `**Механика продукта:** ${idea.solution}`,
    '',
    `**Целевой сегмент:** ${idea.targetSegment}`,
    '',
    `**Отстройка от конкурентов:** ${idea.competitorsGap}`,
    '',
    `## Lean Canvas`,
    `- **Уникальное торговое предложение (УТП):** ${idea.leanCanvas.uniqueValueProposition}`,
    `- **Несправедливое преимущество:** ${idea.leanCanvas.unfairAdvantage}`,
    `- **Каналы привлечения:** ${idea.leanCanvas.acquisitionChannels.join('; ')}`,
    `- **Потоки выручки:** ${idea.leanCanvas.revenueStreams.join('; ')}`,
    `- **Структура расходов:** ${idea.leanCanvas.costStructure.join('; ')}`,
    `- **Ключевые метрики:** ${idea.leanCanvas.keyMetrics.join('; ')}`,
    '',
    `## Базовая юнит-экономика`,
    `- Средний чек: ${formatRub(idea.unitEconomics.averageCheckRub)}`,
    `- Себестоимость (COGS): ${idea.unitEconomics.cogsPercent}%`,
    `- Стоимость привлечения (CAC): ${formatRub(idea.unitEconomics.cacRub)}`,
    `- Постоянные расходы в месяц: ${formatRub(idea.unitEconomics.fixedCostsMonthlyRub)}`,
    `- Валовая маржа с клиента: ${formatRub(econ.grossMarginPerClient)}`,
    `- LTV (${idea.unitEconomics.retentionMonths} мес.): ${formatRub(econ.ltv)} (LTV/CAC: ${econ.ltvCacRatio}x)`,
    `- Точка безубыточности: ${econ.breakEvenCustomers ? `${econ.breakEvenCustomers} клиентов/мес.` : 'не определена'}`,
    '',
    `## Дорожная карта на 4 недели`,
    ...idea.launchRoadmap.map(
      (step) => `- **${step.week} — ${step.title}:** ${step.action} *(Результат: ${step.deliverable})*`
    ),
    '',
    `## Риски и способы снижения`,
    ...idea.risks.map(
      (r) => `- **[${r.impact}] ${r.risk}:** ${r.mitigation}`
    ),
    '',
  ].join('\n');
}

export function downloadIdeaMarkdown(idea: BusinessIdea): void {
  const md = buildIdeaMarkdown(idea);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = idea.title
    .toLowerCase()
    .replace(/[^a-zа-я0-9]+/gi, '-')
    .replace(/^-|-$/g, '');
  a.href = url;
  a.download = `${safeName || 'business-idea'}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
