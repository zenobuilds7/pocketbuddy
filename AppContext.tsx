import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  REGIONS,
  type AppState,
  type BankCard,
  type BillItem,
  type BudgetTemplate,
  type CurrencyCode,
  type Envelope,
  type Expense,
  type Language,
  type Mood,
  type RegionCode,
  type SavingsGoal,
  type SideIncomeStream,
  type ThemeMode,
} from '../types';
import { createDemoState } from '../lib/demoData';
import {
  type BillsSummary,
  type BudgetSummary,
  type GoalsSummary,
  computeBills,
  computeBudget,
  computeGoals,
  iso,
  startOfDay,
  uid,
} from '../lib/engine';
import { formatMoney, L, TEMPLATE_META } from '../lib/i18n';
import {
  decryptCloudVault,
  encryptCloudVault,
  loadEncryptedVault,
  saveEncryptedVault,
} from '../lib/crypto';
import {
  cloudSendPasswordReset,
  cloudSignIn,
  cloudSignOut,
  cloudSignUp,
  fetchCloudSnapshot,
  getCloudSession,
  isCloudConfigured,
  onCloudAuthChange,
  pushCloudSnapshot,
  subscribeCloudSnapshot,
  type CloudUser,
  type CloudVaultRow,
  type SyncStatus,
} from '../lib/supabase';

const STORAGE_KEY = 'pocketbuddy_nordic_v5';

interface SensitiveVaultData {
  email: string;
  phone: string;
  age: string;
  cards: BankCard[];
}

function sanitizeForStorage(s: AppState): AppState {
  return {
    ...s,
    profile: { name: s.profile.name, email: '', phone: '', age: '' },
    cards: [],
  };
}

function extractSensitive(s: AppState): SensitiveVaultData {
  return {
    email: s.profile.email,
    phone: s.profile.phone,
    age: s.profile.age,
    cards: s.cards,
  };
}

interface AppContextValue {
  state: AppState;
  bills: BillsSummary;
  budget: BudgetSummary;
  goals: GoalsSummary;
  toast: string | null;
  canUndo: boolean;
  privacyMode: boolean;
  vaultEncrypted: boolean;
  cloudConfigured: boolean;
  authUser: CloudUser | null;
  syncStatus: SyncStatus;
  lastSyncedAt: number | null;
  togglePrivacy: () => void;
  money: (n: number, opts?: { code?: boolean; sign?: boolean; compact?: boolean }) => string;
  t2: (en: string, ar: string) => string;
  notify: (msg: string) => void;
  updateState: (fn: (prev: AppState) => AppState) => void;
  signUp: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; needsEmailConfirm?: boolean; error?: string }>;
  signIn: (input: { email: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  setRegion: (region: RegionCode, syncCurrency?: boolean) => void;
  setCurrency: (currency: CurrencyCode) => void;
  applyTemplate: (tpl: BudgetTemplate) => void;
  addSideStream: (stream: Omit<SideIncomeStream, 'id'>) => void;
  deleteSideStream: (id: string) => void;
  saveCard: (card: Omit<BankCard, 'id'> & { id?: string }) => void;
  toggleCardSms: (id: string) => void;
  deleteCard: (id: string) => void;
  addExpense: (input: {
    amount: number;
    envelopeId: string;
    note?: string;
    mood?: Mood;
    date?: string;
    merchant?: string;
    cardLast4?: string;
    source?: 'manual' | 'alert';
  }) => void;
  updateExpense: (id: string, patch: Partial<Omit<Expense, 'id'>>) => void;
  deleteExpense: (id: string) => void;
  undoDeleteExpense: () => void;
  toggleBillPaid: (id: string) => void;
  saveBill: (bill: Omit<BillItem, 'id'> & { id?: string }) => void;
  deleteBill: (id: string) => void;
  advanceInstallment: (id: string) => void;
  addEnvelope: (env: Omit<Envelope, 'id'>) => void;
  updateEnvelope: (id: string, patch: Partial<Omit<Envelope, 'id'>>) => void;
  deleteEnvelope: (id: string) => void;
  updateEnvelopeLimit: (id: string, limit: number) => void;
  rebalanceEnvelopes: (fromId: string, toId: string, amount: number) => void;
  saveGoal: (goal: Omit<SavingsGoal, 'id'> & { id?: string }) => void;
  depositToGoal: (id: string, amount: number) => void;
  deleteGoal: (id: string) => void;
  importBackup: (json: string) => boolean;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue>(null as unknown as AppContextValue);
export const useApp = () => useContext(AppContext);

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.v === 5 && Array.isArray(parsed.envelopes)) {
        return parsed;
      }
    }
  } catch {
    // fall through
  }
  return createDemoState(new Date(), false);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [vaultEncrypted, setVaultEncrypted] = useState(true);
  const [authUser, setAuthUser] = useState<CloudUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(isCloudConfigured ? 'connecting' : 'local');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [lastDeleted, setLastDeleted] = useState<Expense | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const syncTimer = useRef<number | undefined>(undefined);
  const lastSyncedTsRef = useRef<number>(0);
  const suppressNextPushRef = useRef<boolean>(false);
  const stateRef = useRef<AppState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    let active = true;
    loadEncryptedVault<SensitiveVaultData>().then((vault) => {
      if (!active || !vault) return;
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          email: vault.email || prev.profile.email,
          phone: vault.phone || prev.profile.phone,
          age: vault.age || prev.profile.age,
        },
        cards: Array.isArray(vault.cards) && vault.cards.length > 0 ? vault.cards : prev.cards,
      }));
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('lang', state.language);
    document.documentElement.setAttribute('dir', state.language === 'ar' ? 'rtl' : 'ltr');
  }, [state.theme, state.language]);

  useEffect(() => {
    try {
      // Keep non-sensitive preferences in local storage; store sensitive profile & card metadata encrypted
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeForStorage(state)));
    } catch {
      // ignore
    }
    saveEncryptedVault(extractSensitive(state)).then((ok) => setVaultEncrypted(ok));
  }, [state]);

  const notify = useCallback((msg: string, keepUndo = false) => {
    if (!keepUndo) setLastDeleted(null);
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
      setLastDeleted(null);
    }, keepUndo ? 4800 : 2800);
  }, []);

  const applyRemoteRow = useCallback(
    async (row: CloudVaultRow, user: CloudUser, showToast: boolean) => {
      const remoteTs = Number(row.client_updated_at || 0);
      if (remoteTs > 0 && remoteTs <= lastSyncedTsRef.current) return;
      const remoteBudget = row.budget_state;
      if (!remoteBudget || remoteBudget.v !== 5 || !Array.isArray(remoteBudget.envelopes)) return;

      const decrypted = await decryptCloudVault<SensitiveVaultData>(row.encrypted_vault, user.id);
      lastSyncedTsRef.current = remoteTs || Date.now();
      suppressNextPushRef.current = true;
      setState((prev) => ({
        ...prev,
        ...(remoteBudget as AppState),
        authenticated: true,
        profile: {
          name: remoteBudget.profile?.name || user.name || prev.profile.name,
          email: decrypted?.email || user.email || prev.profile.email,
          phone: decrypted?.phone || prev.profile.phone,
          age: decrypted?.age || prev.profile.age,
        },
        cards: Array.isArray(decrypted?.cards) ? decrypted.cards : prev.cards,
        updatedAt: remoteTs || Date.now(),
      }));
      setSyncStatus('synced');
      setLastSyncedAt(Date.now());
      if (showToast) {
        notify(L(stateRef.current.language, 'Synced from another device', 'تمت المزامنة من جهاز آخر'));
      }
    },
    [notify],
  );

  const pushToCloud = useCallback(async (userId: string, snapshot: AppState) => {
    if (!isCloudConfigured) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('syncing');
    const ts = snapshot.updatedAt || Date.now();
    const encryptedEnv = await encryptCloudVault(extractSensitive(snapshot), userId);
    const res = await pushCloudSnapshot(userId, sanitizeForStorage(snapshot), encryptedEnv, ts);
    if (res.ok) {
      lastSyncedTsRef.current = ts;
      setSyncStatus('synced');
      setLastSyncedAt(Date.now());
    } else {
      setSyncStatus('error');
    }
  }, []);

  // Listen to Supabase Auth session & keep cloud user in sync
  useEffect(() => {
    if (!isCloudConfigured) return;
    let mounted = true;
    getCloudSession().then((user) => {
      if (!mounted) return;
      setAuthUser(user);
      setSyncStatus(user ? 'connecting' : 'local');
    });
    const unsub = onCloudAuthChange((user) => {
      if (!mounted) return;
      setAuthUser(user);
      if (!user) {
        setSyncStatus('local');
        setLastSyncedAt(null);
      } else {
        setSyncStatus('connecting');
      }
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  // Hydrate & subscribe to Realtime multi-device updates whenever signed in
  useEffect(() => {
    if (!isCloudConfigured || !authUser) return;
    let active = true;

    fetchCloudSnapshot(authUser.id).then(async (row) => {
      if (!active) return;
      if (row && row.budget_state?.v === 5) {
        await applyRemoteRow(row, authUser, false);
      } else {
        await pushToCloud(authUser.id, stateRef.current);
      }
    });

    const unsubRealtime = subscribeCloudSnapshot(authUser.id, (row) => {
      if (!active) return;
      void applyRemoteRow(row, authUser, true);
    });

    const onOnline = () => {
      void pushToCloud(authUser.id, stateRef.current);
    };
    const onOffline = () => setSyncStatus('offline');
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      active = false;
      unsubRealtime();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [authUser, applyRemoteRow, pushToCloud]);

  // Debounced auto-push whenever the signed-in user updates their budget
  useEffect(() => {
    if (!isCloudConfigured || !authUser) return;
    if (suppressNextPushRef.current) {
      suppressNextPushRef.current = false;
      return;
    }
    window.clearTimeout(syncTimer.current);
    syncTimer.current = window.setTimeout(() => {
      void pushToCloud(authUser.id, state);
    }, 700);
    return () => window.clearTimeout(syncTimer.current);
  }, [state, authUser, pushToCloud]);

  const togglePrivacy = useCallback(() => {
    setPrivacyMode((prev) => !prev);
  }, []);

  const updateState = useCallback((fn: (prev: AppState) => AppState) => {
    setState((prev) => ({ ...fn(prev), updatedAt: Date.now() }));
  }, []);

  const t2 = useCallback((en: string, ar: string) => L(state.language, en, ar), [state.language]);

  const money = useCallback(
    (n: number, opts?: { code?: boolean; sign?: boolean; compact?: boolean }) => {
      if (privacyMode) return opts?.code === false ? '••••' : `${state.currency} ••••`;
      return formatMoney(n, state.currency, opts);
    },
    [state.currency, privacyMode],
  );

  const now = useMemo(() => startOfDay(new Date()), []);
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const bills = useMemo(() => computeBills(state.bills, monthKey, now), [state.bills, monthKey, now]);
  const budget = useMemo(() => computeBudget(state, bills, now), [state, bills, now]);
  const goals = useMemo(
    () => computeGoals(state.goals, bills.totalMonthly),
    [state.goals, bills.totalMonthly],
  );

  const setLanguage = useCallback(
    (language: Language) => updateState((s) => ({ ...s, language })),
    [updateState],
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => updateState((s) => ({ ...s, theme })),
    [updateState],
  );

  const setRegion = useCallback(
    (region: RegionCode, syncCurrency = true) => {
      const meta = REGIONS.find((r) => r.code === region);
      updateState((s) => ({
        ...s,
        region,
        currency: syncCurrency && meta ? meta.defaultCurrency : s.currency,
      }));
      if (meta) {
        notify(
          L(
            state.language,
            `Region: ${meta.flag} ${meta.name} (${syncCurrency ? meta.defaultCurrency : state.currency})`,
            `المنطقة: ${meta.flag} ${meta.nameAr}`,
          ),
        );
      }
    },
    [updateState, notify, state.language, state.currency],
  );

  const setCurrency = useCallback(
    (currency: CurrencyCode) => {
      updateState((s) => ({ ...s, currency }));
      notify(L(state.language, `Currency: ${currency}`, `العملة: ${currency}`));
    },
    [updateState, notify, state.language],
  );

  const applyTemplate = useCallback(
    (tpl: BudgetTemplate) => {
      const meta = TEMPLATE_META[tpl];
      updateState((s) => {
        const nextSav = tpl === 'custom' ? s.savingsReservePct : meta.savingsPct;
        const pool = Math.max(
          0,
          budget.totalIncomeMonthly - bills.totalMonthly - (budget.totalIncomeMonthly * nextSav) / 100,
        );
        return {
          ...s,
          budgetTemplate: tpl,
          savingsReservePct: nextSav,
          envelopes: s.envelopes.map((env, idx) => ({
            ...env,
            limit: Math.round(((pool * (meta.weights[idx] ?? 15)) / 100) / 10) * 10,
          })),
        };
      });
      notify(L(state.language, `Applied ${meta.en}`, `تم تطبيق ${meta.ar}`));
    },
    [updateState, budget.totalIncomeMonthly, bills.totalMonthly, notify, state.language],
  );

  const addSideStream = useCallback(
    (stream: Omit<SideIncomeStream, 'id'>) => {
      updateState((s) => ({
        ...s,
        hasSideIncome: true,
        sideStreams: [...s.sideStreams, { ...stream, id: uid() }],
      }));
    },
    [updateState],
  );

  const deleteSideStream = useCallback(
    (id: string) => {
      updateState((s) => ({ ...s, sideStreams: s.sideStreams.filter((x) => x.id !== id) }));
    },
    [updateState],
  );

  const saveCard = useCallback<AppContextValue['saveCard']>(
    (card) => {
      updateState((s) =>
        card.id
          ? { ...s, cards: s.cards.map((c) => (c.id === card.id ? { ...c, ...card, id: c.id } : c)) }
          : { ...s, cards: [...s.cards, { ...card, id: uid() }] },
      );
      notify(
        L(
          state.language,
          `SMS card •••• ${card.last4} saved (notification-only)`,
          `تم حفظ بطاقة •••• ${card.last4} (إشعارات فقط)`,
        ),
      );
    },
    [updateState, notify, state.language],
  );

  const toggleCardSms = useCallback(
    (id: string) => {
      updateState((s) => ({
        ...s,
        cards: s.cards.map((c) => (c.id === id ? { ...c, smsAlertsEnabled: !c.smsAlertsEnabled } : c)),
      }));
    },
    [updateState],
  );

  const deleteCard = useCallback(
    (id: string) => {
      updateState((s) => ({ ...s, cards: s.cards.filter((c) => c.id !== id) }));
      notify(L(state.language, 'Card removed', 'تمت إزالة البطاقة'));
    },
    [updateState, notify, state.language],
  );

  const addExpense = useCallback<AppContextValue['addExpense']>(
    (input) => {
      const exp: Expense = {
        id: uid(),
        amount: input.amount,
        envelopeId: input.envelopeId,
        note: input.note?.trim() ?? '',
        date: input.date ?? iso(startOfDay(new Date())),
        mood: input.mood,
        merchant: input.merchant,
        cardLast4: input.cardLast4,
        source: input.source ?? 'manual',
        ts: Date.now(),
      };
      updateState((s) => ({ ...s, expenses: [exp, ...s.expenses] }));
      notify(
        L(
          state.language,
          `Logged ${formatMoney(exp.amount, state.currency)}`,
          `تم تسجيل ${formatMoney(exp.amount, state.currency)}`,
        ),
      );
    },
    [updateState, notify, state.currency, state.language],
  );

  const updateExpense = useCallback<AppContextValue['updateExpense']>(
    (id, patch) => {
      updateState((s) => ({
        ...s,
        expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
      notify(L(state.language, 'Expense updated', 'تم تحديث المصروف'));
    },
    [updateState, notify, state.language],
  );

  const deleteExpense = useCallback(
    (id: string) => {
      const removed = state.expenses.find((e) => e.id === id) ?? null;
      if (removed) setLastDeleted(removed);
      updateState((s) => ({ ...s, expenses: s.expenses.filter((e) => e.id !== id) }));
      notify(L(state.language, 'Expense removed', 'تم حذف المصروف'), Boolean(removed));
    },
    [state.expenses, updateState, notify, state.language],
  );

  const undoDeleteExpense = useCallback(() => {
    if (!lastDeleted) return;
    const restore = lastDeleted;
    setLastDeleted(null);
    updateState((s) => ({ ...s, expenses: [restore, ...s.expenses] }));
    notify(L(state.language, 'Expense restored', 'تم استرجاع المصروف'));
  }, [lastDeleted, updateState, notify, state.language]);

  const toggleBillPaid = useCallback(
    (id: string) => {
      updateState((s) => ({
        ...s,
        bills: s.bills.map((b) =>
          b.id === id ? { ...b, paidCycleKey: b.paidCycleKey === monthKey ? undefined : monthKey } : b,
        ),
      }));
    },
    [updateState, monthKey],
  );

  const saveBill = useCallback<AppContextValue['saveBill']>(
    (bill) => {
      updateState((s) =>
        bill.id
          ? { ...s, bills: s.bills.map((x) => (x.id === bill.id ? { ...x, ...bill, id: x.id } : x)) }
          : { ...s, bills: [...s.bills, { ...bill, id: uid() }] },
      );
      notify(L(state.language, 'Bill saved', 'تم حفظ الفاتورة'));
    },
    [updateState, notify, state.language],
  );

  const deleteBill = useCallback(
    (id: string) => {
      updateState((s) => ({ ...s, bills: s.bills.filter((b) => b.id !== id) }));
      notify(L(state.language, 'Bill removed', 'تم حذف الفاتورة'));
    },
    [updateState, notify, state.language],
  );

  const advanceInstallment = useCallback(
    (id: string) => {
      updateState((s) => ({
        ...s,
        bills: s.bills.map((b) => {
          if (b.id !== id) return b;
          const total = b.installmentsTotal ?? 12;
          return { ...b, installmentsPaid: Math.min(total, (b.installmentsPaid ?? 0) + 1), paidCycleKey: monthKey };
        }),
      }));
      notify(L(state.language, 'Installment recorded', 'تم تسجيل سداد القسط'));
    },
    [updateState, monthKey, notify, state.language],
  );

  const addEnvelope = useCallback(
    (env: Omit<Envelope, 'id'>) => {
      updateState((s) => ({ ...s, envelopes: [...s.envelopes, { ...env, id: uid() }] }));
      notify(L(state.language, 'Bucket added', 'تمت إضافة الفئة'));
    },
    [updateState, notify, state.language],
  );

  const updateEnvelope = useCallback(
    (id: string, patch: Partial<Omit<Envelope, 'id'>>) => {
      updateState((s) => ({
        ...s,
        envelopes: s.envelopes.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
    },
    [updateState],
  );

  const deleteEnvelope = useCallback(
    (id: string) => {
      updateState((s) => {
        if (s.envelopes.length <= 1) return s;
        return { ...s, envelopes: s.envelopes.filter((e) => e.id !== id) };
      });
      notify(L(state.language, 'Bucket removed', 'تم حذف الفئة'));
    },
    [updateState, notify, state.language],
  );

  const updateEnvelopeLimit = useCallback(
    (id: string, limit: number) => {
      updateState((s) => ({
        ...s,
        envelopes: s.envelopes.map((e) => (e.id === id ? { ...e, limit: Math.max(0, limit) } : e)),
      }));
    },
    [updateState],
  );

  const rebalanceEnvelopes = useCallback(
    (fromId: string, toId: string, amount: number) => {
      if (!fromId || !toId || fromId === toId || !(amount > 0)) return;
      updateState((s) => ({
        ...s,
        envelopes: s.envelopes.map((e) => {
          if (e.id === fromId) return { ...e, limit: Math.max(0, e.limit - amount) };
          if (e.id === toId) return { ...e, limit: e.limit + amount };
          return e;
        }),
      }));
      notify(
        L(
          state.language,
          `Moved ${formatMoney(amount, state.currency)} between buckets`,
          `تم نقل ${formatMoney(amount, state.currency)} بين الفئات`,
        ),
      );
    },
    [updateState, notify, state.currency, state.language],
  );

  const saveGoal = useCallback<AppContextValue['saveGoal']>(
    (goal) => {
      updateState((s) =>
        goal.id
          ? { ...s, goals: s.goals.map((g) => (g.id === goal.id ? { ...g, ...goal, id: g.id } : g)) }
          : { ...s, goals: [...s.goals, { ...goal, id: uid() }] },
      );
      notify(L(state.language, 'Savings goal saved', 'تم حفظ هدف الادخار'));
    },
    [updateState, notify, state.language],
  );

  const depositToGoal = useCallback(
    (id: string, amount: number) => {
      if (!(amount > 0)) return;
      updateState((s) => ({
        ...s,
        goals: s.goals.map((g) => {
          if (g.id !== id) return g;
          const nextSaved = g.savedAmount + amount;
          if (g.planType === 'installment' && g.installmentsTotal && g.targetAmount > 0) {
            const per = g.recurringAmount || g.targetAmount / g.installmentsTotal;
            const nextPaid = Math.min(g.installmentsTotal, Math.floor(nextSaved / Math.max(1, per)));
            return { ...g, savedAmount: nextSaved, installmentsPaid: Math.max(g.installmentsPaid ?? 0, nextPaid) };
          }
          return { ...g, savedAmount: nextSaved };
        }),
      }));
      notify(
        L(
          state.language,
          `Added ${formatMoney(amount, state.currency)} to goal`,
          `تم إيداع ${formatMoney(amount, state.currency)}`,
        ),
      );
    },
    [updateState, notify, state.currency, state.language],
  );

  const deleteGoal = useCallback(
    (id: string) => {
      updateState((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) }));
      notify(L(state.language, 'Goal removed', 'تم حذف الهدف'));
    },
    [updateState, notify, state.language],
  );

  const importBackup = useCallback(
    (json: string): boolean => {
      try {
        const parsed = JSON.parse(json) as AppState;
        if (!parsed || parsed.v !== 5 || !Array.isArray(parsed.envelopes)) return false;
        setState({ ...parsed, updatedAt: Date.now() });
        notify(L(state.language, 'Backup restored!', 'تمت استعادة النسخة الاحتياطية!'));
        return true;
      } catch {
        notify(L(state.language, 'Invalid backup file', 'ملف النسخة غير صالح'));
        return false;
      }
    },
    [notify, state.language],
  );

  const signUp = useCallback(
    async ({ name, email, password }: { name: string; email: string; password: string }) => {
      const cleanEmail = email.trim();
      const cleanName = name.trim() || cleanEmail.split('@')[0] || 'Friend';
      if (isCloudConfigured) {
        const res = await cloudSignUp(cleanEmail, password, cleanName);
        if (res.error) return { ok: false, error: res.error };
        if (res.needsEmailConfirm) {
          return { ok: true, needsEmailConfirm: true };
        }
        setAuthUser(res.user);
      }
      updateState((s) => ({
        ...s,
        authenticated: true,
        onboarded: false,
        isSampleMode: false,
        profile: { ...s.profile, name: cleanName, email: cleanEmail },
      }));
      notify(L(state.language, 'Account created! Let’s personalize your budget.', 'تم إنشاء الحساب! لنضبط ميزانيتك الآن.'));
      return { ok: true };
    },
    [notify, state.language, updateState],
  );

  const signIn = useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      const cleanEmail = email.trim();
      if (isCloudConfigured) {
        const res = await cloudSignIn(cleanEmail, password);
        if (res.error) return { ok: false, error: res.error };
        setAuthUser(res.user);
      }
      updateState((s) => ({
        ...s,
        authenticated: true,
        onboarded: true,
        isSampleMode: false,
        profile: {
          ...s.profile,
          email: cleanEmail,
          name: s.profile.name || cleanEmail.split('@')[0],
        },
      }));
      notify(L(state.language, 'Welcome back to PocketBuddy!', 'أهلاً بعودتك إلى بوكيت بادي!'));
      return { ok: true };
    },
    [notify, state.language, updateState],
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    const cleanEmail = email.trim();
    if (!cleanEmail) return { ok: false, error: 'Please enter your email address first.' };
    if (!isCloudConfigured) {
      return { ok: false, error: 'Connect Supabase Cloud Sync to enable password reset emails.' };
    }
    return cloudSendPasswordReset(cleanEmail);
  }, []);

  const signOut = useCallback(async () => {
    if (isCloudConfigured) {
      await cloudSignOut();
    }
    setAuthUser(null);
    setLastSyncedAt(null);
    setSyncStatus('local');
    lastSyncedTsRef.current = 0;
    updateState((s) => ({ ...s, authenticated: false, onboarded: false }));
    notify(L(state.language, 'Signed out safely', 'تم تسجيل الخروج بأمان'));
  }, [notify, state.language, updateState]);

  const syncNow = useCallback(async () => {
    if (!isCloudConfigured || !authUser) {
      notify(L(state.language, 'Saved in local encrypted vault', 'تم الحفظ في الخزنة المشفّرة المحلية'));
      return;
    }
    await pushToCloud(authUser.id, stateRef.current);
    notify(L(state.language, 'Synced encrypted vault across devices', 'تمت مزامنة خزنتك المشفّرة عبر الأجهزة'));
  }, [authUser, notify, pushToCloud, state.language]);

  const resetDemo = useCallback(() => {
    const fresh = createDemoState(new Date(), true);
    setState({ ...fresh, language: state.language, theme: state.theme });
    notify(L(state.language, 'Sample budget restored', 'تمت استعادة النموذج'));
  }, [notify, state.language, state.theme]);

  return (
    <AppContext.Provider
      value={{
        state,
        bills,
        budget,
        goals,
        toast,
        canUndo: Boolean(lastDeleted),
        privacyMode,
        vaultEncrypted,
        cloudConfigured: isCloudConfigured,
        authUser,
        syncStatus,
        lastSyncedAt,
        togglePrivacy,
        money,
        t2,
        notify,
        updateState,
        signUp,
        signIn,
        sendPasswordReset,
        signOut,
        syncNow,
        setLanguage,
        setTheme,
        setRegion,
        setCurrency,
        applyTemplate,
        addSideStream,
        deleteSideStream,
        saveCard,
        toggleCardSms,
        deleteCard,
        addExpense,
        updateExpense,
        deleteExpense,
        undoDeleteExpense,
        toggleBillPaid,
        saveBill,
        deleteBill,
        advanceInstallment,
        addEnvelope,
        updateEnvelope,
        deleteEnvelope,
        updateEnvelopeLimit,
        rebalanceEnvelopes,
        saveGoal,
        depositToGoal,
        deleteGoal,
        importBackup,
        resetDemo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
