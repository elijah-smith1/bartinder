import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useMenuStore, useSessionStore, useCartStore } from '@/stores';
import { Header, Button, SwipeCard, PreferenceCard, DrinkSwipeCard } from '@/ui/components';
import { formatMoney } from '@/models';
import { getTagById } from '@/data';

// Preference questions - simple binary choices
const PREFERENCE_QUESTIONS = [
  {
    id: 'spirit',
    title: 'Do you like tequila?',
    description: 'Margaritas, palomas, and more',
    likeTag: { tagId: 'spirit-tequila', weight: 1 },
    dislikeTag: { tagId: 'spirit-tequila', weight: -1 },
  },
  {
    id: 'sweetness',
    title: 'Sweet drinks?',
    description: 'Fruity, tropical, dessert-like',
    likeTag: { tagId: 'sweetness-sweet', weight: 1 },
    dislikeTag: { tagId: 'sweetness-sour', weight: 1 },
  },
  {
    id: 'strength',
    title: 'Something strong?',
    description: 'Bold and boozy',
    likeTag: { tagId: 'strength-strong', weight: 1 },
    dislikeTag: { tagId: 'strength-light', weight: 1 },
  },
  {
    id: 'refreshing',
    title: 'Refreshing and light?',
    description: 'Fizzy, citrus, easy drinking',
    likeTag: { tagId: 'texture-refreshing', weight: 1 },
    dislikeTag: { tagId: 'flavor-smoky', weight: 1 },
  },
];

type MatchStep = 'preferences' | 'drinks';

export function MatchPage() {
  const { barSlug } = useParams<{ barSlug: string }>();
  const navigate = useNavigate();
  const [step, setStep] = useState<MatchStep>('preferences');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentDrinkIndex, setCurrentDrinkIndex] = useState(0);

  const { items: menuItems } = useMenuStore();
  const {
    session,
    addLikePreference,
    addDislikePreference,
    computeMatches,
    matchResults,
    updateSwipeDeck,
    swipeDeck,
    recordSwipe,
  } = useSessionStore();
  const { addItem } = useCartStore();

  useEffect(() => {
    if (step === 'drinks' && session && menuItems.length > 0) {
      computeMatches(menuItems);
      updateSwipeDeck(menuItems);
    }
  }, [step, session, menuItems, computeMatches, updateSwipeDeck]);

  const currentQuestion = PREFERENCE_QUESTIONS[questionIndex];
  const currentDrink = swipeDeck[currentDrinkIndex];
  const currentMatchResult = currentDrink
    ? matchResults.find((r) => r.menuItemId === currentDrink.id)
    : null;

  const goToNextQuestion = useCallback(() => {
    if (questionIndex < PREFERENCE_QUESTIONS.length - 1) {
      setQuestionIndex(questionIndex + 1);
    } else {
      setStep('drinks');
    }
  }, [questionIndex]);

  const handleLike = useCallback(async () => {
    if (!currentQuestion) return;
    await addLikePreference(currentQuestion.likeTag);
    goToNextQuestion();
  }, [currentQuestion, addLikePreference, goToNextQuestion]);

  const handleDislike = useCallback(async () => {
    if (!currentQuestion) return;
    await addDislikePreference(currentQuestion.dislikeTag);
    goToNextQuestion();
  }, [currentQuestion, addDislikePreference, goToNextQuestion]);

  const handleDrinkSwipeLeft = useCallback(async () => {
    if (!currentDrink) return;
    await recordSwipe(currentDrink.id, 'left');
    setCurrentDrinkIndex(currentDrinkIndex + 1);
  }, [currentDrink, currentDrinkIndex, recordSwipe]);

  const handleDrinkSwipeRight = useCallback(async () => {
    if (!currentDrink) return;
    await recordSwipe(currentDrink.id, 'right');
    addItem(currentDrink.id);
    navigate(`/b/${barSlug}/cart`);
  }, [currentDrink, addItem, barSlug, navigate, recordSwipe]);

  const handleOrder = useCallback(() => {
    if (!currentDrink) return;
    addItem(currentDrink.id);
    navigate(`/b/${barSlug}/cart`);
  }, [currentDrink, addItem, barSlug, navigate]);

  // Preference step
  if (step === 'preferences' && currentQuestion) {
    const progress = ((questionIndex + 1) / PREFERENCE_QUESTIONS.length) * 100;

    return (
      <div className="min-h-screen safe-bottom">
        <Header showBack backTo={`/b/${barSlug}`} title="Find My Drink" />

        <div className="px-4 py-6">
          {/* Progress bar */}
          <div className="h-1 bg-[color:var(--color-border)] rounded-full mb-8 overflow-hidden">
            <div
              className="h-full bg-[color:var(--color-accent)] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Question */}
          <div className="max-w-sm mx-auto">
            <SwipeCard onSwipeLeft={handleDislike} onSwipeRight={handleLike}>
              <PreferenceCard
                title={currentQuestion.title}
                description={currentQuestion.description}
                onLike={handleLike}
                onDislike={handleDislike}
                onSkip={goToNextQuestion}
              />
            </SwipeCard>
          </div>

          {/* Progress text */}
          <p className="text-center text-sm text-[color:var(--color-text-muted)] mt-6">
            {questionIndex + 1} of {PREFERENCE_QUESTIONS.length}
          </p>
        </div>
      </div>
    );
  }

  // Drinks step - no more cards
  if (step === 'drinks') {
    if (!currentDrink) {
      return (
        <div className="min-h-screen safe-bottom">
          <Header showBack backTo={`/b/${barSlug}`} title="Find My Drink" />

          <div className="px-4 py-12 text-center">
            <h2 className="text-xl font-semibold text-[color:var(--color-text)] mb-2">
              You've seen all matches
            </h2>
            <p className="text-sm text-[color:var(--color-text-secondary)] mb-6">
              Check your cart or browse the full menu
            </p>

            <div className="space-y-3 max-w-xs mx-auto">
              <Link to={`/b/${barSlug}/cart`}>
                <Button fullWidth>View Cart</Button>
              </Link>
              <Link to={`/b/${barSlug}/menu`}>
                <Button variant="secondary" fullWidth>
                  Browse Menu
                </Button>
              </Link>
            </div>
          </div>
        </div>
      );
    }

    const drinkTags = currentDrink.tags
      .filter((tw) => !tw.tagId.startsWith('spirit-'))
      .slice(0, 3)
      .map((tw) => getTagById(tw.tagId))
      .filter(Boolean)
      .map((t) => `${t?.emoji ?? ''} ${t?.label ?? ''}`.trim());

    return (
      <div className="min-h-screen safe-bottom">
        <Header showBack backTo={`/b/${barSlug}`} title="Find My Drink" />

        <div className="px-4 py-4">
          {/* Counter */}
          <p className="text-center text-sm text-[color:var(--color-text-muted)] mb-4">
            {swipeDeck.length - currentDrinkIndex} more matches
          </p>

          {/* Swipe card */}
          <div className="max-w-sm mx-auto">
            <SwipeCard onSwipeLeft={handleDrinkSwipeLeft} onSwipeRight={handleDrinkSwipeRight}>
              <DrinkSwipeCard
                name={currentDrink.name}
                description={currentDrink.description}
                price={formatMoney(currentDrink.price)}
                imageUrl={currentDrink.imageUrl}
                category={currentDrink.category}
                reasons={currentMatchResult?.reasons}
                onOrder={handleOrder}
              />
            </SwipeCard>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-6 mt-6">
            <button
              onClick={handleDrinkSwipeLeft}
              className="w-14 h-14 flex items-center justify-center rounded-full border-2 border-[color:var(--color-border)] text-[color:var(--color-text-muted)] hover:border-red-500 hover:text-red-500 transition-colors"
              aria-label="Skip"
            >
              <XIcon />
            </button>

            <Link
              to={`/b/${barSlug}/drink/${currentDrink.id}`}
              className="text-sm text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-text)]"
            >
              View details
            </Link>

            <button
              onClick={handleDrinkSwipeRight}
              className="w-14 h-14 flex items-center justify-center rounded-full border-2 border-[color:var(--color-border)] text-[color:var(--color-text-muted)] hover:border-green-500 hover:text-green-500 transition-colors"
              aria-label="Add to cart"
            >
              <HeartIcon />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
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
