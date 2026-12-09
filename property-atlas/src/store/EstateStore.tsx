import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Lead, Listing } from '@/types/estate';
import { SEED_LEADS, SEED_LISTINGS } from '@/data/estate';
import { fetchUserListings } from '@/lib/listings';

interface EstateState {
  listings: Listing[];
  leads: Lead[];
  addInquiry: (lead: Omit<Lead, 'id' | 'status' | 'createdAt'>) => void;
  saveListing: (listing: Listing) => void;
  deleteListing: (id: string) => void;
  setLeadStatus: (id: string, status: Lead['status']) => void;
  totalValue: number;
  activeListings: number;
}

const EstateContext = createContext<EstateState | null>(null);

function load<T>(key: string, seed: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch { /* fall through to seed */ }
  return seed;
}

export function EstateProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState<Listing[]>(() => load('ae:listings', SEED_LISTINGS));
  const [leads, setLeads] = useState<Lead[]>(() => load('ae:leads', SEED_LEADS));

  useEffect(() => { localStorage.setItem('ae:listings', JSON.stringify(listings)); }, [listings]);
  useEffect(() => { localStorage.setItem('ae:leads', JSON.stringify(leads)); }, [leads]);

  // Pull in listings real users have submitted via "List Your Property"
  // (stored in Supabase) and merge them alongside the seed/demo listings.
  useEffect(() => {
    fetchUserListings().then((userListings) => {
      if (!userListings.length) return;
      setListings((prev) => {
        const seedAndAdmin = prev.filter((l) => l.source !== 'user');
        return [...userListings, ...seedAndAdmin];
      });
    });
  }, []);

  const value = useMemo<EstateState>(() => ({
    listings,
    leads,
    addInquiry: (lead) =>
      setLeads((prev) => [{
        ...lead,
        id: `ld-${Date.now().toString(36)}`,
        status: 'new',
        createdAt: new Date().toISOString().slice(0, 10),
      }, ...prev]),
    saveListing: (listing) =>
      setListings((prev) => prev.some((l) => l.id === listing.id)
        ? prev.map((l) => (l.id === listing.id ? listing : l))
        : [{ ...listing, id: `ae-${Date.now().toString(36)}` }, ...prev]),
    deleteListing: (id) => setListings((prev) => prev.filter((l) => l.id !== id)),
    setLeadStatus: (id, status) =>
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l))),
    totalValue: listings.reduce((s, l) => s + l.price, 0),
    activeListings: listings.filter((l) => l.status !== 'sold').length,
  }), [listings, leads]);

  return <EstateContext.Provider value={value}>{children}</EstateContext.Provider>;
}

export function useEstate() {
  const ctx = useContext(EstateContext);
  if (!ctx) throw new Error('useEstate must be used within EstateProvider');
  return ctx;
}
