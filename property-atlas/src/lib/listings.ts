import { supabase } from '@/lib/supabase';
import type { Listing } from '@/types/estate';

export interface ListingFormInput {
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  listingType: 'sale' | 'rent';
  propertyType: Listing['type'];
  price: number;
  beds: number;
  baths: number;
  area: number;
  yearBuilt?: number;
  images: string[];
  amenities: string[];
}

// Maps a raw Supabase `listings` row into the shape every storefront page
// already renders (src/types/estate.ts Listing).
function mapRow(row: Record<string, unknown>): Listing {
  return {
    id: String(row.id),
    title: String(row.title),
    address: String(row.address),
    city: String(row.city),
    state: String(row.state),
    country: 'United States',
    price: Number(row.price),
    listingType: row.listing_type as 'sale' | 'rent',
    beds: Number(row.beds),
    baths: Number(row.baths),
    area: Number(row.area),
    yearBuilt: Number(row.year_built ?? new Date().getFullYear()),
    type: row.property_type as Listing['type'],
    status: row.status as Listing['status'],
    featured: false,
    images: (row.images as string[]) ?? [],
    description: String(row.description ?? ''),
    amenities: (row.amenities as string[]) ?? [],
    agentId: '',
    coordinates: { x: 30 + Math.random() * 40, y: 20 + Math.random() * 40 },
    views: 0,
    postedAt: String(row.created_at).slice(0, 10),
    ownerId: String(row.owner_id),
    source: 'user',
  };
}

export async function fetchUserListings(): Promise<Listing[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapRow);
}

export async function fetchMyListings(userId: string): Promise<Listing[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('owner_id', userId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapRow);
}

export async function createListing(input: ListingFormInput, ownerId: string): Promise<string | null> {
  if (!supabase) return 'Supabase is not connected yet. Add your project URL and anon key to .env — see README.md.';
  const { error } = await supabase.from('listings').insert({
    owner_id: ownerId,
    title: input.title,
    description: input.description,
    address: input.address,
    city: input.city,
    state: input.state,
    listing_type: input.listingType,
    property_type: input.propertyType,
    price: input.price,
    beds: input.beds,
    baths: input.baths,
    area: input.area,
    year_built: input.yearBuilt ?? null,
    images: input.images,
    amenities: input.amenities,
  });
  return error ? error.message : null;
}

export async function deleteMyListing(id: string): Promise<string | null> {
  if (!supabase) return 'Supabase is not connected yet.';
  const { error } = await supabase.from('listings').delete().eq('id', id);
  return error ? error.message : null;
}
