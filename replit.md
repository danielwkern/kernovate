# Kernovate Nonprofit Website

## Overview

This is a nonprofit website for **Kernovate**, a community-focused organization in McLean County, Illinois. The organization has two primary programs:

1. **Mattress Recycling** - Diverting mattresses from landfills by recovering materials (steel, foam, wood, fibers)
2. **BEDS Program** (Better Environment, Dignified Sleep) - Providing sanitized, refurbished beds to families in need through partner agency referrals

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
```

### Data Flow
1. Frontend components use custom hooks (`use-contact.ts`, `use-metrics.ts`) that wrap TanStack Query
2. Hooks call API endpoints defined in `shared/routes.ts`
3. Backend validates requests with Zod schemas and interacts with PostgreSQL via Drizzle ORM
4. Responses are validated on both ends for type safety

### Database Schema
- **contact_messages**: Stores contact form submissions (id, name, email, message, createdAt)

### Key Design Decisions
- **Shared route definitions**: API contracts defined once in `shared/routes.ts` with Zod schemas, ensuring frontend and backend stay in sync
- **Type-safe database**: Drizzle ORM generates TypeScript types from schema, used with `drizzle-zod` for validation
- **Mobile-first responsive design**: Tailwind breakpoints with consistent navigation across all pages
- **Custom fonts**: DM Sans (body) and Playfair Display (headings) loaded via Google Fonts

### Key Components
- **MattressLayersExplorer** (`client/src/components/MattressLayersExplorer.tsx`): Interactive graphic replicating the Mattress Recycling Council's "Why Recycle" diagram. Uses official MRC images with clickable hotspot overlays. Features tabbed Mattress/Foundation views, verbatim MRC text for each layer's Composition, Current re-use, and Challenges. Fully keyboard accessible.

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations stored in `/migrations`

### External Data Sources
- **Google Sheets CSV**: Metrics data fetched from a public Google Sheets export URL (parsed server-side)

### Third-Party Integrations (Placeholders)
- **Stripe**: Donation processing (placeholder on Donate page)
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