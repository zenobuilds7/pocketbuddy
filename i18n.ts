import type {
  BillCadence,
  BillKind,
  BudgetTemplate,
  CurrencyCode,
  Language,
  Mood,
  PayFrequency,
  SideIncomeCategory,
} from '../types';

export const PAY_FREQ_META: Record<
  PayFrequency,
  { en: string; ar: string; days: number; toMonth: number }
> = {
  daily: { en: 'Daily', ar: 'يومي', days: 1, toMonth: 30 },
  weekly: { en: 'Weekly', ar: 'أسبوعي', days: 7, toMonth: 4.33 },
  monthly: { en: 'Monthly', ar: 'شهري', days: 30, toMonth: 1 },
};

export const SIDE_CAT_META: Record<
  SideIncomeCategory,
  { emoji: string; en: string; ar: string }
> = {
  social_media: { emoji: '📱', en: 'Social Media', ar: 'سوشيال ميديا' },
  subscription: { emoji: '🔁', en: 'Subscriptions', ar: 'اشتراكات' },
  services: { emoji: '🛠️', en: 'Services Providing', ar: 'تقديم خدمات' },
  ecommerce: { emoji: '📦', en: 'Online Sales', ar: 'تجارة إلكترونية' },
  consulting: { emoji: '💡', en: 'Consulting', ar: 'استشارات' },
  other: { emoji: '✨', en: 'Other Stream', ar: 'مصدر آخر' },
};

export const TEMPLATE_META: Record<
  BudgetTemplate,
  { emoji: string; en: string; ar: string; descEn: string; descAr: string; savingsPct: number; weights: number[] }
> = {
  balanced: {
    emoji: '🌿',
    en: 'Balanced',
    ar: 'متوازن',
    descEn: 'Save 20% first · smooth everyday comfort',
    descAr: 'ادخار 20% أولاً · توازن مريح يومياً',
    savingsPct: 20,
    weights: [45, 20, 20, 15],
  },
  essentials: {
    emoji: '🏡',
    en: 'Essentials First',
    ar: 'الأساسيات أولاً',
    descEn: 'Save 15% · extra room for groceries & bills',
    descAr: 'ادخار 15% · مساحة أكبر للأساسيات والفواتير',
    savingsPct: 15,
    weights: [55, 22, 13, 10],
  },
  saver: {
    emoji: '🎯',
    en: 'Fast Saver',
    ar: 'ادخار أسرع',
    descEn: 'Save 30% first · build your cushion faster',
    descAr: 'ادخار 30% أولاً · بناء أمان مالي أسرع',
    savingsPct: 30,
    weights: [50, 20, 15, 15],
  },
  recommend: {
    emoji: '✨',
    en: "I'm Not Sure Yet — Recommend for Me",
    ar: 'لست متأكداً بعد — اقترح لي الخطة الأنسب',
    descEn: "We'll watch your first month's real spending & salary plan, then recommend your best split automatically.",
    descAr: 'نتابع مصروفاتك الفعلية وخطة راتبك في الشهر الأول، ثم نوصي بأفضل تقسيم يناسبك تلقائياً.',
    savingsPct: 10,
    weights: [45, 20, 20, 15],
  },
  custom: {
    emoji: '⚙️',
    en: 'Custom',
    ar: 'مخصص',
    descEn: 'Your own custom savings percentage and bucket limits.',
    descAr: 'نسب ادخار وفئات مخصصة حسب أسلوبك.',
    savingsPct: 20,
    weights: [45, 20, 20, 15],
  },
};

export const BILL_KIND_META: Record<BillKind, { en: string; ar: string }> = {
  fixed: { en: 'Monthly Bill', ar: 'فاتورة شهرية' },
  subscription: { en: 'Subscription', ar: 'اشتراك' },
  installment: { en: 'Installment', ar: 'قسط' },
};

export const CADENCE_META: Record<BillCadence, { en: string; ar: string }> = {
  weekly: { en: 'Weekly', ar: 'أسبوعي' },
  monthly: { en: 'Monthly', ar: 'شهري' },
  quarterly: { en: 'Quarterly', ar: 'ربع سنوي' },
  annual: { en: 'Yearly', ar: 'سنوي' },
};

export const MOOD_META: Record<Mood, { emoji: string; en: string; ar: string }> = {
  mindful: { emoji: '😌', en: 'Mindful', ar: 'واعٍ' },
  routine: { emoji: '☕', en: 'Routine', ar: 'روتيني' },
  impulsive: { emoji: '⚡', en: 'Impulsive', ar: 'اندفاعي' },
};

export const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WEEKDAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export function formatMoney(
  n: number,
  currency: CurrencyCode,
  opts: { code?: boolean; sign?: boolean; compact?: boolean } = {},
): string {
  const rounded = Math.round(n);
  const abs = Math.abs(rounded);
  const sign = rounded < 0 ? '−' : opts.sign && rounded > 0 ? '+' : '';
  let formatted: string;
  if (opts.compact && abs >= 1_000_000) formatted = `${(abs / 1_000_000).toFixed(2)}M`;
  else if (opts.compact && abs >= 10_000) formatted = `${(abs / 1_000).toFixed(1)}k`;
  else formatted = abs.toLocaleString('en-US');
  return opts.code === false ? `${sign}${formatted}` : `${sign}${currency} ${formatted}`;
}

export function formatShortDate(d: Date, lang: Language): string {
  return lang === 'ar'
    ? `${d.getDate()} ${MONTHS_AR[d.getMonth()]}`
    : `${d.getDate()} ${MONTHS_EN[d.getMonth()]}`;
}

export function L(lang: Language, en: string, ar: string): string {
  return lang === 'ar' ? ar : en;
}
