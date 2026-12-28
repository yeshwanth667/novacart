import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyOrders } from '../services/ordersApi';
import { formatCurrency } from '../utils/currency';

export default function OrdersPage() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    setLoading(true);
    getMyOrders(token)
      .then((data) => { if (active) setOrders(data); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  if (!user) return <main className="container py-5 text-center"><h2>Sign in to view your orders</h2><Link to="/account">Sign in →</Link></main>;

  return (
    <main className="container py-5"><div className="text-center mb-5"><h1 className="display-4">Your orders<span className="text-success">.</span></h1></div>
      {loading && <p className="text-center text-secondary">Loading orders…</p>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!loading && !error && orders.length > 0 && orders.map((order) => <article className="card card-body mb-3 mx-auto order-card" key={order.id}><div className="d-flex justify-content-between gap-3"><strong>{order.id}</strong><span className="badge text-bg-success">{order.status}</span></div><p className="small text-secondary my-3">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</p><strong>{formatCurrency(order.total)}</strong></article>)}
      {!loading && !error && !orders.length && <div className="text-center py-5"><h2>No orders yet</h2><Link to="/shop">Start shopping →</Link></div>}
    </main>
  );
}
