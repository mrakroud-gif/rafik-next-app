'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';

export default function Login() {
  const [email, setEmail] = useState('admin@rafik.local');
  const [password, setPassword] = useState('rafik123');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  return (
    <main className='p-8'>
      <h1 className='text-2xl font-semibold'>Connexion</h1>
      <p className='mt-2 text-sm opacity-70'>Identifiants de démo déjà remplis.</p>

      <form
        className='mt-6 max-w-sm space-y-3'
        onSubmit={async (e) => {
          e.preventDefault();
          setErr(null);
          setLoading(true);
          try {
            const res = await signIn('credentials', {
              email,
              password,
              callbackUrl: '/flow/home',
              redirect: true,
            });
          } catch (e:any) {
            setErr(e?.message || 'Erreur de connexion');
          } finally {
            setLoading(false);
          }
        }}
      >
        <input className='w-full border rounded-xl px-3 py-2' value={email} onChange={e=>setEmail(e.target.value)} placeholder='Email' />
        <input className='w-full border rounded-xl px-3 py-2' value={password} onChange={e=>setPassword(e.target.value)} type='password' placeholder='Mot de passe' />
        {err && <div className='text-red-600 text-sm'>{err}</div>}
        <button className='px-4 py-2 rounded-xl border' type='submit' disabled={loading}>
          {loading ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </main>
  );
}
