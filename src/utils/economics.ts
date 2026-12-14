import type { UnitEconomicsPreset } from '../types/business';

export interface MonthlyProjection {
  month: number;
  customers: number;
  revenue: number;
  cogs: number;
  marketingCost: number;
  fixedCost: number;
  netProfit: number;
  cumulativeProfit: number;
}

export interface EconomicsSummary {
  grossMarginPerClient: number;
  contributionMarginPerClient: number;
  ltv: number;
  ltvCacRatio: number;
  breakEvenCustomers: number | null;
  paybackMonth: number | null;
  projections: MonthlyProjection[];
}

export function calculateUnitEconomics(preset: UnitEconomicsPreset): EconomicsSummary {
  const check = Math.max(0, preset.averageCheckRub);
  const cogsRate = Math.min(99, Math.max(0, preset.cogsPercent)) / 100;
  const cac = Math.max(0, preset.cacRub);
  const fixed = Math.max(0, preset.fixedCostsMonthlyRub);
  const retention = Math.max(1, preset.retentionMonths);
  const initialCustomers = Math.max(1, preset.initialCustomersMonth1);
  const growthRate = Math.max(0, preset.monthlyGrowthPercent) / 100;

  const grossMarginPerClient = check * (1 - cogsRate);
  const contributionMarginPerClient = grossMarginPerClient - cac;
  const ltv = grossMarginPerClient * retention;
  const ltvCacRatio = cac > 0 ? ltv / cac : ltv > 0 ? 99 : 0;

  const breakEvenCustomers =
    grossMarginPerClient > 0 ? Math.ceil(fixed / grossMarginPerClient) : null;

  const projections: MonthlyProjection[] = [];
  let cumulative = 0;
  let paybackMonth: number | null = null;
  let prevCustomers = 0;

  for (let m = 1; m <= 6; m++) {
    const customers =
      m === 1
        ? initialCustomers
        : Math.max(prevCustomers + 1, Math.round(prevCustomers * (1 + growthRate)));
    const newCustomers = m === 1 ? customers : Math.max(0, customers - prevCustomers);
    prevCustomers = customers;

    const revenue = Math.round(customers * check);
    const cogs = Math.round(revenue * cogsRate);
    // Acquisition applies to newly acquired customers plus replacement churn estimate
    const churnedReplacement = m === 1 ? 0 : Math.round((prevCustomers / retention) * 0.5);
    const marketingCost = Math.round((newCustomers + churnedReplacement) * cac);
    const netProfit = revenue - cogs - marketingCost - fixed;
    cumulative += netProfit;

    if (paybackMonth === null && netProfit > 0 && cumulative >= 0) {
      paybackMonth = m;
    }

    projections.push({
      month: m,
      customers,
      revenue,
      cogs,
      marketingCost,
      fixedCost: fixed,
      netProfit,
      cumulativeProfit: cumulative,
    });
  }

  return {
    grossMarginPerClient: Math.round(grossMarginPerClient),
    contributionMarginPerClient: Math.round(contributionMarginPerClient),
    ltv: Math.round(ltv),
    ltvCacRatio: Number(ltvCacRatio.toFixed(1)),
    breakEvenCustomers,
    paybackMonth,
    projections,
  };
}

export function formatRub(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(Math.round(value)) + ' ₽';
}
