import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import ProductGrid from '../components/products/ProductGrid';

export default function ShopPage({ products, categories }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('');

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) =>
      (category === 'All' || product.category === category)
      && `${product.name} ${product.description || ''}`.toLowerCase().includes(query.toLowerCase()));
    return [...filtered].sort((a, b) => {
      if (sort === 'low') return a.price - b.price;
      if (sort === 'high') return b.price - a.price;
      if (sort === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [products, category, query, sort]);

  return (
    <main className="container py-5">
      <div className="text-center mb-5"><small className="eyebrow">THE NOVACART COLLECTION</small><h1 className="display-4 mt-3">Shop the edit<span className="text-success">.</span></h1><p className="text-secondary">Useful things. Lovely details. Everyday favourites.</p></div>
      <div className="d-flex flex-wrap align-items-center gap-2 border-bottom pb-3 mb-3">
        <div className="d-flex flex-wrap gap-2 me-auto">{categories.map((item) => <button type="button" className={`btn btn-sm rounded-pill ${category === item ? 'btn-dark' : 'btn-outline-secondary'}`} onClick={() => setCategory(item)} key={item}>{item}</button>)}</div>
        <label className="input-group input-group-sm search-box"><span className="input-group-text bg-white"><Search size={15} /></span><input className="form-control" aria-label="Search products" placeholder="Search products" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <select className="form-select form-select-sm sort-select" aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}><option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option></select>
      </div>
      <p className="small text-secondary">{visibleProducts.length} products</p>
      <ProductGrid products={visibleProducts} />
    </main>
  );
}
