# Osmotekamd

A peer-to-peer fragrance marketplace for buying and selling perfume bottles, splits, and decants.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, React Query, Zustand |
| Backend | Node.js 20, Fastify, TypeScript, Prisma ORM |
| Database | PostgreSQL 16 |
| Cache / Queues | Redis 7 + BullMQ |
| Storage | MinIO locally (Cloudflare R2 in production) |
| AI | Google Gemini 1.5 Flash (optional) |
| Email | Resend (optional, logs to console in dev) |
| Auth | JWT access tokens + httpOnly refresh cookies |

---

## Quick Start (Docker — recommended)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- Git

### 1. Clone and configure

```bash
git clone <repo-url>
cd fragrmarket
cp .env.example .env
```

The default `.env` works out of the box for local development. Optionally add:
- `GEMINI_API_KEY` — enables AI fragrance recommendations
- `RESEND_API_KEY` — enables email notifications (otherwise logged to console)

### 2. Start all services

```bash
docker compose up --build
```

This starts:
| Service | URL |
|---|---|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:3001 |
| **MinIO Console** | http://localhost:9001 (user: `minioadmin` / `minioadmin`) |
| PostgreSQL | `localhost:5432` (internal) |
| Redis | `localhost:6379` (internal) |

### 3. Seed the database

In a new terminal (once the backend is running):

```bash
docker compose exec backend npm run db:seed
```

This creates:
- 8 sample fragrances (Sauvage, Bleu de Chanel, Aventus, etc.)
- A demo seller account: `demo@osmotekamd.com` / `password123`
- 3 sample listings

---

## Local Development (without Docker)

### Prerequisites
- Node.js 20+
- PostgreSQL 16 running locally
- Redis running locally
- MinIO (optional) or set `R2_*` vars to skip storage

### 1. Backend

```bash
cd apps/backend
cp .env.example .env
# Edit .env with your local DB/Redis URLs
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Backend runs on http://localhost:3001

### 2. Frontend

```bash
cd apps/frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on http://localhost:3000

---

## API Reference

All endpoints are prefixed with `/api`.

### Auth
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Register new user (sends verification email) |
| POST | `/auth/login` | — | Login, get tokens |
| POST | `/auth/refresh` | cookie | Refresh access token |
| POST | `/auth/logout` | cookie | Revoke refresh token |
| GET | `/auth/me` | JWT | Get current user |
| POST | `/auth/verify-email` | — | Verify email with token |
| POST | `/auth/resend-verification` | JWT | Resend verification email |

### Listings
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/listings` | — | List active listings (filterable) |
| GET | `/listings/:id` | — | Get listing detail |
| POST | `/listings` | JWT | Create listing |
| PATCH | `/listings/:id` | JWT (owner) | Update listing |
| DELETE | `/listings/:id` | JWT (owner) | Archive listing |
| GET | `/listings/user/:userId` | — | User's listings |

**Query parameters for `GET /listings`:**
- `type` — `BOTTLE_REMAINDER`, `SPLIT`, `DECANT`
- `brand` — partial brand name match
- `fragranceId` — exact fragrance ID
- `concentration` — `PARFUM`, `EDP`, `EDT`, `EDC`, `OTHER`
- `minPrice`, `maxPrice`
- `minVolume`, `maxVolume`
- `hasBox` — `true`
- `sort` — `price_asc`, `price_desc` (default: newest)
- `page`, `limit`

### Fragrances
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/fragrances` | — | List fragrances |
| GET | `/fragrances/:id` | — | Fragrance detail + active listings |
| POST | `/fragrances` | JWT | Add fragrance |

### Search
| Method | Path | Description |
|---|---|---|
| GET | `/search?q=sauvage` | Full-text search across listings + fragrances |

### Media
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/media/upload/:listingId` | JWT (owner) | Upload photo (multipart, max 20MB) |
| DELETE | `/media/photo/:photoId` | JWT (owner) | Delete photo |

### Users
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/users/:id` | — | Public user profile |
| PATCH | `/users/me` | JWT | Update my profile |
| GET | `/users/:id/reviews` | — | User reviews |

### Reviews
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/reviews` | JWT | Leave a review |
| GET | `/reviews?receiverId=…` | — | List reviews |

### Transactions
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/transactions` | JWT | Initiate purchase |
| GET | `/transactions` | JWT | My transactions |
| GET | `/transactions/:id` | JWT | Transaction detail |
| PATCH | `/transactions/:id` | JWT | Update status (`COMPLETED`, `CANCELLED`, `DISPUTED`) |

### AI (requires `GEMINI_API_KEY`)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/ai/recommend` | JWT | Recommend fragrances from description |
| GET | `/ai/similar/:fragranceId` | — | Find similar fragrances |

### Messages
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/messages/conversations` | JWT | List all conversations grouped by counterpart |
| GET | `/messages/thread/:userId` | JWT | Get message thread (marks as read) |
| POST | `/messages` | JWT | Send a message |
| GET | `/messages/unread-count` | JWT | Unread message count |

---

## Environment Variables

### Root `.env` (used by docker-compose)

| Variable | Default | Description |
|---|---|---|
| `POSTGRES_USER` | `fragrmarket` | DB user |
| `POSTGRES_PASSWORD` | `fragrmarket_secret` | DB password |
| `POSTGRES_DB` | `fragrmarket` | DB name |
| `DATABASE_URL` | auto-generated | Full Prisma DB URL |
| `REDIS_URL` | `redis://redis:6379` | Redis connection |
| `JWT_SECRET` | (change this!) | Access token signing key |
| `JWT_REFRESH_SECRET` | (change this!) | Refresh token signing key |
| `R2_ENDPOINT` | `http://minio:9000` | S3-compatible storage endpoint |
| `R2_ACCESS_KEY_ID` | `minioadmin` | Storage access key |
| `R2_SECRET_ACCESS_KEY` | `minioadmin` | Storage secret key |
| `R2_BUCKET_NAME` | `fragrmarket` | Storage bucket name |
| `R2_PUBLIC_URL` | `http://localhost:9000/fragrmarket` | Public URL for stored files |
| `GEMINI_API_KEY` | (optional) | Google Gemini API key |
| `RESEND_API_KEY` | (optional) | Resend email API key |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed CORS origin |

---

## Project Structure

```
fragrmarket/
├── docker-compose.yml          # All services (dev mode with hot reload)
├── .env.example                # Environment template
├── apps/
│   ├── backend/
│   │   ├── Dockerfile
│   │   ├── Dockerfile.dev
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # DB schema (User, Listing, Fragrance, …)
│   │   │   └── seed.ts         # Demo data seeder
│   │   └── src/
│   │       ├── index.ts        # Fastify app bootstrap
│   │       ├── config.ts       # All env-based config
│   │       ├── lib/            # prisma, redis, storage, email, queue
│   │       ├── middleware/     # JWT authentication middleware
│   │       └── routes/         # auth, listings, fragrances, users, …
│   └── frontend/
│       ├── Dockerfile
│       ├── Dockerfile.dev
│       └── src/
│           ├── app/            # Next.js App Router pages
│           ├── components/     # UI, layout, listing components
│           ├── lib/            # API client, auth helpers, Zod schemas
│           ├── store/          # Zustand stores (auth, filters, cart)
│           └── types/          # Shared TypeScript types
```

---

## Data Models

### Listing types
- **BOTTLE_REMAINDER** — partial or full bottle
- **SPLIT** — multiple people sharing a bottle
- **DECANT** — small sample decanted from a bottle

### Listing statuses
- **ACTIVE** → **RESERVED** (purchase initiated) → **SOLD** (completed) or back to **ACTIVE** (cancelled)
- **ARCHIVED** — manually removed by seller

---

## Deployment

### Railway (backend + DB + Redis)
1. Create a Railway project
2. Add services: PostgreSQL, Redis, and a Node.js service
3. Set environment variables from `.env.example`
4. Deploy with `npm run build && npm run db:migrate && npm start`

### Vercel (frontend)
1. Import the `apps/frontend` directory
2. Set `NEXT_PUBLIC_API_URL` to your Railway backend URL
3. Deploy automatically on push

### Cloudflare R2 (storage)
Replace MinIO credentials with your R2 bucket credentials:
- `R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com`
- `R2_PUBLIC_URL=https://pub-<hash>.r2.dev`

---

## Development Notes

- Hot reload is enabled in Docker dev mode via volume mounts
- Email is console-logged when `RESEND_API_KEY` is not set
- AI endpoints return basic fallback results when `GEMINI_API_KEY` is not set
- Photos are processed with Sharp: resized to 1200px max, converted to WebP at 85% quality
- EXIF metadata (camera, GPS, date, software) is extracted with ExifReader and stored in `Photo.photoMeta`
- Search uses Postgres `to_tsvector` + `pg_trgm` similarity for fuzzy matching across name, brand, description
- Rate limiting: 100 req/min anonymous, 500 authenticated
- JWT access tokens expire in 15 minutes; refresh tokens in 30 days
- Email verification: tokens are 32-byte hex strings stored in DB with 24h expiry

### Frontend pages

| Path | Purpose | Rendering |
|---|---|---|
| `/` | Home (hero + featured listings) | SSR |
| `/catalog` | Filterable listing catalog | CSR |
| `/listings/[id]` | Listing detail + buy/message | CSR |
| `/listings/[id]/edit` | Owner-only listing edit + photo CRUD | CSR |
| `/listings/new` | Create listing with photo upload | CSR |
| `/fragrances/[id]` | Fragrance detail with notes + similar | SSR |
| `/catalog?q=…` | Search results | CSR |
| `/recommend` | AI fragrance matching | CSR |
| `/messages` | Conversation list | CSR |
| `/messages/[userId]` | Chat thread (auto mark-as-read) | CSR |
| `/users/[id]` | Public profile with listings + reviews | CSR |
| `/profile` | My listings + transactions | CSR |
| `/profile/settings` | Edit profile + resend verification | CSR |
| `/transactions/[id]` | Transaction detail + leave review | CSR |
| `/verify-email?token=…` | Email verification landing | CSR |
| `/login`, `/register` | Auth pages | CSR |
