import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { v4 as uuid } from "uuid";

dotenv.config();
const app = express();
const PORT = Number(process.env.PORT || 5000);
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const FILES = ["products.json", "categories.json", "users.json", "orders.json"];

async function read(file) {
  return JSON.parse(await fs.readFile(path.join(DATA_DIR, file), "utf8"));
}
async function write(file, value) {
  await fs.writeFile(path.join(DATA_DIR, file), JSON.stringify(value, null, 2) + "\n");
}
const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",") : true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true, name: "NovaCart API" }));
app.get("/api/categories", asyncRoute(async (_req, res) => res.json(await read("categories.json"))));

app.get("/api/products", asyncRoute(async (req, res) => {
  let products = await read("products.json");
  const { category, q, sort } = req.query;
  if (category && category !== "All") products = products.filter(p => p.category === category);
  if (q) {
    const term = String(q).toLowerCase();
    products = products.filter(p => (p.name + " " + p.category + " " + p.description).toLowerCase().includes(term));
  }
  if (sort === "price-low") products.sort((a, b) => a.price - b.price);
  if (sort === "price-high") products.sort((a, b) => b.price - a.price);
  if (sort === "rating") products.sort((a, b) => b.rating - a.rating);
  res.json(products);
}));

app.get("/api/products/:id", asyncRoute(async (req, res) => {
  const product = (await read("products.json")).find(p => p.id === req.params.id);
  return product ? res.json(product) : res.status(404).json({ message: "Product not found" });
}));

app.post("/api/auth/register", asyncRoute(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ message: "Enter name, email and password (6+ characters)." });
  }
  const users = await read("users.json");
  if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ message: "Email already registered." });
  }
  const user = { id: uuid(), name, email: email.toLowerCase(), password, role: "customer" };
  users.push(user);
  await write("users.json", users);
  const { password: _password, ...publicUser } = user;
  res.status(201).json({ user: publicUser });
}));

app.post("/api/auth/login", asyncRoute(async (req, res) => {
  const { email, password } = req.body || {};
  const user = (await read("users.json")).find(item =>
    item.email.toLowerCase() === String(email || "").toLowerCase() && item.password === password
  );
  if (!user) return res.status(401).json({ message: "Email or password is incorrect." });
  const { password: _password, ...publicUser } = user;
  res.json({ user: publicUser });
}));

app.post("/api/orders", asyncRoute(async (req, res) => {
  const { user, items, shippingAddress, total } = req.body || {};
  if (!user?.id || !Array.isArray(items) || !items.length || !shippingAddress ||
      !Number.isFinite(Number(total))) {
    return res.status(400).json({ message: "Order details are incomplete." });
  }
  const orders = await read("orders.json");
  const order = {
    id: "NC-" + Date.now(), userId: user.id, customerName: user.name,
    items, shippingAddress, total: Number(total), status: "Processing",
    createdAt: new Date().toISOString()
  };
  orders.unshift(order);
  await write("orders.json", orders);
  res.status(201).json(order);
}));

app.get("/api/orders", asyncRoute(async (req, res) => {
  const orders = await read("orders.json");
  res.json(req.query.userId ? orders.filter(o => o.userId === req.query.userId) : orders);
}));

app.patch("/api/admin/orders/:id", asyncRoute(async (req, res) => {
  const orders = await read("orders.json");
  const order = orders.find(item => item.id === req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  order.status = req.body.status || order.status;
  await write("orders.json", orders);
  res.json(order);
}));

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: "Server error" });
});

await fs.mkdir(DATA_DIR, { recursive: true });
for (const file of FILES) {
  try { await fs.access(path.join(DATA_DIR, file)); }
  catch { await write(file, file === "categories.json" ? ["All"] : []); }
}
app.listen(PORT, () => console.log(`NovaCart API listening on ${PORT}`));
