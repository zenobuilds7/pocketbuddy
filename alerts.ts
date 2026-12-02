/**
 * Local-only bank SMS / push alert parser (English & Arabic).
 * Ported and expanded from Aura Budget's original parser.
 * Zero network calls — only structured fields are returned, never storing raw SMS text.
 */
export type AlertKind = 'debit' | 'credit' | 'otp' | 'transfer' | 'other';

export interface ParsedAlert {
  kind: AlertKind;
  amount?: number;
  currency?: string;
  merchant?: string;
  last4?: string;
  balance?: number;
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const CUR: Record<string, string> = {
  egp: 'EGP',
  le: 'EGP',
  'l.e': 'EGP',
  'جنيه': 'EGP',
  'ج.م': 'EGP',
  aed: 'AED',
  'درهم': 'AED',
  sar: 'SAR',
  'ريال': 'SAR',
  qar: 'QAR',
  kwd: 'KWD',
  bhd: 'BHD',
  omr: 'OMR',
  usd: 'USD',
  eur: 'EUR',
  gbp: 'GBP',
};

const CUR_RE = '(?:egp|aed|sar|qar|kwd|bhd|omr|usd|eur|gbp|l\\.e|le|جنيه|ج\\.م|درهم|ريال)';
const NUM_RE = '(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)';

const OTP =
  /\b(otp|one[- ]?time|verification code|security code|passcode|do not share|never share)\b|رمز|كود التحقق|لا تشارك|كلمة المرور/i;
const SELF_TRANSFER =
  /\b(own account|between accounts|self transfer|internal transfer)\b|تحويل بين حساباتك|لحسابك/i;
const FAIL =
  /\b(declined|failed|unsuccessful|rejected|insufficient|not approved|cancelled|canceled)\b|مرفوض|فشل|رفض|لم تتم/i;
const CREDIT =
  /\b(credited|credit of|deposit(?:ed)?|refund(?:ed)?|reversal|reversed|salary|received|cash ?back)\b|تم إيداع|إيداع|استرداد|راتب|تحويل وارد|تم إضافة/i;
const DEBIT =
  /\b(purchase|purchased|spent|debited|debit|withdrawn|withdrawal|paid|payment|charged|pos|transaction|sale)\b|عملية شراء|شراء|خصم|تم خصم|سحب|مدفوعات|عملية/i;
const BALANCE_WORDS = /(balance|bal|avl|available|رصيد)[^\d]{0,14}$/i;

export function normalizeAlertText(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/٫/g, '.')
    .replace(/٬/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractAmounts(text: string) {
  const out: { value: number; currency: string; index: number }[] = [];
  const a = new RegExp(`(${CUR_RE})\\s*${NUM_RE}`, 'gi');
  const b = new RegExp(`${NUM_RE}\\s*(${CUR_RE})`, 'gi');
  let m: RegExpExecArray | null;
  while ((m = a.exec(text))) {
    out.push({
      value: parseFloat(m[2].replace(/,/g, '')),
      currency: CUR[m[1].toLowerCase()] ?? m[1].toUpperCase(),
      index: m.index,
    });
  }
  while ((m = b.exec(text))) {
    out.push({
      value: parseFloat(m[1].replace(/,/g, '')),
      currency: CUR[m[2].toLowerCase()] ?? m[2].toUpperCase(),
      index: m.index,
    });
  }
  return out.sort((x, y) => x.index - y.index);
}

function cleanMerchant(s: string): string | undefined {
  const c = s
    .replace(/[*#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[\s.,;:-]+$/g, '')
    .trim();
  return c.length >= 2 ? c.slice(0, 42) : undefined;
}

export function parseBankAlert(raw: string): ParsedAlert {
  const text = normalizeAlertText(raw);
  if (!text) return { kind: 'other' };
  if (OTP.test(text)) return { kind: 'otp' };
  if (SELF_TRANSFER.test(text)) return { kind: 'transfer' };
  if (FAIL.test(text)) return { kind: 'other' };

  const credit = CREDIT.test(text);
  const debit = DEBIT.test(text);
  if (!credit && !debit) return { kind: 'other' };

  const all = extractAmounts(text);
  let balance: number | undefined;
  let main: (typeof all)[number] | undefined;
  for (const a of all) {
    if (
      BALANCE_WORDS.test(text.slice(Math.max(0, a.index - 18), a.index + 1)) ||
      BALANCE_WORDS.test(text.slice(Math.max(0, a.index - 18), a.index + 4))
    ) {
      balance = balance ?? a.value;
    } else if (!main) {
      main = a;
    }
  }

  const last4 = text.match(
    /(?:card|ending|ending in|acct|account|x{2,}|\*{2,}|بطاقة|المنتهية)[^\d]{0,14}(\d{4})\b/i,
  )?.[1];

  const isCredit =
    (credit && !debit) ||
    (credit &&
      /refund|reversal|credited|deposit|salary|إيداع|استرداد|راتب/i.test(text) &&
      !/purchase|spent|withdraw|شراء|سحب/i.test(text));

  const base: ParsedAlert = {
    kind: isCredit ? 'credit' : 'debit',
    amount: main?.value,
    currency: main?.currency,
    last4,
    balance,
  };
  if (base.kind === 'credit') return base;

  const stop =
    '(?=\\s+(?:on|using|with|via|card|ending|from|dated|ref|avl|available|balance|bal|date|at|by)\\b|\\s+(?:بتاريخ|بالبطاقة|المنتهية|رصيد|بـ)|\\s*[.,;،]|\\s*\\d{1,2}[/-]\\d{1,2}|$)';
  const en = text.match(new RegExp(`\\b(?:at|@)\\s+(.+?)${stop}`, 'i'));
  const ar = text.match(new RegExp(`(?:لدى|في|عند)\\s+(.+?)${stop}`));
  let merchant = cleanMerchant(en?.[1] ?? ar?.[1] ?? '');
  if (!merchant && /\batm\b|صراف/i.test(text)) merchant = 'ATM Withdrawal';
  base.merchant = merchant;
  return base;
}

const MERCHANT_WORDS: [string[], string][] = [
  [['starbucks', 'costa', 'tim hortons', 'cafe', 'café', 'coffee', 'espresso', 'قهوة', 'كافيه', 'ستاربكس'], 'coffee'],
  [['carrefour', 'spinneys', 'hyperone', 'lulu', 'metro market', 'seoudi', 'supermarket', 'grocery', 'كارفور', 'سبينس', 'سوبر ماركت', 'سعودي'], 'groceries'],
  [['uber', 'careem', 'swvl', 'indrive', 'adnoc', 'emarat', 'petrol', 'fuel', 'parking', 'salik', 'كريم', 'اوبر', 'بنزين'], 'transport'],
  [['talabat', 'elmenus', 'mcdonald', 'kfc', 'burger', 'pizza', 'restaurant', 'grill', 'مطعم', 'طلبات'], 'dining'],
  [['zara', 'h&m', 'noon', 'amazon', 'mall', 'nike', 'adidas', 'ikea', 'نون', 'امازون'], 'shopping'],
  [['vox', 'cinema', 'netflix', 'spotify', 'steam', 'playstation', 'shahid', 'سينما'], 'fun'],
  [['gym', 'fitness', 'crossfit', 'yoga', 'جيم'], 'fitness'],
  [['pharmacy', 'life pharm', 'seif', 'el ezaby', 'clinic', 'hospital', 'صيدلية'], 'health'],
];

export function guessEnvelopeCategory(merchant?: string): string | null {
  if (!merchant) return null;
  const m = merchant.toLowerCase();
  for (const [words, key] of MERCHANT_WORDS) {
    if (words.some((w) => m.includes(w))) return key;
  }
  return null;
}

export const SAMPLE_BANK_ALERTS: { label: string; text: string }[] = [
  {
    label: 'CIB Egypt (EN)',
    text: 'Purchase of EGP 1,420.00 at CARREFOUR MAADI using card ending 4821 on 19/11. Avl bal EGP 19,840.',
  },
  {
    label: 'Arabic Bank SMS (AR)',
    text: 'تم خصم مبلغ 265 جنيه عملية شراء لدى ستاربكس سيتي ستارز بالبطاقة المنتهية 9034 رصيد متاح 14,200 جنيه',
  },
  {
    label: 'Emirates NBD (AED)',
    text: 'Your card ending 7712 was charged AED 185 at TALABAT DUBAI. Available balance AED 9,420.',
  },
  {
    label: 'OTP Safety Check',
    text: 'Your one-time verification code (OTP) is 482910. Never share this code with anyone.',
  },
];
