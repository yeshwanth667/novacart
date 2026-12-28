import React, {createContext, useContext, useEffect, useMemo, useState} from "react";
import {BrowserRouter, Routes, Route, Link, useNavigate, useParams} from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const Store = createContext(null);
const money = n => new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR", maximumFractionDigits:0}).format(n);
async function api(path, options={}) {
  const response = await fetch(API + path, {headers:{"Content-Type":"application/json"}, ...options});
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function Header() {
  const {cart, user} = useContext(Store);
  return <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top py-3"><div className="container">
    <Link className="navbar-brand fw-bold fs-3 brand" to="/">nova<span>cart.</span></Link>
    <button className="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#nav"><span className="navbar-toggler-icon"/></button>
    <div className="collapse navbar-collapse" id="nav"><div className="navbar-nav mx-auto gap-lg-3">
      <Link className="nav-link" to="/shop">Shop</Link><a className="nav-link" href="/#story">Our story</a><Link className="nav-link" to="/orders">Orders</Link>
      {user?.role === "admin" && <Link className="nav-link" to="/admin">Admin</Link>}
    </div><div className="d-flex gap-3 align-items-center"><Link className="text-decoration-none text-dark" to="/account">Account</Link><Link className="text-decoration-none text-dark" to="/cart">Bag <span className="badge text-bg-success">{cart.reduce((n,x)=>n+x.qty,0)}</span></Link></div></div>
  </div></nav>;
}
function Footer(){return <footer className="bg-dark text-light text-center py-5 mt-5"><Link to="/" className="brand text-white text-decoration-none fs-3 fw-bold">nova<span>.</span></Link><p className="text-white-50 small mt-2">Good things, thoughtfully chosen.</p><small className="text-white-50">© 2026 NovaCart · Made for everyday living.</small></footer>}

function ProductCard({product}) {
  const {add} = useContext(Store);
  return <div className="col"><article className="h-100">
    <Link to={"/product/"+product.id} className="product-photo position-relative d-block rounded overflow-hidden bg-light">
      <img className="w-100 h-100 object-fit-cover" src={product.image} alt={product.name}/>
      {product.badge && <span className="badge text-bg-light position-absolute top-0 start-0 m-3">{product.badge}</span>}
    </Link>
    <div className="d-flex justify-content-between gap-2 mt-3"><Link to={"/product/"+product.id} className="text-decoration-none text-dark fw-semibold small">{product.name}</Link><strong className="small text-nowrap">{money(product.price)}</strong></div>
    <div className="small text-secondary mt-2">{product.category} · ★ {product.rating}</div>
    <button className="btn btn-sm btn-outline-dark mt-2" onClick={()=>add(product)}>Add to bag</button>
  </article></div>;
}
function Home({products}) {
  return <><section className="container py-4 py-lg-5"><div className="row align-items-center g-4 g-lg-5">
    <div className="col-lg-5 py-lg-5"><small className="eyebrow">THE EVERYDAY EDIT · 2026</small><h1 className="display-2 fw-normal lh-1 my-4">Find your<br/><em>everyday</em> good.</h1>
      <p className="text-secondary lh-lg">Thoughtful pieces for the spaces you live in, the journeys you take, and the little moments in between.</p>
      <Link className="btn btn-dark rounded-0 px-4 py-3 mt-2" to="/shop">Explore the collection →</Link><p className="small text-secondary mt-5">— Curated with care. Made to be lived in.</p></div>
    <div className="col-lg-7"><div className="hero-image position-relative"><img className="w-100 h-100 object-fit-cover" src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200" alt="Thoughtfully designed living room"/><span className="hero-stamp bg-white p-3 position-absolute bottom-0 end-0 m-3 small">A LITTLE<br/>MORE<br/><b>THOUGHTFUL</b></span></div></div>
  </div></section>
  <section className="container border-top border-bottom py-4"><div className="row text-center g-3"><div className="col-md-4 small">✓ Thoughtfully selected</div><div className="col-md-4 small">✓ Easy delivery</div><div className="col-md-4 small">✓ Made for everyday</div></div></section>
  <section className="container py-5"><div className="d-flex justify-content-between align-items-end mb-4"><div><small className="eyebrow">A FEW GOOD THINGS</small><h2 className="display-6 mt-2">Picked for you<span className="text-success">.</span></h2></div><Link to="/shop" className="small text-dark">View all products →</Link></div><div className="row row-cols-2 row-cols-lg-4 g-3 g-lg-4">{products.slice(0,4).map(p=><ProductCard key={p.id} product={p}/>)}</div></section>
  <section id="story" className="container-fluid bg-light"><div className="row align-items-center"><div className="col-lg-6 p-0"><img className="w-100 story-image object-fit-cover" src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=1000" alt="Calm home interior"/></div><div className="col-lg-6 px-4 px-lg-5 py-5"><small className="eyebrow">LESS, BUT BETTER</small><h2 className="display-5 my-3">Good design.<br/><em>Everyday purpose.</em></h2><p className="text-secondary">Useful, considered finds that make daily life feel a little more special.</p><Link to="/shop" className="text-dark">Discover NovaCart →</Link></div></div></section></>;
}
function Shop({products,categories}) {
  const [category,setCategory]=useState("All"), [query,setQuery]=useState(""), [sort,setSort]=useState("");
  const shown=useMemo(()=>products.filter(p=>(category==="All"||p.category===category)&&p.name.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==="low"?a.price-b.price:sort==="high"?b.price-a.price:sort==="rating"?b.rating-a.rating:0),[products,category,query,sort]);
  return <main className="container py-5"><div className="text-center mb-5"><small className="eyebrow">THE NOVACART COLLECTION</small><h1 className="display-4 mt-3">Shop the edit<span className="text-success">.</span></h1><p className="text-secondary">Useful things. Lovely details. Everyday favourites.</p></div>
    <div className="d-flex flex-wrap align-items-center gap-2 border-bottom pb-3 mb-3"><div className="d-flex flex-wrap gap-2 me-auto">{categories.map(c=><button key={c} className={"btn btn-sm rounded-pill "+(category===c?"btn-dark":"btn-outline-secondary")} onClick={()=>setCategory(c)}>{c}</button>)}</div>
    <input className="form-control form-control-sm search-box" placeholder="Search products" value={query} onChange={e=>setQuery(e.target.value)}/>
    <select className="form-select form-select-sm sort-select" value={sort} onChange={e=>setSort(e.target.value)}><option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option></select></div>
    <p className="small text-secondary">{shown.length} products</p><div className="row row-cols-2 row-cols-lg-4 g-3 g-lg-4">{shown.map(p=><ProductCard key={p.id} product={p}/>)}</div></main>;
}
function Detail({products}) {
  const {id}=useParams(), product=products.find(p=>p.id===id), {add}=useContext(Store);
  if(!product)return <main className="container py-5">Product not found</main>;
  return <main className="container py-5"><div className="row align-items-center g-5"><div className="col-lg-6"><img className="w-100 detail-image rounded" src={product.image} alt={product.name}/></div><div className="col-lg-5"><small className="eyebrow">{product.category}</small><h1 className="display-5 my-3">{product.name}</h1><p className="text-success">★ {product.rating} · {product.reviews} reviews</p><h2>{money(product.price)} <del className="fs-6 text-secondary">{product.originalPrice>product.price?money(product.originalPrice):""}</del></h2><p className="text-secondary lh-lg my-4">{product.description}</p><p className="text-success small">{product.stock?"In stock · Ready to ship":"Unavailable"}</p><button className="btn btn-dark rounded-0 px-4 py-3" disabled={!product.stock} onClick={()=>add(product)}>Add to bag</button></div></div></main>;
}
function CartPage() {
  const {cart,changeQty,remove,total}=useContext(Store);
  return <main className="container py-5"><div className="text-center mb-5"><small className="eyebrow">YOUR SELECTION</small><h1 className="display-4 mt-3">Your bag<span className="text-success">.</span></h1></div>
  {!cart.length?<div className="text-center py-5"><h2>Your bag is taking a breather.</h2><Link className="btn btn-dark mt-3" to="/shop">Continue shopping</Link></div>:<div className="row g-4"><div className="col-lg-8">{cart.map(item=><div className="row align-items-center border-bottom py-3 g-3" key={item.product.id}><div className="col-3 col-md-2"><img className="w-100 cart-image object-fit-cover rounded" src={item.product.image} alt={item.product.name}/></div><div className="col"><b>{item.product.name}</b><p className="small text-secondary mb-2">{money(item.product.price)}</p><div className="d-flex align-items-center gap-3"><button className="btn btn-sm btn-outline-secondary" onClick={()=>changeQty(item.product.id,item.qty-1)}>-</button>{item.qty}<button className="btn btn-sm btn-outline-secondary" onClick={()=>changeQty(item.product.id,item.qty+1)}>+</button></div></div><div className="col-auto"><button className="btn btn-sm btn-outline-danger" onClick={()=>remove(item.product.id)}>Remove</button></div></div>)}</div>
  <div className="col-lg-4"><aside className="card card-body shadow-sm"><h5>Order summary</h5><p className="d-flex justify-content-between mt-3">Subtotal <b>{money(total)}</b></p><p className="d-flex justify-content-between">Delivery <b className="text-success">FREE</b></p><hr/><h5 className="d-flex justify-content-between">Total <b>{money(total)}</b></h5><Link className="btn btn-dark rounded-0 w-100 mt-3" to="/checkout">Checkout →</Link></aside></div></div>}</main>;
}
function Account() {
  const {user,setUser}=useContext(Store), [mode,setMode]=useState("login"), [form,setForm]=useState({name:"",email:"",password:""}), [error,setError]=useState(""), navigate=useNavigate();
  async function submit(e){e.preventDefault();setError("");try{const d=await api("/auth/"+mode,{method:"POST",body:JSON.stringify(form)});setUser(d.user);navigate("/orders");}catch(err){setError(err.message);}}
  if(user)return <main className="container narrow py-5"><h1>Hello, {user.name}.</h1><p className="text-secondary">{user.email}</p><button className="btn btn-dark" onClick={()=>setUser(null)}>Sign out</button></main>;
  return <main className="container narrow py-5"><div className="text-center mb-4"><small className="eyebrow">WELCOME TO NOVACART</small><h1 className="display-5 mt-3">{mode==="login"?"Good to see you":"Create account"}<span className="text-success">.</span></h1></div>
  <form className="card card-body shadow-sm gap-3" onSubmit={submit}>{mode==="register"&&<div><label className="form-label">Name</label><input className="form-control" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>}
  <div><label className="form-label">Email</label><input className="form-control" required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div><div><label className="form-label">Password</label><input className="form-control" required type="password" minLength="6" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div>
  {error&&<p className="text-danger small">{error}</p>}<button className="btn btn-dark">{mode==="login"?"Sign in":"Create account"}</button><p className="small mb-0">{mode==="login"?"New here?":"Already registered?"} <button type="button" className="btn btn-link btn-sm p-0" onClick={()=>setMode(mode==="login"?"register":"login")}>{mode==="login"?"Create account":"Sign in"}</button></p><small className="text-secondary">Demo admin: admin@novacart.demo / Admin123!</small></form></main>;
}
function Checkout() {
  const {cart,total,clear,user}=useContext(Store), [form,setForm]=useState({name:user?.name||"",phone:"",address:"",city:"",pincode:""}), [error,setError]=useState(""), navigate=useNavigate();
  async function submit(e){e.preventDefault();if(!user)return navigate("/account");if(!cart.length)return navigate("/cart");try{await api("/orders",{method:"POST",body:JSON.stringify({user,items:cart.map(i=>({productId:i.product.id,name:i.product.name,price:i.product.price,qty:i.qty,image:i.product.image})),shippingAddress:form,total})});clear();navigate("/orders");}catch(err){setError(err.message);}}
  const labels={name:"Full name",phone:"Phone",address:"Address",city:"City",pincode:"PIN code"};
  return <main className="container narrow py-5"><div className="text-center mb-4"><small className="eyebrow">ALMOST YOURS</small><h1 className="display-5 mt-3">Checkout<span className="text-success">.</span></h1><p>Total: {money(total)}</p></div>
  <form className="card card-body shadow-sm gap-3" onSubmit={submit}>{Object.keys(form).map(k=><div key={k}><label className="form-label">{labels[k]}</label><input className="form-control" required value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>)}{error&&<p className="text-danger small">{error}</p>}<button className="btn btn-dark">Place demo order · {money(total)}</button><small className="text-secondary">No payment is collected in this demo.</small></form></main>;
}
function Orders() {
  const {user}=useContext(Store), [orders,setOrders]=useState([]);
  useEffect(()=>{if(user)api("/orders?userId="+user.id).then(setOrders).catch(console.error);},[user]);
  if(!user)return <main className="container py-5 text-center"><h2>Sign in to view your orders</h2><Link to="/account">Sign in →</Link></main>;
  return <main className="container py-5"><div className="text-center mb-5"><h1 className="display-4">Your orders<span className="text-success">.</span></h1></div>{orders.length?orders.map(o=><article className="card card-body mb-3 mx-auto order-card" key={o.id}><div className="d-flex justify-content-between"><b>{o.id}</b><span className="badge text-bg-success">{o.status}</span></div><p className="small text-secondary my-3">{o.items.map(i=>i.name+" × "+i.qty).join(", ")}</p><strong>{money(o.total)}</strong></article>):<div className="text-center py-5"><h2>No orders yet</h2><Link to="/shop">Start shopping →</Link></div>}</main>;
}
function Admin() {
  const {user}=useContext(Store), [orders,setOrders]=useState([]);
  useEffect(()=>{if(user?.role==="admin")api("/orders").then(setOrders).catch(console.error);},[user]);
  if(user?.role!=="admin")return <main className="container py-5">Admin access required.</main>;
  async function update(id,status){await api("/admin/orders/"+id,{method:"PATCH",body:JSON.stringify({status})});setOrders(await api("/orders"));}
  return <main className="container py-5"><h1 className="mb-4">Admin orders</h1><div className="table-responsive"><table className="table align-middle"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>{o.id}</td><td>{o.customerName}</td><td>{money(o.total)}</td><td><select className="form-select" value={o.status} onChange={e=>update(o.id,e.target.value)}><option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select></td></tr>)}</tbody></table></div></main>;
}
function AppRoutes() {
  const [products,setProducts]=useState([]), [categories,setCategories]=useState(["All"]);
  const [cart,setCart]=useState(()=>JSON.parse(localStorage.getItem("nc-cart")||"[]"));
  const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem("nc-user")||"null"));
  useEffect(()=>{api("/products").then(setProducts).catch(console.error);api("/categories").then(setCategories).catch(console.error);},[]);
  useEffect(()=>localStorage.setItem("nc-cart",JSON.stringify(cart)),[cart]);
  useEffect(()=>user?localStorage.setItem("nc-user",JSON.stringify(user)):localStorage.removeItem("nc-user"),[user]);
  const store={cart,user,setUser,add:p=>setCart(a=>a.some(x=>x.product.id===p.id)?a.map(x=>x.product.id===p.id?{...x,qty:x.qty+1}:x):[...a,{product:p,qty:1}]),
    changeQty:(id,n)=>setCart(a=>n<1?a.filter(x=>x.product.id!==id):a.map(x=>x.product.id===id?{...x,qty:n}:x)),
    remove:id=>setCart(a=>a.filter(x=>x.product.id!==id)),clear:()=>setCart([]),total:cart.reduce((sum,x)=>sum+x.product.price*x.qty,0)};
  return <Store.Provider value={store}><Header/><Routes>
    <Route path="/" element={<Home products={products}/>}/><Route path="/shop" element={<Shop products={products} categories={categories}/>}/>
    <Route path="/product/:id" element={<Detail products={products}/>}/><Route path="/cart" element={<CartPage/>}/>
    <Route path="/account" element={<Account/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/orders" element={<Orders/>}/><Route path="/admin" element={<Admin/>}/>
    <Route path="*" element={<main className="container py-5 text-center">Page not found</main>}/>
  </Routes><Footer/></Store.Provider>;
}
export default function App(){return <BrowserRouter><AppRoutes/></BrowserRouter>;}
