# Kernovate Nonprofit Website

## Overview

This is a nonprofit website for **Kernovate**, a community-focused organization in McLean County, Illinois. The organization has two primary programs:

1. **Mattress Recycling** - Diverting mattresses from landfills by recovering materials (steel, foam, wood, fibers)
2. **BEDS Program** (Beds Emergency Delivery Service) - Providing sanitized, refurbished beds to families in need through partner agency referrals

The site is built as a full-stack TypeScript application with a React frontend and Express backend, using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with custom design tokens (Deep Green #2F6F4E, Earth Tan #D8CFC4, Muted Gold #C6A64F)
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for type-safe request/response validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect

### Project Structure
```
client/           # React frontend
  src/
    components/   # Reusable UI components
    pages/        # Route pages (Home, Recycling, BEDS, Donate, About, Contact)
    hooks/        # Custom React hooks
    lib/          # Utilities and query client
server/           # Express backend
  routes.ts       # API route handlers
  storage.ts      # Database access layer
  db.ts           # Database connection
shared/           # Shared code between client/server
  schema.ts       # Drizzle database schema
  routes.ts       # API route definitions with Zod schemas
  weights.ts      # Weight constants and calculation helpers for mattresses/boxsprings
```

### Data Flow
1. Frontend components use custom hooks (`use-contact.ts`, `use-metrics.ts`) that wrap TanStack Query
2. Hooks call API endpoints defined in `shared/routes.ts`
3. Backend validates requests with Zod schemas and interacts with PostgreSQL via Drizzle ORM
4. Responses are validated on both ends for type safety

### Database Schema
- **contact_messages**: Stores contact form submissions (id, name, email, message, createdAt)
- **pickup_requests**: Stores mattress pickup scheduling requests (id, confirmationNumber, fullName, email, phone, address fields, item selections with sizes, scheduledDate, scheduledTime, status, amount, stripePaymentIntentId, paymentStatus, createdAt)
- **agencies**: Partner agency registry (id, name, email, phone, address, contactPerson, createdAt)
- **agency_referrals**: BEDS program delivery requests from agencies (id, confirmationNumber, agencyId/Name/Email/Phone, caseManagerName, clientName, clientPhone, householdType, address fields, remoteAccess, accessMethod/Detail, mattress/boxspring counts by size, addon flags [unused, reserved for future Ovate rollout], urgencyLevel, reasonForReferral, deliveryChallenges [text array], deliveryContactName, neededByDate, neededByReason, fundingSource [credit_card/agency_invoice/hardship_waiver], waiverReason, scheduledDate/Time, fulfillmentType, status, amount, stripePaymentIntentId, paymentStatus [pending/paid/pending_invoice/waiver_pending_review], createdAt)
- **inventory_items**: Tracks mattress/boxspring stock (id, itemType, size, condition [rehome_ready/to_recycle], quantity, updatedAt)
- **warehouse_intakes**: Bulk partner/walk-in intake log (id, intakeNumber, source [sleep_number/tempur_pedic/mattress_firm/ashley_furniture/walk_in/beds_return/other], customSource, mattress/boxspring counts by size, totalWeight in lbs, notes, loggedBy, status [default completed], createdAt). Auto-syncs to inventory_items on submit.
- **blocked_slots**: Admin-blocked time slots (id, date, time, reason, createdAt)
- **news_items**: Press releases and media coverage (id, category [press-releases/in-the-news], headline, date [display string], dateSort [YYYY-MM-DD], source, excerpt, fullText [optional], linkUrl [optional], linkLabel [optional], createdAt)

### Key Design Decisions
- **Shared route definitions**: API contracts defined once in `shared/routes.ts` with Zod schemas, ensuring frontend and backend stay in sync
- **Type-safe database**: Drizzle ORM generates TypeScript types from schema, used with `drizzle-zod` for validation
- **Mobile-first responsive design**: Tailwind breakpoints with consistent navigation across all pages
- **Custom fonts**: DM Sans (body) and Playfair Display (headings) loaded via Google Fonts

### Key Components
- **MattressLayersExplorer** (`client/src/components/MattressLayersExplorer.tsx`): Interactive graphic replicating the Mattress Recycling Council's "Why Recycle" diagram. Uses official MRC images with clickable hotspot overlays. Features tabbed Mattress/Foundation views, verbatim MRC text for each layer's Composition, Current re-use, and Challenges. Fully keyboard accessible.
- **ImpactTicker** (`client/src/components/ImpactTicker.tsx`): Live impact stats bar displayed on Home, Recycling, and BEDS pages. Shows Tons Diverted, Households Helped, Items Processed from `/api/impact-stats`. Includes McLean County 51% recycling milestone badge. Animated with Framer Motion.

### Key Pages
- **SchedulePickup** (`client/src/pages/SchedulePickup.tsx`): 5-step wizard for scheduling mattress pickups. Steps: Contact Info, Address, Items Selection, Date/Time Selection, Payment ($30 flat rate via embedded Stripe Payment Element). Generates unique KRN- confirmation numbers.
- **Success** (`client/src/pages/Success.tsx`): Post-payment confirmation page that verifies payment with Stripe before displaying booking details.
- **ReferralPortal** (`client/src/pages/ReferralPortal.tsx`): Agency referral form for BEDS program deliveries. Features agency email lookup with auto-fill, case manager name, client info (name/phone/household type), mattress/boxspring counts by size, urgency level, reason for referral, delivery challenges, needed-by date, and "No-Turn-Away" funding model with three paths: Credit/Debit (Stripe payment), Agency Invoice (direct submit), Hardship Waiver (waiver reason required). Date/time scheduler. (Ovate add-ons removed from UI; DB columns retained for future rollout.)
- **ReferralSuccess** (`client/src/pages/ReferralSuccess.tsx`): Post-submission confirmation for referral bookings. Displays all referral details including household type, urgency, reason, delivery challenges. Handles three funding source confirmation messages (payment confirmed, invoice pending, waiver under review).
- **AdminDashboard** (`client/src/pages/AdminDashboard.tsx`): "Kernovate Unified Command Center" at `/admin` with Navy/White/Safety Orange theme. Sticky impact stats bar (Tons Diverted, Households Helped, Items Processed, Beds Delivered) below nav tabs. 6 tabs: Unified Calendar (combined recycling+delivery view), Recycling Feed (pickup management), Referral Feed (delivery management), Inventory Monitor (ready-to-rehome vs to-recycle stock with +/- adjustments), Warehouse Intake (bulk partner intake logging with source tracking, weight capture, item counts, auto-inventory sync, and source breakdown summary), News (create/edit/delete news articles and press releases).

### API Endpoints
- `POST /api/contact` - Submit contact form
- `GET /api/metrics` - Fetch metrics from Google Sheets CSV
- `GET /api/pickup/slots` - Get available pickup time slots for next 5 business days
- `POST /api/pickup` - Submit new pickup request (server generates confirmation number)
- `GET /api/pickup` - List all pickup requests
- `GET /api/pickup/:id` - Get single pickup request by ID
- `PATCH /api/pickup/:id/status` - Update pickup request status (upcoming/completed/cancelled)
- `GET /api/stripe/publishable-key` - Get Stripe publishable key for frontend
- `POST /api/pickup/:id/create-payment-intent` - Create Stripe PaymentIntent for a pickup request
- `POST /api/pickup/:id/verify-payment` - Verify payment status and trigger email/calendar integrations
- `POST /api/stripe/webhook` - Stripe webhook endpoint for payment events
- `GET /api/agency/lookup?email=` - Look up agency by email for referral portal auto-fill
- `POST /api/referral` - Submit new agency referral (server generates confirmation number)
- `GET /api/referral` - List all agency referrals
- `GET /api/referral/:id` - Get single referral by ID
- `PATCH /api/referral/:id/status` - Update referral status
- `POST /api/referral/:id/create-payment-intent` - Create Stripe PaymentIntent for a referral
- `POST /api/referral/:id/verify-payment` - Verify referral payment and trigger calendar/task creation
- `GET /api/inventory` - List all inventory items
- `POST /api/inventory/adjust` - Adjust inventory quantity (+/- delta)
- `GET /api/slots/blocked` - List blocked time slots
- `POST /api/slots/block` - Block a time slot
- `DELETE /api/slots/block/:id` - Unblock a time slot
- `POST /api/warehouse-intake` - Log a bulk warehouse intake (auto-updates inventory)
- `GET /api/warehouse-intake` - List all warehouse intakes
- `GET /api/calendar/unified` - Unified calendar feed combining pickups and deliveries
- `GET /api/impact-stats` - Aggregated impact statistics computed from pickups, referrals, and warehouse intakes (tonnage diverted, households helped, items processed, beds delivered)
- `GET /api/news` - List all news items sorted by date (public)
- `POST /api/news` - Create a news item (admin only)
- `PATCH /api/news/:id` - Update a news item (admin only)
- `DELETE /api/news/:id` - Delete a news item (admin only)

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations stored in `/migrations`

### External Data Sources
- **Google Sheets CSV**: Metrics data fetched from a public Google Sheets export URL (parsed server-side)

### Third-Party Integrations
- **Stripe**: Real payment processing for pickup scheduling via embedded Payment Element. Uses environment variables `STRIPE_SECRET_KEY` and `STRIPE_PUBLISHABLE_KEY` for authentication. Uses `stripe-replit-sync` for webhook management. Server files: `server/stripeClient.ts`, `server/webhookHandlers.ts`
- **Gmail**: Sends HTML confirmation emails after successful payment. Uses Replit's Gmail connector. Server files: `server/gmailClient.ts`, `server/emailService.ts`
- **Google Calendar**: Creates pickup events in the operator's calendar after successful payment. Uses Replit's Google Calendar connector. Server files: `server/calendarClient.ts`, `server/calendarService.ts`
- **PayPal**: Alternative donation method (placeholder on Donate page)
- **Google Forms**: BEDS referral submissions link to external form

### Key NPM Packages
- `@tanstack/react-query` - Server state management
- `drizzle-orm` / `drizzle-zod` - Database ORM and validation
- `framer-motion` - Animations
- `react-hook-form` / `@hookform/resolvers` - Form handling
- `csv-parse` - Server-side CSV parsing for metrics
- `wouter` - Client-side routing
- `lucide-react` - Icon library
- `stripe` / `stripe-replit-sync` - Stripe payment processing and webhook sync
- `@stripe/stripe-js` / `@stripe/react-stripe-js` - Frontend Stripe Payment Element
- `googleapis` - Gmail and Google Calendar API integration

### Authentication
- **Replit Auth (OIDC)**: Admin dashboard and all admin API endpoints are protected via Replit's OpenID Connect authentication. Uses `passport` with `openid-client` strategy, PostgreSQL-backed sessions via `connect-pg-simple`.
- **Admin allowlist**: `ADMIN_EMAILS` env var (comma-separated) restricts admin access to specific email addresses. Non-allowlisted users get 403 Forbidden even if authenticated. Currently set to `danielwkern@gmail.com`.
- Auth module files: `server/replit_integrations/auth/` (replitAuth.ts, storage.ts, routes.ts, index.ts)
- Schema: `shared/models/auth.ts` (users, sessions tables — mandatory, do not drop)
- Client hook: `client/src/hooks/use-auth.ts` (useAuth hook for auth state)
- Auth routes: `/api/login`, `/api/logout`, `/api/callback`, `/api/auth/user`
- The `isAuthenticated` middleware protects: all GET/PATCH/DELETE on `/api/pickup`, `/api/referral`, `/api/inventory`, `/api/warehouse-intake`, `/api/calendar/unified`, `/api/slots/block*`, `/api/agency` (list/create). Public-facing create/payment flows remain unauthenticated.
- Valid status values for pickups and referrals: `upcoming`, `completed`, `cancelled`, `delivered`

### Rate Limiting
- `express-rate-limit` applied to all public POST endpoints
- Form submissions (contact, pickup, referral): 10 requests per 15-minute window per IP
- Payment endpoints (create-payment-intent, verify-payment): 20 requests per 15-minute window per IP

### Security Notes
- Payment verification happens server-side before showing confirmation to prevent spoofing.
- Stripe webhook signature verification ensures only legitimate events are processed.
- Session cookies use `httpOnly`, `secure`, and `sameSite: "lax"` settings.

### Privacy
- Privacy Policy page at `/privacy` (client/src/pages/PrivacyPolicy.tsx)
- Covers data collection, protection, and Illinois consumer privacy rights
- Linked from the site-wide footer