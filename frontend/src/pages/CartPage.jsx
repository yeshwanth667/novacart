import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/currency';

export default function CartPage() {
  const { items, setQuantity, removeItem, subtotal } = useCart();

  return (
    <main className="container py-5"><div className="text-center mb-5"><small className="eyebrow">YOUR SELECTION</small><h1 className="display-4 mt-3">Your bag<span className="text-success">.</span></h1></div>
      {!items.length ? <div className="text-center py-5"><h2>Your bag is taking a breather.</h2><Link className="btn btn-dark mt-3" to="/shop">Continue shopping</Link></div> :
        <div className="row g-4"><div className="col-lg-8">{items.map(({ product, quantity }) => <div className="row align-items-center border-bottom py-3 g-3" key={product.id}>
          <div className="col-3 col-md-2"><img className="w-100 cart-image object-fit-cover rounded" src={product.image} alt={product.name} /></div>
          <div className="col"><strong>{product.name}</strong><p className="small text-secondary mb-2">{formatCurrency(product.price)}</p><div className="d-flex align-items-center gap-3"><button type="button" className="btn btn-sm btn-outline-secondary" aria-label="Decrease quantity" onClick={() => setQuantity(product.id, quantity - 1)}><Minus size={14} /></button>{quantity}<button type="button" className="btn btn-sm btn-outline-secondary" aria-label="Increase quantity" onClick={() => setQuantity(product.id, quantity + 1)}><Plus size={14} /></button></div></div>
          <div className="col-auto"><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeItem(product.id)} aria-label={`Remove ${product.name}`}><Trash2 size={16} /></button></div>
        </div>)}</div><aside className="col-lg-4"><div className="card card-body"><h2 className="h5">Order summary</h2><div className="d-flex justify-content-between my-3"><span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong></div><p className="small text-secondary">Shipping and taxes are calculated at checkout.</p><div className="d-flex justify-content-between border-top pt-3"><span>Total</span><strong>{formatCurrency(subtotal)}</strong></div><Link className="btn btn-dark rounded-0 w-100 mt-3" to="/checkout">Checkout →</Link></div></aside></div>}
    </main>
  );
}
