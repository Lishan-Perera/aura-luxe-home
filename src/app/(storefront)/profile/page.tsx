'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, MapPin, Package, LogOut, ArrowRight } from 'lucide-react';
import { formatLKR } from '@/lib/utils';

interface OrderRecord {
  id: string;
  orderNumber: string;
  amount: number;
  paymentMethod: string;
  orderStatus: string;
  date: string;
  items: { title: string; quantity: number }[];
}

interface AddressRecord {
  id: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  city: string;
  district: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ userId: string; email: string; fullName: string; phone?: string } | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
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
        if (data.addresses) setAddresses(data.addresses);
      })
      .catch(() => {
        router.replace('/auth/login?redirect=/profile');
      });

    fetch('/api/user/orders')
      .then((res) => res.json())
      .then((data) => {
        if (data?.orders) setOrders(data.orders);
      })
      .catch(() => {})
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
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

        {/* Account Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#D9D9D4] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#123C2F] border-b border-[#D9D9D4] pb-2.5">
              Personal Information
            </h2>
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

          {/* Saved Addresses */}
          <div className="bg-white border border-[#D9D9D4] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#D9D9D4] pb-2.5">
              <h2 className="text-base font-semibold text-[#123C2F]">Saved Addresses</h2>
              <Link href="/account" className="text-xs font-medium text-[#123C2F] hover:underline">
                Manage
              </Link>
            </div>
            {addresses.length === 0 ? (
              <p className="text-xs text-[#666666]">No saved delivery addresses yet.</p>
            ) : (
              <div className="space-y-3">
                {addresses.slice(0, 2).map((addr) => (
                  <div key={addr.id} className="text-xs text-[#333333] space-y-0.5 bg-[#FBF8F3] p-3 rounded border border-[#D9D9D4]">
                    <p className="font-semibold text-[#123C2F] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{addr.recipientName}</span>
                    </p>
                    <p>{addr.addressLine1}, {addr.city}, {addr.district}</p>
                    <p className="text-[#666666]">{addr.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white border border-[#D9D9D4] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#D9D9D4] pb-2.5">
            <h2 className="text-base font-semibold text-[#123C2F] flex items-center gap-2">
              <Package className="w-4 h-4" />
              <span>Order History</span>
            </h2>
            <Link href="/shop" className="inline-flex items-center gap-1 text-xs font-medium text-[#123C2F] hover:underline">
              <span>Browse Shop</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-[#666666]">You have not placed any orders yet.</p>
          ) : (
            <div className="divide-y divide-[#D9D9D4]">
              {orders.map((ord) => (
                <div key={ord.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
                  <div>
                    <p className="font-semibold text-[#123C2F]">{ord.orderNumber}</p>
                    <p className="text-xs text-[#666666]">
                      {ord.items.map((i) => `${i.title} ×${i.quantity}`).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-[#E9EDE7] text-[#123C2F] text-[11px] font-medium capitalize">
                      {ord.orderStatus}
                    </span>
                    <span className="font-semibold text-[#123C2F]">{formatLKR(ord.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
