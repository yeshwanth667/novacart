import { Link } from 'react-router-dom';

export default function SiteFooter() {
  return (
    <footer className="bg-dark text-light text-center py-5 mt-5">
      <Link to="/" className="brand text-white text-decoration-none fs-3 fw-bold">nova<span>.</span></Link>
      <p className="text-white-50 small mt-2">Good things, thoughtfully chosen.</p>
      <small className="text-white-50">© {new Date().getFullYear()} NovaCart · Made for everyday living.</small>
    </footer>
  );
}
