import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, UserRound, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  const { itemCount } = useCart();
  const closeMenu = () => setMenuOpen(false);
  const navClass = ({ isActive }) => `nav-link${isActive ? ' active fw-semibold' : ''}`;

  return (
    <header className="navbar navbar-expand-lg sticky-top bg-white border-bottom py-3">
      <div className="container">
        <button className="navbar-toggler border-0 d-lg-none" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle navigation">
          {menuOpen ? <X /> : <Menu />}
        </button>
        <Link to="/" className="navbar-brand fw-bold fs-3 brand" onClick={closeMenu}>nova<span>cart.</span></Link>
        <nav className={`${menuOpen ? 'd-flex' : 'd-none'} d-lg-flex flex-column flex-lg-row gap-3 gap-lg-4 mx-lg-auto py-3 py-lg-0`} aria-label="Main navigation">
          <NavLink to="/shop" className={navClass} onClick={closeMenu}>Shop</NavLink>
          <a href="/#story" className="nav-link" onClick={closeMenu}>Our story</a>
          <NavLink to="/orders" className={navClass} onClick={closeMenu}>Orders</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin" className={navClass} onClick={closeMenu}>Admin</NavLink>}
        </nav>
        <div className="d-flex align-items-center gap-3">
          <Link to="/account" className="text-decoration-none text-dark small d-flex align-items-center gap-1"><UserRound size={18} /><span className="d-none d-sm-inline">{user ? user.name.split(' ')[0] : 'Account'}</span></Link>
          <Link to="/cart" className="text-decoration-none text-dark small d-flex align-items-center gap-1"><ShoppingBag size={18} /><span className="d-none d-sm-inline">Bag</span><span className="badge rounded-pill text-bg-success">{itemCount}</span></Link>
        </div>
      </div>
    </header>
  );
}
