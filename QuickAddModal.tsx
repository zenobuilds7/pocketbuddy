import React, { useMemo, useState } from 'react';
import { CreditCard, MessageSquareText, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { BrandLogo } from './BrandLogo';
import { CategoryLogo, resolveBucketKind } from './CategoryLogo';
import { iso, matchEnvelopeForMerchant, parseQuickAdd, startOfDay } from '../lib/engine';
import { parseBankAlert, SAMPLE_BANK_ALERTS } from '../lib/alerts';
import { MOOD_META } from '../lib/i18n';
import type { Mood } from '../types';

const QUICK_BRANDS = ['Carrefour', 'Starbucks', 'Uber', 'Amazon', 'Talabat', 'Netflix'];
const QUICK_AMOUNTS = [50, 150, 300, 500, 1000];

interface QuickAddModalProps {
  open: boolean;
  presetEnvelopeId?: string;
  initialTab?: 'spend' | 'alert';
  onClose: () => void;
}

export function QuickAddModal({ open, presetEnvelopeId, initialTab = 'spend', onClose }: QuickAddModalProps) {
  const { state, budget, money, t2, addExpense } = useApp();
  const [tab, setTab] = useState<'spend' | 'alert'>(initialTab);
  const [rawText, setRawText] = useState('');
  const [manualEnvId, setManualEnvId] = useState<string | undefined>(presetEnvelopeId);
  const [cardLast4, setCardLast4] = useState<string>('');
  const [mood, setMood] = useState<Mood | undefined>(undefined);
  const [dateChoice, setDateChoice] = useState<'today' | 'yesterday' | 'custom'>('today');
  const [customDate, setCustomDate] = useState(() => iso(startOfDay(new Date())));
  const [alertText, setAlertText] = useState('');

  const parsed = useMemo(() => parseQuickAdd(rawText, state.envelopes), [rawText, state.envelopes]);
  const envId = manualEnvId ?? parsed.envelopeId ?? state.envelopes[0]?.id;
  const activeEnv = budget.envelopes.find((e) => e.id === envId);
  const amount = parsed.amount ?? 0;

  const parsedAlert = useMemo(() => parseBankAlert(alertText), [alertText]);
  const alertEnvId = useMemo(
    () => matchEnvelopeForMerchant(parsedAlert.merchant, state.envelopes) ?? state.envelopes[0]?.id,
    [parsedAlert.merchant, state.envelopes],
  );

  if (!open) return null;

  const afterToday = budget.safeToSpend - amount;
  const afterBucket = activeEnv ? activeEnv.left - amount : 0;
  const localName = (e: { name: string; nameAr?: string }) =>
    state.language === 'ar' && e.nameAr ? e.nameAr : e.name;

  const resolveExpenseDate = () => {
    const today = startOfDay(new Date());
    if (dateChoice === 'yesterday') {
      return iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1));
    }
    if (dateChoice === 'custom' && customDate) return customDate;
    return iso(today);
  };

  const setQuickAmount = (val: number) => {
    const textOnly = rawText.replace(/\d+(?:\.\d+)?/g, '').trim();
    setRawText(textOnly ? `${textOnly} ${val}` : String(val));
  };

  const submitQuick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!(amount > 0) || !activeEnv) return;
    addExpense({
      amount,
      envelopeId: activeEnv.id,
      note: parsed.note || localName(activeEnv),
      merchant: parsed.note || undefined,
      cardLast4: cardLast4 || undefined,
      mood,
      date: resolveExpenseDate(),
      source: 'manual',
    });
    setRawText('');
    onClose();
  };

  const submitAlert = () => {
    if (parsedAlert.kind !== 'debit' || !parsedAlert.amount || !alertEnvId) return;
    addExpense({
      amount: parsedAlert.amount,
      envelopeId: alertEnvId,
      note: parsedAlert.merchant ?? 'Card Purchase',
      merchant: parsedAlert.merchant,
      cardLast4: parsedAlert.last4,
      mood: 'routine',
      date: iso(startOfDay(new Date())),
      source: 'alert',
    });
    setAlertText('');
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{t2('Quick Spend & Check', 'تسجيل وفحص سريع')}</h2>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
              {t2('See instant impact on your safe daily limit before saving.', 'شاهد التأثير الفوري على حدك اليومي قبل الحفظ.')}
            </div>
          </div>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="grid-2" style={{ gap: 6, marginBottom: 16 }}>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'spend' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('spend')}
          >
            <Sparkles size={14} /> {t2('Quick Log', 'تسجيل سريع')}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'alert' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('alert')}
          >
            <MessageSquareText size={14} /> {t2('Bank SMS', 'رسالة بنكية')}
          </button>
        </div>

        {tab === 'spend' ? (
          <form onSubmit={submitQuick} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <BrandLogo name={parsed.note || 'Spend'} size={44} radius={13} />
              <input
                autoFocus
                className="input"
                style={{ flex: 1, height: 48, fontSize: 15.5, fontWeight: 650 }}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={t2('e.g. Starbucks 150 or Uber 220', 'مثال: ستاربكس 150 أو أوبر 220')}
              />
            </div>

            {/* 1-Tap Quick Amounts */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div className="chip-group">
                {QUICK_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    className={`chip num ${amount === val ? 'active' : ''}`}
                    style={{ fontSize: 11.5, padding: '4px 10px', fontWeight: 700 }}
                    onClick={() => setQuickAmount(val)}
                  >
                    {val.toLocaleString()}
                  </button>
                ))}
              </div>
              <div className="chip-group">
                {QUICK_BRANDS.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    className="chip"
                    style={{ fontSize: 11, padding: '3px 9px' }}
                    onClick={() => setRawText((prev) => `${brand} ${prev.replace(/[^\d.]/g, '')}`.trim() + ' ')}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>

            {/* Instant "Can I Afford This?" Impact Check */}
            {amount > 0 && (
              <div
                style={{
                  padding: '10px 13px',
                  borderRadius: 14,
                  background: afterToday >= 0 ? 'var(--positive-soft)' : 'var(--amber-soft)',
                  color: afterToday >= 0 ? 'var(--positive)' : 'var(--amber)',
                  fontSize: 12.5,
                  fontWeight: 700,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
                className="num"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <ShieldCheck size={15} />
                  <span>
                    {afterToday >= 0
                      ? `${t2('Safe purchase — leaves', 'مريح — يتبقى')} ${money(afterToday)} ${t2('today', 'اليوم')}`
                      : `${t2('Above today by', 'يتجاوز حد اليوم بـ')} ${money(-afterToday)}`}
                  </span>
                </div>
                {activeEnv && (
                  <div style={{ fontSize: 11.5, opacity: 0.88, paddingInlineStart: 22 }}>
                    {localName(activeEnv)}: {afterBucket >= 0 ? `${money(afterBucket)} ${t2('left in bucket', 'متبقٍ في الفئة')}` : `${t2('Over bucket by', 'تجاوز الفئة بـ')} ${money(-afterBucket)}`}
                  </div>
                )}
              </div>
            )}

            <div className="field">
              <span className="field-label">{t2('Spending Bucket', 'فئة الصرف')}</span>
              <div className="chip-group">
                {state.envelopes.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    className={`chip ${envId === e.id ? 'active' : ''}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    onClick={() => setManualEnvId(e.id)}
                  >
                    <CategoryLogo kind={resolveBucketKind(e.id, e.coverKey)} size={17} framed={false} />
                    <span>{localName(e)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 1-Tap Date Selector (Today / Yesterday / Pick Date) */}
            <div className="field">
              <span className="field-label">{t2('When', 'التاريخ')}</span>
              <div className="chip-group" style={{ alignItems: 'center' }}>
                <button type="button" className={`chip ${dateChoice === 'today' ? 'active' : ''}`} style={{ fontSize: 11.5, padding: '4px 10px' }} onClick={() => setDateChoice('today')}>
                  {t2('Today', 'اليوم')}
                </button>
                <button type="button" className={`chip ${dateChoice === 'yesterday' ? 'active' : ''}`} style={{ fontSize: 11.5, padding: '4px 10px' }} onClick={() => setDateChoice('yesterday')}>
                  {t2('Yesterday', 'أمس')}
                </button>
                <button type="button" className={`chip ${dateChoice === 'custom' ? 'active' : ''}`} style={{ fontSize: 11.5, padding: '4px 10px' }} onClick={() => setDateChoice('custom')}>
                  {t2('Pick Date', 'تاريخ آخر')}
                </button>
                {dateChoice === 'custom' && (
                  <input type="date" className="input num" style={{ height: 32, width: 145, fontSize: 12, padding: '0 8px' }} value={customDate} onChange={(e) => setCustomDate(e.target.value)} />
                )}
              </div>
            </div>

            {state.cards.length > 0 && (
              <div className="field">
                <span className="field-label">{t2('Paid With (optional)', 'طريقة الدفع (اختياري)')}</span>
                <div className="chip-group">
                  <button
                    type="button"
                    className={`chip ${cardLast4 === '' ? 'active' : ''}`}
                    style={{ fontSize: 11.5, padding: '4px 10px' }}
                    onClick={() => setCardLast4('')}
                  >
                    {t2('Cash / Any', 'نقدي / عام')}
                  </button>
                  {state.cards.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`chip ${cardLast4 === c.last4 ? 'active' : ''}`}
                      style={{ fontSize: 11.5, padding: '4px 10px', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                      onClick={() => setCardLast4(c.last4)}
                    >
                      <CreditCard size={12} />
                      <span>{c.bankName} ••{c.last4}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="field">
              <span className="field-label">{t2('Mood (optional)', 'قرار الشراء (اختياري)')}</span>
              <div className="chip-group">
                {(['mindful', 'routine', 'impulsive'] as Mood[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`chip ${mood === m ? 'active' : ''}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    onClick={() => setMood(mood === m ? undefined : m)}
                  >
                    <CategoryLogo kind={m} size={17} framed={false} />
                    <span>{state.language === 'ar' ? MOOD_META[m].ar : MOOD_META[m].en}</span>
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 4 }} disabled={!(amount > 0)}>
              {t2('Save Expense', 'حفظ المصروف')}
            </button>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: '9px 12px', borderRadius: 12, background: 'var(--brand-soft)', fontSize: 11.5, lineHeight: 1.45, color: 'var(--ink-secondary)' }}>
              <strong style={{ color: 'var(--brand)' }}>🔒 {t2('SMS-Only & Encrypted:', 'رسائل فقط ومشفّر:')}</strong>{' '}
              {t2("We don't access your bank account — we only read the message you paste here and automatically skip OTPs & self-transfers.", 'لا نصل إلى حسابك البنكي — نقرأ الرسالة التي تلصقها هنا فقط ونتجاهل رموز OTP والتحويلات الداخلية تلقائياً.')}
            </div>
            <textarea
              className="textarea"
              value={alertText}
              onChange={(e) => setAlertText(e.target.value)}
              placeholder={t2('Paste any bank card SMS (EN or AR)...', 'الصق رسالة خصم البطاقة البنكية...')}
            />
            <div className="chip-group">
              {SAMPLE_BANK_ALERTS.map((s) => (
                <button key={s.label} type="button" className="chip" style={{ fontSize: 11.5 }} onClick={() => setAlertText(s.text)}>
                  {s.label}
                </button>
              ))}
            </div>
            {parsedAlert.kind === 'otp' && (
              <div className="badge badge-amber" style={{ padding: '8px 12px' }}>
                🛡️ {t2('OTP code detected & ignored safely.', 'تم تجاهل رمز التحقق OTP لأمانك.')}
              </div>
            )}
            {parsedAlert.kind === 'transfer' && (
              <div className="badge badge-brand" style={{ padding: '8px 12px' }}>
                ✓ {t2('Internal self-transfer detected & skipped so spending is never double-counted.', 'تم تجاهل التحويل بين حساباتك حتى لا يُحتسب كمصروف مزدوج.')}
              </div>
            )}
            {parsedAlert.kind === 'debit' && (() => {
              const matchedCard = parsedAlert.last4
                ? state.cards.find((c) => c.last4 === parsedAlert.last4)
                : undefined;
              return (
                <div style={{ padding: 14, borderRadius: 14, background: 'var(--surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <BrandLogo name={parsedAlert.merchant ?? 'Card Purchase'} size={38} radius={11} />
                    <div>
                      <strong style={{ fontSize: 14 }}>{parsedAlert.merchant ?? 'Card Purchase'}</strong>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                        {matchedCard
                          ? `💳 ${matchedCard.bankName} •••• ${matchedCard.last4} (${t2('Matched', 'مطابقة')})`
                          : parsedAlert.last4
                            ? `•••• ${parsedAlert.last4}`
                            : 'Debit'}
                      </div>
                    </div>
                  </div>
                  <strong className="num" style={{ fontSize: 18 }}>{money(parsedAlert.amount ?? 0)}</strong>
                </div>
              );
            })()}
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={parsedAlert.kind !== 'debit'}
              onClick={submitAlert}
            >
              {t2('Log Parsed Expense', 'تسجيل العملية')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
