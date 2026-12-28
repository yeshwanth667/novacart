import { readCollection } from '../services/jsonStore.js';

export async function listCategories(_request, response) {
  response.json(await readCollection('categories.json'));
}

export async function listProducts(request, response) {
  let products = await readCollection('products.json');
  const { category, q, sort } = request.query;
  if (category && category !== 'All') products = products.filter((product) => product.category === category);
  if (q) {
    const query = String(q).toLowerCase();
    products = products.filter((product) => `${product.name} ${product.category} ${product.description || ''}`.toLowerCase().includes(query));
  }
  if (sort === 'price-low') products.sort((a, b) => a.price - b.price);
  if (sort === 'price-high') products.sort((a, b) => b.price - a.price);
  if (sort === 'rating') products.sort((a, b) => b.rating - a.rating);
  response.json(products);
}

export async function getProduct(request, response) {
  const products = await readCollection('products.json');
  const product = products.find((item) => item.id === request.params.id);
  if (!product) return response.status(404).json({ message: 'Product not found.' });
  response.json(product);
}
