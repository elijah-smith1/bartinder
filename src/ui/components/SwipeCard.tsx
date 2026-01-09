import { useState, useRef, type ReactNode } from 'react';

interface SwipeCardProps {
  children: ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  threshold?: number;
}

export function SwipeCard({
  children,
  onSwipeLeft,
  onSwipeRight,
  threshold = 80,
}: SwipeCardProps) {
  const [offset, setOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const startX = useRef(0);

  const handleStart = (clientX: number) => {
    if (isAnimating) return;
    setIsDragging(true);
    startX.current = clientX;
  };

  const handleMove = (clientX: number) => {
    if (!isDragging || isAnimating) return;
    const diff = clientX - startX.current;
    setOffset(diff);
  };

  const handleEnd = () => {
    if (!isDragging || isAnimating) return;
    setIsDragging(false);

    if (offset > threshold) {
      setIsAnimating(true);
      setOffset(300);
      setTimeout(() => {
        onSwipeRight?.();
        setOffset(0);
        setIsAnimating(false);
      }, 200);
    } else if (offset < -threshold) {
      setIsAnimating(true);
      setOffset(-300);
      setTimeout(() => {
        onSwipeLeft?.();
        setOffset(0);
        setIsAnimating(false);
      }, 200);
    } else {
      setOffset(0);
    }
  };

  const rotation = Math.min(Math.max(offset / 25, -15), 15);
  const opacity = isAnimating ? 0 : 1;

  return (
    <div
      className="touch-pan-y select-none"
      onMouseDown={(e) => handleStart(e.clientX)}
      onMouseMove={(e) => handleMove(e.clientX)}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={(e) => handleStart(e.touches[0]?.clientX ?? 0)}
      onTouchMove={(e) => handleMove(e.touches[0]?.clientX ?? 0)}
      onTouchEnd={handleEnd}
      style={{
        transform: `translateX(${offset}px) rotate(${rotation}deg)`,
        opacity,
        transition: isDragging ? 'none' : 'transform 200ms ease-out, opacity 200ms ease-out',
        cursor: isDragging ? 'grabbing' : 'grab',
      }}
    >
      {/* Swipe indicators - subtle */}
      {Math.abs(offset) > 20 && (
        <div
          className={`
            absolute top-4 z-10 px-3 py-1.5 rounded-full text-sm font-medium
            ${offset > 0 ? 'right-4 bg-green-600 text-white' : 'left-4 bg-red-600 text-white'}
          `}
          style={{ opacity: Math.min(Math.abs(offset) / 80, 1) }}
        >
          {offset > 0 ? 'Yes' : 'No'}
        </div>
      )}
      {children}
    </div>
  );
}

/**
 * Preference card for binary yes/no questions.
 */
interface PreferenceCardProps {
  title: string;
  description?: string;
  onLike: () => void;
  onDislike: () => void;
  onSkip: () => void;
}

export function PreferenceCard({
  title,
  description,
  onLike,
  onDislike,
  onSkip,
}: PreferenceCardProps) {
  return (
    <div className="p-6 rounded-[var(--radius-lg)] bg-[color:var(--color-bg-elevated)] border border-[color:var(--color-border)]">
      <h2 className="text-xl font-semibold text-[color:var(--color-text)] text-center mb-2">
        {title}
      </h2>
      {description && (
        <p className="text-sm text-[color:var(--color-text-muted)] text-center mb-6">
          {description}
        </p>
      )}

      <div className="flex items-center justify-center gap-4">
        <button
          onClick={onDislike}
          className="w-14 h-14 rounded-full border-2 border-red-500/30 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors"
          aria-label="No"
        >
          <XIcon />
        </button>

        <button
          onClick={onSkip}
          className="px-4 py-2 text-sm text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text)] transition-colors"
        >
          Skip
        </button>

        <button
          onClick={onLike}
          className="w-14 h-14 rounded-full border-2 border-green-500/30 text-green-500 flex items-center justify-center hover:bg-green-500 hover:text-white hover:border-green-500 transition-colors"
          aria-label="Yes"
        >
          <HeartIcon />
        </button>
      </div>

      <p className="text-xs text-[color:var(--color-text-muted)] text-center mt-4">
        Swipe right = yes, left = no
      </p>
    </div>
  );
}

/**
 * Drink card for the swipe deck.
 */
interface DrinkSwipeCardProps {
  name: string;
  description: string;
  price: string;
  imageUrl?: string;
  category?: string;
  reasons?: string[];
  onOrder: () => void;
}

export function DrinkSwipeCard({
  name,
  description,
  price,
  imageUrl,
  category,
  reasons,
  onOrder,
}: DrinkSwipeCardProps) {
  return (
    <div className="rounded-[var(--radius-lg)] bg-[color:var(--color-bg-elevated)] border border-[color:var(--color-border)] overflow-hidden shadow-[var(--shadow-md)]">
      {/* Image */}
      <div className="relative aspect-[4/3] bg-[color:var(--color-bg-muted)]">
        {imageUrl ? (
          <img src={imageUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="drink-placeholder w-full h-full text-4xl" data-category={category} />
        )}
        <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-[color:var(--color-bg)]/80 backdrop-blur-sm text-sm font-medium text-[color:var(--color-text)]">
          {price}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h2 className="text-lg font-semibold text-[color:var(--color-text)] mb-1">{name}</h2>
        <p className="text-sm text-[color:var(--color-text-secondary)] mb-3 line-clamp-2">
          {description}
        </p>

        {reasons && reasons.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {reasons.slice(0, 3).map((reason, i) => (
              <span
                key={i}
                className="px-2 py-1 text-xs rounded-[var(--radius-sm)] bg-[color:var(--color-accent)]/10 text-[color:var(--color-accent)]"
              >
                {reason}
              </span>
            ))}
          </div>
        )}

        <button
          onClick={onOrder}
          className="w-full h-11 rounded-[var(--radius-md)] bg-[color:var(--color-accent)] text-[color:var(--color-accent-text)] font-medium text-sm hover:opacity-90 transition-opacity"
        >
          Order This
        </button>
      </div>
    </div>
  );
}

function XIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
    </svg>
  );
}
