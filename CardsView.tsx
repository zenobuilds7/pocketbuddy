import React, { useState } from 'react';
import { Bell, BellOff, CreditCard, Lock, MessageSquareText, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { BrandLogo, CardNetworkBadge } from '../components/BrandLogo';
import {
  CURRENCIES,
  REGIONS,
  type CardFinish,
  type CardKind,
  type CurrencyCode,
  type RegionCode,
} from '../types';

interface CardsViewProps {
  onOpenSmsParser: () => void;
}

const FINISH_BG: Record<CardFinish, string> = {
  pine: 'radial-gradient(125% 145% at 96% 0%, #198169 0%, #0d5041 55%, #083329 100%)',
  slate: 'radial-gradient(125% 145% at 96% 0%, #2a3a35 0%, #16211e 55%, #0b1210 100%)',
  sand: 'radial-gradient(125% 145% at 96% 0%, #9b7333 0%, #634920 55%, #372811 100%)',
};

export function CardsView({ onOpenSmsParser }: CardsViewProps) {
  const { state, money, t2, setRegion, setCurrency, saveCard, toggleCardSms, deleteCard } = useApp();
  const isAr = state.language === 'ar';

  const [modalOpen, setModalOpen] = useState(false);
  const [bankName, setBankName] = useState('');
  const [nickname, setNickname] = useState('');
  const [last4, setLast4] = useState('');
  const [kind, setKind] = useState<CardKind>('debit');
  const [cardRegion, setCardRegion] = useState<RegionCode>(state.region);
  const [cardCurrency, setCardCurrency] = useState<CurrencyCode>(state.currency);
  const [monthlyLimit, setMonthlyLimit] = useState('');
  const [finish, setFinish] = useState<CardFinish>('pine');
  const [smsOn, setSmsOn] = useState(true);

  const activeRegionMeta = REGIONS.find((r) => r.code === state.region) ?? REGIONS[0];
  const modalRegionMeta = REGIONS.find((r) => r.code === cardRegion) ?? REGIONS[0];

  const openModal = () => {
    setBankName('');
    setNickname('');
    setLast4('');
    setKind('debit');
    setCardRegion(state.region);
    setCardCurrency(state.currency);
    setMonthlyLimit('');
    setFinish('pine');
    setSmsOn(true);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = last4.replace(/\D/g, '').slice(-4);
    if (!bankName.trim() || digits.length !== 4) return;
    saveCard({
      bankName: bankName.trim(),
      nickname: nickname.trim() || undefined,
      last4: digits,
      kind,
      region: cardRegion,
      currency: cardCurrency,
      smsAlertsEnabled: smsOn,
      monthlyLimit: parseFloat(monthlyLimit) || undefined,
      finish,
    });
    setModalOpen(false);
  };

  const spentByLast4 = (digits: string) =>
    state.expenses
      .filter((e) => e.cardLast4 === digits)
      .reduce((sum, e) => sum + e.amount, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div className="eyebrow">{t2('SMS Notification-Only', 'إشعارات الرسائل البنكية فقط')}</div>
          <h1 className="page-title">{t2('Bank Cards & Region', 'البطاقات والمنطقة')}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenSmsParser}>
            <MessageSquareText size={14} /> {t2('Parse SMS', 'قراءة رسالة')}
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={openModal}>
            <Plus size={14} /> {t2('Add SMS Card', 'إضافة بطاقة')}
          </button>
        </div>
      </div>

      {/* Encrypted Zero-Bank-Access Security Pledge */}
      <div
        className="card"
        style={{
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          background: 'var(--brand-soft)',
          borderColor: 'var(--border-strong)',
          fontSize: 12.5,
          lineHeight: 1.55,
        }}
      >
        <Lock size={17} color="var(--brand)" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ color: 'var(--brand)', display: 'block', marginBottom: 2 }}>
            {t2('AES-256 Encrypted · Stored Safely in Your Database Only', 'مشفّر بـ AES-256 · محفوظ بأمان داخل قاعدة البيانات فقط')}
          </strong>
          <span>
            {t2(
              "We don't access anything related to your bank account or any related information. PocketBuddy only catches the SMS or bank alert messages you choose to parse using the last 4 digits — OTP codes & self-transfers are automatically ignored.",
              'نحن لا نصل إلى أي شيء يخص حسابك البنكي أو بياناتك المصرفية. بوكيت بادي يلتقط رسائل وإشعارات البنك فقط عبر آخر 4 أرقام — ويتجاهل رموز OTP والتحويلات الداخلية تلقائياً.',
            )}
          </span>
        </div>
      </div>

      {/* Region & Currency Quick Selector */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span className="eyebrow">{t2('Region & Default Currency', 'المنطقة والعملة الأساسية')}</span>
          <span className="badge badge-brand">
            {activeRegionMeta.flag} {isAr ? activeRegionMeta.nameAr : activeRegionMeta.name} · {state.currency}
          </span>
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label">{t2('Region / Country', 'المنطقة / الدولة')}</label>
            <select
              className="select"
              value={state.region}
              onChange={(e) => setRegion(e.target.value as RegionCode, true)}
            >
              {REGIONS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.flag} {isAr ? r.nameAr : r.name} ({r.defaultCurrency})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label">{t2('Currency Override', 'تخصيص العملة')}</label>
            <select
              className="select mono"
              value={state.currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {isAr ? c.nameAr : c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Sculpted SMS Bank Cards Grid */}
      {state.cards.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--ink-muted)' }}>
          <CreditCard size={28} color="var(--brand)" style={{ marginBottom: 8 }} />
          <div>{t2('No SMS cards added yet. Add your card’s last 4 digits to auto-match bank alerts.', 'لم تضف أي بطاقة بعد. أضف آخر 4 أرقام لمطابقة إشعارات البنك.')}</div>
        </div>
      ) : (
        <div className="grid-2">
          {state.cards.map((card) => {
            const spent = spentByLast4(card.last4);
            const pct = card.monthlyLimit ? Math.min(100, Math.round((spent / card.monthlyLimit) * 100)) : 0;
            const rMeta = REGIONS.find((r) => r.code === card.region);

            return (
              <article
                key={card.id}
                style={{
                  background: FINISH_BG[card.finish],
                  color: '#ffffff',
                  borderRadius: 24,
                  padding: 22,
                  border: '1px solid rgba(255,255,255,0.16)',
                  boxShadow: 'var(--shadow-hero)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 18,
                  position: 'relative',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <BrandLogo name={card.bankName} size={38} radius={11} />
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.78 }}>
                        {rMeta?.flag} {card.bankName} · {card.kind}
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 800, marginTop: 1 }}>
                        {card.nickname || card.bankName}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => toggleCardSms(card.id)}
                      title={t2('Toggle SMS notifications', 'تبديل إشعارات الرسائل')}
                      style={{
                        border: '1px solid rgba(255,255,255,0.2)',
                        background: card.smsAlertsEnabled ? 'rgba(124,230,199,0.2)' : 'rgba(255,255,255,0.08)',
                        color: card.smsAlertsEnabled ? '#7ce6c7' : 'rgba(255,255,255,0.65)',
                        borderRadius: 999,
                        padding: '4px 10px',
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      {card.smsAlertsEnabled ? <Bell size={12} /> : <BellOff size={12} />}
                      <span>{card.smsAlertsEnabled ? t2('SMS On', 'إشعارات نشطة') : t2('Paused', 'متوقفة')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCard(card.id)}
                      aria-label={t2('Delete card', 'حذف البطاقة')}
                      style={{
                        border: '1px solid rgba(255,255,255,0.16)',
                        background: 'rgba(255,255,255,0.08)',
                        color: 'rgba(255,255,255,0.75)',
                        borderRadius: 10,
                        width: 28,
                        height: 28,
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div className="mono" style={{ fontSize: 18, fontWeight: 700, letterSpacing: '0.14em' }}>
                    •••• •••• •••• {card.last4}
                  </div>
                  <CardNetworkBadge kind={card.kind} />
                </div>

                <div>
                  <div className="num" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, opacity: 0.85, marginBottom: 6 }}>
                    <span>{t2('Tracked via SMS', 'المسجل من الإشعارات')}: <strong>{card.currency} {Math.round(spent).toLocaleString()}</strong></span>
                    {card.monthlyLimit ? <span>{pct}%</span> : <span>{card.currency}</span>}
                  </div>
                  {card.monthlyLimit ? (
                    <div style={{ height: 5, borderRadius: 99, background: 'rgba(255,255,255,0.15)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: '#7ce6c7', borderRadius: 99 }} />
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add SMS Card Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)} role="dialog" aria-modal="true">
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                {t2('Add Bank Card (SMS Only)', 'إضافة بطاقة (إشعارات فقط)')}
              </h2>
              <button type="button" className="btn-icon" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="field-label">{t2('Card Region', 'المنطقة')}</label>
                <select
                  className="select"
                  value={cardRegion}
                  onChange={(e) => {
                    const r = e.target.value as RegionCode;
                    setCardRegion(r);
                    const found = REGIONS.find((x) => x.code === r);
                    if (found) setCardCurrency(found.defaultCurrency);
                  }}
                >
                  {REGIONS.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.flag} {isAr ? r.nameAr : r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field-label">{t2('Card Currency', 'عملة البطاقة')}</label>
                <select className="select mono" value={cardCurrency} onChange={(e) => setCardCurrency(e.target.value as CurrencyCode)}>
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.code}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label className="field-label">{t2('Bank Name', 'اسم البنك')}</label>
              <input
                required
                className="input"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder={modalRegionMeta.sampleBanks.slice(0, 3).join(', ')}
              />
              <div className="chip-group" style={{ marginTop: 4 }}>
                {modalRegionMeta.sampleBanks.map((b) => (
                  <button
                    key={b}
                    type="button"
                    className={`chip ${bankName === b ? 'active' : ''}`}
                    style={{ padding: '4px 10px', fontSize: 11.5 }}
                    onClick={() => setBankName(b)}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="field-label">{t2('Last 4 Digits Only *', 'آخر 4 أرقام فقط *')}</label>
                <input
                  required
                  className="input mono"
                  maxLength={4}
                  value={last4}
                  onChange={(e) => setLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="4821"
                />
              </div>
              <div className="field">
                <label className="field-label">{t2('Card Type', 'نوع البطاقة')}</label>
                <select className="select" value={kind} onChange={(e) => setKind(e.target.value as CardKind)}>
                  <option value="debit">{t2('Debit', 'خصم مباشر')}</option>
                  <option value="credit">{t2('Credit', 'ائتمان')}</option>
                  <option value="prepaid">{t2('Prepaid', 'مسبقة الدفع')}</option>
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="field-label">{t2('Label (optional)', 'وصف البطاقة (اختياري)')}</label>
                <input className="input" value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder={t2('e.g. Salary Card', 'مثال: بطاقة الراتب')} />
              </div>
              <div className="field">
                <label className="field-label">{t2('Monthly Cap (optional)', 'حد شهري (اختياري)')}</label>
                <input type="number" min="0" className="input num" value={monthlyLimit} onChange={(e) => setMonthlyLimit(e.target.value)} placeholder={money(10000, { code: false })} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div className="chip-group">
                {(['pine', 'slate', 'sand'] as CardFinish[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`chip ${finish === f ? 'active' : ''}`}
                    style={{ padding: '5px 11px', fontSize: 11.5 }}
                    onClick={() => setFinish(f)}
                  >
                    {f === 'pine' ? '🌲 Pine' : f === 'slate' ? '🪨 Slate' : '✨ Sand'}
                  </button>
                ))}
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 700 }}>
                <input type="checkbox" checked={smsOn} onChange={(e) => setSmsOn(e.target.checked)} />
                <span>{t2('SMS Alerts On', 'تفعيل إشعارات SMS')}</span>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 4 }}
              disabled={!bankName.trim() || last4.replace(/\D/g, '').length !== 4}
            >
              {t2('Save Notification-Only Card', 'حفظ البطاقة')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
