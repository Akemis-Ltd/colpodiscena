'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function IntranetLoginForm() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/intranet/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setError('Mot de passe incorrect.');
      return;
    }
    router.refresh();
  }

  return (
    <div className="panel-card" style={{ maxWidth: '460px' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Accès protégé</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        Saisissez le mot de passe de l’espace Intranet de la Compagnie Colpo Di Scena.
      </p>
      <form onSubmit={handleSubmit} className="contact-form">
        <label>
          Mot de passe
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />
        </label>
        <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
          Accéder à l’Intranet
        </button>
        {error && <div className="form-status error">{error}</div>}
      </form>
    </div>
  );
}
