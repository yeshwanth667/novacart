import { readCollection, writeCollection } from '../services/jsonStore.js';
import { HttpError } from '../utils/httpError.js';

const ORDER_STATUSES = new Set(['Processing', 'Shipped', 'Delivered', 'Cancelled']);

export async function listAllOrders(_request, response) {
  const orders = await readCollection('orders.json');
  response.json(orders);
}

export async function updateOrderStatus(request, response) {
  const nextStatus = request.body?.status;
  if (!ORDER_STATUSES.has(nextStatus)) throw new HttpError(400, 'Invalid order status.');
  const orders = await readCollection('orders.json');
  const order = orders.find((item) => item.id === request.params.id);
  if (!order) throw new HttpError(404, 'Order not found.');
  order.status = nextStatus;
  await writeCollection('orders.json', orders);
  response.json(order);
}
