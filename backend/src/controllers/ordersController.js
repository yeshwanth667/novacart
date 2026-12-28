import { randomUUID } from 'node:crypto';
import { readCollection, writeCollection } from '../services/jsonStore.js';
import { HttpError } from '../utils/httpError.js';

export async function createOrder(request, response) {
  const { items, shippingAddress } = request.body || {};
  if (!Array.isArray(items) || !items.length || !shippingAddress || typeof shippingAddress !== 'object') {
    throw new HttpError(400, 'Order details are incomplete.');
  }
  const address = Object.fromEntries(['name', 'phone', 'address', 'city', 'pincode'].map((key) => [key, String(shippingAddress[key] || '').trim()]));
  if (Object.values(address).some((value) => !value)) throw new HttpError(400, 'Complete all shipping address fields.');

  const latitude = Number(shippingAddress.latitude);
  const longitude = Number(shippingAddress.longitude);
  if (
    shippingAddress.latitude !== '' && shippingAddress.longitude !== ''
    && Number.isFinite(latitude) && Number.isFinite(longitude)
    && latitude >= -90 && latitude <= 90
    && longitude >= -180 && longitude <= 180
  ) {
    address.latitude = latitude;
    address.longitude = longitude;
  }

  const products = await readCollection('products.json');
  const normalizedItems = items.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    const quantity = Number(item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) throw new HttpError(400, 'One or more cart items are invalid.');
    if (!product.stock || quantity > Number(product.stock)) throw new HttpError(409, `${product.name} does not have enough stock for this quantity.`);
    return { productId: product.id, name: product.name, price: Number(product.price), quantity, image: product.image };
  });
  const total = normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orders = await readCollection('orders.json');
  const order = { id: `NC-${randomUUID().slice(0, 8).toUpperCase()}`, userId: request.auth.sub, customerName: address.name, items: normalizedItems, shippingAddress: address, total, status: 'Processing', createdAt: new Date().toISOString() };
  orders.unshift(order);
  await writeCollection('orders.json', orders);
  response.status(201).json(order);
}

export async function listMyOrders(request, response) {
  const orders = await readCollection('orders.json');
  response.json(orders.filter((order) => order.userId === request.auth.sub));
}
