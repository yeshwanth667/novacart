import { ArrowRight, Heart, Package, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductGrid from '../components/products/ProductGrid';

export default function HomePage({ products }) {
  return (
    <>
      <section className="container py-4 py-lg-5">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-lg-5 py-lg-5">
            <small className="eyebrow">THE EVERYDAY EDIT · 2026</small>
            <h1 className="display-2 fw-normal lh-1 my-4">Find your<br /><em>everyday</em> good.</h1>
            <p className="text-secondary lh-lg">Thoughtful pieces for the spaces you live in, the journeys you take, and the little moments in between.</p>
            <Link className="btn btn-dark rounded-0 px-4 py-3 mt-2" to="/shop">Explore the collection <ArrowRight size={17} className="ms-2" /></Link>
            <p className="small text-secondary mt-5">— Curated with care. Made to be lived in.</p>
          </div>
          <div className="col-lg-7"><div className="hero-image position-relative"><img className="w-100 h-100 object-fit-cover" src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200" alt="Thoughtfully designed living room" /><span className="hero-stamp bg-white p-3 position-absolute bottom-0 end-0 m-3 small">A LITTLE<br />MORE<br /><b>THOUGHTFUL</b></span></div></div>
        </div>
      </section>
      <section className="container border-top border-bottom py-4"><div className="row text-center g-3"><div className="col-md-4 small"><ShieldCheck className="me-2 text-success" />Thoughtfully selected</div><div className="col-md-4 small"><Package className="me-2 text-success" />Easy delivery</div><div className="col-md-4 small"><Heart className="me-2 text-success" />Made for everyday</div></div></section>
      <section className="container py-5"><div className="d-flex justify-content-between align-items-end mb-4"><div><small className="eyebrow">A FEW GOOD THINGS</small><h2 className="display-6 mt-2">Picked for you<span className="text-success">.</span></h2></div><Link to="/shop" className="small text-dark">View all products →</Link></div><ProductGrid products={products.slice(0, 4)} /></section>
      <section id="story" className="container-fluid bg-light"><div className="row align-items-center"><div className="col-lg-6 p-0"><img className="w-100 story-image object-fit-cover" src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=1000" alt="Calm home interior" loading="lazy" /></div><div className="col-lg-6 px-4 px-lg-5 py-5"><small className="eyebrow">LESS, BUT BETTER</small><h2 className="display-5 my-3">Good design.<br /><em>Everyday purpose.</em></h2><p className="text-secondary">Useful, considered finds that make daily life feel a little more special.</p><Link to="/shop" className="text-dark">Discover NovaCart →</Link></div></div></section>
    </>
  );
}
