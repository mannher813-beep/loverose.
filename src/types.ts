/**
 * Types definition for LoveRose dating application.
 */

export interface Profile {
  uid: string;
  email: string;
  name: string;
  age: number;
  location: string;
  bio: string;
  avatar_url: string;
  role: 'user' | 'admin';
  relationship_intents: RelationshipIntent[];
  gender: 'Homme' | 'Femme' | 'Autre';
  looking_for: 'Homme' | 'Femme' | 'Tous';
  occupation?: string;
  verified: boolean;
}

export type RelationshipIntent = 
  | "Amitié"
  | "Relation amoureuse"
  | "Rencontre d'un soir"
  | "Relation libertine"
  | "Business / networking";

export interface Like {
  from_uid: string;
  to_uid: string;
  created_at: string;
}

export interface Match {
  id: string;
  users: string[]; // [uid1, uid2]
  created_at: string;
  last_message?: string;
  last_message_time?: string;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  contenu: string;
  created_at: string;
  is_read: boolean;
  word_count: number;
  is_free: boolean;
}

export interface Notification {
  id: string;
  user_id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar: string;
  type: 'like' | 'match' | 'message' | 'credit' | 'system';
  lu: boolean;
  content: string;
  created_at: string;
}

export interface Post {
  id: string;
  author_id: string;
  author_name: string;
  author_avatar: string;
  author_verified: boolean;
  contenu: string;
  medias: string[]; // Array of image URLs
  created_at: string;
  likes_count: number;
  liked_by_me?: boolean;
}

export interface Payment {
  id: string;
  user_id: string;
  montant: number;
  currency: string;
  statut: 'pending' | 'success' | 'failed';
  pack_name: string;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  type_abonnement: 'Free' | 'Premium' | 'VIP';
  start_date: string;
  end_date: string;
}

export interface VerificationRequest {
  id: string;
  user_id: string;
  statut: 'pending' | 'approved' | 'rejected';
  documents: string[]; // ID card or selfie URLs
  created_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_id: string;
  motif: string;
  created_at: string;
}

export interface UserCredits {
  user_id: string;
  balance: number;
}

export interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number; // e.g. +50 for purchase, -1 for message sending
  type: 'purchase' | 'spend';
  description: string;
  created_at: string;
}

export interface CreditPack {
  id: string;
  credits: number;
  priceFCFA: number;
  priceEUR: number;
  popular?: boolean;
}

export const CREDIT_PACKS: CreditPack[] = [
  { id: 'pack-10', credits: 10, priceFCFA: 1000, priceEUR: 1.5 },
  { id: 'pack-50', credits: 50, priceFCFA: 4500, priceEUR: 6.9, popular: true },
  { id: 'pack-100', credits: 100, priceFCFA: 8000, priceEUR: 12.0 },
];
