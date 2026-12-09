'use client';

import { useState, useEffect } from 'react';
import { X, Mail, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatLKR } from '@/lib/utils';
import { useStoreContact } from '@/lib/hooks/useStoreContact';

interface ProductInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  productTitle: string;
  productPrice: number;
  productSlug?: string;
  variantTitle?: string;
  quantity?: number;
}

export function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export default function ProductInquiryModal({
  isOpen,
  onClose,
  productTitle,
  productPrice,
  productSlug,
  variantTitle,
  quantity = 1,
}: ProductInquiryModalProps) {
  const { email: storeEmail, whatsapp: storeWhatsapp } = useStoreContact();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    setSuccessMessage('');
    const variantPart = variantTitle ? ` (Option: ${variantTitle})` : '';
    setMessage(
      `Hello Aura Luxe Home, I would like to inquire/order ${quantity} × ${productTitle}${variantPart} priced at ${formatLKR(productPrice)}. Please assist me with availability and delivery.`
    );

    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          if (!fullName) setFullName(data.user.fullName || '');
          if (!email) setEmail(data.user.email || '');
        }
      })
      .catch(() => {});
  }, [isOpen, productTitle, productPrice, variantTitle, quantity]);

  if (!isOpen) return null;

  const inquiryText = `Hello Aura Luxe Home, I am inquiring about "${productTitle}" (${formatLKR(productPrice)})${
    variantTitle ? ` - ${variantTitle}` : ''
  }, Qty: ${quantity}.${productSlug ? ` Link: ${typeof window !== 'undefined' ? `${window.location.origin}/product/${productSlug}` : ''}` : ''}`;

  const whatsappUrl = `https://wa.me/${storeWhatsapp}?text=${encodeURIComponent(inquiryText)}`;
  const mailtoUrl = `mailto:${storeEmail}?subject=${encodeURIComponent(
    `Product Inquiry: ${productTitle}`
  )}&body=${encodeURIComponent(inquiryText)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setSubmitting(true);

    try {
      const fullMsg = phone.trim()
        ? `Phone: ${phone.trim()}\nProduct: ${productTitle} (${formatLKR(productPrice)})\n\n${message.trim()}`
        : `Product: ${productTitle} (${formatLKR(productPrice)})\n\n${message.trim()}`;

      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          subject: `Product Order Inquiry: ${productTitle}`,
          message: fullMsg,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send inquiry.');
      }

      setSuccessMessage('Your order inquiry has been sent to our admin concierge team.');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to send inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123C2F]/45">
      <div className="bg-white border border-[#D9D9D4] rounded-lg max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-luxury max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 border-b border-[#D9D9D4] pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#123C2F]">
              Order & Product Inquiry
            </p>
            <h3 className="text-base sm:text-lg font-semibold text-[#123C2F] mt-0.5">
              {productTitle}
            </h3>
            <p className="text-xs text-[#666666]">
              {formatLKR(productPrice)} {variantTitle ? `• ${variantTitle}` : ''} • Qty: {quantity}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#333333] hover:bg-[#E9EDE7] rounded-md transition-colors"
            aria-label="Close inquiry modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Direct WhatsApp & Email Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold transition-colors"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>Inquire via WhatsApp</span>
          </a>

          <a
            href={mailtoUrl}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#E9EDE7] hover:bg-[#123C2F] text-[#123C2F] hover:text-white border border-[#D9D9D4] text-xs font-semibold transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Inquire via Email</span>
          </a>
        </div>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-[#D9D9D4]" />
          <span className="shrink mx-3 text-[11px] text-[#666666] uppercase tracking-wider">
            Or send inquiry directly to Admin
          </span>
          <div className="flex-grow border-t border-[#D9D9D4]" />
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage ? (
          <div className="p-4 bg-[#E9EDE7] border border-[#123C2F]/20 text-[#123C2F] rounded-md text-xs sm:text-sm space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Inquiry Sent to Admin</span>
            </div>
            <p>{successMessage}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-4 py-2 bg-[#123C2F] text-white text-xs font-medium rounded-md"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#333333] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-[#D9D9D4] rounded-md focus:outline-none focus:border-[#123C2F]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#333333] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-[#D9D9D4] rounded-md focus:outline-none focus:border-[#123C2F]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#333333] mb-1">
                Phone / WhatsApp Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="077 123 4567"
                className="w-full px-3 py-2 text-xs sm:text-sm border border-[#D9D9D4] rounded-md focus:outline-none focus:border-[#123C2F]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#333333] mb-1">
                Message *
              </label>
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm border border-[#D9D9D4] rounded-md focus:outline-none focus:border-[#123C2F]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-[#333333] bg-[#FBF8F3] border border-[#D9D9D4] rounded-md hover:bg-[#E9EDE7]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#123C2F] hover:bg-[#0D2E24] disabled:opacity-50 text-white text-xs font-medium rounded-md transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? 'Sending...' : 'Send Inquiry to Admin'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
