import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const api = axios.create({
  baseURL: `${API_BASE}/api`,
  withCredentials: true,
});

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const { data } = await axios.post(`${API_BASE}/api/auth/refresh`, {}, { withCredentials: true });
        setAccessToken(data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        setAccessToken(null);
        if (typeof window !== "undefined") window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data: { email: string; username: string; password: string }) => api.post("/auth/register", data),
  login: (data: { email: string; password: string }) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
};

export const listingsApi = {
  list: (params?: Record<string, string | number>) => api.get("/listings", { params }),
  get: (id: string) => api.get(`/listings/${id}`),
  create: (data: unknown) => api.post("/listings", data),
  update: (id: string, data: unknown) => api.patch(`/listings/${id}`, data),
  delete: (id: string) => api.delete(`/listings/${id}`),
  byUser: (userId: string, params?: Record<string, string>) => api.get(`/listings/user/${userId}`, { params }),
};

export const fragrancesApi = {
  list: (params?: Record<string, string | number>) => api.get("/fragrances", { params }),
  get: (id: string) => api.get(`/fragrances/${id}`),
  create: (data: unknown) => api.post("/fragrances", data),
  trending: (limit = 6) => api.get("/fragrances/trending", { params: { limit } }),
  stats: () => api.get("/fragrances/stats"),
  scrapeNotes: (id: string, locale: "en" | "ru" | "ro" = "en") =>
    api.post(`/fragrances/${id}/scrape-notes?locale=${locale}`),
};

export const searchApi = {
  search: (q: string, params?: Record<string, string | number>) => api.get("/search", { params: { q, ...params } }),
};

export const usersApi = {
  get: (id: string) => api.get(`/users/${id}`),
  updateMe: (data: unknown) => api.patch("/users/me", data),
  reviews: (id: string) => api.get(`/users/${id}/reviews`),
  topSellers: (limit = 6) => api.get("/users/top-sellers", { params: { limit } }),
};

export const reviewsApi = {
  create: (data: unknown) => api.post("/reviews", data),
  list: (params: Record<string, string>) => api.get("/reviews", { params }),
};

export const transactionsApi = {
  create: (listingId: string) => api.post("/transactions", { listingId }),
  list: (params?: Record<string, string>) => api.get("/transactions", { params }),
  get: (id: string) => api.get(`/transactions/${id}`),
  update: (id: string, status: string) => api.patch(`/transactions/${id}`, { status }),
};

export const mediaApi = {
  upload: (listingId: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post(`/media/upload/${listingId}`, form, { headers: { "Content-Type": "multipart/form-data" } });
  },
  deletePhoto: (photoId: string) => api.delete(`/media/photo/${photoId}`),
};

export const aiApi = {
  recommend: (description: string) => api.post("/ai/recommend", { description }),
  similar: (fragranceId: string) => api.get(`/ai/similar/${fragranceId}`),
};

export const messagesApi = {
  conversations: () => api.get("/messages/conversations"),
  thread: (userId: string) => api.get(`/messages/thread/${userId}`),
  send: (data: { receiverId: string; content: string; listingId?: string }) => api.post("/messages", data),
  unreadCount: () => api.get("/messages/unread-count"),
};

export const verifyApi = {
  verify: (token: string) => api.post("/auth/verify-email", { token }),
  resend: () => api.post("/auth/resend-verification"),
};

export const splitsApi = {
  byListing: (listingId: string) => api.get(`/splits/listing/${listingId}`),
  join: (listingId: string, ml: number, hasOwnAtomizer: boolean, claimsBottle = false) =>
    api.post(`/splits/listing/${listingId}/join`, { ml, hasOwnAtomizer, claimsBottle }),
  unfreeze: (participationId: string) => api.patch(`/splits/${participationId}/unfreeze`),
  withdraw: (participationId: string) => api.delete(`/splits/${participationId}`),
};

export const favoritesApi = {
  list: () => api.get("/favorites"),
  ids: () => api.get<string[]>("/favorites/ids"),
  add: (listingId: string) => api.post(`/favorites/${listingId}`),
  remove: (listingId: string) => api.delete(`/favorites/${listingId}`),
};
