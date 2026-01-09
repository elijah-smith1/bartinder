import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import {
  HomePage,
  MenuPage,
  DrinkDetailPage,
  MatchPage,
  CartPage,
  CheckoutPage,
  OrderPage,
  SettingsPage,
} from '@/ui/pages';
import { DEFAULT_BAR_SLUG } from '@/data';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect root to default bar */}
        <Route path="/" element={<Navigate to={`/b/${DEFAULT_BAR_SLUG}`} replace />} />

        {/* Bar routes */}
        <Route path="/b/:barSlug">
          <Route index element={<HomePage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="drink/:id" element={<DrinkDetailPage />} />
          <Route path="match" element={<MatchPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="order/:orderId" element={<OrderPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}


