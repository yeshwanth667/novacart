import { useEffect, useState } from 'react';
import { getCategories, getProducts } from '../services/productsApi';

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getProducts(), getCategories()])
      .then(([productData, categoryData]) => {
        if (!active) return;
        setProducts(productData);
        setCategories(categoryData);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load products.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { products, categories, loading, error };
}
