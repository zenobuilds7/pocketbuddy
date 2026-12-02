import React, { useState } from 'react';
import { CalendarClock, Check, Pencil, Plus, RefreshCw, Sparkles, Trash2, X } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { BrandLogo } from '../components/BrandLogo';
import { BILL_KIND_META, CADENCE_META, formatShortDate } from '../lib/i18n';
import { monthlyEquivalent } from '../lib/engine';
import type { BillCadence, BillItem, BillKind } from '../types';

const POPULAR_BRANDS: { name: string; vibe: string; kind: BillKind; cadence: BillCadence; amount: number }[] = [
  { name: 'Netflix', vibe: 'Lazy Binge', kind: 'subscription', cadence: 'monthly', amount: 240 },
  { name: 'Spotify', vibe: 'Daily Grooves', kind: 'subscription', cadence: 'monthly', amount: 110 },
  { name: 'YouTube Premium', vibe: 'Ad-Free Rabbit Holes', kind: 'subscription', cadence: 'monthly', amount: 120 },
  { name: 'Amazon Prime', vibe: 'Next-Day Magic', kind: 'subscription', cadence: 'monthly', amount: 95 },
  { name: 'Apple One', vibe: 'Cloud & Tunes', kind: 'subscription', cadence: 'monthly', amount: 220 },
  { name: 'Shahid', vibe: 'Evening Drama', kind: 'subscription', cadence: 'monthly', amount: 150 },
  { name: 'ChatGPT', vibe: 'Brain Boost', kind: 'subscription', cadence: 'monthly', amount: 980 },
  { name: 'Vodafone Mobile', vibe: 'Always Online', kind: 'fixed', cadence: 'monthly', amount: 290 },
  { name: 'WE Fiber', vibe: 'Wi-Fi Lifeline', kind: 'fixed', cadence: 'monthly', amount: 640 },
  { name: 'Gym Membership', vibe: 'Sweat Club', kind: 'fixed', cadence: 'monthly', amount: 1200 },
  { name: 'ValU Plan', vibe: 'Split Smart 0%', kind: 'installment', cadence: 'monthly', amount: 1500 },
];

type FilterTab = 'all' | BillKind;

export function BillsView() {
  const { state, bills, money, t2, toggleBillPaid, saveBill, deleteBill, advanceInstallment } = useApp();
  const isAr = state.language === 'ar';
  const [filter, setFilter] = useState<FilterTab>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [vibe, setVibe] = useState('');
  const [kind, setKind] = useState<BillKind>('subscription');
  const [cadence, setCadence] = useState<BillCadence>('monthly');
  const [amount, setAmount] = useState('');
  const [dueDay, setDueDay] = useState('5');
  const [autopay, setAutopay] = useState(true);
  const [instPaid, setInstPaid] = useState('0');
  const [instTotal, setInstTotal] = useState('12');

  const localName = (b: { name: string; nameAr?: string }) => (isAr && b.nameAr ? b.nameAr : b.name);

  const openNew = (presetKind?: BillKind) => {
    const k = presetKind ?? (filter === 'all' ? 'subscription' : filter);
    setEditingId(undefined);
    setName('');
    setVibe('');
    setKind(k);
    setCadence('monthly');
    setAmount('');
    setDueDay('5');
    setAutopay(k !== 'installment');
    setInstPaid('0');
    setInstTotal('12');
    setModalOpen(true);
  };

  const openEdit = (bill: BillItem) => {
    setEditingId(bill.id);
    setName(isAr && bill.nameAr ? bill.nameAr : bill.name);
    setVibe(isAr && bill.vibeAr ? bill.vibeAr : (bill.vibe ?? ''));
    setKind(bill.kind);
    setCadence(bill.cadence);
    setAmount(String(bill.amount));
    setDueDay(String(bill.dueDay));
    setAutopay(Boolean(bill.autopay));
    setInstPaid(String(bill.installmentsPaid ?? 0));
    setInstTotal(String(bill.installmentsTotal ?? 12));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount) || 0;
    if (!name.trim() || !(amt > 0)) return;
    const total = kind === 'installment' ? Math.max(1, parseInt(instTotal, 10) || 12) : undefined;
    const paid = kind === 'installment' && total ? Math.min(total, Math.max(0, parseInt(instPaid, 10) || 0)) : undefined;
    saveBill({
      id: editingId,
      name: name.trim(),
      nameAr: isAr ? name.trim() : undefined,
      vibe: vibe.trim() || undefined,
      vibeAr: isAr && vibe.trim() ? vibe.trim() : undefined,
      kind,
      cadence,
      amount: amt,
      dueDay: Math.min(31, Math.max(1, parseInt(dueDay, 10) || 1)),
      autopay,
      installmentsPaid: paid,
      installmentsTotal: total,
    });
    setModalOpen(false);
  };

  const counts = {
    all: bills.items.length,
    fixed: bills.items.filter((b) => b.kind === 'fixed').length,
    subscription: bills.items.filter((b) => b.kind === 'subscription').length,
    installment: bills.items.filter((b) => b.kind === 'installment').length,
  };

  const visibleItems = filter === 'all' ? bills.items : bills.items.filter((b) => b.kind === filter);
  const parsedAmt = parseFloat(amount) || 0;
  const previewMonthly = parsedAmt > 0 ? monthlyEquivalent(parsedAmt, cadence) : 0;
  const previewTotal = Math.max(1, parseInt(instTotal, 10) || 12);
  const previewPaid = Math.min(previewTotal, Math.max(0, parseInt(instPaid, 10) || 0));
  const previewLeftCount = Math.max(0, previewTotal - previewPaid);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">{t2('Recurring, Mobile & Installments', 'الفواتير المتكررة والأقساط')}</div>
          <h1 className="page-title">{t2('Bills & Subscriptions', 'الفواتير والاشتراكات')}</h1>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => openNew()}>
          <Plus size={15} /> {t2('Add Recurring / Bill', 'إضافة فاتورة / قسط')}
        </button>
      </div>

      <div className="grid-3">
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 650 }}>{t2('Monthly Total', 'الإجمالي الشهري')}</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>{money(bills.totalMonthly)}</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 650 }}>{t2('Paid This Cycle', 'المدفوع')}</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 800, marginTop: 4, color: 'var(--positive)' }}>{money(bills.paidMonthly)}</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 650 }}>{t2('Still Due', 'متبقٍ')}</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>{money(bills.remainingMonthly)}</div>
        </div>
      </div>

      {/* Simple filter pills */}
      <div className="chip-group">
        {(
          [
            ['all', t2('All', 'الكل')],
            ['fixed', t2('Monthly Bills', 'فواتير شهرية')],
            ['subscription', t2('Subscriptions', 'اشتراكات')],
            ['installment', t2('Installments', 'أقساط')],
          ] as [FilterTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`chip ${filter === key ? 'active' : ''}`}
            onClick={() => setFilter(key)}
          >
            <span>{label}</span>
            <span className="num" style={{ opacity: 0.72, fontSize: 11 }}>{counts[key]}</span>
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {visibleItems.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 34, color: 'var(--ink-muted)' }}>
            <div style={{ fontSize: 13.5, marginBottom: 10 }}>
              {t2('Nothing in this section yet.', 'لا توجد عناصر في هذا القسم بعد.')}
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => openNew(filter === 'all' ? 'fixed' : filter)}>
              <Plus size={14} /> {t2('Add One Now', 'أضف الآن')}
            </button>
          </div>
        ) : (
          visibleItems.map((bill) => {
            const instPct =
              bill.kind === 'installment' && bill.installmentsTotal
                ? Math.min(100, Math.round(((bill.installmentsPaid ?? 0) / bill.installmentsTotal) * 100))
                : 0;
            const instRemainingAmount =
              bill.kind === 'installment' ? bill.remainingInstallments * bill.amount : 0;

            return (
              <div
                key={bill.id}
                className="card"
                style={{
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  opacity: bill.isPaid ? 0.68 : 1,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                  <button
                    type="button"
                    className={`bill-check ${bill.isPaid ? 'checked' : ''}`}
                    onClick={() => toggleBillPaid(bill.id)}
                    aria-label={t2('Toggle paid', 'تحديد كمدفوع')}
                  >
                    <Check size={14} strokeWidth={3} />
                  </button>
                  <BrandLogo name={`${bill.name} ${bill.provider ?? ''}`} size={40} radius={12} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 14.5, textDecoration: bill.isPaid ? 'line-through' : 'none' }}>
                        {localName(bill)}
                      </strong>
                      {(bill.vibe || bill.vibeAr) ? (
                        <span className="badge badge-brand">
                          {isAr && bill.vibeAr ? bill.vibeAr : (bill.vibe ?? '')}
                        </span>
                      ) : (
                        <span className="badge badge-brand">
                          {isAr ? BILL_KIND_META[bill.kind].ar : BILL_KIND_META[bill.kind].en}
                        </span>
                      )}
                      {bill.autopay && (
                        <span className="badge" style={{ background: 'var(--surface-2)', color: 'var(--ink-muted)', fontSize: 10.5 }}>
                          <RefreshCw size={10} /> {t2('Auto', 'تلقائي')}
                        </span>
                      )}
                      {bill.status === 'due_soon' && <span className="badge badge-amber">{t2('Due soon', 'قريبة')}</span>}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 3 }}>
                      {formatShortDate(bill.dueDate, state.language)} · {isAr ? CADENCE_META[bill.cadence].ar : CADENCE_META[bill.cadence].en}
                      {bill.cadence !== 'monthly' ? ` (${money(bill.monthlyAmount)}/${t2('mo', 'شهر')})` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ textAlign: 'end', marginInlineEnd: 2 }}>
                      <strong className="num" style={{ fontSize: 15, display: 'block' }}>{money(bill.amount)}</strong>
                      {bill.cadence !== 'monthly' && (
                        <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                          /{isAr ? CADENCE_META[bill.cadence].ar : CADENCE_META[bill.cadence].en.toLowerCase()}
                        </span>
                      )}
                    </div>
                    {bill.kind === 'installment' && bill.remainingInstallments > 0 && (
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => advanceInstallment(bill.id)}>
                        {t2('Pay +1', 'سداد +1')}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ height: 32, width: 32, padding: 0, justifyContent: 'center' }}
                      aria-label={t2('Customize bill', 'تعديل الفاتورة')}
                      onClick={() => openEdit(bill)}
                    >
                      <Pencil size={13} />
                    </button>
                  </div>
                </div>

                {bill.kind === 'installment' && bill.installmentsTotal && (
                  <div style={{ paddingTop: 8, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--ink-muted)' }} className="num">
                      <span>
                        <strong style={{ color: 'var(--ink)' }}>{bill.installmentsPaid ?? 0}/{bill.installmentsTotal}</strong> {t2('installments paid', 'أقساط مدفوعة')}
                      </span>
                      <span>
                        {bill.remainingInstallments > 0
                          ? `${bill.remainingInstallments} ${t2('left', 'متبقية')} · ${money(instRemainingAmount)}`
                          : `✓ ${t2('All paid off!', 'تم السداد بالكامل!')}`}
                      </span>
                    </div>
                    <div className="bar-track" style={{ height: 6 }}>
                      <div className="bar-fill" style={{ width: `${instPct}%`, background: 'var(--brand)' }} />
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)} role="dialog" aria-modal="true">
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                {editingId ? t2('Customize Recurring / Bill', 'تخصيص الفاتورة أو القسط') : t2('Add Recurring Bill or Installment', 'إضافة فاتورة متكررة أو قسط')}
              </h2>
              <button type="button" className="btn-icon" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            {/* 3 Simple Direct Type Cards */}
            <div className="grid-3" style={{ gap: 8 }}>
              {(
                [
                  { id: 'fixed', title: t2('Monthly Bill', 'فاتورة'), sub: t2('Mobile, Wi-Fi, Rent', 'موبايل، نت، إيجار'), icon: <CalendarClock size={15} /> },
                  { id: 'subscription', title: t2('Subscription', 'اشتراك'), sub: t2('Netflix, Spotify...', 'نتفلكس، سبوتيفاي'), icon: <Sparkles size={15} /> },
                  { id: 'installment', title: t2('Installment', 'قسط'), sub: t2('ValU, Phone, Split', 'فاليو، جهاز، تقسيط'), icon: <RefreshCw size={15} /> },
                ] as { id: BillKind; title: string; sub: string; icon: React.ReactNode }[]
              ).map((opt) => {
                const act = kind === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setKind(opt.id);
                      if (opt.id === 'installment') setAutopay(false);
                    }}
                    style={{
                      textAlign: 'start',
                      padding: '10px 11px',
                      borderRadius: 14,
                      border: `1.5px solid ${act ? 'var(--brand)' : 'var(--border)'}`,
                      background: act ? 'var(--brand-soft)' : 'var(--surface-2)',
                      color: 'var(--ink)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 12, color: act ? 'var(--brand)' : 'var(--ink)' }}>
                      {opt.icon}
                      <span>{opt.title}</span>
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 3 }}>{opt.sub}</div>
                  </button>
                );
              })}
            </div>

            <div className="field">
              <span className="field-label">{t2('Quick Pick (auto-logo, vibe & type)', 'اختيار سريع (شعار ووصف تلقائي)')}</span>
              <div className="chip-group">
                {POPULAR_BRANDS.map((b) => (
                  <button
                    key={b.name}
                    type="button"
                    className={`chip ${name.toLowerCase().startsWith(b.name.toLowerCase()) ? 'active' : ''}`}
                    style={{ padding: '4px 10px', fontSize: 11.5 }}
                    onClick={() => {
                      setName(b.name);
                      setVibe(b.vibe);
                      setKind(b.kind);
                      setCadence(b.cadence);
                      if (!amount) setAmount(String(b.amount));
                    }}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <BrandLogo name={name || 'Sub'} size={42} radius={12} />
              <input required className="input" style={{ flex: 1, fontWeight: 700 }} value={name} onChange={(e) => setName(e.target.value)} placeholder={t2('Name (e.g. Vodafone Mobile, Netflix, Rent)', 'الاسم (مثال: فودافون، نتفلكس، إيجار)')} />
            </div>

            <div className="field">
              <label className="field-label">{t2('Fun Tag / Vibe (optional)', 'وصف مميز (اختياري)')}</label>
              <input className="input" value={vibe} onChange={(e) => setVibe(e.target.value)} placeholder={t2('e.g. Lazy Binge, Always Online, Wi-Fi Lifeline', 'مثال: سهرة مسلسلات، متصل دائماً')} />
            </div>

            {/* Clean Frequency Chips */}
            <div className="field">
              <span className="field-label">{t2('How often does it repeat?', 'معدل التكرار')}</span>
              <div className="chip-group">
                {(['weekly', 'monthly', 'quarterly', 'annual'] as BillCadence[]).map((cad) => (
                  <button
                    key={cad}
                    type="button"
                    className={`chip ${cadence === cad ? 'active' : ''}`}
                    onClick={() => setCadence(cad)}
                  >
                    {isAr ? CADENCE_META[cad].ar : CADENCE_META[cad].en}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="field-label">
                  {kind === 'installment'
                    ? t2(`Per Payment (${state.currency})`, `قيمة القسط (${state.currency})`)
                    : t2(`Amount (${state.currency})`, `المبلغ (${state.currency})`)}
                </label>
                <input required type="number" min="1" className="input num" style={{ fontWeight: 800 }} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="290" />
              </div>
              <div className="field">
                <label className="field-label">{t2('Due Day (1–31)', 'يوم الاستحقاق')}</label>
                <input type="number" min="1" max="31" className="input num" value={dueDay} onChange={(e) => setDueDay(e.target.value)} placeholder="5" />
              </div>
            </div>

            {parsedAmt > 0 && cadence !== 'monthly' && (
              <div style={{ fontSize: 12, padding: '8px 12px', borderRadius: 12, background: 'var(--brand-soft)', color: 'var(--brand)', fontWeight: 700 }} className="num">
                {t2('Monthly budget impact:', 'التأثير على الميزانية الشهرية:')} {money(previewMonthly)} / {t2('mo', 'شهر')}
              </div>
            )}

            {kind === 'installment' ? (
              <div style={{ padding: 12, borderRadius: 14, background: 'var(--surface-2)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="grid-2">
                  <div className="field">
                    <label className="field-label">{t2('Paid So Far', 'المدفوع حتى الآن')}</label>
                    <input type="number" min="0" className="input num" value={instPaid} onChange={(e) => setInstPaid(e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="field-label">{t2('Total Payments', 'إجمالي الأقساط')}</label>
                    <input type="number" min="1" className="input num" value={instTotal} onChange={(e) => setInstTotal(e.target.value)} />
                  </div>
                </div>
                {parsedAmt > 0 && (
                  <div className="num" style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{previewLeftCount} {t2('payments remaining', 'أقساط متبقية')}</span>
                    <strong style={{ color: 'var(--ink)' }}>{money(previewLeftCount * parsedAmt)} {t2('left', 'متبقٍ')}</strong>
                  </div>
                )}
              </div>
            ) : (
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, padding: '10px 12px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--border)', cursor: 'pointer' }}>
                <input type="checkbox" checked={autopay} onChange={(e) => setAutopay(e.target.checked)} />
                <span>{t2('Auto-renews every cycle (auto-pay)', 'يتجدد تلقائياً كل دورة')}</span>
              </label>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => {
                    deleteBill(editingId);
                    setModalOpen(false);
                  }}
                >
                  <Trash2 size={14} />
                </button>
              )}
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {editingId ? t2('Save Changes', 'حفظ التعديلات') : t2('Save Recurring Plan', 'حفظ الخطة')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
