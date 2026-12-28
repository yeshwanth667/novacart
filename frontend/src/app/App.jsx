import { Route, Routes } from 'react-router-dom';
import SiteFooter from '../components/layout/SiteFooter';
import SiteHeader from '../components/layout/SiteHeader';
import { useProducts } from '../hooks/useProducts';
import AccountPage from '../pages/AccountPage';
import AdminPage from '../pages/AdminPage';
import CartPage from '../pages/CartPage';
import CheckoutPage from '../pages/CheckoutPage';
import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import OrdersPage from '../pages/OrdersPage';
import ProductDetailsPage from '../pages/ProductDetailsPage';
import ShopPage from '../pages/ShopPage';

function AppContent() {
  const { products, categories, loading, error } = useProducts();
  return (
    <>
      <SiteHeader />
      {error && <div className="container pt-3"><div className="alert alert-warning" role="alert">{error}</div></div>}
      {loading ? <main className="container py-5 text-center text-secondary">Loading NovaCart…</main> : (
        <Routes>
          <Route path="/" element={<HomePage products={products} />} />
          <Route path="/shop" element={<ShopPage products={products} categories={categories} />} />
          <Route path="/product/:id" element={<ProductDetailsPage products={products} />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      )}
      <SiteFooter />
    </>
  );
}

export default function App() {
  return <AppContent />;
}
