'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, LogOut, ArrowRight } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ userId: string; email: string; fullName: string; phone?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((data) => {
        if (!data?.user) {
          router.replace('/auth/login?redirect=/profile');
          return;
        }
        setUser(data.user);
      })
      .catch(() => {
        router.replace('/auth/login?redirect=/profile');
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  if (loading && !user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#666666]">
        Loading your profile...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="bg-[#FBF8F3] min-h-screen py-10 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Profile Header */}
        <div className="bg-white border border-[#D9D9D4] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#123C2F] text-white flex items-center justify-center shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#123C2F]">
                {user.fullName || 'Customer Profile'}
              </h1>
              <p className="text-xs sm:text-sm text-[#666666]">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#D9D9D4] bg-[#FBF8F3] hover:bg-[#E9EDE7] text-[#123C2F] text-xs font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Personal Information */}
        <div className="bg-white border border-[#D9D9D4] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#D9D9D4] pb-2.5">
            <h2 className="text-base font-semibold text-[#123C2F]">
              Personal Information
            </h2>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#123C2F] hover:underline"
            >
              <span>Browse Shop</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3 text-sm text-[#333333]">
            <div className="flex items-center gap-2.5">
              <User className="w-4 h-4 text-[#123C2F]" />
              <span>{user.fullName}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#123C2F]" />
              <span>{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#123C2F]" />
                <span>{user.phone}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
