'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, User, Phone, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import Logo from '@/components/shared/Logo';

export const dynamic = 'force-dynamic';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/profile';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please try again.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create account.');
      }

      router.push(redirectTarget);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#FBF8F3]">
      <div className="max-w-md w-full space-y-6">
        {/* Branding */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block transition-opacity hover:opacity-85">
            <Logo width={165} height={64} className="mx-auto" />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#123C2F] tracking-tight pt-2">
            Create Account
          </h1>
          <p className="text-xs sm:text-sm text-[#666666] max-w-sm mx-auto leading-relaxed">
            Fill in your details below to create your Aura Luxe Home account.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-lg text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Form Card */}
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-[#D9D9D4] shadow-xs space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label htmlFor="register-name" className="text-xs font-semibold text-[#333333] block">
                Full Name
              </label>
              <div className="relative">
                <input
                  id="register-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full text-sm pl-9 pr-3.5 py-2.5 bg-white border border-[#D9D9D4] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#123C2F] focus:border-[#123C2F] text-[#333333] placeholder:text-[#888888] transition-colors"
                />
                <User className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label htmlFor="register-email" className="text-xs font-semibold text-[#333333] block">
                Email Address
              </label>
              <div className="relative">
                <input
                  id="register-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full text-sm pl-9 pr-3.5 py-2.5 bg-white border border-[#D9D9D4] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#123C2F] focus:border-[#123C2F] text-[#333333] placeholder:text-[#888888] transition-colors"
                />
                <Mail className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Mobile Number */}
            <div className="space-y-1.5">
              <label htmlFor="register-phone" className="text-xs font-semibold text-[#333333] block">
                Mobile Number
              </label>
              <div className="relative">
                <input
                  id="register-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="077 123 4567"
                  className="w-full text-sm pl-9 pr-3.5 py-2.5 bg-white border border-[#D9D9D4] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#123C2F] focus:border-[#123C2F] text-[#333333] placeholder:text-[#888888] transition-colors"
                />
                <Phone className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="register-password" className="text-xs font-semibold text-[#333333] block">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full text-sm pl-9 pr-10 py-2.5 bg-white border border-[#D9D9D4] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#123C2F] focus:border-[#123C2F] text-[#333333] placeholder:text-[#888888] transition-colors"
                />
                <Lock className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#123C2F]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label htmlFor="register-confirm" className="text-xs font-semibold text-[#333333] block">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="register-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full text-sm pl-9 pr-10 py-2.5 bg-white border border-[#D9D9D4] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#123C2F] focus:border-[#123C2F] text-[#333333] placeholder:text-[#888888] transition-colors"
                />
                <Lock className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#123C2F]"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 rounded-lg bg-[#123C2F] hover:bg-[#0D2E24] disabled:opacity-50 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'Creating account...' : 'Create Account'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Login Link */}
          <div className="text-center pt-4 border-t border-[#D9D9D4]/70 text-xs sm:text-sm text-[#666666]">
            Already have an account?{' '}
            <Link
              href={`/auth/login?redirect=${encodeURIComponent(redirectTarget)}`}
              className="font-semibold text-[#123C2F] hover:underline ml-1"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[85vh] flex items-center justify-center bg-[#FBF8F3]">
          <div className="w-8 h-8 border-2 border-[#123C2F] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
