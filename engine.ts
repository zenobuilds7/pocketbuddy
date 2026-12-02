import type {
  AppState,
  BillCadence,
  BillItem,
  Envelope,
  Expense,
  PayFrequency,
  SavingsGoal,
} from '../types';
import { PAY_FREQ_META } from './i18n';
import { guessEnvelopeCategory } from './alerts';

/* ---------- Dates & Pay Cycles (Daily / Weekly / Monthly) ---------- */
const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const diffDays = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / 86400000);
const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const clampedDate = (y: number, m: number, day: number) => new Date(y, m, Math.min(day, daysIn(y, m)));
export const uid = () => Math.random().toString(36).slice(2, 10);

export interface CycleWindow {
  start: Date;
  end: Date;
  total: number;
  key: string;
  frequency: PayFrequency;
}

export function cycleFor(
  date: Date,
  frequency: PayFrequency,
  payday: number,
  paydayWeekday: number,
): CycleWindow {
  const today = startOfDay(date);
  if (frequency === 'daily') {
    const end = addDays(today, 1);
    return { start: today, end, total: 1, key: iso(today), frequency };
  }
  if (frequency === 'weekly') {
    const dow = today.getDay();
    const diff = (dow - paydayWeekday + 7) % 7;
    const start = addDays(today, -diff);
    const end = addDays(start, 7);
    return { start, end, total: 7, key: iso(start), frequency };
  }
  // Monthly cycle
  let y = today.getFullYear();
  let m = today.getMonth();
  let start = clampedDate(y, m, payday);
  if (start > today) {
    m--;
    if (m < 0) {
      m = 11;
      y--;
    }
    start = clampedDate(y, m, payday);
  }
  let ny = y;
  let nm = m + 1;
  if (nm > 11) {
    nm = 0;
    ny++;
  }
  const end = clampedDate(ny, nm, payday);
  return { start, end, total: diffDays(end, start), key: iso(start), frequency };
}

/* ---------- Bills Engine ---------- */
export type BillStatus = 'paid' | 'overdue' | 'due_soon' | 'upcoming';

export interface BillView extends BillItem {
  monthlyAmount: number;
  dueDate: Date;
  daysUntilDue: number;
  isPaid: boolean;
  status: BillStatus;
  remainingInstallments: number;
}

export function monthlyEquivalent(amount: number, cadence: BillCadence): number {
  if (cadence === 'weekly') return amount * 4.33;
  if (cadence === 'annual') return amount / 12;
  if (cadence === 'quarterly') return amount / 3;
  return amount;
}

export interface BillsSummary {
  items: BillView[];
  totalMonthly: number;
  paidMonthly: number;
  remainingMonthly: number;
  overdueCount: number;
  dueSoonCount: number;
}

export function computeBills(bills: BillItem[], monthKey: string, today: Date): BillsSummary {
  const items: BillView[] = bills
    .map((b) => {
      const monthlyAmount = monthlyEquivalent(b.amount, b.cadence);
      const dueDate = clampedDate(today.getFullYear(), today.getMonth(), b.dueDay);
      const daysUntilDue = diffDays(dueDate, today);
      const isPaid = b.paidCycleKey === monthKey;
      let status: BillStatus = 'upcoming';
      if (isPaid) status = 'paid';
      else if (daysUntilDue < 0) status = 'overdue';
      else if (daysUntilDue <= 5) status = 'due_soon';

      const remainingInstallments =
        b.kind === 'installment' && b.installmentsTotal
          ? Math.max(0, b.installmentsTotal - (b.installmentsPaid ?? 0))
          : 0;

      return { ...b, monthlyAmount, dueDate, daysUntilDue, isPaid, status, remainingInstallments };
    })
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

  const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
  const totalMonthly = sum(items.map((i) => i.monthlyAmount));
  const paidMonthly = sum(items.filter((i) => i.isPaid).map((i) => i.monthlyAmount));

  return {
    items,
    totalMonthly,
    paidMonthly,
    remainingMonthly: Math.max(0, totalMonthly - paidMonthly),
    overdueCount: items.filter((i) => i.status === 'overdue').length,
    dueSoonCount: items.filter((i) => i.status === 'due_soon').length,
  };
}

/* ---------- Core Real-Time Budget Engine ---------- */
export interface EnvelopeView extends Envelope {
  spent: number;
  left: number;
  ratio: number;
  perDay: number;
}

export interface BudgetSummary {
  cycle: CycleWindow;
  daysLeft: number;
  elapsed: number;
  salaryMonthly: number;
  sideIncomeMonthly: number;
  totalIncomeMonthly: number;
  fixedBillsMonthly: number;
  savingsMonthly: number;
  spendableMonthly: number;
  cyclePool: number;
  cycleSpent: number;
  cycleRemaining: number;
  spentToday: number;
  safeToSpend: number;
  dailyAllowance: number;
  plannedDaily: number;
  usedPct: number;
  envelopes: EnvelopeView[];
  cycleExpenses: Expense[];
}

export function computeBudget(s: AppState, billsSummary: BillsSummary, now: Date = new Date()): BudgetSummary {
  const today = startOfDay(now);
  const tISO = iso(today);

  const activeFreq: PayFrequency = s.hasSalary
    ? s.payFrequency
    : s.sideStreams[0]?.frequency ?? 'monthly';

  const cycle = cycleFor(today, activeFreq, s.payday, s.paydayWeekday);
  const cs = iso(cycle.start);
  const ce = iso(cycle.end);
  const cycleExpenses = s.expenses.filter((e) => e.date >= cs && e.date < ce);

  const salaryMonthly = s.hasSalary ? Math.max(0, s.salary) * PAY_FREQ_META[s.payFrequency].toMonth : 0;
  const sideIncomeMonthly = s.hasSideIncome
    ? s.sideStreams.reduce((acc, st) => acc + Math.max(0, st.amount) * PAY_FREQ_META[st.frequency].toMonth, 0)
    : 0;

  const totalIncomeMonthly = salaryMonthly + sideIncomeMonthly;
  const fixedBillsMonthly = billsSummary.totalMonthly;
  const savingsMonthly = Math.round((totalIncomeMonthly * s.savingsReservePct) / 100);
  const spendableMonthly = Math.max(0, totalIncomeMonthly - fixedBillsMonthly - savingsMonthly);

  const cycleScale = cycle.total / 30;
  const cyclePool = Math.round(spendableMonthly * cycleScale);

  const daysLeft = Math.max(1, diffDays(cycle.end, today));
  const elapsed = Math.max(0, cycle.total - daysLeft);

  const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
  const cycleSpent = sum(cycleExpenses.map((e) => e.amount));
  const spentToday = sum(cycleExpenses.filter((e) => e.date === tISO).map((e) => e.amount));
  const spentBefore = cycleSpent - spentToday;
  const cycleRemaining = cyclePool - cycleSpent;
  const dailyAllowance = Math.max(0, (cyclePool - spentBefore) / daysLeft);
  const safeToSpend = (cyclePool - spentBefore) / daysLeft - spentToday;
  const plannedDaily = spendableMonthly / 30;
  const usedPct = cyclePool > 0 ? Math.min(1.5, cycleSpent / cyclePool) : 0;

  // Monthly window for envelope limits
  const monthStart = iso(new Date(today.getFullYear(), today.getMonth(), 1));
  const monthExpenses = s.expenses.filter((e) => e.date >= monthStart);

  const envelopes: EnvelopeView[] = s.envelopes.map((env) => {
    const sp = sum(monthExpenses.filter((e) => e.envelopeId === env.id).map((e) => e.amount));
    const ratio = env.limit > 0 ? sp / env.limit : sp > 0 ? 1.2 : 0;
    const left = env.limit - sp;
    return { ...env, spent: sp, left, ratio, perDay: Math.max(0, left) / Math.max(1, daysLeft) };
  });

  return {
    cycle,
    daysLeft,
    elapsed,
    salaryMonthly,
    sideIncomeMonthly,
    totalIncomeMonthly,
    fixedBillsMonthly,
    savingsMonthly,
    spendableMonthly,
    cyclePool,
    cycleSpent,
    cycleRemaining,
    spentToday,
    safeToSpend,
    dailyAllowance,
    plannedDaily,
    usedPct,
    envelopes,
    cycleExpenses,
  };
}

/* ---------- Savings Goals ---------- */
export interface GoalView extends SavingsGoal {
  pct: number;
  remaining: number;
  monthsToGoal: number | null;
  reached: boolean;
}

export interface GoalsSummary {
  items: GoalView[];
  totalSaved: number;
  totalTarget: number;
  emergencyRunwayMonths: number;
}

export function computeGoals(goals: SavingsGoal[], fixedBillsMonthly: number): GoalsSummary {
  const items: GoalView[] = goals.map((g) => {
    const pct = g.targetAmount > 0 ? Math.min(100, (g.savedAmount / g.targetAmount) * 100) : 100;
    const remaining = Math.max(0, g.targetAmount - g.savedAmount);
    const reached = remaining <= 0;
    const monthsToGoal =
      reached ? 0 : g.monthlyContribution > 0 ? Math.ceil(remaining / g.monthlyContribution) : null;
    return { ...g, pct, remaining, monthsToGoal, reached };
  });
  const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
  const emergencySaved = sum(items.filter((i) => i.isEmergency).map((i) => i.savedAmount));
  return {
    items,
    totalSaved: sum(items.map((i) => i.savedAmount)),
    totalTarget: sum(items.map((i) => i.targetAmount)),
    emergencyRunwayMonths:
      fixedBillsMonthly > 0 ? Math.round((emergencySaved / fixedBillsMonthly) * 10) / 10 : 0,
  };
}

/* ---------- Natural-Language EN/AR Quick Add ---------- */
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const TAGS: { root: RegExp; words: string[] }[] = [
  { root: /living|grocer|معيش|بقال/, words: ['grocery', 'groceries', 'supermarket', 'carrefour', 'spinneys', 'market', 'بقالة', 'كارفور', 'سوبر'] },
  { root: /transport|fuel|مواصل/, words: ['uber', 'careem', 'taxi', 'fuel', 'petrol', 'gas', 'parking', 'اوبر', 'كريم', 'بنزين'] },
  { root: /dining|fun|مطاع|ترفي/, words: ['restaurant', 'lunch', 'dinner', 'coffee', 'cafe', 'latte', 'starbucks', 'talabat', 'cinema', 'قهوة', 'مطعم', 'غداء', 'طلبات'] },
  { root: /personal|flex|شخص/, words: ['clothes', 'shoes', 'amazon', 'noon', 'pharmacy', 'gift', 'صيدلية', 'ملابس', 'هدية', 'نون'] },
];

export function parseQuickAdd(raw: string, envs: Envelope[]) {
  const text = raw.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d))).replace(/٫/g, '.');
  const m = text.match(/\d[\d,]*(?:\.\d+)?/);
  const amount = m ? parseFloat(m[0].replace(/,/g, '')) : null;
  const lower = text.toLowerCase();

  let envelopeId: string | null = null;
  for (const tag of TAGS) {
    if (tag.words.some((w) => lower.includes(w))) {
      const hit = envs.find((e) => tag.root.test(`${e.name} ${e.nameAr ?? ''}`.toLowerCase()));
      if (hit) {
        envelopeId = hit.id;
        break;
      }
    }
  }
  let note = text
    .replace(/\d[\d,]*(?:\.\d+)?/, ' ')
    .replace(/\b(egp|aed|sar|qar|kwd|usd|eur|gbp|spent|paid|for|on|at)\b|جنيه|درهم|ريال|صرفت|على/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (note) note = note.charAt(0).toUpperCase() + note.slice(1);
  return { amount, envelopeId, note };
}

export function matchEnvelopeForMerchant(merchant: string | undefined, envs: Envelope[]): string | null {
  const key = guessEnvelopeCategory(merchant);
  if (!key) return envs[0]?.id ?? null;
  if (key === 'groceries') return envs[0]?.id ?? null;
  if (key === 'transport') return envs[1]?.id ?? envs[0]?.id ?? null;
  if (key === 'dining' || key === 'coffee' || key === 'fun') return envs[2]?.id ?? envs[0]?.id ?? null;
  return envs[3]?.id ?? envs[0]?.id ?? null;
}

export function expensesToCsv(expenses: Expense[], envelopes: Envelope[], currency: string): string {
  const envMap = new Map(envelopes.map((e) => [e.id, e.name]));
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  return [
    ['Date', 'Bucket', 'Note', 'Amount', 'Currency', 'Mood'].join(','),
    ...expenses.map((e) =>
      [e.date, esc(envMap.get(e.envelopeId) ?? 'Other'), esc(e.note), String(e.amount), currency, e.mood ?? ''].join(','),
    ),
  ].join('\n');
}
