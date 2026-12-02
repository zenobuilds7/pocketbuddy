import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Cloud,
  Globe,
  Loader2,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import { PocketBuddyLogo } from '../components/Sidebar';
import { CategoryLogo } from '../components/CategoryLogo';

export function AuthView() {
  const {
    state,
    cloudConfigured,
    t2,
    setLanguage,
    setTheme,
    signUp,
    signIn,
    sendPasswordReset,
    updateState,
    resetDemo,
    notify,
  } = useApp();

  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [name, setName] = useState(state.profile.name === 'Karim' ? '' : state.profile.name);
  const [email, setEmail] = useState(state.profile.email === 'karim@pocketbuddy.app' ? '' : state.profile.email);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || busy) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      if (mode === 'signup') {
        const res = await signUp({ name, email, password });
        if (!res.ok) {
          setErrorMsg(res.error || t2('Could not create account. Please try again.', 'تعذر إنشاء الحساب. حاول مجدداً.'));
        } else if (res.needsEmailConfirm) {
          setInfoMsg(
            t2(
              'Check your inbox to confirm your email, then come back and log in to sync across devices.',
              'تحقق من بريدك الإلكتروني لتأكيد حسابك، ثم سجّل الدخول للمزامنة عبر أجهزتك.',
            ),
          );
        }
      } else {
        const res = await signIn({ email, password });
        if (!res.ok) {
          setErrorMsg(res.error || t2('Invalid email or password.', 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'));
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setErrorMsg(t2('Enter your email address first so we can send a reset link.', 'أدخل بريدك الإلكتروني أولاً لنرسل رابط استعادة كلمة المرور.'));
      return;
    }
    setBusy(true);
    try {
      const res = await sendPasswordReset(email);
      if (res.ok) {
        setInfoMsg(t2('Password reset link sent! Check your inbox.', 'تم إرسال رابط استعادة كلمة المرور لبريدك!'));
      } else {
        setErrorMsg(res.error || t2('Could not send reset email.', 'تعذر إرسال رابط الاستعادة.'));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleTryDemo = () => {
    resetDemo();
    updateState((s) => ({ ...s, authenticated: true, onboarded: true, isSampleMode: true }));
    notify(t2('Live sample budget loaded — try customizing anything!', 'تم فتح النموذج التفاعلي — جرّب تعديل أي شيء!'));
  };

  return (
    <div style={{ minHeight: '100vh', padding: '20px 16px 64px' }}>
      <div style={{ maxWidth: 520, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Clean Top Bar */}
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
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
            <button type="button" className="btn-icon" onClick={() => setTheme(state.theme === 'light' ? 'dark' : 'light')}>
              {state.theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              <span>{state.theme === 'light' ? t2('Dark', 'داكن') : t2('Light', 'فاتح')}</span>
            </button>
            <button type="button" className="btn-icon" onClick={() => setLanguage(state.language === 'en' ? 'ar' : 'en')}>
              <Globe size={14} />
              <span>{state.language === 'en' ? 'عربي' : 'EN'}</span>
            </button>
          </div>
        </header>

        {/* Sculpted Nordic Forest Starter Hero */}
        <section className="hero-card" style={{ padding: '24px 24px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 11px', borderRadius: 999, background: 'rgba(255,255,255,0.12)', fontSize: 11, fontWeight: 700, color: 'var(--hero-accent)' }}>
              <Sparkles size={12} />
              <span>{t2('Calm Money Control · Zero Clutter', 'تحكم مالي هادئ · بدون تعقيد')}</span>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.10)', fontSize: 10.5, fontWeight: 700, color: '#ffffff' }}>
              <Cloud size={11} />
              <span>{cloudConfigured ? t2('Cloud Sync Live', 'مزامنة سحابية نشطة') : t2('Local Encrypted Vault', 'خزنة محلية مشفّرة')}</span>
            </div>
          </div>

          <h1 style={{ margin: '12px 0 6px', fontSize: 27, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15, color: '#ffffff' }}>
            {t2('Know what is safe to spend today.', 'اعرف بالضبط كم يمكنك صرفه اليوم بأمان.')}
          </h1>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--hero-muted)', lineHeight: 1.55 }}>
            {t2(
              'Track salary, side income, subscriptions, installments & savings goals across all your devices — with private SMS alerts and zero bank logins.',
              'نظّم راتبك ودخلك الإضافي واشتراكاتك وأقساطك وأهدافك عبر جميع أجهزتك — برسائل البنك فقط وبدون أي ربط بنكي.',
            )}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 18 }}>
            <div style={{ padding: '10px 10px', borderRadius: 14, background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <CategoryLogo kind="balanced" size={28} />
              <div style={{ fontSize: 11.5, fontWeight: 800, marginTop: 6, color: '#fff' }}>{t2('Daily Limit', 'حدك اليومي')}</div>
              <div style={{ fontSize: 10.5, color: 'var(--hero-muted)' }}>{t2('Clear & live', 'واضح ومباشر')}</div>
            </div>
            <div style={{ padding: '10px 10px', borderRadius: 14, background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <CategoryLogo kind="subscription" size={28} />
              <div style={{ fontSize: 11.5, fontWeight: 800, marginTop: 6, color: '#fff' }}>{t2('Multi-Device', 'متعدد الأجهزة')}</div>
              <div style={{ fontSize: 10.5, color: 'var(--hero-muted)' }}>{t2('Real-time sync', 'مزامنة فورية')}</div>
            </div>
            <div style={{ padding: '10px 10px', borderRadius: 14, background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <CategoryLogo kind="goal_emergency" size={28} />
              <div style={{ fontSize: 11.5, fontWeight: 800, marginTop: 6, color: '#fff' }}>{t2('AES-256 Safe', 'تشفير AES-256')}</div>
              <div style={{ fontSize: 10.5, color: 'var(--hero-muted)' }}>{t2('Zero bank login', 'بدون ربط بنكي')}</div>
            </div>
          </div>
        </section>

        {/* Login / Create Account Card */}
        <section className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-2" style={{ gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'signup' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
            >
              {t2('Create Free Account', 'إنشاء حساب مجاني')}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
            >
              {t2('Log In', 'تسجيل الدخول')}
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                background: 'var(--danger-soft)',
                color: 'var(--danger)',
                fontSize: 12,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                background: 'var(--brand-soft)',
                color: 'var(--brand)',
                fontSize: 12,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            {mode === 'signup' && (
              <div className="field">
                <label className="field-label">{t2('Your Name', 'الاسم')}</label>
                <div style={{ position: 'relative' }}>
                  <User size={14} style={{ position: 'absolute', top: '50%', insetInlineStart: 13, transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
                  <input
                    required
                    className="input"
                    style={{ paddingInlineStart: 36 }}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t2('e.g. Karim Ahmed', 'مثال: كريم أحمد')}
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label className="field-label">{t2('Email Address', 'البريد الإلكتروني')}</label>
              <div style={{ position: 'relative' }}>
                <Mail size={14} style={{ position: 'absolute', top: '50%', insetInlineStart: 13, transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
                <input
                  required
                  type="email"
                  autoComplete="email"
                  className="input"
                  style={{ paddingInlineStart: 36 }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                />
              </div>
            </div>

            <div className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="field-label">{t2('Password', 'كلمة المرور')}</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: 'var(--brand)',
                      cursor: 'pointer',
                    }}
                  >
                    {t2('Forgot password?', 'نسيت كلمة المرور؟')}
                  </button>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={14} style={{ position: 'absolute', top: '50%', insetInlineStart: 13, transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
                <input
                  required
                  type="password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  minLength={6}
                  className="input"
                  style={{ paddingInlineStart: 36 }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" disabled={busy} className="btn btn-primary" style={{ width: '100%', marginTop: 4 }}>
              {busy ? (
                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
              ) : (
                <>
                  <span>
                    {mode === 'signup'
                      ? t2('Create Account & Start 3-Step Setup', 'إنشاء الحساب والبدء في ٣ خطوات')
                      : t2('Sign In to PocketBuddy', 'الدخول إلى بوكيت بادي')}
                  </span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--ink-muted)', fontSize: 11.5 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span>{t2('or try immediately', 'أو جرّب فوراً')}</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <button type="button" className="btn btn-ghost" style={{ width: '100%' }} onClick={handleTryDemo}>
            ✨ {t2('Explore Live Sample Budget (No Sign-Up Needed)', 'استكشف النموذج التفاعلي فوراً (بدون تسجيل)')}
          </button>

          {/* Explicit Zero-Bank-Access Security Guarantee */}
          <div
            style={{
              padding: '11px 13px',
              borderRadius: 14,
              background: 'var(--brand-soft)',
              border: '1px solid var(--border-strong)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              fontSize: 11.5,
              lineHeight: 1.5,
              color: 'var(--ink-secondary)',
            }}
          >
            <ShieldCheck size={16} color="var(--brand)" style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong style={{ color: 'var(--brand)' }}>
                {t2('Encrypted & Bank-Free:', 'مشفّر وبدون وصول بنكي:')}
              </strong>{' '}
              {t2(
                "All sensitive info is encrypted (AES-256-GCM) and stored safely inside your database only. We don't access anything related to your bank account or any related information — PocketBuddy only catches SMS or bank messages you choose.",
                'جميع بياناتك الحساسة مشفّرة (AES-256-GCM) ومحفوظة بأمان داخل قاعدة البيانات فقط. نحن لا نصل إلى أي شيء يخص حسابك البنكي — بوكيت بادي يلتقط رسائل وإشعارات البنك فقط.',
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
