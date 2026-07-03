export type ListingType = "BOTTLE_REMAINDER" | "SPLIT" | "DECANT";
export type ListingStatus = "ACTIVE" | "RESERVED" | "SOLD" | "ARCHIVED";
export type ListingCategory = "SPLIT" | "BOTTLE" | "NEW_MICA" | "DECANT" | "RARITY" | "DISCONTINUED";
export type Concentration = "PARFUM" | "EDP" | "EDT" | "EDC" | "OTHER";
export type ReviewType = "SELLER" | "BUYER";
export type TransactionStatus = "PENDING" | "COMPLETED" | "CANCELLED" | "DISPUTED";

export interface UserProfile {
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  city?: string;
  rating: number;
  ratingCount: number;
  isVerified?: boolean;
}

export interface User {
  id: string;
  email: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  rating?: number;
  ratingCount?: number;
  profile?: UserProfile;
}

export interface Fragrance {
  id: string;
  name: string;
  brand: string;
  concentration?: Concentration;
  year?: number;
  notesData?: { top?: string[]; middle?: string[]; base?: string[] };
  description?: string;
  imageUrl?: string;
  notesImageUrl?: string;
  notesScrapeStatus?: "PENDING" | "SUCCESS" | "FAILED" | null;
}

export interface Photo {
  id: string;
  url: string;
  order: number;
}

export interface SellerInfo {
  id: string;
  username: string;
  createdAt?: string;
  profile?: {
    displayName?: string;
    avatarUrl?: string;
    rating: number;
    ratingCount: number;
    city?: string;
    isVerified?: boolean;
  };
}

export interface TrendingFragrance extends Fragrance {
  _count: { listings: number };
}

export interface PlatformStats {
  sellers: number;
  completedTx: number;
  positivePct: number;
  totalReviews: number;
}

export interface TopSeller {
  id: string;
  username: string;
  createdAt: string;
  profile?: {
    displayName?: string;
    avatarUrl?: string;
    city?: string;
    rating: number;
    ratingCount: number;
    isVerified?: boolean;
  };
  _count: { listings: number };
}

export interface Listing {
  id: string;
  type: ListingType;
  status: ListingStatus;
  category?: ListingCategory | null;
  volumeTotalMl: number;
  volumeRemainingMl: number;
  price: string;
  batchCode?: string;
  hasBox: boolean;
  hasCap: boolean;
  hasReceipt: boolean;
  description?: string;
  createdAt: string;
  updatedAt: string;
  fragrance: Fragrance;
  seller: SellerInfo;
  photos: Photo[];
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  type: ReviewType;
  createdAt: string;
  giver: { id: string; username: string; profile?: { displayName?: string; avatarUrl?: string } };
}

export interface Transaction {
  id: string;
  status: TransactionStatus;
  amount: string;
  createdAt: string;
  listing: Listing;
  buyer: SellerInfo;
  seller: SellerInfo;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface Message {
  id: string;
  content: string;
  read: boolean;
  createdAt: string;
  senderId: string;
  receiverId: string;
  listingId?: string | null;
  sender?: { id: string; username: string; profile?: { displayName?: string; avatarUrl?: string } };
  listing?: { id: string; fragrance: { name: string; brand: string } } | null;
}

export interface Conversation {
  lastMessage: { id: string; content: string; createdAt: string; senderId: string; read: boolean };
  counterpart: { id: string; username: string; profile?: { displayName?: string; avatarUrl?: string } };
  listing?: { id: string; fragrance: { name: string; brand: string } } | null;
  unread: number;
}

export interface SplitParticipation {
  id: string;
  listingId: string;
  userId: string;
  ml: number;
  hasOwnAtomizer: boolean;
  claimsBottle: boolean;
  frozen: boolean;
  createdAt: string;
  user: { id: string; username: string; profile?: { displayName?: string; avatarUrl?: string } };
}

export interface SplitState {
  participants: SplitParticipation[];
  claimedMl: number;
  availableMl: number;
  listing: { volumeTotalMl: number; volumeRemainingMl: number; sellerId: string; type: string } | null;
}
