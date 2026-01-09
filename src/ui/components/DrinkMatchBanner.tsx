import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';

const DISMISSED_KEY = 'bartinder_match_banner_dismissed';

export function DrinkMatchBanner() {
  const { barSlug } = useParams<{ barSlug: string }>();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem(`${DISMISSED_KEY}_${barSlug}`);
    setIsVisible(!dismissed);
  }, [barSlug]);

  const handleDismiss = () => {
    sessionStorage.setItem(`${DISMISSED_KEY}_${barSlug}`, 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="mx-4 my-2 flex items-center justify-between gap-3 px-3 py-2.5 rounded-[var(--radius-md)] bg-[color:var(--color-bg-elevated)] border border-[color:var(--color-border)]">
      <Link
        to={`/b/${barSlug}/match`}
        className="flex items-center gap-2 text-sm text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-text)] transition-colors"
      >
        <span>Not sure?</span>
        <span className="font-medium text-[color:var(--color-accent)]">Try Drink Match →</span>
      </Link>
      <button
        onClick={handleDismiss}
        className="p-1.5 -mr-1 rounded-[var(--radius-sm)] text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text)] hover:bg-[color:var(--color-bg-muted)] transition-colors"
        aria-label="Dismiss"
      >
        <XIcon />
      </button>
    </div>
  );
}

function XIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
