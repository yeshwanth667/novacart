import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DeliveryLocationPicker from '../components/maps/DeliveryLocationPicker';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { placeOrder } from '../services/ordersApi';
import { formatCurrency } from '../utils/currency';

const initialForm = { name: '', phone: '', address: '', city: '', pincode: '', latitude: '', longitude: '' };
const fieldLabels = {
  name: 'Full name',
  phone: 'Phone',
  address: 'Address',
  city: 'City',
  pincode: 'PIN code',
};

export default function CheckoutPage() {
  const { user, token } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const [form, setForm] = useState(() => ({ ...initialForm, name: user?.name || '' }));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function handleLocationSelect(location) {
    setForm((current) => ({
      ...current,
      address: location.address || location.formattedAddress || current.address,
      city: location.city || current.city,
      pincode: location.pincode || current.pincode,
      latitude: location.latitude,
      longitude: location.longitude,
    }));
  }

  function handleFieldChange(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
      ...(key === 'address' || key === 'city' || key === 'pincode'
        ? { latitude: '', longitude: '' }
        : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!user) return navigate('/account');
    if (!items.length) return navigate('/cart');

    setError('');
    setSubmitting(true);
    try {
      await placeOrder(
        {
          shippingAddress: form,
          items: items.map(({ product, quantity }) => ({
            productId: product.id,
            quantity,
          })),
        },
        token
      );
      clearCart();
      navigate('/orders');
    } catch (requestError) {
      setError(requestError.message || 'Unable to place your order.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <main className="container narrow py-5 text-center">
        <h1 className="h3">Sign in to continue</h1>
        <Link to="/account" className="btn btn-dark mt-3">Sign in</Link>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="container narrow py-5 text-center">
        <h1 className="h3">Your bag is empty</h1>
        <Link to="/shop" className="btn btn-dark mt-3">Browse products</Link>
      </main>
    );
  }

  return (
    <main className="container narrow py-5">
      <div className="text-center mb-4">
        <small className="eyebrow">ALMOST YOURS</small>
        <h1 className="display-5 mt-3">
          Checkout<span className="text-success">.</span>
        </h1>
        <p>Total: {formatCurrency(subtotal)}</p>
      </div>

      <form className="card card-body shadow-sm gap-3" onSubmit={handleSubmit}>
        <DeliveryLocationPicker onLocationSelect={handleLocationSelect} />
        <hr className="my-1" />
        <h2 className="h6 mb-0">Delivery details</h2>
        {Object.entries(fieldLabels).map(([key, label]) => (
          <div key={key}>
            <label className="form-label" htmlFor={key}>{label}</label>
            <input
              id={key}
              className="form-control"
              required
              value={form[key]}
              onChange={(event) => handleFieldChange(key, event.target.value)}
            />
          </div>
        ))}
        {error && <div className="alert alert-danger mb-0" role="alert">{error}</div>}
        <button className="btn btn-dark" disabled={submitting}>
          {submitting ? 'Placing order…' : `Place demo order · ${formatCurrency(subtotal)}`}
        </button>
        <small className="text-secondary">No payment is collected in this demo.</small>
      </form>
    </main>
  );
}
