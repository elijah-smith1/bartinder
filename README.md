# Bartinder - Bar Ordering PWA

A production-quality customer-facing demo PWA for bar ordering, featuring a Tinder-style drink matching experience.

## Features

- 🍸 **Browse Menu** - Modern, typography-forward menu presentation with search and category filters
- ✨ **Drink Match** - Tinder-like swipe interface to find your perfect drink based on preferences
- 🛒 **Cart & Checkout** - Full cart management with "Start a Tab" or "Pay Now" options
- 📊 **Order Status** - Real-time order tracking with simulated progression
- 🎨 **Live Branding** - Demo settings panel to customize bar branding in real-time
- 📱 **PWA Ready** - Installable, offline-friendly progressive web app

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm run test

# Build for production
npm run build
```

## Project Structure

```
src/
├── api/                 # API layer (Mock + HTTP implementations)
│   ├── ApiClient.ts     # Interface definition
│   ├── MockApiClient.ts # Local mock implementation
│   ├── HttpApiClient.ts # HTTP scaffold (for production)
│   └── index.ts         # Factory function
├── config/
│   └── flags.ts         # Feature flags (USE_REMOTE_API, etc.)
├── data/                # Demo data
│   ├── tags.ts          # Complete tag registry
│   ├── recipes.ts       # Cocktail recipes
│   ├── menu.ts          # Menu items
│   └── bars.ts          # Bar configurations
├── domain/
│   └── matching.ts      # Drink matching algorithm
├── models/              # TypeScript type definitions
├── services/            # Business logic
├── stores/              # Zustand state management
├── ui/
│   ├── components/      # Reusable UI components
│   └── pages/           # Page components
└── styles/
    └── globals.css      # Global styles + CSS variables
```

## Routes

| Route | Description |
|-------|-------------|
| `/b/:barSlug` | Home page |
| `/b/:barSlug/menu` | Menu browser |
| `/b/:barSlug/drink/:id` | Drink detail |
| `/b/:barSlug/match` | Drink Match flow |
| `/b/:barSlug/cart` | Shopping cart |
| `/b/:barSlug/checkout` | Checkout flow |
| `/b/:barSlug/order/:orderId` | Order status |
| `/b/:barSlug/settings` | Branding demo panel |

## Multi-Tenant Support

The app supports multiple bars via URL slug. Visit `/b/intertwine` for the default demo bar, or create additional bars in `src/data/bars.ts`.

## Replacing MockApiClient with HttpApiClient

To connect to a real backend:

### 1. Set Environment Variables

Create a `.env` file:

```env
VITE_USE_REMOTE_API=true
VITE_API_BASE_URL=https://your-api.example.com/api
```

### 2. Implement Backend Endpoints

Your backend must implement these endpoints:

| Method | Endpoint | Request Body | Response |
|--------|----------|--------------|----------|
| GET | `/bars/:slug` | - | `{ success: true, data: Bar }` |
| GET | `/bars/:barId/menu` | - | `{ success: true, data: MenuItem[] }` |
| GET | `/bars/:barId/recipes` | - | `{ success: true, data: Recipe[] }` |
| POST | `/sessions` | `{ barId }` | `{ success: true, data: CustomerSession }` |
| GET | `/sessions/:id` | - | `{ success: true, data: CustomerSession }` |
| PATCH | `/sessions/:id` | `{ preferences?, swipeHistory? }` | `{ success: true, data: CustomerSession }` |
| POST | `/orders` | `CreateOrderInput` | `{ success: true, data: Order }` |
| GET | `/orders/:id` | - | `{ success: true, data: Order }` |
| PATCH | `/orders/:id/status` | `{ status }` | `{ success: true, data: Order }` |
| GET | `/sessions/:id/orders` | - | `{ success: true, data: Order[] }` |

### 3. Type Definitions

All request/response types are defined in `src/models/` and `src/api/ApiClient.ts`.

## Square Integration (TODO)

The data models include Square-ready fields:

- `MenuItem.square.catalogObjectId` - Link to Square Catalog
- `MenuItem.square.variationId` - Square item variation
- `Order.square.orderId` - Square Order ID
- `Order.square.paymentId` - Square Payment ID

To integrate:

1. Set `VITE_USE_SQUARE=true`
2. Implement Square SDK calls in your backend
3. Map Square responses to the app's data models

## OpenAI Integration (TODO)

The matching engine is currently deterministic. To add AI-powered recommendations:

1. Set `VITE_USE_OPENAI=true`
2. Create an endpoint that calls OpenAI
3. Modify `src/domain/matching.ts` to optionally use AI scoring

## Theming

Branding uses CSS variables applied to `:root`:

```css
:root {
  --accent: #c084fc;
  --bg: #0a0a0f;
  --bg-elevated: #15151f;
  --text: #f5f5f7;
  --muted: #71717a;
  --card: #1c1c24;
  --border: #27272a;
}
```

The Settings page allows live customization:
- Bar name
- Logo (uploaded as data URL)
- Accent color
- Light/Dark mode

All changes persist to localStorage per bar.

## Demo Controls

Enable demo staff mode in Settings to:
- Instantly mark orders as ready
- Skip order progression simulation

## Tech Stack

- **Vite** - Fast dev server and build tool
- **React 18** - UI framework
- **TypeScript** - Type safety
- **TailwindCSS** - Utility-first styling
- **Zustand** - Lightweight state management
- **react-router** - Client-side routing
- **vite-plugin-pwa** - PWA support
- **Vitest** - Unit testing

## License

MIT


