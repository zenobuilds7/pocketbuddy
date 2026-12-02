import { useState } from 'react';
import { Check, Cloud, LogOut, Moon, Plus, RefreshCw, RotateCcw, Sun, Trash2 } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { CategoryLogo } from '../components/CategoryLogo';
import { PAY_FREQ_META, SIDE_CAT_META, TEMPLATE_META } from '../lib/i18n';
import {
  CURRENCIES,
  REGIONS,
  type BudgetTemplate,
  type PayFrequency,
  type RegionCode,
  type SideIncomeCategory,
} from '../types';

const FREQS: PayFrequency[] = ['daily', 'weekly', 'monthly'];
const SIDE_CATS: SideIncomeCategory[] = ['social_media', 'subscription', 'services', 'ecommerce', 'consulting'];
const TEMPLATES: BudgetTemplate[] = ['balanced', 'essentials', 'saver'];

export function SettingsView() {
  const {
    state,
    budget,
    cloudConfigured,
    authUser,
    syncStatus,
    lastSyncedAt,
    money,
    t2,
    updateState,
    setLanguage,
    setTheme,
    setRegion,
    setCurrency,
    applyTemplate,
    addSideStream,
    deleteSideStream,
    signOut,
    syncNow,
    resetDemo,
  } = useApp();

  const isAr = state.language === 'ar';
  const [newCat, setNewCat] = useState<SideIncomeCategory>('social_media');
  const [newLabel, setNewLabel] = useState('');
  const [newAmt, setNewAmt] = useState('');
  const [newFreq, setNewFreq] = useState<PayFrequency>('monthly');

  const handleAddStream = () => {
    const amt = parseFloat(newAmt) || 0;
    if (!(amt > 0)) return;
    addSideStream({ category: newCat, label: newLabel.trim(), amount: amt, frequency: newFreq });
    setNewLabel('');
    setNewAmt('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <div className="eyebrow">{t2('Preferences', 'التفضيلات')}</div>
        <h1 className="page-title">{t2('Your Space & Setup', 'مساحتك وإعداداتك')}</h1>
      </div>

      {/* Appearance, Region & Currency */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="grid-2">
          <div className="field">
            <span className="field-label">{t2('Theme (Nordic Forest)', 'المظهر (نورديك فورست)')}</span>
            <div className="grid-2" style={{ gap: 8 }}>
              <button type="button" className={`btn btn-sm ${state.theme === 'light' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTheme('light')}>
                <Sun size={14} /> {t2('Forest Light', 'فاتح هادئ')}
              </button>
              <button type="button" className={`btn btn-sm ${state.theme === 'dark' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTheme('dark')}>
                <Moon size={14} /> {t2('Pine Night', 'ليلي داكن')}
              </button>
            </div>
          </div>
          <div className="field">
            <span className="field-label">{t2('Language', 'اللغة')}</span>
            <div className="grid-2" style={{ gap: 8 }}>
              <button type="button" className={`btn btn-sm ${state.language === 'en' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setLanguage('en')}>
                English
              </button>
              <button type="button" className={`btn btn-sm ${state.language === 'ar' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setLanguage('ar')}>
                العربية
              </button>
            </div>
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label">{t2('Region / Country', 'المنطقة / الدولة')}</label>
            <select className="select" value={state.region} onChange={(e) => setRegion(e.target.value as RegionCode, true)}>
              {REGIONS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.flag} {isAr ? r.nameAr : r.name} ({r.defaultCurrency})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <span className="field-label">{t2('Currency', 'العملة')}</span>
            <div className="chip-group">
              {CURRENCIES.map((c) => (
                <button key={c.code} type="button" className={`chip ${state.currency === c.code ? 'active' : ''}`} style={{ padding: '5px 10px' }} onClick={() => setCurrency(c.code)}>
                  <strong className="mono">{c.code}</strong>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Income, Pay Frequency & Side Streams */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{t2('Salary & Payday', 'الراتب ودورة القبض')}</h2>

        <div className="chip-group">
          {FREQS.map((f) => (
            <button
              key={f}
              type="button"
              className={`chip ${state.payFrequency === f ? 'active' : ''}`}
              onClick={() => updateState((s) => ({ ...s, payFrequency: f }))}
            >
              {isAr ? PAY_FREQ_META[f].ar : PAY_FREQ_META[f].en}
            </button>
          ))}
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label">{t2(`Salary (${state.currency})`, `الراتب (${state.currency})`)}</label>
            <input
              type="number"
              min="0"
              className="input num"
              style={{ fontWeight: 700 }}
              value={state.salary}
              onChange={(e) => updateState((s) => ({ ...s, hasSalary: true, salary: Math.max(0, parseFloat(e.target.value) || 0) }))}
            />
          </div>
          <div className="field">
            <label className="field-label">{t2('Save First (%)', 'الادخار أولاً (%)')} · {money(budget.savingsMonthly)}</label>
            <div style={{ paddingTop: 12 }}>
              <input
                type="range"
                className="range-slider"
                min={0}
                max={45}
                value={state.savingsReservePct}
                onChange={(e) => updateState((s) => ({ ...s, budgetTemplate: 'custom', savingsReservePct: Number(e.target.value) }))}
              />
            </div>
          </div>
        </div>

        {/* Compact Side Income Streams Manager */}
        <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="eyebrow">⚡ {t2('Side Income Streams', 'مصادر الدخل الإضافي')}</span>
            <strong className="num" style={{ fontSize: 13, color: 'var(--brand)' }}>
              +{money(budget.sideIncomeMonthly)}/{t2('mo', 'شهر')}
            </strong>
          </div>

          {state.sideStreams.map((st) => {
            const meta = SIDE_CAT_META[st.category];
            return (
              <div key={st.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 12px', borderRadius: 12, background: 'var(--surface-muted)', fontSize: 13 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                  <CategoryLogo kind={st.category} size={30} />
                  <strong>{st.label || (isAr ? meta.ar : meta.en)}</strong>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong className="num">{money(st.amount, { code: false })}/{st.frequency[0]}</strong>
                  <button type="button" className="btn-icon" style={{ height: 28, padding: '0 7px' }} onClick={() => deleteSideStream(st.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="chip-group">
            {SIDE_CATS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${newCat === cat ? 'active' : ''}`}
                style={{ padding: '5px 10px', fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => setNewCat(cat)}
              >
                <CategoryLogo kind={cat} size={16} framed={false} />
                <span>{isAr ? SIDE_CAT_META[cat].ar : SIDE_CAT_META[cat].en}</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input className="input" style={{ flex: 1, minWidth: 130, height: 38 }} value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder={t2('Stream name', 'اسم المصدر')} />
            <input type="number" min="0" className="input num" style={{ width: 100, height: 38 }} value={newAmt} onChange={(e) => setNewAmt(e.target.value)} placeholder={t2('Amount', 'المبلغ')} />
            <select className="select" style={{ width: 96, height: 38 }} value={newFreq} onChange={(e) => setNewFreq(e.target.value as PayFrequency)}>
              {FREQS.map((f) => (
                <option key={f} value={f}>{isAr ? PAY_FREQ_META[f].ar : PAY_FREQ_META[f].en}</option>
              ))}
            </select>
            <button type="button" className="btn btn-primary btn-sm" style={{ height: 38 }} onClick={handleAddStream}>
              <Plus size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* One-Tap Simple Templates */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{t2('Simple Templates', 'القوالب البسيطة')}</h2>
        <div className="grid-3">
          {TEMPLATES.map((tpl) => {
            const m = TEMPLATE_META[tpl];
            const active = state.budgetTemplate === tpl;
            return (
              <button
                key={tpl}
                type="button"
                onClick={() => applyTemplate(tpl)}
                style={{
                  textAlign: 'start',
                  padding: 13,
                  borderRadius: 15,
                  border: `1.5px solid ${active ? 'var(--brand)' : 'var(--border)'}`,
                  background: active ? 'var(--brand-soft)' : 'var(--surface-muted)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <CategoryLogo kind={tpl} size={34} />
                  {active && <Check size={15} color="var(--brand)" strokeWidth={3} />}
                </div>
                <div style={{ fontWeight: 800, fontSize: 13 }}>{isAr ? m.ar : m.en}</div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => applyTemplate('recommend')}
          style={{
            textAlign: 'start',
            padding: '12px 14px',
            borderRadius: 15,
            border: `1.5px dashed ${state.budgetTemplate === 'recommend' ? 'var(--brand)' : 'var(--border-strong)'}`,
            background: state.budgetTemplate === 'recommend' ? 'var(--brand-soft)' : 'var(--surface-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <CategoryLogo kind="recommend" size={38} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 13 }}>
                {isAr ? TEMPLATE_META.recommend.ar : TEMPLATE_META.recommend.en}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                {isAr ? TEMPLATE_META.recommend.descAr : TEMPLATE_META.recommend.descEn}
              </div>
            </div>
          </div>
          {state.budgetTemplate === 'recommend' && <Check size={16} color="var(--brand)" strokeWidth={3} />}
        </button>

        <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateState((s) => ({ ...s, authenticated: false, onboarded: false }))}>
            {t2('Login / Starter Page', 'صفحة الدخول والبداية')}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateState((s) => ({ ...s, authenticated: true, onboarded: false }))}>
            {t2('Re-run 3-Step Setup', 'إعادة الإعداد السريع')}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={resetDemo}>
            <RotateCcw size={14} /> {t2('Reset Sample', 'استعادة النموذج')}
          </button>
        </div>
      </section>

      {/* Profile, Security Shield & Multi-Device Sync Ready */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <div className="eyebrow">{t2('Account & Data Safety', 'الحساب وحماية البيانات')}</div>
            <h2 style={{ margin: '2px 0 0', fontSize: 15, fontWeight: 800 }}>{t2('Profile, Encryption & Cloud Sync', 'الملف الشخصي والتشفير والمزامنة')}</h2>
          </div>
          <span className="badge badge-brand" style={{ fontSize: 11 }}>
            🔒 {t2('AES-256 Encrypted Vault', 'خزنة مشفّرة AES-256')}
          </span>
        </div>

        <div
          style={{
            padding: '12px 14px',
            borderRadius: 14,
            background: 'var(--brand-soft)',
            border: '1px solid var(--border-strong)',
            fontSize: 12.5,
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--brand)', display: 'block', marginBottom: 3 }}>
            🛡️ {t2('Zero Bank Access Guarantee', 'ضمان عدم الوصول لحسابك البنكي')}
          </strong>
          {t2(
            "All sensitive profile and card details are kept encrypted (AES-256-GCM) and stored safely inside your database only. We don't access anything related to your bank account or any related information — PocketBuddy only catches the SMS or bank alert messages you choose to parse.",
            'جميع بياناتك الحساسة وبيانات البطاقات مشفّرة (AES-256-GCM) ومحفوظة بأمان داخل قاعدة البيانات فقط. نحن لا نصل إلى أي شيء يخص حسابك البنكي أو بياناتك المصرفية — بوكيت بادي يلتقط رسائل وإشعارات البنك التي تختارها فقط.',
          )}
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label">{t2('Full Name', 'الاسم الكامل')}</label>
            <input
              className="input"
              value={state.profile.name}
              onChange={(e) => updateState((s) => ({ ...s, profile: { ...s.profile, name: e.target.value } }))}
            />
          </div>
          <div className="field">
            <label className="field-label">{t2('Email (encrypted)', 'البريد الإلكتروني (مشفّر)')}</label>
            <input
              className="input"
              type="email"
              value={state.profile.email}
              onChange={(e) => updateState((s) => ({ ...s, profile: { ...s.profile, email: e.target.value } }))}
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label">{t2('Phone Number (encrypted)', 'رقم الهاتف (مشفّر)')}</label>
            <input
              className="input"
              value={state.profile.phone}
              onChange={(e) => updateState((s) => ({ ...s, profile: { ...s.profile, phone: e.target.value } }))}
            />
          </div>
          <div className="field">
            <label className="field-label">{t2('Age', 'العمر')}</label>
            <input
              className="input num"
              value={state.profile.age}
              onChange={(e) => updateState((s) => ({ ...s, profile: { ...s.profile, age: e.target.value } }))}
            />
          </div>
        </div>

        <div
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            background: authUser ? 'var(--brand-soft)' : 'var(--surface-muted)',
            border: `1px ${authUser ? 'solid' : 'dashed'} var(--border-strong)`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ minWidth: 200 }}>
            <div style={{ fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Cloud size={15} color="var(--brand)" />
              <span>
                {authUser
                  ? syncStatus === 'synced'
                    ? t2('Multi-Device Cloud Sync Active', 'المزامنة السحابية الفورية نشطة')
                    : syncStatus === 'syncing' || syncStatus === 'connecting'
                      ? t2('Syncing Encrypted Vault…', 'جاري مزامنة الخزنة المشفّرة…')
                      : syncStatus === 'offline'
                        ? t2('Offline — Auto-Sync Queued', 'غير متصل — ستتم المزامنة تلقائياً')
                        : t2('Sync Needs Attention', 'تحتاج المزامنة لإعادة المحاولة')
                  : cloudConfigured
                    ? t2('Cloud Sync Ready — Sign In to Sync', 'المزامنة جاهزة — سجّل الدخول للمزامنة')
                    : t2('Local Encrypted Vault Mode', 'وضع الخزنة المحلية المشفّرة')}
              </span>
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 3 }}>
              {authUser
                ? `${authUser.email}${lastSyncedAt ? ` · ${t2('Last synced', 'آخر مزامنة')} ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}`
                : cloudConfigured
                  ? t2('Sign in on your phone, tablet, or laptop to sync in real time.', 'سجّل الدخول من هاتفك أو جهازك اللوحي للمزامنة الفورية.')
                  : t2('Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY (see LAUNCH_GUIDE.md) to activate live multi-device sync.', 'أضف مفاتيح Supabase (انظر LAUNCH_GUIDE.md) لتفعيل المزامنة الفورية عبر الأجهزة.')}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {authUser && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => void syncNow()}>
                <RefreshCw size={13} />
                <span>{t2('Sync Now', 'مزامنة الآن')}</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
                a.download = `pocketbuddy-backup-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
              }}
            >
              {t2('Export Backup', 'تصدير نسخة')}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--danger)' }}
              onClick={() => void signOut()}
            >
              <LogOut size={13} />
              <span>{t2('Sign Out', 'تسجيل الخروج')}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
