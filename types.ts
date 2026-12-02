export type Language = 'en' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type CurrencyCode = 'EGP' | 'AED' | 'SAR' | 'QAR' | 'KWD' | 'JOD' | 'USD' | 'EUR' | 'GBP';

export type RegionCode = 'EG' | 'AE' | 'SA' | 'QA' | 'KW' | 'JO' | 'US' | 'GB' | 'EU' | 'GLOBAL';

export interface RegionMeta {
  code: RegionCode;
  flag: string;
  name: string;
  nameAr: string;
  defaultCurrency: CurrencyCode;
  sampleBanks: string[];
}

export const REGIONS: RegionMeta[] = [
  { code: 'EG', flag: '🇪🇬', name: 'Egypt', nameAr: 'مصر', defaultCurrency: 'EGP', sampleBanks: ['CIB', 'NBE', 'Banque Misr', 'QNB', 'InstaPay'] },
  { code: 'AE', flag: '🇦🇪', name: 'UAE', nameAr: 'الإمارات', defaultCurrency: 'AED', sampleBanks: ['Emirates NBD', 'ADCB', 'FAB', 'Wio', 'Mashreq'] },
  { code: 'SA', flag: '🇸🇦', name: 'Saudi Arabia', nameAr: 'السعودية', defaultCurrency: 'SAR', sampleBanks: ['Al Rajhi', 'SNB', 'Riyad Bank', 'STC Pay', 'alinma'] },
  { code: 'QA', flag: '🇶🇦', name: 'Qatar', nameAr: 'قطر', defaultCurrency: 'QAR', sampleBanks: ['QNB', 'CBQ', 'QIB', 'Dukhan Bank'] },
  { code: 'KW', flag: '🇰🇼', name: 'Kuwait', nameAr: 'الكويت', defaultCurrency: 'KWD', sampleBanks: ['NBK', 'KFH', 'Boubyan', 'Gulf Bank'] },
  { code: 'JO', flag: '🇯🇴', name: 'Jordan', nameAr: 'الأردن', defaultCurrency: 'JOD', sampleBanks: ['Arab Bank', 'Etihad', 'Housing Bank'] },
  { code: 'US', flag: '🇺🇸', name: 'United States', nameAr: 'الولايات المتحدة', defaultCurrency: 'USD', sampleBanks: ['Chase', 'Amex', 'Capital One', 'Apple Card'] },
  { code: 'GB', flag: '🇬🇧', name: 'United Kingdom', nameAr: 'المملكة المتحدة', defaultCurrency: 'GBP', sampleBanks: ['Monzo', 'Barclays', 'HSBC UK', 'Revolut'] },
  { code: 'EU', flag: '🇪🇺', name: 'Europe', nameAr: 'أوروبا', defaultCurrency: 'EUR', sampleBanks: ['Revolut', 'N26', 'ING', 'Wise'] },
  { code: 'GLOBAL', flag: '🌍', name: 'Other / Global', nameAr: 'عالمي', defaultCurrency: 'USD', sampleBanks: ['Wise', 'Revolut', 'Local Bank'] },
];

export const CURRENCIES: { code: CurrencyCode; name: string; nameAr: string }[] = [
  { code: 'EGP', name: 'Egyptian Pound', nameAr: 'جنيه مصري' },
  { code: 'AED', name: 'UAE Dirham', nameAr: 'درهم إماراتي' },
  { code: 'SAR', name: 'Saudi Riyal', nameAr: 'ريال سعودي' },
  { code: 'QAR', name: 'Qatari Riyal', nameAr: 'ريال قطري' },
  { code: 'KWD', name: 'Kuwaiti Dinar', nameAr: 'دينار كويتي' },
  { code: 'JOD', name: 'Jordanian Dinar', nameAr: 'دينار أردني' },
  { code: 'USD', name: 'US Dollar', nameAr: 'دولار أمريكي' },
  { code: 'EUR', name: 'Euro', nameAr: 'يورو' },
  { code: 'GBP', name: 'British Pound', nameAr: 'جنيه إسترليني' },
];

export type CardKind = 'debit' | 'credit' | 'prepaid';
export type CardFinish = 'pine' | 'slate' | 'sand';

export interface BankCard {
  id: string;
  bankName: string;
  nickname?: string;
  last4: string; // Last 4 digits only — notification matching only, never full card number
  kind: CardKind;
  currency: CurrencyCode;
  region: RegionCode;
  smsAlertsEnabled: boolean;
  monthlyLimit?: number;
  finish: CardFinish;
}

export type PayFrequency = 'daily' | 'weekly' | 'monthly';

export type SideIncomeCategory =
  | 'social_media'
  | 'subscription'
  | 'services'
  | 'ecommerce'
  | 'consulting'
  | 'other';

export interface SideIncomeStream {
  id: string;
  category: SideIncomeCategory;
  label: string;
  amount: number;
  frequency: PayFrequency;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  age: string;
}

export type Mood = 'mindful' | 'routine' | 'impulsive';
export type BillKind = 'fixed' | 'subscription' | 'installment';
export type BillCadence = 'weekly' | 'monthly' | 'quarterly' | 'annual';

export interface BillItem {
  id: string;
  name: string;
  nameAr?: string;
  vibe?: string;
  vibeAr?: string;
  kind: BillKind;
  amount: number;
  cadence: BillCadence;
  dueDay: number;
  paidCycleKey?: string;
  autopay?: boolean;
  installmentsPaid?: number;
  installmentsTotal?: number;
  provider?: string;
}

export type BucketCoverKey =
  | 'living'
  | 'transport'
  | 'dining'
  | 'personal'
  | 'goal_travel'
  | 'goal_studio'
  | 'ecommerce'
  | 'subscription'
  | 'consulting'
  | 'social_media'
  | 'other';

export interface Envelope {
  id: string;
  name: string;
  nameAr?: string;
  subtitle?: string;
  subtitleAr?: string;
  emoji: string;
  coverKey?: BucketCoverKey;
  limit: number;
}

export interface Expense {
  id: string;
  amount: number;
  envelopeId: string;
  note: string;
  date: string; // YYYY-MM-DD
  mood?: Mood;
  merchant?: string;
  cardLast4?: string;
  source?: 'manual' | 'alert';
  ts: number;
}

export type GoalPlanType = 'recurring' | 'installment';
export type GoalCategory = 'emergency' | 'vacation' | 'savings' | 'purchase';

export interface SavingsGoal {
  id: string;
  name: string;
  nameAr?: string;
  emoji: string;
  iconKey?: string;
  category?: GoalCategory;
  targetAmount: number;
  savedAmount: number;
  monthlyContribution: number;
  planType?: GoalPlanType;
  cadence?: PayFrequency;
  recurringAmount?: number;
  autoSave?: boolean;
  installmentsPaid?: number;
  installmentsTotal?: number;
  isEmergency?: boolean;
  note?: string;
}

export type BudgetTemplate = 'balanced' | 'essentials' | 'saver' | 'recommend' | 'custom';

export interface AppState {
  v: 5;
  authenticated?: boolean;
  onboarded: boolean;
  isSampleMode: boolean;
  updatedAt: number;
  language: Language;
  theme: ThemeMode;
  region: RegionCode;
  currency: CurrencyCode;
  profile: UserProfile;
  hasSalary: boolean;
  hasSideIncome: boolean;
  salary: number;
  payFrequency: PayFrequency;
  payday: number;
  paydayWeekday: number;
  sideStreams: SideIncomeStream[];
  cards: BankCard[];
  budgetTemplate: BudgetTemplate;
  savingsReservePct: number;
  bills: BillItem[];
  envelopes: Envelope[];
  expenses: Expense[];
  goals: SavingsGoal[];
}

export type NavTab = 'home' | 'cards' | 'bills' | 'goals' | 'activity' | 'settings';
