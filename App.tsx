import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AppProvider, useApp } from './state/AppContext';
import { Sidebar } from './components/Sidebar';
import { QuickAddModal } from './components/QuickAddModal';
import { FlexRebalanceModal } from './components/FlexRebalanceModal';
import { OverviewView } from './views/OverviewView';
import { CardsView } from './views/CardsView';
import { BillsView } from './views/BillsView';
import { SpendingView } from './views/SpendingView';
import { GoalsView } from './views/GoalsView';
import { SettingsView } from './views/SettingsView';
import { OnboardingView } from './views/OnboardingView';
import { AuthView } from './views/AuthView';
import type { NavTab } from './types';

function AppShell() {
  const { state, toast, canUndo, undoDeleteExpense, t2 } = useApp();
  const [tab, setTab] = useState<NavTab>('home');
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickTab, setQuickTab] = useState<'spend' | 'alert'>('spend');
  const [rebalanceOpen, setRebalanceOpen] = useState(false);
  const [presetEnv, setPresetEnv] = useState<string | undefined>(undefined);

  const openQuickAdd = (envelopeId?: string, initialTab: 'spend' | 'alert' = 'spend') => {
    setPresetEnv(envelopeId);
    setQuickTab(initialTab);
    setQuickOpen(true);
  };

  const navigate = (next: NavTab) => {
    setTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openQuickAdd(undefined, 'spend');
      } else if (e.key === 'Escape') {
        setQuickOpen(false);
        setRebalanceOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!state.authenticated && !state.onboarded) {
    return (
      <>
        <AuthView />
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            <CheckCircle2 size={15} />
            <span>{toast}</span>
          </div>
        )}
      </>
    );
  }

  if (!state.onboarded) {
    return (
      <>
        <OnboardingView />
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            <CheckCircle2 size={15} />
            <span>{toast}</span>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="pb-shell">
      <Sidebar active={tab} onSelect={navigate} onQuickAdd={() => openQuickAdd(undefined, 'spend')} />

      <main className="pb-main">
        {tab === 'home' && (
          <OverviewView
            onNavigate={navigate}
            onQuickAdd={(envId) => openQuickAdd(envId, 'spend')}
            onOpenRebalance={() => setRebalanceOpen(true)}
          />
        )}
        {tab === 'cards' && <CardsView onOpenSmsParser={() => openQuickAdd(undefined, 'alert')} />}
        {tab === 'bills' && <BillsView />}
        {tab === 'goals' && <GoalsView />}
        {tab === 'activity' && (
          <SpendingView
            onQuickAdd={(envId) => openQuickAdd(envId, 'spend')}
            onOpenRebalance={() => setRebalanceOpen(true)}
          />
        )}
        {tab === 'settings' && <SettingsView />}
      </main>

      <QuickAddModal
        key={`${quickOpen}-${quickTab}-${presetEnv ?? ''}`}
        open={quickOpen}
        presetEnvelopeId={presetEnv}
        initialTab={quickTab}
        onClose={() => setQuickOpen(false)}
      />

      <FlexRebalanceModal open={rebalanceOpen} onClose={() => setRebalanceOpen(false)} />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={15} />
          <span>{toast}</span>
          {canUndo && (
            <button
              type="button"
              onClick={undoDeleteExpense}
              style={{
                marginInlineStart: 6,
                background: 'rgba(255,255,255,0.2)',
                color: 'inherit',
                border: 'none',
                borderRadius: 999,
                padding: '3px 10px',
                fontSize: 11.5,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {t2('Undo', 'تراجع')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
