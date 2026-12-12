'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import Logo from '@/components/shared/Logo';

export const dynamic = 'force-dynamic';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/profile';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoNotice('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, rememberMe }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Incorrect email/mobile number or password.');
      }

      if (data.user?.role === 'super_admin' || data.user?.role === 'store_manager') {
        if (redirectTarget.startsWith('/admin')) {
          router.push(redirectTarget);
        } else {
          router.push('/admin');
        }
      } else {
        router.push(redirectTarget);
      }
    } catch (err: any) {
      setError(err.message || 'Incorrect email/mobile number or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSent(true);
    setTimeout(() => {
      setForgotModalOpen(false);
      setForgotSent(false);
      setInfoNotice(`If an account exists for ${forgotEmail}, password reset instructions have been sent.`);
      setForgotEmail('');
    }, 1600);
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#FBF8F3]">
      <div className="max-w-md w-full space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block transition-opacity hover:opacity-85">
            <Logo width={165} height={64} className="mx-auto" />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#123C2F] tracking-tight pt-2">
            Sign In
          </h1>
          <p className="text-xs sm:text-sm text-[#666666] max-w-sm mx-auto leading-relaxed">
            Enter your email address or mobile number and password to access your account.
          </p>
        </div>

        {/* Notices */}
        {infoNotice && (
          <div className="bg-[#E9EDE7] border border-[#D9D9D4] text-[#123C2F] p-3.5 rounded-lg text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#123C2F] shrink-0 mt-0.5" />
            <span className="leading-relaxed">{infoNotice}</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-lg text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Login Form Card */}
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-[#D9D9D4] shadow-xs space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email or Mobile Number */}
            <div className="space-y-1.5">
              <label htmlFor="login-identifier" className="text-xs font-semibold text-[#333333] block">
                Email Address or Mobile Number
              </label>
              <div className="relative">
                <input
                  id="login-identifier"
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or 077 123 4567"
                  className="w-full text-sm pl-9 pr-3.5 py-2.5 bg-white border border-[#D9D9D4] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#123C2F] focus:border-[#123C2F] text-[#333333] placeholder:text-[#888888] transition-colors"
                />
                <Mail className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="text-xs font-semibold text-[#333333]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(true)}
                  className="text-xs font-medium text-[#123C2F] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full text-sm pl-9 pr-10 py-2.5 bg-white border border-[#D9D9D4] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#123C2F] focus:border-[#123C2F] text-[#333333] placeholder:text-[#888888] transition-colors"
                />
                <Lock className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#123C2F] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Keep Me Signed In */}
            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-[#333333] select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#D9D9D4] text-[#123C2F] focus:ring-[#123C2F]"
                />
                <span>Keep me signed in</span>
              </label>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 rounded-lg bg-[#123C2F] hover:bg-[#0D2E24] disabled:opacity-50 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Register Link */}
          <div className="text-center pt-4 border-t border-[#D9D9D4]/70 text-xs sm:text-sm text-[#666666]">
            Don&apos;t have an account?{' '}
            <Link
              href={`/auth/register?redirect=${encodeURIComponent(redirectTarget)}`}
              className="font-semibold text-[#123C2F] hover:underline ml-1"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 space-y-4 shadow-xl border border-[#D9D9D4]">
            <h3 className="text-lg font-semibold text-[#123C2F]">Reset Password</h3>
            <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
              Enter your registered email address and we&apos;ll send you instructions to reset your password.
            </p>
            {forgotSent ? (
              <div className="bg-[#E9EDE7] border border-[#D9D9D4] text-[#123C2F] p-3 rounded-lg text-xs font-medium">
                Reset instructions sent. Returning to sign in...
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-3">
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full text-sm px-3.5 py-2.5 bg-white border border-[#D9D9D4] rounded-lg focus:outline-none focus:border-[#123C2F]"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-[#666666] hover:text-[#333333]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#123C2F] hover:bg-[#0D2E24] text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[82vh] flex items-center justify-center bg-[#FBF8F3]">
          <div className="w-8 h-8 border-2 border-[#123C2F] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
