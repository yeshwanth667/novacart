import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllOrders, updateOrderStatus } from '../services/adminApi';
import { formatCurrency } from '../utils/currency';

const ORDER_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminPage() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadOrders = useCallback(async () => {
    if (!token || user?.role !== 'admin') return;
    setLoading(true);
    setError('');
    try {
      setOrders(await getAllOrders(token));
    } catch (requestError) {
      setError(requestError.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, [token, user?.role]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function handleStatusChange(orderId, status) {
    setBusyOrderId(orderId);
    setError('');
    setNotice('');
    try {
      const updatedOrder = await updateOrderStatus(orderId, status, token);
      setOrders((current) => current.map((order) => (
        order.id === updatedOrder.id ? updatedOrder : order
      )));
      setNotice(`Order ${orderId} updated to ${status}.`);
    } catch (requestError) {
      setError(requestError.message || 'Unable to update order status.');
    } finally {
      setBusyOrderId('');
    }
  }

  if (!user) {
    return (
      <main className="container py-5 text-center">
        <h1 className="h3">Sign in to continue</h1>
        <Link to="/account" className="btn btn-dark mt-3">Sign in</Link>
      </main>
    );
  }

  if (user.role !== 'admin') {
    return (
      <main className="container py-5">
        <div className="alert alert-warning" role="alert">Administrator access is required.</div>
      </main>
    );
  }

  return (
    <main className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <small className="eyebrow">STORE MANAGEMENT</small>
          <h1 className="display-5 mt-2 mb-0">Admin orders<span className="text-success">.</span></h1>
        </div>
        <button className="btn btn-outline-dark" type="button" onClick={loadOrders} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh orders'}
        </button>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}
      {loading && <p className="text-secondary">Loading orders…</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="card card-body text-center py-5">No orders have been placed yet.</div>
      )}

      {orders.length > 0 && (
        <div className="table-responsive card border-0 shadow-sm">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Customer</th>
                <th scope="col">Items</th>
                <th scope="col">Total</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="fw-semibold">{order.id}</td>
                  <td>
                    <div>{order.customerName}</div>
                    <small className="text-secondary">{order.shippingAddress?.city || ''}</small>
                  </td>
                  <td>{order.items.reduce((count, item) => count + item.quantity, 0)}</td>
                  <td className="text-nowrap">{formatCurrency(order.total)}</td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      aria-label={`Status for ${order.id}`}
                      value={order.status}
                      disabled={busyOrderId === order.id}
                      onChange={(event) => handleStatusChange(order.id, event.target.value)}
                    >
                      {ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
