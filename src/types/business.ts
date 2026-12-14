export type AudienceType = 'B2C' | 'B2B' | 'B2B2C' | 'Нишевые сообщества';
export type MarketScope = 'Локальный город' | 'Россия и СНГ' | 'Международный рынок';
export type AmbitionMode = 'Малый устойчивый бизнес' | 'Технологический стартап' | 'Нишевый сервис';

export interface GenerationParams {
  domain: string;
  budgetRub: string;
  audience: AudienceType;
  market: MarketScope;
  skills: string;
  ambition: AmbitionMode;
  constraints: string;
}

export interface LeanCanvasData {
  uniqueValueProposition: string;
  unfairAdvantage: string;
  acquisitionChannels: string[];
  revenueStreams: string[];
  costStructure: string[];
  keyMetrics: string[];
}

export interface UnitEconomicsPreset {
  currencyLabel: string;
  averageCheckRub: number;
  cogsPercent: number;
  cacRub: number;
  fixedCostsMonthlyRub: number;
  initialCustomersMonth1: number;
  monthlyGrowthPercent: number;
  retentionMonths: number;
}

export interface LaunchStep {
  week: string;
  title: string;
  action: string;
  deliverable: string;
}

export interface RiskItem {
  risk: string;
  impact: 'Высокий' | 'Средний' | 'Низкий';
  mitigation: string;
}

export interface BusinessIdea {
  id: string;
  createdAt: string;
  title: string;
  tagline: string;
  niche: string;
  businessModel: string;
  estimatedLaunchBudget: string;
  paybackMonthsEstimate: string;
  problem: string;
  solution: string;
  targetSegment: string;
  competitorsGap: string;
  leanCanvas: LeanCanvasData;
  unitEconomics: UnitEconomicsPreset;
  launchRoadmap: LaunchStep[];
  risks: RiskItem[];
  sourceParams?: GenerationParams;
}

export type DeepDiveMode =
  | 'stress_test'
  | 'custdev_script'
  | 'first_marketing'
  | 'mvp_spec'
  | 'custom';

export interface DeepDiveMessage {
  id: string;
  mode: DeepDiveMode;
  question: string;
  answer: string;
  createdAt: string;
}
