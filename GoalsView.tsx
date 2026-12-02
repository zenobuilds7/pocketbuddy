import React, { useState } from 'react';
import { CalendarClock, Pencil, PiggyBank, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { CategoryLogo, resolveGoalKind, type CategoryLogoKey } from '../components/CategoryLogo';
import { PAY_FREQ_META } from '../lib/i18n';
import type { GoalCategory, GoalPlanType, PayFrequency, SavingsGoal } from '../types';

const GOAL_ICONS: CategoryLogoKey[] = [
  'goal_emergency',
  'goal_travel',
  'goal_studio',
  'goal_default',
  'living',
  'transport',
  'dining',
  'personal',
  'saver',
  'consulting',
];

const GOAL_CAT_META: Record<GoalCategory, { en: string; ar: string; subEn: string; subAr: string; defaultIcon: CategoryLogoKey }> = {
  emergency: { en: 'Emergency', ar: 'طوارئ', subEn: 'Safety net & rainy day', subAr: 'أمان واحتياطي طوارئ', defaultIcon: 'goal_emergency' },
  vacation: { en: 'Vacation', ar: 'سفر وإجازة', subEn: 'Trips, flights & escapes', subAr: 'رحلات وإجازات بدون ديون', defaultIcon: 'goal_travel' },
  savings: { en: 'Savings', ar: 'ادخار عام', subEn: 'Cushion & future wealth', subAr: 'بناء رصيد وأمان مستقبلي', defaultIcon: 'saver' },
  purchase: { en: 'Upgrade', ar: 'مشتريات', subEn: 'Tech, car, home studio', subAr: 'جهاز، سيارة أو مكتب', defaultIcon: 'goal_studio' },
};

const QUICK_GOAL_PRESETS: {
  name: string;
  note: string;
  category: GoalCategory;
  iconKey: CategoryLogoKey;
  planType: GoalPlanType;
  cadence: PayFrequency;
  target: number;
  step: number;
  steps?: number;
}[] = [
  { name: 'Emergency Safety Net', note: 'Peace-of-mind cushion · 4+ mo bills', category: 'emergency', iconKey: 'goal_emergency', planType: 'recurring', cadence: 'monthly', target: 80000, step: 4500 },
  { name: 'Summer Vacation', note: 'Sun, salt & zero card debt', category: 'vacation', iconKey: 'goal_travel', planType: 'recurring', cadence: 'weekly', target: 35000, step: 650 },
  { name: 'General Savings Vault', note: 'Future-you will thank you', category: 'savings', iconKey: 'saver', planType: 'recurring', cadence: 'monthly', target: 50000, step: 3000 },
  { name: 'New Phone / Laptop', note: 'Upgrade cash — no interest', category: 'purchase', iconKey: 'goal_studio', planType: 'installment', cadence: 'monthly', target: 36000, step: 6000, steps: 6 },
  { name: 'Car / Ride Fund', note: 'Smooth wheels, zero stress', category: 'purchase', iconKey: 'transport', planType: 'installment', cadence: 'monthly', target: 120000, step: 10000, steps: 12 },
  { name: 'Home Refresh', note: 'Cozy space upgrades', category: 'savings', iconKey: 'living', planType: 'installment', cadence: 'monthly', target: 24000, step: 4000, steps: 6 },
];

type GoalFilter = 'all' | GoalCategory;

function resolveGoalCategory(g: SavingsGoal): GoalCategory {
  if (g.category) return g.category;
  if (g.isEmergency) return 'emergency';
  if (/coast|travel|trip|vacation|flight|إجاز|سفر/i.test(g.name)) return 'vacation';
  if (/studio|desk|phone|laptop|car|macbook|مكتب|سيار/i.test(g.name)) return 'purchase';
  return 'savings';
}

export function GoalsView() {
  const { state, budget, goals, money, t2, saveGoal, depositToGoal, deleteGoal } = useApp();
  const isAr = state.language === 'ar';
  const [filter, setFilter] = useState<GoalFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<GoalCategory>('savings');
  const [iconKey, setIconKey] = useState<CategoryLogoKey>('saver');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState('0');
  const [planType, setPlanType] = useState<GoalPlanType>('recurring');
  const [cadence, setCadence] = useState<PayFrequency>('monthly');
  const [recurringAmt, setRecurringAmt] = useState('2000');
  const [instTotal, setInstTotal] = useState('6');
  const [instPaid, setInstPaid] = useState('0');
  const [autoSave, setAutoSave] = useState(true);
  const [isEmergency, setIsEmergency] = useState(false);

  const localName = (g: { name: string; nameAr?: string }) => (isAr && g.nameAr ? g.nameAr : g.name);

  const openNew = (presetCat?: GoalCategory) => {
    const cat = presetCat ?? (filter === 'all' ? 'savings' : filter);
    setEditingId(undefined);
    setName('');
    setNote('');
    setCategory(cat);
    setIconKey(GOAL_CAT_META[cat].defaultIcon);
    setTarget('');
    setSaved('0');
    setPlanType('recurring');
    setCadence('monthly');
    setRecurringAmt('2000');
    setInstTotal('6');
    setInstPaid('0');
    setAutoSave(true);
    setIsEmergency(cat === 'emergency');
    setModalOpen(true);
  };

  const openEdit = (g: SavingsGoal) => {
    const cat = resolveGoalCategory(g);
    setEditingId(g.id);
    setName(isAr && g.nameAr ? g.nameAr : g.name);
    setNote(g.note ?? '');
    setCategory(cat);
    setIconKey(resolveGoalKind(g));
    setTarget(String(g.targetAmount));
    setSaved(String(g.savedAmount));
    setPlanType(g.planType ?? 'recurring');
    setCadence(g.cadence ?? 'monthly');
    setRecurringAmt(String(g.recurringAmount ?? g.monthlyContribution));
    setInstTotal(String(g.installmentsTotal ?? 6));
    setInstPaid(String(g.installmentsPaid ?? 0));
    setAutoSave(Boolean(g.autoSave));
    setIsEmergency(Boolean(g.isEmergency));
    setModalOpen(true);
  };

  const parsedTarget = parseFloat(target) || 0;
  const parsedSaved = Math.max(0, parseFloat(saved) || 0);
  const parsedInstTotal = Math.max(1, parseInt(instTotal, 10) || 6);
  const parsedInstPaid = Math.min(parsedInstTotal, Math.max(0, parseInt(instPaid, 10) || 0));
  const autoInstallmentSize =
    parsedTarget > 0 ? Math.ceil(Math.max(0, parsedTarget - parsedSaved) / Math.max(1, parsedInstTotal - parsedInstPaid)) : 0;
  const parsedRecurring = Math.max(0, parseFloat(recurringAmt) || 0);

  const computedMonthly =
    planType === 'installment'
      ? Math.round(autoInstallmentSize * PAY_FREQ_META[cadence].toMonth)
      : Math.round(parsedRecurring * PAY_FREQ_META[cadence].toMonth);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !(parsedTarget > 0)) return;
    const perDeposit = planType === 'installment' ? autoInstallmentSize : parsedRecurring;
    saveGoal({
      id: editingId,
      emoji: '🎯',
      iconKey,
      category,
      name: name.trim(),
      nameAr: isAr ? name.trim() : undefined,
      note: note.trim() || undefined,
      targetAmount: parsedTarget,
      savedAmount: parsedSaved,
      monthlyContribution: computedMonthly,
      planType,
      cadence,
      recurringAmount: perDeposit,
      autoSave,
      installmentsPaid: planType === 'installment' ? parsedInstPaid : undefined,
      installmentsTotal: planType === 'installment' ? parsedInstTotal : undefined,
      isEmergency: isEmergency || category === 'emergency',
    });
    setModalOpen(false);
  };

  const cadenceShort = (c: PayFrequency = 'monthly') =>
    c === 'daily' ? t2('day', 'يوم') : c === 'weekly' ? t2('wk', 'أسبوع') : t2('mo', 'شهر');

  const counts = {
    all: goals.items.length,
    emergency: goals.items.filter((g) => resolveGoalCategory(g) === 'emergency').length,
    vacation: goals.items.filter((g) => resolveGoalCategory(g) === 'vacation').length,
    savings: goals.items.filter((g) => resolveGoalCategory(g) === 'savings').length,
    purchase: goals.items.filter((g) => resolveGoalCategory(g) === 'purchase').length,
  };

  const visibleGoals =
    filter === 'all' ? goals.items : goals.items.filter((g) => resolveGoalCategory(g) === filter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">{t2('Savings, Vacations, Emergency & More', 'الادخار، السفر، الطوارئ والمشتريات')}</div>
          <h1 className="page-title">{t2('Savings Goals', 'أهداف الادخار')}</h1>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => openNew()}>
          <Plus size={15} /> {t2('New Goal', 'هدف جديد')}
        </button>
      </div>

      <div className="grid-3">
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 650 }}>{t2('Total Saved', 'إجمالي المدخرات')}</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 800, marginTop: 4, color: 'var(--positive)' }}>{money(goals.totalSaved)}</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 650 }}>{t2('Monthly Save', 'الادخار الشهري')}</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>{money(budget.savingsMonthly)}</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 650 }}>{t2('Safety Runway', 'غطاء الطوارئ')}</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 800, marginTop: 4, color: 'var(--brand)' }}>
            {goals.emergencyRunwayMonths} {t2('mo', 'أشهر')}
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="chip-group">
        {(
          [
            ['all', t2('All', 'الكل')],
            ['emergency', t2('Emergency', 'طوارئ')],
            ['vacation', t2('Vacation', 'سفر وإجازة')],
            ['savings', t2('Savings', 'ادخار عام')],
            ['purchase', t2('Upgrades', 'مشتريات')],
          ] as [GoalFilter, string][]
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

      {visibleGoals.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36, color: 'var(--ink-muted)' }}>
          <PiggyBank size={28} color="var(--brand)" style={{ marginBottom: 8 }} />
          <div style={{ marginBottom: 12 }}>
            {t2('No goals in this category yet — start one with recurring auto-save or easy installments.', 'لا توجد أهداف في هذا القسم بعد — ابدأ هدفاً بادخار متكرر أو تقسيط مريح.')}
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openNew(filter === 'all' ? 'savings' : filter)}>
            <Plus size={14} /> {t2('Create Goal', 'إنشاء هدف')}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {visibleGoals.map((g) => {
            const cat = resolveGoalCategory(g);
            const isInst = g.planType === 'installment' && Boolean(g.installmentsTotal);
            const cad = g.cadence ?? 'monthly';
            const stepAmt = g.recurringAmount || g.monthlyContribution || 1000;

            return (
              <article key={g.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <CategoryLogo kind={resolveGoalKind(g)} size={44} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 15.5, display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                        <span>{localName(g)}</span>
                        <span className="badge badge-brand" style={{ fontSize: 10.5 }}>
                          {isAr ? GOAL_CAT_META[cat].ar : GOAL_CAT_META[cat].en}
                        </span>
                        <span className="badge" style={{ background: 'var(--surface-2)', color: 'var(--ink-muted)', fontSize: 10.5 }}>
                          {isInst
                            ? `📅 ${g.installmentsPaid ?? 0}/${g.installmentsTotal} ${t2('installments', 'أقساط')}`
                            : g.autoSave
                              ? `🔁 ${t2('Auto', 'تلقائي')} · ${isAr ? PAY_FREQ_META[cad].ar : PAY_FREQ_META[cad].en}`
                              : `🔁 ${isAr ? PAY_FREQ_META[cad].ar : PAY_FREQ_META[cad].en}`}
                        </span>
                      </div>
                      {g.note && <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>{g.note}</div>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ height: 32, width: 32, padding: 0, justifyContent: 'center' }}
                      onClick={() => openEdit(g)}
                      aria-label={t2('Customize goal', 'تعديل الهدف')}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ height: 32, width: 32, padding: 0, justifyContent: 'center' }}
                      onClick={() => deleteGoal(g.id)}
                      aria-label={t2('Delete goal', 'حذف الهدف')}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="num" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <strong style={{ fontSize: 22, fontWeight: 800 }}>{money(g.savedAmount)}</strong>
                  <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                    {t2('of', 'من')} {money(g.targetAmount)} · <strong style={{ color: 'var(--ink)' }}>{Math.round(g.pct)}%</strong>
                  </span>
                </div>

                <div className="bar-track" style={{ height: 8 }}>
                  <div className="bar-fill" style={{ width: `${g.pct}%`, background: g.isEmergency ? 'var(--positive)' : 'var(--brand)' }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span className="num" style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                    {g.reached
                      ? `🎉 ${t2('Goal reached!', 'تم تحقيق الهدف!')}`
                      : isInst
                        ? `${money(stepAmt)} / ${cadenceShort(cad)} · ${Math.max(0, (g.installmentsTotal ?? 0) - (g.installmentsPaid ?? 0))} ${t2('installments left', 'أقساط متبقية')}`
                        : g.monthsToGoal !== null
                          ? `${money(stepAmt)}/${cadenceShort(cad)} · ~${g.monthsToGoal} ${t2('mo to target', 'أشهر للهدف')}`
                          : `${money(g.remaining)} ${t2('left', 'متبقٍ')}`}
                  </span>
                  {!g.reached && (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => depositToGoal(g.id, Math.min(g.remaining, stepAmt))}>
                        {isInst
                          ? t2(`+1 Installment (${money(Math.min(g.remaining, stepAmt), { code: false })})`, `+قسط (${money(Math.min(g.remaining, stepAmt), { code: false })})`)
                          : `+ ${money(Math.min(g.remaining, stepAmt), { code: false })}`}
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => depositToGoal(g.id, 500)}>
                        +500
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)} role="dialog" aria-modal="true">
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                {editingId ? t2('Customize Savings Goal', 'تخصيص هدف الادخار') : t2('New Savings Goal', 'هدف ادخار جديد')}
              </h2>
              <button type="button" className="btn-icon" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            {/* 4 Clean Goal Type Cards */}
            <div className="grid-2" style={{ gap: 8 }}>
              {(['emergency', 'vacation', 'savings', 'purchase'] as GoalCategory[]).map((cat) => {
                const m = GOAL_CAT_META[cat];
                const act = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setIconKey(m.defaultIcon);
                      setIsEmergency(cat === 'emergency');
                    }}
                    style={{
                      textAlign: 'start',
                      padding: '9px 11px',
                      borderRadius: 14,
                      border: `1.5px solid ${act ? 'var(--brand)' : 'var(--border)'}`,
                      background: act ? 'var(--brand-soft)' : 'var(--surface-2)',
                      color: 'var(--ink)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                    }}
                  >
                    <CategoryLogo kind={m.defaultIcon} size={30} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 12, color: act ? 'var(--brand)' : 'var(--ink)' }}>
                        {isAr ? m.ar : m.en}
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 1 }}>
                        {isAr ? m.subAr : m.subEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick Goal Templates */}
            <div className="field">
              <span className="field-label">{t2('Quick Templates (auto-fills logo, vibe & plan)', 'قوالب سريعة (تضيف الشعار والوصف والخطة)')}</span>
              <div className="chip-group">
                {QUICK_GOAL_PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    className={`chip ${name === p.name ? 'active' : ''}`}
                    style={{ padding: '4px 10px', fontSize: 11.5 }}
                    onClick={() => {
                      setName(p.name);
                      setNote(p.note);
                      setCategory(p.category);
                      setIconKey(p.iconKey);
                      setPlanType(p.planType);
                      setCadence(p.cadence);
                      setIsEmergency(p.category === 'emergency');
                      if (!target) setTarget(String(p.target));
                      setRecurringAmt(String(p.step));
                      if (p.steps) setInstTotal(String(p.steps));
                    }}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field-label">{t2('Goal Name', 'اسم الهدف')}</label>
              <input required className="input" style={{ fontWeight: 700 }} value={name} onChange={(e) => setName(e.target.value)} placeholder={t2('e.g. Summer Coast Getaway, New iPhone', 'مثال: إجازة الصيف، هاتف جديد')} />
            </div>

            <div className="field">
              <label className="field-label">{t2('Fun Note / Motivation', 'وصف قصير محفّز')}</label>
              <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t2('e.g. Sun, salt & zero card debt', 'مثال: استجمام بدون ديون')} />
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="field-label">{t2(`Target (${state.currency})`, `المستهدف (${state.currency})`)}</label>
                <input required type="number" min="1" className="input num" style={{ fontWeight: 800 }} value={target} onChange={(e) => setTarget(e.target.value)} placeholder="35000" />
              </div>
              <div className="field">
                <label className="field-label">{t2('Saved Now', 'المدخر الآن')}</label>
                <input type="number" min="0" className="input num" value={saved} onChange={(e) => setSaved(e.target.value)} />
              </div>
            </div>

            {/* 2 Simple Funding Style Cards */}
            <div className="field">
              <span className="field-label">{t2('How do you want to fund this goal?', 'كيف تفضل ادخار هذا الهدف؟')}</span>
              <div className="grid-2" style={{ gap: 8 }}>
                {(
                  [
                    { id: 'recurring', title: t2('Recurring Auto-Save', 'ادخار متكرر'), sub: t2('Daily, weekly or monthly', 'يومي، أسبوعي أو شهري'), icon: <RefreshCw size={14} /> },
                    { id: 'installment', title: t2('Installment Plan', 'خطة تقسيط'), sub: t2('Split into fixed steps', 'تقسيم لعدد محدد من الدفعات'), icon: <CalendarClock size={14} /> },
                  ] as { id: GoalPlanType; title: string; sub: string; icon: React.ReactNode }[]
                ).map((opt) => {
                  const act = planType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPlanType(opt.id)}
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
            </div>

            {/* Cadence & Amount / Installments Box */}
            <div style={{ padding: 12, borderRadius: 14, background: 'var(--surface-2)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="chip-group">
                {(['daily', 'weekly', 'monthly'] as PayFrequency[]).map((f) => (
                  <button key={f} type="button" className={`chip ${cadence === f ? 'active' : ''}`} onClick={() => setCadence(f)}>
                    {isAr ? PAY_FREQ_META[f].ar : PAY_FREQ_META[f].en}
                  </button>
                ))}
              </div>

              {planType === 'recurring' ? (
                <div className="field">
                  <label className="field-label">
                    {t2(`Save every ${cadenceShort(cadence)} (${state.currency})`, `المبلغ كل ${cadenceShort(cadence)} (${state.currency})`)}
                  </label>
                  <input type="number" min="0" className="input num" style={{ fontWeight: 800 }} value={recurringAmt} onChange={(e) => setRecurringAmt(e.target.value)} />
                  {computedMonthly > 0 && (
                    <div className="num" style={{ fontSize: 11.5, color: 'var(--brand)', fontWeight: 700, marginTop: 4 }}>
                      ≈ {money(computedMonthly)} / {t2('month', 'شهر')}
                      {parsedTarget > parsedSaved ? ` · ~${Math.ceil((parsedTarget - parsedSaved) / computedMonthly)} ${t2('mo to reach goal', 'أشهر للوصول للهدف')}` : ''}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid-2">
                    <div className="field">
                      <label className="field-label">{t2('Completed Steps', 'الدفعات المكتملة')}</label>
                      <input type="number" min="0" className="input num" value={instPaid} onChange={(e) => setInstPaid(e.target.value)} />
                    </div>
                    <div className="field">
                      <label className="field-label">{t2('Total Installments', 'إجمالي الدفعات')}</label>
                      <input type="number" min="1" className="input num" value={instTotal} onChange={(e) => setInstTotal(e.target.value)} />
                    </div>
                  </div>
                  {autoInstallmentSize > 0 && (
                    <div className="num" style={{ fontSize: 12, color: 'var(--brand)', fontWeight: 700 }}>
                      {t2('Each installment:', 'قيمة كل دفعة:')} {money(autoInstallmentSize)} / {cadenceShort(cadence)}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="field">
              <span className="field-label">{t2('Minimalist Animated Logo', 'الشعار المتحرك البسيط')}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {GOAL_ICONS.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setIconKey(ic)}
                    style={{
                      padding: 3,
                      borderRadius: 14,
                      border: `2px solid ${iconKey === ic ? 'var(--brand)' : 'transparent'}`,
                      background: iconKey === ic ? 'var(--brand-soft)' : 'transparent',
                    }}
                  >
                    <CategoryLogo kind={ic} size={36} />
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                <input type="checkbox" checked={autoSave} onChange={(e) => setAutoSave(e.target.checked)} />
                <span>{t2('Auto-save from payday savings reserve', 'ادخار تلقائي من مخصص الادخار عند الراتب')}</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                <input type="checkbox" checked={isEmergency} onChange={(e) => setIsEmergency(e.target.checked)} />
                <span>{t2('Count toward Emergency Runway', 'احتسبه ضمن احتياطي الطوارئ')}</span>
              </label>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => {
                    deleteGoal(editingId);
                    setModalOpen(false);
                  }}
                >
                  <Trash2 size={14} />
                </button>
              )}
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {editingId ? t2('Save Changes', 'حفظ التعديلات') : t2('Save Goal Plan', 'حفظ خطة الهدف')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
