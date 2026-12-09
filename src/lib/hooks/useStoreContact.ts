'use client';

import { useState, useEffect } from 'react';

export interface StoreContactConfig {
  email: string;
  whatsapp: string;
}

const DEFAULT_EMAIL = 'concierge@auraluxe.lk';
const DEFAULT_WHATSAPP =
  (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '94770000000').replace(/[^0-9]/g, '') ||
  '94770000000';

let cachedContact: StoreContactConfig | null = null;
let inflightPromise: Promise<StoreContactConfig> | null = null;

async function fetchStoreContact(): Promise<StoreContactConfig> {
  if (cachedContact) return cachedContact;
  if (inflightPromise) return inflightPromise;

  inflightPromise = fetch('/api/settings')
    .then((res) => res.json())
    .then((data) => {
      const c = data?.contact || {};
      const cleanEmail = c.email ? String(c.email).trim() : DEFAULT_EMAIL;
      const rawWa = c.whatsapp && !String(c.whatsapp).toLowerCase().includes('pending')
        ? String(c.whatsapp).replace(/[^0-9]/g, '')
        : '';
      const resolved: StoreContactConfig = {
        email: cleanEmail || DEFAULT_EMAIL,
        whatsapp: rawWa || DEFAULT_WHATSAPP,
      };
      cachedContact = resolved;
      return resolved;
    })
    .catch(() => ({
      email: DEFAULT_EMAIL,
      whatsapp: DEFAULT_WHATSAPP,
    }));

  return inflightPromise;
}

export function useStoreContact(): StoreContactConfig {
  const [contact, setContact] = useState<StoreContactConfig>(
    cachedContact || {
      email: DEFAULT_EMAIL,
      whatsapp: DEFAULT_WHATSAPP,
    }
  );

  useEffect(() => {
    let active = true;
    fetchStoreContact().then((res) => {
      if (active) setContact(res);
    });
    return () => {
      active = false;
    };
  }, []);

  return contact;
}
