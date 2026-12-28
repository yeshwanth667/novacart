import { Link, useParams } from 'react-router-dom';
import { ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/currency';

export default function ProductDetailsPage({ products }) {
  const { id } = useParams();
  const product = products.find((item) => item.id === id);
  const { addItem } = useCart();

  if (!product) return <main className="container py-5"><h1 className="h3">Product not found</h1><Link to="/shop">Back to shop</Link></main>;

  return (
    <main className="container py-5"><div className="row align-items-center g-5">
      <div className="col-lg-6"><img className="w-100 detail-image rounded" src={product.image} alt={product.name} /></div>
      <div className="col-lg-5"><small className="eyebrow">{product.category}</small><h1 className="display-5 my-3">{product.name}</h1><p className="text-success"><Star fill="currentColor" size={16} /> {product.rating} · {product.reviews} reviews</p><h2>{formatCurrency(product.price)} <del className="fs-6 text-secondary">{product.originalPrice > product.price ? formatCurrency(product.originalPrice) : ''}</del></h2><p className="text-secondary lh-lg my-4">{product.description}</p><p className="text-success small">{product.stock ? 'In stock · Ready to ship' : 'Unavailable'}</p><button type="button" className="btn btn-dark rounded-0 px-4 py-3" disabled={!product.stock} onClick={() => addItem(product)}>Add to bag <ShoppingBag className="ms-2" size={18} /></button></div>
    </div></main>
  );
}
