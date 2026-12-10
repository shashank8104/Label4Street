'use client';

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { sanitizeCallbackUrl } from '@/lib/callback-url';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get('callbackUrl'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await signIn('credentials', {
      redirect: false,
      email: email.trim(),
      password,
      callbackUrl,
    });

    if (res?.error) {
      setError('Invalid email or password.');
      setLoading(false);
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white border border-borderSoft p-8 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-accentOlive font-semibold">
            Authorized Staff Only
          </span>
          <h1 className="font-display font-extrabold text-2xl tracking-tight text-textDark">
            Label4Street Admin Login
          </h1>
          <p className="text-xs text-greySecondary">
            Private management portal for products, stock, and customer try-on enquiries.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800 font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
              Staff Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@label4street.local"
              className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 text-sm text-textDark focus:outline-none focus:border-textDark"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-greySecondary mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-surfaceStone/30 border border-borderSoft px-3 py-2 pr-16 text-sm text-textDark focus:outline-none focus:border-textDark"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-greySecondary hover:text-textDark"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-textDark text-bgWarm hover:bg-black py-3 text-xs font-mono uppercase tracking-widest font-bold transition disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In to Studio Portal'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white border border-borderSoft p-8 text-center text-xs font-mono text-greySecondary">
            Loading login...
          </div>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
