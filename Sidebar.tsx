import {
  CalendarClock,
  CreditCard,
  Eye,
  EyeOff,
  Globe,
  Home,
  Moon,
  PiggyBank,
  Plus,
  Settings,
  Sun,
} from 'lucide-react';
import type { NavTab } from '../types';
import { useApp } from '../state/AppContext';

export function PocketBuddyLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M6.5 10.5C6.5 8.3 8.3 6.5 10.5 6.5h11c2.2 0 4 1.8 4 4V16c0 5.2-4.3 9.5-9.5 9.5S6.5 21.2 6.5 16v-5.5z"
        stroke="currentColor"
        strokeWidth="2.6"
      />
      <path
        d="M11.8 15.8l2.8 2.8 5.6-5.6"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface SidebarProps {
  active: NavTab;
  onSelect: (tab: NavTab) => void;
  onQuickAdd: () => void;
}

export function Sidebar({ active, onSelect, onQuickAdd }: SidebarProps) {
  const { state, privacyMode, togglePrivacy, authUser, syncStatus, t2, setLanguage, setTheme } = useApp();

  const syncSub =
    authUser && syncStatus === 'synced'
      ? t2('Synced · Multi-Device', 'متزامن · متعدد الأجهزة')
      : authUser && (syncStatus === 'syncing' || syncStatus === 'connecting')
        ? t2('Syncing vault…', 'جاري المزامنة…')
        : authUser && syncStatus === 'offline'
          ? t2('Offline · Saved locally', 'غير متصل · محفوظ محلياً')
          : t2('Nordic Calm Budget', 'تحكم مالي هادئ');

  return (
    <>
      {/* Sleek Glass Top Bar */}
      <header className="pb-topbar">
        <div className="pb-topbar-inner">
          <button type="button" className="brand-lockup" onClick={() => onSelect('home')}>
            <div className="brand-mark">
              <PocketBuddyLogo size={18} />
            </div>
            <div>
              <div className="brand-title">{t2('PocketBuddy', 'بوكيت بادي')}</div>
              <div className="brand-sub">{syncSub}</div>
            </div>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <button
              type="button"
              className={`btn-icon ${privacyMode ? 'active' : ''}`}
              onClick={togglePrivacy}
              title={privacyMode ? t2('Show amounts', 'إظهار المبالغ') : t2('Hide amounts (Privacy)', 'إخفاء المبالغ للخصوصية')}
              aria-label={t2('Toggle privacy mode', 'تبديل وضع الخصوصية')}
            >
              {privacyMode ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
            <button
              type="button"
              className="btn-icon"
              onClick={() => setTheme(state.theme === 'light' ? 'dark' : 'light')}
              title={t2('Toggle Dark Mode', 'تبديل الوضع الداكن')}
            >
              {state.theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              <span>{state.theme === 'light' ? t2('Dark', 'داكن') : t2('Light', 'فاتح')}</span>
            </button>
            <button
              type="button"
              className="btn-icon"
              onClick={() => setLanguage(state.language === 'en' ? 'ar' : 'en')}
            >
              <Globe size={14} />
              <span>{state.language === 'en' ? 'عربي' : 'EN'}</span>
            </button>
            <button
              type="button"
              className={`btn-icon ${active === 'settings' ? 'active' : ''}`}
              onClick={() => onSelect('settings')}
              aria-label={t2('Preferences', 'الإعدادات')}
            >
              <Settings size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Floating Glass Pill Navigation Dock */}
      <div className="pb-dock-wrap">
        <nav className="pb-dock" aria-label="Main navigation">
          <button
            type="button"
            className={`dock-item ${active === 'home' ? 'active' : ''}`}
            onClick={() => onSelect('home')}
          >
            <Home size={17} />
            <span className="dock-label">{t2('Home', 'الرئيسية')}</span>
          </button>
          <button
            type="button"
            className={`dock-item ${active === 'cards' ? 'active' : ''}`}
            onClick={() => onSelect('cards')}
          >
            <CreditCard size={17} />
            <span className="dock-label">{t2('Cards', 'البطاقات')}</span>
          </button>

          <button
            type="button"
            className="dock-plus"
            onClick={onQuickAdd}
            aria-label={t2('Log spend', 'تسجيل مصروف')}
          >
            <Plus size={20} strokeWidth={2.6} />
          </button>

          <button
            type="button"
            className={`dock-item ${active === 'bills' ? 'active' : ''}`}
            onClick={() => onSelect('bills')}
          >
            <CalendarClock size={17} />
            <span className="dock-label">{t2('Bills', 'الفواتير')}</span>
          </button>
          <button
            type="button"
            className={`dock-item ${active === 'goals' ? 'active' : ''}`}
            onClick={() => onSelect('goals')}
          >
            <PiggyBank size={17} />
            <span className="dock-label">{t2('Goals', 'الأهداف')}</span>
          </button>
        </nav>
      </div>
    </>
  );
}
