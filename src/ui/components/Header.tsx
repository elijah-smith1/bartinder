import { Link, useNavigate, useParams } from 'react-router-dom';
import { useBrandingStore, useCartStore } from '@/stores';

interface HeaderProps {
  showBack?: boolean;
  backTo?: string;
  title?: string;
}

export function Header({ showBack = false, backTo, title }: HeaderProps) {
  const { barSlug } = useParams<{ barSlug: string }>();
  const navigate = useNavigate();
  const { branding } = useBrandingStore();
  const cartCount = useCartStore((s) => s.getItemCount());

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <header
      className="sticky top-0 z-20 bg-[color:var(--color-bg)] border-b border-[color:var(--color-border-subtle)] safe-top"
    >
      <div className="flex items-center justify-between h-14 px-4 gap-3">
        {/* Left section */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {showBack ? (
            <button
              onClick={handleBack}
              className="flex items-center justify-center w-11 h-11 -ml-2 rounded-[var(--radius-md)] text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-text)] hover:bg-[color:var(--color-bg-elevated)] transition-colors"
              aria-label="Go back"
            >
              <ChevronLeftIcon />
            </button>
          ) : branding.logoUrl ? (
            <img
              src={branding.logoUrl}
              alt=""
              className="w-8 h-8 rounded-[var(--radius-sm)] object-cover"
            />
          ) : (
            <div
              className="w-8 h-8 rounded-[var(--radius-sm)] flex items-center justify-center text-sm font-semibold"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-accent-text)',
              }}
            >
              {branding.barName.charAt(0)}
            </div>
          )}

          <h1 className="text-base font-semibold truncate text-[color:var(--color-text)]">
            {title ?? branding.barName}
          </h1>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-1">
          <Link
            to={`/b/${barSlug}/cart`}
            className="relative flex items-center justify-center w-11 h-11 rounded-[var(--radius-md)] text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-text)] hover:bg-[color:var(--color-bg-elevated)] transition-colors"
            aria-label={`Cart${cartCount > 0 ? ` with ${cartCount} items` : ''}`}
          >
            <CartIcon />
            {cartCount > 0 && (
              <span
                className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[11px] font-semibold rounded-full"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-text)',
                }}
              >
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>

          <Link
            to={`/b/${barSlug}/settings`}
            className="flex items-center justify-center w-11 h-11 rounded-[var(--radius-md)] text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-text)] hover:bg-[color:var(--color-bg-elevated)] transition-colors"
            aria-label="Settings"
          >
            <SettingsIcon />
          </Link>
        </div>
      </div>
    </header>
  );
}

function ChevronLeftIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
    </svg>
  );
}
