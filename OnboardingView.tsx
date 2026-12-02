import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Globe, Moon, Plus, Sun, Trash2 } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { PocketBuddyLogo } from '../components/Sidebar';
import { CategoryLogo } from '../components/CategoryLogo';
import { uid } from '../lib/engine';
import { PAY_FREQ_META, SIDE_CAT_META, TEMPLATE_META, WEEKDAYS_AR, WEEKDAYS_EN } from '../lib/i18n';
import {
  CURRENCIES,
  REGIONS,
  type BudgetTemplate,
  type CurrencyCode,
  type PayFrequency,
  type RegionCode,
  type SideIncomeCategory,
  type SideIncomeStream,
} from '../types';

const SIDE_CATS: SideIncomeCategory[] = ['social_media', 'subscription', 'services', 'ecommerce', 'consulting'];
const FREQS: PayFrequency[] = ['daily', 'weekly', 'monthly'];
const TEMPLATES: BudgetTemplate[] = ['balanced', 'essentials', 'saver'];

export function OnboardingView() {
  const { state, t2, setLanguage, setTheme, updateState, resetDemo, notify } = useApp();
  const isAr = state.language === 'ar';

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Database-ready Profile
  const [name, setName] = useState(state.profile.name || '');
  const [email, setEmail] = useState(state.profile.email || '');
  const [phone, setPhone] = useState(state.profile.phone || '');
  const [age, setAge] = useState(state.profile.age || '');
  const [region, setRegion] = useState<RegionCode>(state.region);
  const [currency, setCurrency] = useState<CurrencyCode>(state.currency);

  // Step 2: Salary, Side Income, or Both + Daily/Weekly/Monthly
  const [hasSalary, setHasSalary] = useState(state.hasSalary);
  const [hasSideIncome, setHasSideIncome] = useState(state.hasSideIncome);
  const [salaryAmt, setSalaryAmt] = useState(String(state.salary || ''));
  const [payFreq, setPayFreq] = useState<PayFrequency>(state.payFrequency);
  const [payday, setPayday] = useState(state.payday || 25);
  const [payWeekday, setPayWeekday] = useState(state.paydayWeekday || 0);
  const [streams, setStreams] = useState<SideIncomeStream[]>(state.sideStreams);
  const [newCat, setNewCat] = useState<SideIncomeCategory>('social_media');
  const [newLabel, setNewLabel] = useState('');
  const [newAmt, setNewAmt] = useState('');
  const [newFreq, setNewFreq] = useState<PayFrequency>('monthly');

  // Step 3: 3 Direct Choices + "Not Sure Yet (Recommend After Month 1)"
  const [template, setTemplate] = useState<BudgetTemplate>('balanced');

  const salMonthly = hasSalary ? (parseFloat(salaryAmt) || 0) * PAY_FREQ_META[payFreq].toMonth : 0;
  const sideMonthly = hasSideIncome
    ? streams.reduce((s, st) => s + st.amount * PAY_FREQ_META[st.frequency].toMonth, 0)
    : 0;
  const totalMonthly = salMonthly + sideMonthly;
  const savingsPct = TEMPLATE_META[template].savingsPct;
  const savingsMonthly = Math.round((totalMonthly * savingsPct) / 100);
  const spendableMonthly = Math.max(0, totalMonthly - savingsMonthly);
  const dailySafe = Math.round(spendableMonthly / 30);

  const fmt = (n: number) => `${currency} ${Math.round(n).toLocaleString('en-US')}`;

  const addStream = () => {
    const amt = parseFloat(newAmt) || 0;
    if (!(amt > 0)) return;
    setStreams((prev) => [
      ...prev,
      { id: uid(), category: newCat, label: newLabel.trim(), amount: amt, frequency: newFreq },
    ]);
    setNewLabel('');
    setNewAmt('');
  };

  const canContinue2 = (hasSalary && (parseFloat(salaryAmt) || 0) > 0) || (hasSideIncome && streams.length > 0);

  const handleLaunch = () => {
    const meta = TEMPLATE_META[template];
    const baseEnvelopes = [
      { id: 'c-living', emoji: '🛒', coverKey: 'living' as const, name: 'Daily Pantry', nameAr: 'البيت والمونة', subtitle: 'Groceries, fresh runs & staples', subtitleAr: 'سوبرماركت ومقاضي البيت' },
      { id: 'c-move', emoji: '🚗', coverKey: 'transport' as const, name: 'On the Move', nameAr: 'في الطريق', subtitle: 'Rides, fuel & getting places', subtitleAr: 'أوبر، بنزين وتنقلاتك' },
      { id: 'c-fun', emoji: '☕', coverKey: 'dining' as const, name: 'Sips & Bites', nameAr: 'قهوة ولقمة', subtitle: 'Coffee runs, cravings & dinners', subtitleAr: 'قهوة، مطاعم وخروجات' },
      { id: 'c-self', emoji: '✨', coverKey: 'personal' as const, name: 'Treat Yourself', nameAr: 'دلع نفسك', subtitle: 'Mood buys, self-care & wildcards', subtitleAr: 'مشترياتك الخاصة ورفاهياتك' },
    ].map((e, i) => ({
      ...e,
      limit: Math.round(((spendableMonthly * (meta.weights[i] ?? 20)) / 100) / 10) * 10,
    }));

    updateState((prev) => ({
      ...prev,
      onboarded: true,
      isSampleMode: false,
      region,
      currency,
      profile: {
        name: name.trim() || t2('My Budget', 'ميزانيتي'),
        email: email.trim(),
        phone: phone.trim(),
        age: age.trim(),
      },
      hasSalary,
      hasSideIncome,
      salary: hasSalary ? Math.max(0, parseFloat(salaryAmt) || 0) : 0,
      payFrequency: payFreq,
      payday,
      paydayWeekday: payWeekday,
      sideStreams: hasSideIncome ? streams : [],
      budgetTemplate: template,
      savingsReservePct: savingsPct,
      bills: [],
      envelopes: baseEnvelopes,
      goals:
        savingsMonthly > 0
          ? [
              {
                id: uid(),
                emoji: '🛡️',
                name: 'Emergency Safety Net',
                nameAr: 'احتياطي الطوارئ',
                targetAmount: Math.max(savingsMonthly * 6, 15000),
                savedAmount: 0,
                monthlyContribution: savingsMonthly,
                isEmergency: true,
              },
            ]
          : [],
      expenses: [],
    }));
    notify(
      template === 'recommend'
        ? t2('Month 1 Smart Tracking started — we will recommend your ideal plan!', 'بدأ التتبع الذكي للشهر الأول — سنوصي بخطتك المثالية تلقائياً!')
        : t2('Your Nordic Forest PocketBuddy is live!', 'ميزانيتك جاهزة الآن!'),
    );
  };

  return (
    <div style={{ minHeight: '100vh', padding: '20px 16px 64px' }}>
      <div style={{ maxWidth: 620, margin: '0 auto' }}>
        {/* Clean Top Bar */}
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark">
              <PocketBuddyLogo size={18} />
            </div>
            <div>
              <div className="brand-title">{t2('PocketBuddy', 'بوكيت بادي')}</div>
              <div className="brand-sub">{t2('Calm Salary & Budget Control', 'تحكم مالي هادئ وبسيط')}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn-icon"
              onClick={() => setTheme(state.theme === 'light' ? 'dark' : 'light')}
            >
              {state.theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              <span>{state.theme === 'light' ? t2('Dark', 'داكن') : t2('Light', 'فاتح')}</span>
            </button>
            <button
              type="button"
              className="btn-icon"
              onClick={() => setLanguage(isAr ? 'en' : 'ar')}
            >
              <Globe size={14} />
              <span>{isAr ? 'EN' : 'عربي'}</span>
            </button>
          </div>
        </header>

        {/* Minimal Step Progress */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {([1, 2, 3] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => (n <= step || (n === 2) || canContinue2 ? setStep(n) : null)}
                style={{
                  height: 6,
                  width: step === n ? 36 : 14,
                  borderRadius: 99,
                  border: 'none',
                  background: step >= n ? 'var(--brand)' : 'var(--border)',
                  transition: 'all 220ms ease',
                }}
                aria-label={`Step ${n}`}
              />
            ))}
            <span style={{ fontSize: 12, fontWeight: 650, color: 'var(--ink-muted)', marginInlineStart: 4 }}>
              {t2(`Step ${step} of 3`, `الخطوة ${step} من 3`)}
            </span>
          </div>

          <button
            type="button"
            className="btn-text"
            onClick={() => {
              resetDemo();
              updateState((s) => ({ ...s, onboarded: true, isSampleMode: true }));
            }}
          >
            {t2('Explore sample →', 'استكشاف النموذج ←')}
          </button>
        </div>

        {/* STEP 1: PROFILE (DATABASE-READY) */}
        {step === 1 && (
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <div className="eyebrow" style={{ color: 'var(--brand)' }}>
                {t2('Welcome to PocketBuddy', 'أهلاً بك في بوكيت بادي')}
              </div>
              <h1 className="page-title">{t2('Let’s set up your space.', 'لنضبط مساحتك المالية.')}</h1>
              <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--ink-muted)' }}>
                {t2(
                  'Quick profile details to personalize your budget and sync across devices when cloud sync launches.',
                  'بيانات بسيطة لتخصيص ميزانيتك وتجهيز حسابك للمزامنة على كل أجهزتك.',
                )}
              </p>
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="field-label">{t2('Full Name', 'الاسم الكامل')}</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Karim Ahmed" />
              </div>
              <div className="field">
                <label className="field-label">{t2('Email Address', 'البريد الإلكتروني')}</label>
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@email.com" />
              </div>
              <div className="field">
                <label className="field-label">{t2('Phone Number', 'رقم الهاتف')}</label>
                <input className="input num" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+20 100 ..." />
              </div>
              <div className="field">
                <label className="field-label">{t2('Age', 'العمر')}</label>
                <input className="input num" type="number" min="15" max="99" value={age} onChange={(e) => setAge(e.target.value)} placeholder="28" />
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="field-label">{t2('Region / Country', 'المنطقة / الدولة')}</label>
                <select
                  className="select"
                  value={region}
                  onChange={(e) => {
                    const next = e.target.value as RegionCode;
                    setRegion(next);
                    const found = REGIONS.find((r) => r.code === next);
                    if (found) setCurrency(found.defaultCurrency);
                  }}
                >
                  {REGIONS.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.flag} {isAr ? r.nameAr : r.name} ({r.defaultCurrency})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <span className="field-label">{t2('Primary Currency', 'العملة الأساسية')}</span>
                <div className="chip-group">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      className={`chip ${currency === c.code ? 'active' : ''}`}
                      style={{ padding: '5px 10px' }}
                      onClick={() => setCurrency(c.code)}
                    >
                      <strong className="mono">{c.code}</strong>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '11px 13px',
                borderRadius: 14,
                background: 'var(--brand-soft)',
                border: '1px solid var(--border-strong)',
                fontSize: 12,
                lineHeight: 1.5,
                color: 'var(--ink-secondary)',
              }}
            >
              <strong style={{ color: 'var(--brand)' }}>
                🔒 {t2('Encrypted & Bank-Free Privacy:', 'تشفير كامل وبدون أي وصول لحسابك البنكي:')}
              </strong>{' '}
              {t2(
                "All sensitive details are encrypted (AES-256) and stored safely inside your database only. We don't access anything related to your bank account or any related information — PocketBuddy only catches SMS or bank alert messages you choose.",
                'جميع بياناتك الحساسة مشفّرة (AES-256) ومحفوظة بأمان داخل قاعدة البيانات فقط. نحن لا نصل إلى أي شيء يخص حسابك البنكي — بوكيت بادي يلتقط رسائل وإشعارات البنك التي تختارها فقط.',
              )}
            </div>

            <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={() => setStep(2)}>
              <span>{t2('Continue to Income', 'التالي: مصادر الدخل')}</span>
              <ArrowRight size={16} />
            </button>
          </section>
        )}

        {/* STEP 2: SALARY, SIDE INCOME, OR BOTH + DAILY/WEEKLY/MONTHLY */}
        {step === 2 && (
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <div className="eyebrow" style={{ color: 'var(--brand)' }}>
                {t2('Your Income Sources', 'مصادر دخلك')}
              </div>
              <h1 className="page-title">{t2('How do you earn?', 'كيف تحصل على دخلك؟')}</h1>
              <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--ink-muted)' }}>
                {t2(
                  'Choose Salary, Side Income, or both — with Daily, Weekly, or Monthly paydays.',
                  'اختر الراتب، أو الدخل الإضافي، أو كليهما مع تحديد دورية القبض.',
                )}
              </p>
            </div>

            <div className="grid-2">
              <button
                type="button"
                onClick={() => {
                  if (hasSalary && !hasSideIncome) return;
                  setHasSalary(!hasSalary);
                }}
                style={{
                  textAlign: 'start',
                  padding: 16,
                  borderRadius: 18,
                  border: `1.5px solid ${hasSalary ? 'var(--brand)' : 'var(--border)'}`,
                  background: hasSalary ? 'var(--brand-soft)' : 'var(--surface-muted)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <CategoryLogo kind="salary" size={38} />
                  {hasSalary && <Check size={17} color="var(--brand)" strokeWidth={3} />}
                </div>
                <div style={{ fontWeight: 800, fontSize: 14.5 }}>{t2('Salary', 'الراتب الأساسي')}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {t2('Daily, weekly, or monthly', 'يومي، أسبوعي، أو شهري')}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (hasSideIncome && !hasSalary) return;
                  setHasSideIncome(!hasSideIncome);
                }}
                style={{
                  textAlign: 'start',
                  padding: 16,
                  borderRadius: 18,
                  border: `1.5px solid ${hasSideIncome ? 'var(--brand)' : 'var(--border)'}`,
                  background: hasSideIncome ? 'var(--brand-soft)' : 'var(--surface-muted)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <CategoryLogo kind="side" size={38} />
                  {hasSideIncome && <Check size={17} color="var(--brand)" strokeWidth={3} />}
                </div>
                <div style={{ fontWeight: 800, fontSize: 14.5 }}>{t2('Side Income', 'دخل إضافي')}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {t2('Social, services, subscriptions', 'سوشيال، خدمات، اشتراكات')}
                </div>
              </button>
            </div>

            {hasSalary && (
              <div style={{ padding: 16, borderRadius: 18, background: 'var(--surface-muted)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CategoryLogo kind="salary" size={16} framed={false} />
                    <span>{t2('Main Salary', 'الراتب الأساسي')}</span>
                  </span>
                  <div className="chip-group">
                    {FREQS.map((f) => (
                      <button
                        key={f}
                        type="button"
                        className={`chip ${payFreq === f ? 'active' : ''}`}
                        style={{ padding: '5px 11px', fontSize: 12 }}
                        onClick={() => setPayFreq(f)}
                      >
                        {isAr ? PAY_FREQ_META[f].ar : PAY_FREQ_META[f].en}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid-2">
                  <div className="field">
                    <label className="field-label">
                      {t2(`Amount per ${payFreq} (${currency})`, `المبلغ (${currency})`)}
                    </label>
                    <input
                      type="number"
                      min="0"
                      className="input num"
                      style={{ background: 'var(--surface)', fontWeight: 800, fontSize: 16 }}
                      value={salaryAmt}
                      onChange={(e) => setSalaryAmt(e.target.value)}
                      placeholder="38000"
                    />
                  </div>
                  {payFreq === 'monthly' ? (
                    <div className="field">
                      <label className="field-label">{t2('Payday (Day of Month)', 'يوم الراتب بالشهر')}</label>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        className="input num"
                        style={{ background: 'var(--surface)', fontWeight: 700 }}
                        value={payday}
                        onChange={(e) => setPayday(Math.min(31, Math.max(1, parseInt(e.target.value, 10) || 1)))}
                      />
                    </div>
                  ) : payFreq === 'weekly' ? (
                    <div className="field">
                      <label className="field-label">{t2('Weekly Payday', 'يوم القبض الأسبوعي')}</label>
                      <select
                        className="select"
                        style={{ background: 'var(--surface)' }}
                        value={payWeekday}
                        onChange={(e) => setPayWeekday(Number(e.target.value))}
                      >
                        {(isAr ? WEEKDAYS_AR : WEEKDAYS_EN).map((d, idx) => (
                          <option key={d} value={idx}>{d}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 10, fontSize: 12.5, fontWeight: 700, color: 'var(--positive)' }}>
                      ✓ {t2('Resets fresh every morning', 'يتجدد يومياً كل صباح')}
                    </div>
                  )}
                </div>
              </div>
            )}

            {hasSideIncome && (
              <div style={{ padding: 16, borderRadius: 18, background: 'var(--surface-muted)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CategoryLogo kind="side" size={16} framed={false} />
                    <span>{t2('Side Income Streams', 'مصادر الدخل الإضافي')}</span>
                  </span>
                  <strong className="num" style={{ fontSize: 12.5, color: 'var(--brand)' }}>
                    +{fmt(sideMonthly)}/{t2('mo', 'شهر')}
                  </strong>
                </div>

                {streams.map((st) => {
                  const meta = SIDE_CAT_META[st.category];
                  return (
                    <div
                      key={st.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 12px',
                        borderRadius: 12,
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <strong className="num">
                          {st.amount.toLocaleString()} / {st.frequency[0]}
                        </strong>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ height: 28, padding: '0 7px' }}
                          onClick={() => setStreams((prev) => prev.filter((x) => x.id !== st.id))}
                        >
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
                      style={{ padding: '5px 10px', fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      onClick={() => setNewCat(cat)}
                    >
                      <CategoryLogo kind={cat} size={16} framed={false} />
                      <span>{isAr ? SIDE_CAT_META[cat].ar : SIDE_CAT_META[cat].en}</span>
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    className="input"
                    style={{ flex: 1, minWidth: 130, height: 38, background: 'var(--surface)' }}
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder={t2('Stream name (optional)', 'اسم المصدر (اختياري)')}
                  />
                  <input
                    type="number"
                    min="0"
                    className="input num"
                    style={{ width: 100, height: 38, background: 'var(--surface)', fontWeight: 700 }}
                    value={newAmt}
                    onChange={(e) => setNewAmt(e.target.value)}
                    placeholder={t2('Amount', 'المبلغ')}
                  />
                  <select
                    className="select"
                    style={{ width: 96, height: 38, background: 'var(--surface)' }}
                    value={newFreq}
                    onChange={(e) => setNewFreq(e.target.value as PayFrequency)}
                  >
                    {FREQS.map((f) => (
                      <option key={f} value={f}>{isAr ? PAY_FREQ_META[f].ar : PAY_FREQ_META[f].en}</option>
                    ))}
                  </select>
                  <button type="button" className="btn btn-sm btn-primary" style={{ height: 38 }} onClick={addStream}>
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={!canContinue2}
                onClick={() => setStep(3)}
              >
                <span>{t2('Next: Choose Your Plan', 'التالي: اختر خطتك')}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </section>
        )}

        {/* STEP 3: ULTRA-SIMPLE — 3 DIRECT CHOICES + SMART RECOMMEND */}
        {step === 3 && (
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <div className="eyebrow" style={{ color: 'var(--brand)' }}>
                {t2('Step 3 · Choose Your Plan', 'الخطوة ٣ · اختر خطتك')}
              </div>
              <h1 className="page-title">{t2('How would you like to budget?', 'كيف تفضل تقسيم ميزانيتك؟')}</h1>
              <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--ink-muted)' }}>
                {t2(
                  'Pick one simple style — or let PocketBuddy learn your first month and recommend it for you.',
                  'اختر أسلوباً مباشراً — أو دع بوكيت بادي يتابع شهرك الأول ويقترح لك الخطة الأنسب.',
                )}
              </p>
            </div>

            {/* 3 Direct Choices */}
            <div className="grid-3">
              {TEMPLATES.map((tpl) => {
                const m = TEMPLATE_META[tpl];
                const active = template === tpl;
                return (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => setTemplate(tpl)}
                    style={{
                      textAlign: 'start',
                      padding: 15,
                      borderRadius: 16,
                      border: `1.5px solid ${active ? 'var(--brand)' : 'var(--border)'}`,
                      background: active ? 'var(--brand-soft)' : 'var(--surface-muted)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <CategoryLogo kind={tpl} size={36} />
                      {active && <Check size={15} color="var(--brand)" strokeWidth={3} />}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 13.5 }}>{isAr ? m.ar : m.en}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', lineHeight: 1.45 }}>
                      {isAr ? m.descAr : m.descEn}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 4th Smart Option: Not Sure Yet — Recommend After Month 1 */}
            <button
              type="button"
              onClick={() => setTemplate('recommend')}
              style={{
                textAlign: 'start',
                padding: '15px 16px',
                borderRadius: 16,
                border: `1.5px ${template === 'recommend' ? 'solid var(--brand)' : 'dashed var(--border-strong)'}`,
                background: template === 'recommend' ? 'var(--brand-soft)' : 'var(--surface-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <CategoryLogo kind="recommend" size={40} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>
                    {isAr ? TEMPLATE_META.recommend.ar : TEMPLATE_META.recommend.en}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 3, lineHeight: 1.45 }}>
                    {isAr ? TEMPLATE_META.recommend.descAr : TEMPLATE_META.recommend.descEn}
                  </div>
                </div>
              </div>
              {template === 'recommend' && <Check size={17} color="var(--brand)" strokeWidth={3} style={{ flexShrink: 0 }} />}
            </button>

            <div className="hero-card" style={{ padding: 22 }}>
              <div style={{ fontSize: 11.5, color: 'var(--hero-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                {template === 'recommend'
                  ? t2('Month 1 Flexible Starting Allowance', 'المصروف اليومي المبدئي للشهر الأول')
                  : t2('Your Safe Daily Allowance', 'مصروفك اليومي الآمن')}
              </div>
              <div className="hero-amount num">
                {fmt(dailySafe)}{' '}
                <span style={{ fontSize: 16, fontWeight: 600, opacity: 0.7 }}>/ {t2('day', 'يوم')}</span>
              </div>
              <div style={{ marginTop: 12, paddingTop: 11, borderTop: '1px solid rgba(255,255,255,0.14)', display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--hero-muted)' }} className="num">
                <span>
                  {template === 'recommend'
                    ? t2('Auto-plan unlocks after Month 1', 'توصية مخصصة بعد الشهر الأول')
                    : `${t2('Save First', 'الادخار أولاً')}: ${savingsPct}% (${fmt(savingsMonthly)})`}
                </span>
                <span>{t2('Monthly', 'شهرياً')}: <strong style={{ color: '#fff' }}>{fmt(totalMonthly)}</strong></span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}>
                <ArrowLeft size={16} />
              </button>
              <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={handleLaunch}>
                <Check size={16} strokeWidth={2.6} />
                <span>{t2('Open My PocketBuddy', 'افتح بوكيت بادي')}</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
