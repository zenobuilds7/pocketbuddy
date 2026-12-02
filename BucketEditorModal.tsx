import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { CategoryLogo, resolveBucketKind } from './CategoryLogo';
import type { BucketCoverKey } from '../types';

const ICON_CHOICES: BucketCoverKey[] = [
  'living',
  'transport',
  'dining',
  'personal',
  'goal_travel',
  'goal_studio',
  'ecommerce',
  'subscription',
  'consulting',
  'social_media',
];

interface BucketEditorModalProps {
  open: boolean;
  initialBucketId?: string | null;
  onClose: () => void;
}

export function BucketEditorModal({ open, initialBucketId, onClose }: BucketEditorModalProps) {
  const { state, budget, money, t2, addEnvelope, updateEnvelope, deleteEnvelope } = useApp();
  const isAr = state.language === 'ar';

  const [selectedId, setSelectedId] = useState<string>(
    initialBucketId ?? state.envelopes[0]?.id ?? '__new__',
  );

  // New bucket draft
  const [newName, setNewName] = useState('');
  const [newSub, setNewSub] = useState('');
  const [newLimit, setNewLimit] = useState('2500');
  const [newIcon, setNewIcon] = useState<BucketCoverKey>('personal');

  if (!open) return null;

  const active = state.envelopes.find((e) => e.id === selectedId);
  const isNew = selectedId === '__new__' || !active;
  const allocated = state.envelopes.reduce((s, e) => s + e.limit, 0);
  const unallocated = budget.spendableMonthly - allocated;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addEnvelope({
      name: newName.trim(),
      subtitle: newSub.trim() || undefined,
      emoji: '✨',
      coverKey: newIcon,
      limit: Math.max(0, parseFloat(newLimit) || 0),
    });
    setNewName('');
    setNewSub('');
    setNewLimit('2500');
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
        style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 480 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
              {t2('Customize Spending Buckets', 'تخصيص فئات الصرف')}
            </h2>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
              {t2('Rename, tweak vibes, adjust limits, or add your own.', 'عدّل الأسماء والأوصاف والحدود أو أضف فئتك الخاصة.')}
            </div>
          </div>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* Bucket Selector Strip */}
        <div className="chip-group">
          {state.envelopes.map((e) => (
            <button
              key={e.id}
              type="button"
              className={`chip ${selectedId === e.id ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 11px', fontSize: 12 }}
              onClick={() => setSelectedId(e.id)}
            >
              <CategoryLogo kind={resolveBucketKind(e.id, e.coverKey)} size={16} framed={false} />
              <span>{isAr && e.nameAr ? e.nameAr : e.name}</span>
            </button>
          ))}
          <button
            type="button"
            className={`chip ${isNew ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 11px', fontSize: 12 }}
            onClick={() => setSelectedId('__new__')}
          >
            <Plus size={13} />
            <span>{t2('New Bucket', 'فئة جديدة')}</span>
          </button>
        </div>

        {/* Allocation Summary Bar */}
        <div
          className="num"
          style={{
            padding: '10px 13px',
            borderRadius: 13,
            background: 'var(--surface-muted)',
            border: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 12,
          }}
        >
          <span style={{ color: 'var(--ink-muted)' }}>
            {t2('Buckets Total', 'إجمالي الفئات')}: <strong style={{ color: 'var(--ink)' }}>{money(allocated)}</strong>
          </span>
          <strong style={{ color: unallocated < 0 ? 'var(--amber)' : 'var(--positive)' }}>
            {unallocated >= 0
              ? `${money(unallocated)} ${t2('unassigned', 'غير موزع')}`
              : `${money(-unallocated)} ${t2('over pool', 'أعلى من المتاح')}`}
          </strong>
        </div>

        {!isNew && active ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div className="field">
              <label className="field-label">{t2('Bucket Name', 'اسم الفئة')}</label>
              <input
                className="input"
                style={{ fontWeight: 700 }}
                value={isAr && active.nameAr ? active.nameAr : active.name}
                onChange={(e) =>
                  updateEnvelope(active.id, isAr ? { nameAr: e.target.value } : { name: e.target.value })
                }
                placeholder={t2('e.g. Sips & Bites', 'مثال: قهوة ولقمة')}
              />
            </div>

            <div className="field">
              <label className="field-label">{t2('Fun Description / Vibe', 'وصف قصير مميز')}</label>
              <input
                className="input"
                value={isAr && active.subtitleAr !== undefined ? active.subtitleAr : (active.subtitle ?? '')}
                onChange={(e) =>
                  updateEnvelope(
                    active.id,
                    isAr ? { subtitleAr: e.target.value } : { subtitle: e.target.value },
                  )
                }
                placeholder={t2('e.g. Coffee runs, cravings & dinners', 'مثال: قهوة، مطاعم وخروجات')}
              />
            </div>

            <div className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="field-label">{t2(`Monthly Limit (${state.currency})`, `الحد الشهري (${state.currency})`)}</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ height: 26, padding: '0 8px', fontSize: 11.5 }}
                    onClick={() => updateEnvelope(active.id, { limit: Math.max(0, active.limit - 500) })}
                  >
                    −500
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ height: 26, padding: '0 8px', fontSize: 11.5 }}
                    onClick={() => updateEnvelope(active.id, { limit: active.limit + 500 })}
                  >
                    +500
                  </button>
                </div>
              </div>
              <input
                type="number"
                min="0"
                className="input num"
                style={{ fontWeight: 800, fontSize: 16 }}
                value={active.limit}
                onChange={(e) => updateEnvelope(active.id, { limit: Math.max(0, parseFloat(e.target.value) || 0) })}
              />
            </div>

            <div className="field">
              <span className="field-label">{t2('Minimalist Animated Logo', 'الشعار المتحرك البسيط')}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {ICON_CHOICES.map((ic) => {
                  const chosen = resolveBucketKind(active.id, active.coverKey) === ic;
                  return (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => updateEnvelope(active.id, { coverKey: ic })}
                      style={{
                        padding: 3,
                        borderRadius: 14,
                        border: `2px solid ${chosen ? 'var(--brand)' : 'transparent'}`,
                        background: chosen ? 'var(--brand-soft)' : 'transparent',
                      }}
                    >
                      <CategoryLogo kind={ic} size={38} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, paddingTop: 4 }}>
              {state.envelopes.length > 1 ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => {
                    const next = state.envelopes.find((x) => x.id !== active.id);
                    deleteEnvelope(active.id);
                    setSelectedId(next?.id ?? '__new__');
                  }}
                >
                  <Trash2 size={14} /> {t2('Delete', 'حذف')}
                </button>
              ) : (
                <span />
              )}
              <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
                {t2('Done', 'تم')}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div className="field">
              <label className="field-label">{t2('New Bucket Name', 'اسم الفئة الجديدة')}</label>
              <input
                required
                autoFocus
                className="input"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t2('e.g. Weekend Escapes, Gym & Sweat', 'مثال: الجيم واللياقة، رحلات سريعة')}
              />
            </div>
            <div className="field">
              <label className="field-label">{t2('Fun Description', 'وصف قصير مميز')}</label>
              <input
                className="input"
                value={newSub}
                onChange={(e) => setNewSub(e.target.value)}
                placeholder={t2('e.g. Workouts, shakes & gear', 'مثال: اشتراك الجيم ومستلزماته')}
              />
            </div>
            <div className="field">
              <label className="field-label">{t2(`Monthly Limit (${state.currency})`, `الحد الشهري (${state.currency})`)}</label>
              <input
                type="number"
                min="0"
                className="input num"
                style={{ fontWeight: 800 }}
                value={newLimit}
                onChange={(e) => setNewLimit(e.target.value)}
              />
            </div>
            <div className="field">
              <span className="field-label">{t2('Minimalist Animated Logo', 'اختر الشعار المتحرك')}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {ICON_CHOICES.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setNewIcon(ic)}
                    style={{
                      padding: 3,
                      borderRadius: 14,
                      border: `2px solid ${newIcon === ic ? 'var(--brand)' : 'transparent'}`,
                      background: newIcon === ic ? 'var(--brand-soft)' : 'transparent',
                    }}
                  >
                    <CategoryLogo kind={ic} size={38} />
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <Plus size={15} /> {t2('Create Spending Bucket', 'إنشاء الفئة')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
