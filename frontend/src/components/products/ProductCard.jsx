import { Link } from 'react-router-dom';
import { Plus, Star } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/currency';

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  return (
    <div className="col">
      <article className="h-100">
        <Link to={`/product/${product.id}`} className="product-photo position-relative d-block rounded overflow-hidden bg-light">
          <img className="w-100 h-100 object-fit-cover" src={product.image} alt={product.name} loading="lazy" />
          {product.badge && <span className="badge text-bg-light position-absolute top-0 start-0 m-3">{product.badge}</span>}
          <button type="button" aria-label={`Add ${product.name} to bag`} className="btn btn-light rounded-circle position-absolute bottom-0 end-0 m-3 shadow-sm" onClick={(event) => { event.preventDefault(); addItem(product); }}>
            <Plus size={18} />
          </button>
        </Link>
        <div className="d-flex justify-content-between gap-2 mt-3">
          <Link className="text-decoration-none text-dark fw-semibold small" to={`/product/${product.id}`}>{product.name}</Link>
          <strong className="small text-nowrap">{formatCurrency(product.price)}</strong>
        </div>
        <div className="small text-secondary mt-2">{product.category} · <Star size={12} fill="currentColor" className="text-success" /> {product.rating}</div>
      </article>
    </div>
  );
}
