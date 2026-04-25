# Kernovate Nonprofit Website

## Overview

This project is a full-stack TypeScript website for Kernovate, a nonprofit organization based in McLean County, Illinois. Kernovate operates two key programs: Mattress Recycling, which diverts mattresses from landfills, and the BEDS Program (Beds Emergency Delivery Service), providing refurbished beds to families in need. The website aims to facilitate these operations through online scheduling, agency referrals, and information dissemination, ultimately enhancing community impact and operational efficiency.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter
- **State Management**: TanStack React Query
- **Styling**: Tailwind CSS with custom design tokens (Deep Green #2F6F4E, Earth Tan #D8CFC4, Muted Gold #C6A64F), leveraging shadcn/ui components built on Radix UI primitives.
- **Animations**: Framer Motion for dynamic UI.
- **Forms**: React Hook Form with Zod validation.
- **Build Tool**: Vite.

### Backend
- **Runtime**: Node.js with Express.
- **Language**: TypeScript (ESM modules).
- **API Design**: RESTful endpoints with Zod schemas for type-safe validation, defined in `shared/routes.ts`.
- **Database ORM**: Drizzle ORM for PostgreSQL.

### Core Features
- **Mattress Recycling Program**: Includes an interactive Mattress Layers Explorer and a 5-step wizard for scheduling mattress pickups online, integrating Stripe for payments.
- **BEDS Program**: Features a Referral Portal for partner agencies to submit delivery requests, supporting various funding models (Stripe, agency invoice, hardship waiver).
- **Admin Dashboard**: A unified command center at `/admin` for managing pickups, referrals, inventory, warehouse intakes, and news content.
- **Manual Pickup Intake**: Admin-side form in the Pickups tab for logging pickups from phone calls, walk-ins, soft-block forms, or referrals. Includes dynamic item list, live pricing total, status management, and a paginated list of all recorded pickups. API routes at `POST /api/pickups`, `GET /api/pickups`, `GET /api/pickups/:id`, `PATCH /api/pickups/:id/status`.
- **SEO Infrastructure**: Server-side SEO middleware for dynamic meta-tag injection and an SEO routes map to optimize search engine visibility.
- **Impact Tracking**: Displays live impact statistics (Tons Diverted, Households Helped, Items Processed) via an `ImpactTicker` component.

### Design Principles
- **Shared Type Safety**: API contracts and database schemas are shared between frontend and backend using Zod and Drizzle ORM, ensuring robust type safety.
- **Mobile-First Design**: Responsive design implemented with Tailwind CSS breakpoints.
- **Custom Typography**: Utilizes DM Sans for body text and Playfair Display for headings.

### Database Schema Highlights
- `contact_messages`: Stores contact form submissions.
- `pickup_requests`: Manages mattress pickup scheduling details, including payment status.
- `agencies` & `agency_referrals`: Handles partner agency registration and BEDS program delivery requests.
- `inventory_items`: Tracks mattress/boxspring stock.
- `warehouse_intakes`: Logs bulk intake, auto-updating inventory.
- `blocked_slots`: Manages administrative blocking of time slots.
- `news_items`: Stores press releases and media coverage.
- `pickups` & `pickup_items`: Manual pickup intake by admin staff — supports phone, walk-in, soft-block, and referral sources; tracks customer info, address, schedule window, itemized items, pricing (base/distance/extras), payment method, confirmation method, and status lifecycle.

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, managed with Drizzle ORM and Drizzle Kit for migrations.

### Third-Party Integrations
- **Stripe**: For secure payment processing of pickup and referral fees, utilizing Stripe's API and Payment Element. `stripe-replit-sync` manages webhooks.
- **Gmail**: Sends automated confirmation emails post-payment via Replit's Gmail connector.
- **Google Calendar**: Creates calendar events for scheduled pickups and deliveries using Replit's Google Calendar connector.
- **Google Sheets CSV**: Used as a data source for fetching metrics, parsed server-side.
- **PayPal**: Placeholder for alternative donation methods.
- **Google Forms**: Linked for external BEDS referral submissions.

### Authentication
- **Replit Auth (OIDC)**: Protects the admin dashboard and API endpoints using `passport` with an `openid-client` strategy and PostgreSQL-backed sessions. Access is restricted to emails specified in the `ADMIN_EMAILS` environment variable.

### Security & Privacy
- **Rate Limiting**: `express-rate-limit` is applied to public POST endpoints to prevent abuse.
- **Payment Verification**: Server-side verification for all payments.
- **Webhook Security**: Stripe webhook signatures are verified.
- **Session Security**: Session cookies are configured with `httpOnly`, `secure`, and `sameSite: "lax"`.
- **Privacy Policy**: A dedicated `/privacy` page outlines data handling practices and user rights.