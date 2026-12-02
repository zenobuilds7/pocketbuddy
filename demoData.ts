import type { AppState } from '../types';
import { addDays, iso, startOfDay } from './engine';

export function createDemoState(now: Date = new Date(), onboarded = false): AppState {
  const today = startOfDay(now);
  const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const isoOff = (n: number) => iso(addDays(today, n));
  const dayOf = (n: number) => addDays(today, n).getDate();

  return {
    v: 5,
    onboarded,
    isSampleMode: true,
    updatedAt: Date.now(),
    language: 'en',
    theme: 'light',
    region: 'EG',
    currency: 'EGP',
    profile: {
      name: 'Karim',
      email: 'karim@pocketbuddy.app',
      phone: '+20 100 555 0192',
      age: '28',
    },
    hasSalary: true,
    hasSideIncome: true,
    salary: 38000,
    payFrequency: 'monthly',
    payday: Math.min(28, Math.max(1, addDays(today, -14).getDate())),
    paydayWeekday: 0,
    sideStreams: [
      { id: 's1', category: 'social_media', label: 'Brand Reels & Content', amount: 4500, frequency: 'monthly' },
      { id: 's2', category: 'services', label: 'Design Consulting', amount: 1200, frequency: 'weekly' },
    ],
    cards: [
      {
        id: 'card-1',
        bankName: 'CIB',
        nickname: 'Daily Salary Debit',
        last4: '4821',
        kind: 'debit',
        currency: 'EGP',
        region: 'EG',
        smsAlertsEnabled: true,
        monthlyLimit: 18000,
        finish: 'pine',
      },
      {
        id: 'card-2',
        bankName: 'NBE',
        nickname: 'Travel & Online',
        last4: '9034',
        kind: 'credit',
        currency: 'EGP',
        region: 'EG',
        smsAlertsEnabled: true,
        monthlyLimit: 8000,
        finish: 'sand',
      },
    ],
    budgetTemplate: 'balanced',
    savingsReservePct: 20,
    bills: [
      { id: 'b1', name: 'Apartment Rent', nameAr: 'إيجار الشقة', vibe: 'Roof Over Head', vibeAr: 'سقف وأمان', kind: 'fixed', amount: 8500, cadence: 'monthly', dueDay: dayOf(-8), paidCycleKey: monthKey, provider: 'InstaPay' },
      { id: 'b2', name: 'WE Home Fiber', nameAr: 'إنترنت WE فايبر', vibe: 'Wi-Fi Lifeline', vibeAr: 'شريان الإنترنت', kind: 'fixed', amount: 640, cadence: 'monthly', dueDay: dayOf(3), autopay: true, provider: 'WE Telecom' },
      { id: 'b2m', name: 'Vodafone Mobile', nameAr: 'فاتورة فودافون', vibe: 'Always Online', vibeAr: 'متصل دائماً', kind: 'fixed', amount: 290, cadence: 'monthly', dueDay: dayOf(5), autopay: true, provider: 'Vodafone' },
      { id: 'b3', name: 'Netflix Standard', nameAr: 'نتفلكس', vibe: 'Lazy Binge', vibeAr: 'سهرة مسلسلات', kind: 'subscription', amount: 240, cadence: 'monthly', dueDay: dayOf(4), autopay: true, provider: 'Visa ••4821' },
      { id: 'b4', name: 'Spotify Premium', nameAr: 'سبوتيفاي', vibe: 'Daily Grooves', vibeAr: 'مودك اليومي', kind: 'subscription', amount: 110, cadence: 'monthly', dueDay: dayOf(5), autopay: true, provider: 'Visa ••4821' },
      { id: 'b5', name: 'YouTube Premium', nameAr: 'يوتيوب بريميوم', vibe: 'Ad-Free Rabbit Holes', vibeAr: 'مشاهدة بدون إعلانات', kind: 'subscription', amount: 120, cadence: 'monthly', dueDay: dayOf(6), autopay: true, provider: 'Visa ••4821' },
      { id: 'b6', name: 'Amazon Prime', nameAr: 'أمازون برايم', vibe: 'Next-Day Magic', vibeAr: 'توصيل سريع', kind: 'subscription', amount: 95, cadence: 'monthly', dueDay: dayOf(8), autopay: true, provider: 'Visa ••4821' },
      { id: 'b7', name: 'MacBook Air (ValU 0%)', nameAr: 'قسط ماك بوك (فاليو)', vibe: 'Desk Upgrade', vibeAr: 'تطوير مكتبك', kind: 'installment', amount: 2400, cadence: 'monthly', dueDay: dayOf(2), installmentsPaid: 7, installmentsTotal: 12, provider: 'ValU 0%' },
    ],
    envelopes: [
      { id: 'c-living', name: 'Daily Pantry', nameAr: 'البيت والمونة', subtitle: 'Groceries, fresh runs & staples', subtitleAr: 'سوبرماركت ومقاضي البيت', emoji: '🛒', coverKey: 'living', limit: 11000 },
      { id: 'c-move', name: 'On the Move', nameAr: 'في الطريق', subtitle: 'Rides, fuel & getting places', subtitleAr: 'أوبر، بنزين وتنقلاتك', emoji: '🚗', coverKey: 'transport', limit: 4900 },
      { id: 'c-fun', name: 'Sips & Bites', nameAr: 'قهوة ولقمة', subtitle: 'Coffee runs, cravings & dinners', subtitleAr: 'قهوة، مطاعم وخروجات', emoji: '☕', coverKey: 'dining', limit: 4900 },
      { id: 'c-self', name: 'Treat Yourself', nameAr: 'دلع نفسك', subtitle: 'Mood buys, self-care & wildcards', subtitleAr: 'مشترياتك الخاصة ورفاهياتك', emoji: '✨', coverKey: 'personal', limit: 3700 },
    ],
    goals: [
      { id: 'g1', name: 'Emergency Safety Net', nameAr: 'احتياطي الطوارئ', emoji: '🛡️', iconKey: 'goal_emergency', category: 'emergency', targetAmount: 85000, savedAmount: 48000, monthlyContribution: 5500, planType: 'recurring', cadence: 'monthly', recurringAmount: 5500, autoSave: true, isEmergency: true, note: 'Peace-of-mind cushion · 4+ mo bills' },
      { id: 'g2', name: 'Summer Coast Getaway', nameAr: 'إجازة الصيف', emoji: '✈️', iconKey: 'goal_travel', category: 'vacation', targetAmount: 35000, savedAmount: 19500, monthlyContribution: 2600, planType: 'recurring', cadence: 'weekly', recurringAmount: 600, autoSave: true, note: 'Sun, salt & zero card debt' },
      { id: 'g3', name: 'Nordic Home Studio', nameAr: 'مكتب العمل المنزلي', emoji: '🖥️', iconKey: 'goal_studio', category: 'purchase', targetAmount: 24000, savedAmount: 12000, monthlyContribution: 4000, planType: 'installment', cadence: 'monthly', recurringAmount: 4000, installmentsPaid: 3, installmentsTotal: 6, autoSave: false, note: '6 easy installments · dream desk' },
    ],
    expenses: [
      { id: 'x1', amount: 1680, envelopeId: 'c-living', note: 'Carrefour Maadi', merchant: 'Carrefour', cardLast4: '4821', date: isoOff(-3), mood: 'mindful', source: 'alert', ts: Date.now() - 3 * 86400000 },
      { id: 'x2', amount: 680, envelopeId: 'c-move', note: 'Uber Airport Trip', merchant: 'Uber', cardLast4: '4821', date: isoOff(-2), mood: 'routine', ts: Date.now() - 2 * 86400000 },
      { id: 'x3', amount: 950, envelopeId: 'c-self', note: 'Amazon Order', merchant: 'Amazon', cardLast4: '9034', date: isoOff(-1), mood: 'mindful', source: 'alert', ts: Date.now() - 86400000 },
      { id: 'x4', amount: 340, envelopeId: 'c-fun', note: 'Starbucks & Talabat', merchant: 'Starbucks', cardLast4: '4821', date: isoOff(0), mood: 'routine', ts: Date.now() - 3600000 },
    ],
  };
}
