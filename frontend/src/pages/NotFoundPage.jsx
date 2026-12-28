import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <main className="container py-5 text-center"><p className="eyebrow">404 · PAGE NOT FOUND</p><h1 className="display-5">This page wandered off.</h1><Link className="btn btn-dark mt-3" to="/">Back to home</Link></main>;
}
