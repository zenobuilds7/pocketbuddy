import { useState } from 'react';
import { ArrowLeftRight, ChevronDown, ChevronUp, Pencil, Plus, SlidersHorizontal, Zap } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { BrandLogo } from '../components/BrandLogo';
import { BucketBadge } from '../components/BucketBadge';
import { BucketEditorModal } from '../components/BucketEditorModal';
import { CategoryLogo } from '../components/CategoryLogo';
import { PAY_FREQ_META, SIDE_CAT_META } from '../lib/i18n';
import type { NavTab } from '../types';

interface OverviewViewProps {
  onNavigate: (tab: NavTab) => void;
  onQuickAdd: (envelopeId?: string) => void;
  onOpenRebalance: () => void;
}

export function OverviewView({ onNavigate, onQuickAdd, onOpenRebalance }: OverviewViewProps) {
  const { state, bills, budget, goals, money, t2, toggleBillPaid, depositToGoal, applyTemplate } = useApp();
  const [showSideDrawer, setShowSideDrawer] = useState(false);
  const [showGuide, setShowGuide] = useState(() => {
    try {
      return localStorage.getItem('pb_hide_guide_v1') !== '1';
    } catch {
      return true;
    }
  });
  const [editingBucketId, setEditingBucketId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

  const dismissGuide = () => {
    setShowGuide(false);
    try {
      localStorage.setItem('pb_hide_guide_v1', '1');
    } catch {
      // ignore
    }
  };

  const isAr = state.language === 'ar';
  const isOver = budget.safeToSpend < 0;
  const usedPct = Math.min(100, Math.round(budget.usedPct * 100));
  const freqLabel = isAr
    ? PAY_FREQ_META[budget.cycle.frequency].ar
    : PAY_FREQ_META[budget.cycle.frequency].en;

  const recent = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : b.ts - a.ts)).slice(0, 3);
  const envMap = new Map(state.envelopes.map((e) => [e.id, e]));
  const localName = (x: { name: string; nameAr?: string }) => (isAr && x.nameAr ? x.nameAr : x.name);
  const localSub = (x: { subtitle?: string; subtitleAr?: string }) =>
    isAr && x.subtitleAr ? x.subtitleAr : x.subtitle;

  const nextDueBill = bills.items.find((b) => !b.isPaid && (b.status === 'overdue' || b.status === 'due_soon'));
  const activeGoal = goals.items.find((g) => !g.reached);

  const billsShare = budget.totalIncomeMonthly > 0 ? Math.min(100, Math.round((budget.fixedBillsMonthly / budget.totalIncomeMonthly) * 100)) : 0;
  const saveShare = budget.totalIncomeMonthly > 0 ? Math.min(100 - billsShare, Math.round((budget.savingsMonthly / budget.totalIncomeMonthly) * 100)) : 0;
  const liveShare = Math.max(0, 100 - billsShare - saveShare);

  const openEditor = (id?: string) => {
    setEditingBucketId(id ?? state.envelopes[0]?.id ?? null);
    setEditorOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Calm Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="eyebrow"
            style={{ background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'start' }}
            title={t2('Tap to adjust salary or payday', 'اضغط لتعديل الراتب أو موعد القبض')}
          >
            {freqLabel} {t2('Cycle', 'دورة')} · {budget.daysLeft} {t2('days left', 'أيام متبقية')} · ✎
          </button>
          <h1 className="page-title">
            {t2(`Hi, ${state.profile.name || 'there'}`, `أهلاً، ${state.profile.name || ''}`)}
          </h1>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => onQuickAdd()}>
          <Plus size={15} strokeWidth={2.5} />
          <span>{t2('Log Spend', 'تسجيل مصروف')}</span>
        </button>
      </div>

      {/* Dismissible First-Time Quickstart Strip */}
      {showGuide && (
        <section
          className="card"
          style={{
            padding: '12px 15px',
            display: 'flex',
            flexDirection: 'column',
            gap: 9,
            borderColor: 'var(--border-strong)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand)' }}>
              ✨ {t2('New here? 3 easy ways to try PocketBuddy:', 'أول مرة هنا؟ ٣ خطوات سهلة للتجربة:')}
            </span>
            <button type="button" className="btn-text" style={{ fontSize: 11.5 }} onClick={dismissGuide}>
              {t2('Hide', 'إخفاء')}
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            <button type="button" className="chip" style={{ fontSize: 11.5, padding: '5px 10px' }} onClick={() => onQuickAdd()}>
              1. {t2('Log a spend or paste bank SMS', 'سجّل مصروفاً أو الصق رسالة بنك')}
            </button>
            <button type="button" className="chip" style={{ fontSize: 11.5, padding: '5px 10px' }} onClick={() => openEditor()}>
              2. {t2('Customize buckets & vibes', 'خصّص الفئات والأوصاف')}
            </button>
            <button type="button" className="chip" style={{ fontSize: 11.5, padding: '5px 10px' }} onClick={() => onNavigate('cards')}>
              3. {t2('Add SMS-only bank card (encrypted)', 'أضف بطاقة رسائل (مشفّرة)')}
            </button>
          </div>
        </section>
      )}

      {/* 1. Sculpted Nordic Forest Hero Card */}
      <section className="hero-card">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14 }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--hero-muted)' }}>
              {t2('Safe to spend today', 'الآمن للصرف اليوم')}
            </div>
            <div className="hero-amount num" style={{ color: isOver ? '#FCA5A5' : '#FFFFFF' }}>
              {money(Math.abs(budget.safeToSpend))}
            </div>
            <div style={{ fontSize: 13, color: 'var(--hero-muted)', marginTop: 8 }}>
              {isOver
                ? t2('Slightly over today — pause non-essentials', 'تجاوز بسيط لحد اليوم')
                : `${money(budget.cycleRemaining)} ${t2(`left for this ${budget.cycle.frequency} cycle`, 'متبقٍ في هذه الدورة')}`}
            </div>
          </div>

          <span
            style={{
              padding: '5px 12px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 750,
              background: 'rgba(255,255,255,0.11)',
              border: '1px solid rgba(255,255,255,0.16)',
              color: isOver ? '#FCA5A5' : 'var(--hero-accent)',
            }}
          >
            {isOver ? t2('Watch pace', 'انتبه') : t2('On Track', 'ممتاز')}
          </span>
        </div>

        {/* Single Clean Progress Track */}
        <div style={{ marginTop: 22 }}>
          <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.13)', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${usedPct}%`,
                borderRadius: 99,
                background: 'var(--hero-accent)',
                transition: 'width 450ms ease',
              }}
            />
          </div>
          <div className="num" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--hero-muted)', marginTop: 8 }}>
            <span>{usedPct}% {t2('used', 'مستخدم')}</span>
            <span>{money(budget.cyclePool)} {t2('living pool', 'رصيد الصرف')}</span>
          </div>
        </div>

        {/* Transparent Monthly Income Split Clarity */}
        {budget.totalIncomeMonthly > 0 && (
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.11)' }}>
            <div style={{ display: 'flex', height: 5, borderRadius: 99, overflow: 'hidden', gap: 2, background: 'rgba(255,255,255,0.08)' }}>
              <div style={{ width: `${billsShare}%`, background: '#f0d095' }} />
              <div style={{ width: `${saveShare}%`, background: '#7ce6c7' }} />
              <div style={{ width: `${liveShare}%`, background: 'rgba(255,255,255,0.45)' }} />
            </div>
            <div className="num" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 11, color: 'var(--hero-muted)', marginTop: 7 }}>
              <span>● {t2('Bills', 'فواتير')} {billsShare}%</span>
              <span>● {t2('Saved First', 'ادخار')} {saveShare}%</span>
              <span>● {t2('Living Buckets', 'المعيشة')} {liveShare}%</span>
            </div>
          </div>
        )}

        {/* Small Discreet Side Income Bar (Only when active) */}
        {state.hasSideIncome && state.sideStreams.length > 0 && (
          <div
            style={{
              marginTop: 18,
              paddingTop: 14,
              borderTop: '1px solid rgba(255,255,255,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12.5,
            }}
          >
            <span style={{ color: 'var(--hero-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Zap size={14} color="var(--hero-sand)" />
              <span>{t2('Side income', 'دخل إضافي')}:</span>
              <strong className="num" style={{ color: '#fff' }}>
                +{money(budget.sideIncomeMonthly)}/{t2('mo', 'شهر')}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => setShowSideDrawer(!showSideDrawer)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--hero-sand)',
                fontWeight: 750,
                fontSize: 12.5,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span>
                {state.sideStreams.length} {t2('streams', 'مصادر')}
              </span>
              {showSideDrawer ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
        )}
      </section>

      {/* Optional Collapsible Side Income Drawer */}
      {showSideDrawer && (
        <section className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="eyebrow">⚡ {t2('Your Side Income Streams', 'مصادر الدخل الإضافي')}</span>
            <button type="button" className="btn-text" onClick={() => onNavigate('settings')}>
              {t2('Manage', 'تعديل')}
            </button>
          </div>
          {state.sideStreams.map((st) => {
            const meta = SIDE_CAT_META[st.category];
            return (
              <div
                key={st.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: 'var(--surface-muted)',
                  fontSize: 13,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                  <CategoryLogo kind={st.category} size={30} />
                  <span>
                    <strong>{st.label || (isAr ? meta.ar : meta.en)}</strong>{' '}
                    <span style={{ color: 'var(--ink-muted)' }}>· {isAr ? meta.ar : meta.en}</span>
                  </span>
                </span>
                <strong className="num">
                  {money(st.amount)} / {isAr ? PAY_FREQ_META[st.frequency].ar : PAY_FREQ_META[st.frequency].en}
                </strong>
              </div>
            );
          })}
        </section>
      )}

      {/* 2. Three Calm Pillars (No Clutter) */}
      <section className="grid-3">
        <button type="button" className="card card-interactive" style={{ padding: 16, textAlign: 'start' }} onClick={() => onNavigate('bills')}>
          <div style={{ fontSize: 12, fontWeight: 650, color: 'var(--ink-muted)' }}>{t2('Bills Safe', 'الفواتير')}</div>
          <div className="num" style={{ fontSize: 19, fontWeight: 800, marginTop: 4 }}>
            {money(budget.fixedBillsMonthly, { code: false })}
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--positive)', marginTop: 4 }}>
            ✓ {t2('Reserved', 'محجوزة')}
          </div>
        </button>

        <button type="button" className="card card-interactive" style={{ padding: 16, textAlign: 'start' }} onClick={() => onNavigate('goals')}>
          <div style={{ fontSize: 12, fontWeight: 650, color: 'var(--ink-muted)' }}>{t2('Saved First', 'الادخار')}</div>
          <div className="num" style={{ fontSize: 19, fontWeight: 800, marginTop: 4 }}>
            {money(budget.savingsMonthly, { code: false })}
          </div>
          <div className="num" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--brand)', marginTop: 4 }}>
            {state.savingsReservePct}% {t2('protected', 'محمي')}
          </div>
        </button>

        <button type="button" className="card card-interactive" style={{ padding: 16, textAlign: 'start' }} onClick={() => onNavigate('cards')}>
          <div style={{ fontSize: 12, fontWeight: 650, color: 'var(--ink-muted)' }}>{t2('SMS Cards', 'البطاقات')}</div>
          <div className="num" style={{ fontSize: 19, fontWeight: 800, marginTop: 4 }}>
            {state.cards.filter((c) => c.smsAlertsEnabled).length} {t2('Active', 'نشطة')}
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--positive)', marginTop: 4 }}>
            {t2('Alert-only', 'إشعارات فقط')}
          </div>
        </button>
      </section>

      {/* 2.5 Smart Daily Pulse & Upcoming Bill Radar (1 Calm Actionable Strip) */}
      {nextDueBill ? (
        <div
          className="card"
          style={{
            padding: '12px 15px',
            background: 'var(--brand-soft)',
            borderColor: 'var(--border-strong)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
            <BrandLogo name={`${nextDueBill.name} ${nextDueBill.provider ?? ''}`} size={36} radius={11} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800 }}>
                {localName(nextDueBill)} · <span className="num">{money(nextDueBill.amount)}</span>
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                {nextDueBill.daysUntilDue <= 0
                  ? t2('Due now — reserved in your Bills Safe pool', 'مستحقة الآن — محجوزة بالفعل في الفواتير')
                  : t2(`Due in ${nextDueBill.daysUntilDue} days · already reserved`, `تستحق خلال ${nextDueBill.daysUntilDue} أيام · محجوزة مسبقاً`)}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => toggleBillPaid(nextDueBill.id)}>
            ✓ {t2('Mark Paid', 'تم السداد')}
          </button>
        </div>
      ) : state.budgetTemplate === 'recommend' ? (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            background: 'var(--brand-soft)',
            borderColor: 'var(--border-strong)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            fontSize: 12.5,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 200 }}>
            <CategoryLogo kind="recommend" size={34} />
            <div>
              <strong>{t2('Month 1 Smart Learning Active', 'التعلّم الذكي للشهر الأول نشط')}</strong>
              <div style={{ color: 'var(--ink-muted)', marginTop: 2 }}>
                {t2('Based on your pace so far, Balanced (20% Save First) fits smoothly.', 'بناءً على وتيرتك الحالية، خطة المتوازن (20% ادخار) تناسبك بسلاسة.')}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => applyTemplate('balanced')}>
            {t2('Apply Balanced', 'تطبيق المتوازن')}
          </button>
        </div>
      ) : !isOver && activeGoal && budget.safeToSpend >= 500 ? (
        <div
          className="card"
          style={{
            padding: '12px 15px',
            background: 'var(--brand-soft)',
            borderColor: 'var(--border-strong)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
            <CategoryLogo kind="saver" size={34} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800 }}>
                {t2('Smooth pace today — reward your future self', 'أداء ممتاز اليوم — كافئ مستقبلك')}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                {t2(`Sweep a quick +500 boost into ${localName(activeGoal)}?`, `حوّل دفعة سريعة +500 إلى ${localName(activeGoal)}؟`)}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => depositToGoal(activeGoal.id, 500)}>
            + {money(500, { code: false })} → {t2('Goal', 'الهدف')}
          </button>
        </div>
      ) : null}

      {/* 3. Editable Spending Buckets with Minimalist Animated Logos & Fun Vibes */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, padding: '0 4px', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{t2('Spending Buckets', 'فئات الصرف الأساسية')}</h2>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="btn-icon" style={{ height: 30 }} onClick={() => openEditor()}>
              <SlidersHorizontal size={13} />
              <span>{t2('Customize', 'تخصيص')}</span>
            </button>
            <button type="button" className="btn-icon" style={{ height: 30 }} onClick={onOpenRebalance}>
              <ArrowLeftRight size={13} />
              <span>{t2('Flex Move', 'موازنة مرنة')}</span>
            </button>
          </div>
        </div>

        <div className="grid-2">
          {budget.envelopes.map((env) => {
            const pct = Math.min(100, Math.round(env.ratio * 100));
            const col = env.ratio >= 1 ? 'var(--danger)' : env.ratio >= 0.8 ? 'var(--amber)' : 'var(--brand)';
            const sub = localSub(env);
            return (
              <article
                key={env.id}
                className="card card-interactive"
                style={{ padding: 16, textAlign: 'start', display: 'flex', flexDirection: 'column', gap: 13, cursor: 'pointer' }}
                onClick={() => onQuickAdd(env.id)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
                    <BucketBadge bucketId={env.id} coverKey={env.coverKey} emoji={env.emoji} size={46} />
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: 14.5, display: 'block', lineHeight: 1.2 }}>{localName(env)}</strong>
                      <span
                        style={{
                          fontSize: 11.5,
                          color: 'var(--ink-muted)',
                          display: 'block',
                          marginTop: 2,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {sub || `${pct}% ${t2('used', 'مستخدم')}`}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ height: 28, width: 28, padding: 0, justifyContent: 'center', flexShrink: 0 }}
                    aria-label={t2('Edit bucket', 'تعديل الفئة')}
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditor(env.id);
                    }}
                  >
                    <Pencil size={12} />
                  </button>
                </div>

                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%`, background: col }} />
                </div>

                <div className="num" style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 13 }}>
                  <strong style={{ color: env.left < 0 ? 'var(--danger)' : 'var(--ink)' }}>
                    {env.left < 0
                      ? `${t2('Over', 'تجاوز')} ${money(-env.left, { code: false })}`
                      : `${money(env.left)} ${t2('left', 'متبقٍ')}`}
                  </strong>
                  <span style={{ color: 'var(--ink-muted)' }}>
                    {pct}% · {t2('of', 'من')} {money(env.limit, { code: false })}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Clean Recent Activity (3 items max) */}
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{t2('Recent Activity', 'أحدث العمليات')}</h2>
          <button type="button" className="btn-text" onClick={() => onNavigate('activity')}>
            {t2('View all', 'عرض الكل')}
          </button>
        </div>

        {recent.length === 0 ? (
          <div style={{ padding: '20px 0', textAlign: 'center', fontSize: 13, color: 'var(--ink-muted)' }}>
            {t2('No expenses logged yet. Tap + below to record your first spend.', 'لا توجد مصروفات بعد. اضغط + بالأسفل للتسجيل.')}
          </div>
        ) : (
          recent.map((exp) => {
            const env = envMap.get(exp.envelopeId);
            return (
              <div key={exp.id} className="list-row">
                <BrandLogo name={exp.merchant || exp.note || (env ? env.name : 'Spend')} size={40} radius={12} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>{exp.note || (env ? localName(env) : 'Expense')}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    {env ? localName(env) : ''}{exp.cardLast4 ? ` · ••${exp.cardLast4}` : ''} · <span className="num">{exp.date}</span>
                  </div>
                </div>
                <strong className="num" style={{ fontSize: 14 }}>−{money(exp.amount, { code: false })}</strong>
              </div>
            );
          })
        )}
      </section>

      <BucketEditorModal
        key={editingBucketId ?? 'editor'}
        open={editorOpen}
        initialBucketId={editingBucketId}
        onClose={() => setEditorOpen(false)}
      />
    </div>
  );
}
