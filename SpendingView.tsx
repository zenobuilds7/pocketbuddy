import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Download, Pencil, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { BrandLogo } from '../components/BrandLogo';
import { BucketBadge } from '../components/BucketBadge';
import { BucketEditorModal } from '../components/BucketEditorModal';
import { CategoryLogo, resolveBucketKind } from '../components/CategoryLogo';
import { expensesToCsv, iso, startOfDay } from '../lib/engine';
import { MOOD_META } from '../lib/i18n';
import type { Expense, Mood } from '../types';

interface SpendingViewProps {
  onQuickAdd: (envelopeId?: string) => void;
  onOpenRebalance: () => void;
}

export function SpendingView({ onQuickAdd, onOpenRebalance }: SpendingViewProps) {
  const { state, budget, money, t2, notify, updateExpense, deleteExpense, updateEnvelopeLimit } = useApp();
  const isAr = state.language === 'ar';
  const [search, setSearch] = useState('');
  const [envFilter, setEnvFilter] = useState('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingBucketId, setEditingBucketId] = useState<string | null>(null);
  const [editingExp, setEditingExp] = useState<Expense | null>(null);
  const [editAmt, setEditAmt] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editEnvId, setEditEnvId] = useState('');
  const [editMood, setEditMood] = useState<Mood | undefined>(undefined);

  const envMap = useMemo(() => new Map(state.envelopes.map((e) => [e.id, e])), [state.envelopes]);
  const localName = (x: { name: string; nameAr?: string }) => (isAr && x.nameAr ? x.nameAr : x.name);

  // Calm 7-Day Spending Rhythm
  const last7 = useMemo(() => {
    const today = startOfDay(new Date());
    const days: { key: string; label: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const key = iso(d);
      const total = state.expenses.filter((e) => e.date === key).reduce((s, e) => s + e.amount, 0);
      const label = d.toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { weekday: 'short' }).slice(0, 3);
      days.push({ key, label, total });
    }
    const max = Math.max(1, ...days.map((d) => d.total), budget.plannedDaily);
    const avg = Math.round(days.reduce((s, d) => s + d.total, 0) / 7);
    return { days, max, avg };
  }, [state.expenses, budget.plannedDaily, isAr]);

  const topBrand = useMemo(() => {
    const totals = new Map<string, number>();
    for (const e of state.expenses) {
      const k = (e.merchant || e.note || 'Spend').trim();
      totals.set(k, (totals.get(k) ?? 0) + e.amount);
    }
    let best: { name: string; total: number } | null = null;
    for (const [name, total] of totals) {
      if (!best || total > best.total) best = { name, total };
    }
    return best;
  }, [state.expenses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.expenses
      .filter((x) => {
        if (envFilter !== 'all' && x.envelopeId !== envFilter) return false;
        if (!q) return true;
        const env = envMap.get(x.envelopeId);
        return `${x.note} ${x.merchant ?? ''} ${env?.name ?? ''} ${env?.nameAr ?? ''}`.toLowerCase().includes(q);
      })
      .sort((a, b) => (a.date < b.date ? 1 : b.ts - a.ts));
  }, [state.expenses, envFilter, search, envMap]);

  const handleCsv = () => {
    const csv = expensesToCsv(state.expenses, state.envelopes, state.currency);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `pocketbuddy-activity-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    notify(t2('CSV exported', 'تم تصدير CSV'));
  };

  const openEditor = (id?: string) => {
    setEditingBucketId(id ?? state.envelopes[0]?.id ?? '__new__');
    setEditorOpen(true);
  };

  const openEditExp = (exp: Expense) => {
    setEditingExp(exp);
    setEditAmt(String(exp.amount));
    setEditNote(exp.note);
    setEditEnvId(exp.envelopeId);
    setEditMood(exp.mood);
  };

  const handleSaveExp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExp) return;
    const amt = parseFloat(editAmt) || 0;
    if (!(amt > 0)) return;
    updateExpense(editingExp.id, {
      amount: amt,
      note: editNote.trim() || editingExp.note,
      merchant: editNote.trim() || editingExp.merchant,
      envelopeId: editEnvId || editingExp.envelopeId,
      mood: editMood,
    });
    setEditingExp(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div className="eyebrow">{t2('Clean Ledger & Weekly Pulse', 'السجل الأسبوعي والفئات')}</div>
          <h1 className="page-title">{t2('Activity & Buckets', 'السجل وفئات الصرف')}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenRebalance}>
            <ArrowLeftRight size={14} /> {t2('Flex Move', 'نقل مرن')}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleCsv}>
            <Download size={14} /> CSV
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onQuickAdd()}>
            <Plus size={14} /> {t2('Add', 'إضافة')}
          </button>
        </div>
      </div>

      {/* Minimalist 7-Day Nordic Rhythm Sparkbar */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <div className="eyebrow">{t2('7-Day Spending Rhythm', 'إيقاع الصرف خلال ٧ أيام')}</div>
            <div className="num" style={{ fontSize: 13.5, fontWeight: 700, marginTop: 2 }}>
              {t2('Daily avg', 'المتوسط اليومي')}: <span style={{ color: 'var(--brand)' }}>{money(last7.avg)}</span>{' '}
              <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>
                · {t2('Target', 'الهدف')} {money(budget.plannedDaily)}
              </span>
            </div>
          </div>
          {topBrand && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 12, background: 'var(--surface-2)' }}>
              <BrandLogo name={topBrand.name} size={24} radius={7} />
              <div style={{ fontSize: 11.5 }}>
                <span style={{ color: 'var(--ink-muted)' }}>{t2('Top spot:', 'الأكثر صرفاً:')}</span>{' '}
                <strong>{topBrand.name}</strong>
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, alignItems: 'end', height: 78, paddingTop: 6 }}>
          {last7.days.map((d, idx) => {
            const h = d.total > 0 ? Math.max(12, Math.round((d.total / last7.max) * 58)) : 6;
            const isToday = idx === 6;
            const overDay = d.total > budget.plannedDaily;
            return (
              <div key={d.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div
                  title={`${d.label}: ${money(d.total)}`}
                  style={{
                    width: '100%',
                    maxWidth: 28,
                    height: h,
                    borderRadius: 99,
                    background:
                      d.total === 0
                        ? 'var(--surface-2)'
                        : overDay
                          ? 'var(--amber)'
                          : isToday
                            ? 'var(--brand)'
                            : 'color-mix(in srgb, var(--brand) 58%, transparent)',
                    transition: 'height 300ms ease',
                  }}
                />
                <span style={{ fontSize: 10.5, fontWeight: isToday ? 800 : 600, color: isToday ? 'var(--brand)' : 'var(--ink-muted)' }}>
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Editable Buckets */}
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{t2('Categories & Limits', 'الفئات والحدود')}</h2>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="btn-icon" style={{ height: 30 }} onClick={() => openEditor()}>
              <SlidersHorizontal size={13} />
              <span>{t2('Customize', 'تخصيص')}</span>
            </button>
            <button type="button" className="btn-text" onClick={() => openEditor('__new__')}>
              + {t2('New', 'جديدة')}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {budget.envelopes.map((env) => (
            <div key={env.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderTop: '1px solid var(--border)' }}>
              <BucketBadge bucketId={env.id} coverKey={env.coverKey} emoji={env.emoji} size={42} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{localName(env)}</div>
                <div className="num" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  {money(env.spent, { code: false })} {t2('spent', 'مُنفَق')}
                  {env.subtitle ? ` · ${isAr && env.subtitleAr ? env.subtitleAr : env.subtitle}` : ''}
                </div>
              </div>
              <input
                type="number"
                min="0"
                className="input num"
                style={{ width: 104, height: 36, textAlign: 'end', fontWeight: 700 }}
                value={env.limit}
                onChange={(e) => updateEnvelopeLimit(env.id, parseFloat(e.target.value) || 0)}
              />
              <button
                type="button"
                className="btn-icon"
                style={{ height: 32, width: 32, padding: 0, justifyContent: 'center' }}
                aria-label={t2('Edit category', 'تعديل الفئة')}
                onClick={() => openEditor(env.id)}
              >
                <Pencil size={13} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <BucketEditorModal
        key={editingBucketId ?? 'spend-editor'}
        open={editorOpen}
        initialBucketId={editingBucketId}
        onClose={() => setEditorOpen(false)}
      />

      {/* Searchable & Editable Activity */}
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{t2('Transactions', 'المعاملات')}</h2>
          <div style={{ position: 'relative', width: 230, maxWidth: '100%' }}>
            <Search size={14} style={{ position: 'absolute', top: '50%', insetInlineStart: 12, transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
            <input
              className="input"
              style={{ height: 36, paddingInlineStart: 34, fontSize: 13 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t2('Search brand or note...', 'بحث بالعلامة أو الملاحظة...')}
            />
          </div>
        </div>

        <div className="chip-group" style={{ marginBottom: 14 }}>
          <button type="button" className={`chip ${envFilter === 'all' ? 'active' : ''}`} style={{ fontSize: 12, padding: '5px 11px' }} onClick={() => setEnvFilter('all')}>
            {t2('All', 'الكل')}
          </button>
          {state.envelopes.map((e) => (
            <button
              key={e.id}
              type="button"
              className={`chip ${envFilter === e.id ? 'active' : ''}`}
              style={{ fontSize: 12, padding: '5px 11px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onClick={() => setEnvFilter(e.id)}
            >
              <CategoryLogo kind={resolveBucketKind(e.id, e.coverKey)} size={16} framed={false} />
              <span>{localName(e)}</span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: '24px 0', textAlign: 'center', fontSize: 13, color: 'var(--ink-muted)' }}>
            {t2('No transactions match.', 'لا توجد معاملات مطابقة.')}
          </div>
        ) : (
          filtered.map((exp) => {
            const env = envMap.get(exp.envelopeId);
            return (
              <div key={exp.id} className="list-row">
                <BrandLogo name={exp.merchant || exp.note || (env ? env.name : 'Spend')} size={40} radius={12} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>{exp.note || (env ? localName(env) : 'Expense')}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    {env ? localName(env) : ''}{exp.cardLast4 ? ` · ••${exp.cardLast4}` : ''} · <span className="num">{exp.date}</span>{' '}
                    {exp.mood ? MOOD_META[exp.mood].emoji : ''}
                  </div>
                </div>
                <strong className="num" style={{ fontSize: 14 }}>−{money(exp.amount, { code: false })}</strong>
                <button type="button" className="btn-icon" style={{ height: 30, padding: '0 8px' }} aria-label={t2('Edit expense', 'تعديل المصروف')} onClick={() => openEditExp(exp)}>
                  <Pencil size={12.5} />
                </button>
                <button type="button" className="btn-icon" style={{ height: 30, padding: '0 8px' }} aria-label={t2('Delete expense', 'حذف المصروف')} onClick={() => deleteExpense(exp.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })
        )}
      </section>

      {editingExp && (
        <div className="modal-backdrop" onClick={() => setEditingExp(null)} role="dialog" aria-modal="true">
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveExp} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{t2('Edit Transaction', 'تعديل العملية')}</h2>
              <button type="button" className="btn-icon" onClick={() => setEditingExp(null)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <BrandLogo name={editNote || 'Spend'} size={42} radius={12} />
              <input required className="input" style={{ flex: 1, fontWeight: 700 }} value={editNote} onChange={(e) => setEditNote(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label">{t2(`Amount (${state.currency})`, `المبلغ (${state.currency})`)}</label>
              <input required type="number" min="1" className="input num" style={{ fontWeight: 800, fontSize: 18 }} value={editAmt} onChange={(e) => setEditAmt(e.target.value)} />
            </div>
            <div className="field">
              <span className="field-label">{t2('Spending Bucket', 'فئة الصرف')}</span>
              <div className="chip-group">
                {state.envelopes.map((e) => (
                  <button key={e.id} type="button" className={`chip ${editEnvId === e.id ? 'active' : ''}`} onClick={() => setEditEnvId(e.id)}>
                    {localName(e)}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <span className="field-label">{t2('Mood', 'قرار الشراء')}</span>
              <div className="chip-group">
                {(['mindful', 'routine', 'impulsive'] as Mood[]).map((m) => (
                  <button key={m} type="button" className={`chip ${editMood === m ? 'active' : ''}`} onClick={() => setEditMood(editMood === m ? undefined : m)}>
                    {MOOD_META[m].emoji} {isAr ? MOOD_META[m].ar : MOOD_META[m].en}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ color: 'var(--danger)' }}
                onClick={() => {
                  deleteExpense(editingExp.id);
                  setEditingExp(null);
                }}
              >
                <Trash2 size={14} />
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {t2('Save Changes', 'حفظ التعديلات')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
