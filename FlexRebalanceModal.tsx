import React, { useState } from 'react';
import { ArrowLeftRight, X } from 'lucide-react';
import { useApp } from '../state/AppContext';

interface FlexRebalanceModalProps {
  open: boolean;
  onClose: () => void;
}

export function FlexRebalanceModal({ open, onClose }: FlexRebalanceModalProps) {
  const { state, budget, money, t2, rebalanceEnvelopes } = useApp();
  const [fromId, setFromId] = useState(budget.envelopes[0]?.id ?? '');
  const [toId, setToId] = useState(budget.envelopes[1]?.id ?? budget.envelopes[0]?.id ?? '');
  const [amount, setAmount] = useState('500');

  if (!open) return null;

  const amtNum = Math.max(0, parseFloat(amount) || 0);
  const canMove = Boolean(fromId && toId && fromId !== toId && amtNum > 0);
  const localName = (e: { name: string; nameAr?: string }) =>
    state.language === 'ar' && e.nameAr ? e.nameAr : e.name;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canMove) return;
    rebalanceEnvelopes(fromId, toId, amtNum);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ArrowLeftRight size={18} color="var(--brand)" />
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{t2('Flex Move Budget', 'نقل مرن بين الفئات')}</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--ink-muted)' }}>
          {t2(
            'Shift leftover budget from one bucket to cover another without breaking your plan.',
            'انقل الفائض من فئة لأخرى بمرونة بدون كسر ميزانيتك.',
          )}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div className="field">
            <label className="field-label">{t2('Move from', 'نقل من')}</label>
            <select className="select" value={fromId} onChange={(e) => setFromId(e.target.value)}>
              {budget.envelopes.map((env) => (
                <option key={env.id} value={env.id}>
                  {env.emoji} {localName(env)} ({money(env.left)} {t2('left', 'متبقٍ')})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label">{t2('Move to', 'نقل إلى')}</label>
            <select className="select" value={toId} onChange={(e) => setToId(e.target.value)}>
              {budget.envelopes.map((env) => (
                <option key={env.id} value={env.id}>
                  {env.emoji} {localName(env)} ({money(env.left)} {t2('left', 'متبقٍ')})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label">{t2('Amount', 'المبلغ')} ({state.currency})</label>
            <input
              type="number"
              min="1"
              className="input num"
              style={{ fontSize: 16, fontWeight: 700 }}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 4 }} disabled={!canMove}>
            <ArrowLeftRight size={15} /> {t2('Transfer Budget', 'تأكيد النقل')}
          </button>
        </form>
      </div>
    </div>
  );
}
