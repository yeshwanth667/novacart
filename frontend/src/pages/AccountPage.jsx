import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';
import { signIn, signInWithGoogle, signUp } from '../services/authApi';

export default function AccountPage() {
  const { user, signIn: saveSession, signOut } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const session = mode === 'login' ? await signIn({ email: form.email, password: form.password }) : await signUp(form);
      saveSession(session);
      navigate('/orders');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  const handleGoogleCredential = useCallback(async (credential) => {
    setError('');
    setGoogleSubmitting(true);
    try {
      const session = await signInWithGoogle(credential);
      saveSession(session);
      navigate('/orders');
    } catch (requestError) {
      setError(requestError.message || 'Google sign-in failed. Please try again.');
    } finally {
      setGoogleSubmitting(false);
    }
  }, [navigate, saveSession]);

  if (user) return <main className="container narrow py-5"><h1>Hello, {user.name}.</h1><p className="text-secondary">{user.email}</p><button type="button" className="btn btn-dark" onClick={signOut}>Sign out</button></main>;

  return (
    <main className="container narrow py-5">
      <div className="text-center mb-4">
        <small className="eyebrow">WELCOME TO NOVACART</small>
        <h1 className="display-5 mt-3">{mode === 'login' ? 'Good to see you' : 'Create account'}<span className="text-success">.</span></h1>
      </div>
      <div className="card card-body shadow-sm gap-3">
        <GoogleSignInButton onCredential={handleGoogleCredential} />
        {import.meta.env.VITE_GOOGLE_CLIENT_ID && <div className="d-flex align-items-center gap-3 text-secondary small"><hr className="flex-grow-1" /><span>OR</span><hr className="flex-grow-1" /></div>}
        {error && <div className="alert alert-danger mb-0" role="alert">{error}</div>}
        {googleSubmitting && <p className="small text-secondary text-center mb-0">Signing in with Google…</p>}
        <form className="d-grid gap-3" onSubmit={handleSubmit}>
          {mode === 'register' && <div><label className="form-label" htmlFor="name">Name</label><input id="name" className="form-control" required autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>}
          <div><label className="form-label" htmlFor="email">Email</label><input id="email" className="form-control" type="email" required autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div>
          <div><label className="form-label" htmlFor="password">Password</label><input id="password" className="form-control" type="password" minLength={8} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></div>
          <button className="btn btn-dark" disabled={submitting || googleSubmitting}>{submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          <p className="small mb-0">{mode === 'login' ? 'New here?' : 'Already registered?'} <button type="button" className="btn btn-link btn-sm p-0" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></p>
        </form>
      </div>
    </main>
  );
}
