import { useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useBrandingStore, useMenuStore, useSessionStore, useCartStore } from '@/stores';
import { getApiClient } from '@/api';
import { Button } from '@/ui/components';
import { SpecialRow } from '@/ui/components/DrinkCard';
import { DEFAULT_BAR_SLUG } from '@/data';
import { formatMoney } from '@/models';

export function HomePage() {
  const { barSlug } = useParams<{ barSlug: string }>();
  const navigate = useNavigate();
  const { branding, setCurrentBar, currentBar } = useBrandingStore();
  const { loadMenu, items: menuItems } = useMenuStore();
  const { initSession } = useSessionStore();
  const { setBarId, addItem } = useCartStore();

  useEffect(() => {
    if (!barSlug) {
      navigate(`/b/${DEFAULT_BAR_SLUG}`, { replace: true });
    }
  }, [barSlug, navigate]);

  useEffect(() => {
    if (!barSlug) return;

    const init = async () => {
      const api = getApiClient();
      const bar = await api.getBarBySlug(barSlug);

      if (!bar) {
        navigate(`/b/${DEFAULT_BAR_SLUG}`, { replace: true });
        return;
      }

      setCurrentBar(bar);
      setBarId(bar.id);
      await Promise.all([loadMenu(bar.id), initSession(bar.id)]);
    };

    init();
  }, [barSlug, navigate, setCurrentBar, loadMenu, initSession, setBarId]);

  if (!currentBar) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[color:var(--color-text-muted)]">Loading...</p>
      </div>
    );
  }

  const specials = menuItems.filter((item) => item.isSpecial && item.isAvailable).slice(0, 2);

  return (
    <div className="min-h-screen safe-top safe-bottom">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-[color:var(--color-border-subtle)]">
        <div className="flex items-center gap-3">
          {branding.logoUrl ? (
            <img src={branding.logoUrl} alt="" className="w-8 h-8 rounded-[var(--radius-sm)] object-cover" />
          ) : (
            <div
              className="w-8 h-8 rounded-[var(--radius-sm)] flex items-center justify-center text-sm font-semibold"
              style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
            >
              {branding.barName.charAt(0)}
            </div>
          )}
          <h1 className="text-base font-semibold text-[color:var(--color-text)]">{branding.barName}</h1>
        </div>
        <Link
          to={`/b/${barSlug}/settings`}
          className="p-2 -mr-2 text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text)]"
          aria-label="Settings"
        >
          <SettingsIcon />
        </Link>
      </header>

      {/* Main content */}
      <main className="px-4 py-6">
        {/* Welcome */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-[color:var(--color-text)] mb-1">Welcome</h2>
          <p className="text-sm text-[color:var(--color-text-secondary)]">What can we get you?</p>
        </div>

        {/* Primary actions */}
        <div className="space-y-3 mb-8">
          <Link to={`/b/${barSlug}/match`}>
            <Button size="lg" fullWidth>
              Find My Drink
            </Button>
          </Link>
          <Link to={`/b/${barSlug}/menu`}>
            <Button variant="secondary" size="lg" fullWidth>
              View Menu
            </Button>
          </Link>
        </div>

        {/* Specials */}
        {specials.length > 0 && (
          <section className="mb-6">
            <h3 className="text-sm font-medium text-[color:var(--color-text-muted)] uppercase tracking-wide mb-3">
              Today's Specials
            </h3>
            <div className="space-y-2">
              {specials.map((item) => (
                <SpecialRow key={item.id} item={item} onAdd={() => addItem(item.id)} />
              ))}
            </div>
          </section>
        )}

        {/* Quick actions */}
        <div className="flex gap-3">
          <Link
            to={`/b/${barSlug}/cart`}
            className="flex-1 flex items-center justify-center gap-2 h-12 rounded-[var(--radius-md)] border border-[color:var(--color-border)] text-sm font-medium text-[color:var(--color-text)] hover:bg-[color:var(--color-bg-elevated)] transition-colors"
          >
            <CartIcon />
            Cart
          </Link>
        </div>
      </main>
    </div>
  );
}

function SettingsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  );
}
