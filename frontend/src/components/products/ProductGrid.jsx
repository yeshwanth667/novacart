import ProductCard from './ProductCard';

export default function ProductGrid({ products, emptyMessage = 'No products match your selection.' }) {
  if (!products.length) return <div className="col-12 py-5 text-center text-secondary">{emptyMessage}</div>;
  return <div className="row row-cols-2 row-cols-lg-4 g-3 g-lg-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}
