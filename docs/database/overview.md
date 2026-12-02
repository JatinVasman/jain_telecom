# Database & Persistence Architecture

## Technology Choice

- **RDBMS**: PostgreSQL 16
- **ORM**: Prisma 5

## Philosophy: Incremental Schema Growth

In Phase 1, only the baseline connection infrastructure (`SystemHealth` model) is defined. Full business domain entities (users, roles, categories, products, inventory, bookings, invoices) will be introduced phase-by-phase.

## Portal Data

What the five user portals submit is stored in PostgreSQL, one row per record, owned by the user
who created it (`apps/api/src/modules/dashboard/portal.service.ts`):

| Table                 | Written by                   | Managed in the admin panel                          |
| --------------------- | ---------------------------- | --------------------------------------------------- |
| `customer_addresses`  | Customers                    | —                                                   |
| `product_listings`    | Product owners               | Product Listings: approve, reject with a reason     |
| `partner_referrals`   | Commercial partners          | Partner Referrals: status, commission, payout       |
| `technician_tasks`    | Administrators (technicians update progress) | Field Tasks: create, assign, cancel |
| `job_seeker_profiles` | Job seekers                  | Job Seekers: profile, resume link, approval         |

These endpoints never fall back to memory: if the database cannot be reached they answer 503.
Rentals, rental requests, earnings and job applications have no data source yet (no checkout, no
job listings) and are reported as empty.

Mobile numbers are Indian mobiles only: 10 digits starting with 6-9, typed with or without +91,
stored as `+91XXXXXXXXXX` (`packages/types/src/phone.ts`).

## Schema Location

- `apps/api/prisma/schema.prisma`

## Prisma CLI Workflow

### Generate Prisma Client

```bash
pnpm --filter @rental-platform/api prisma:generate
```

### Apply Migrations to an Existing Database (Production)

```bash
pnpm --filter @rental-platform/api prisma:deploy
```

### Apply Migrations (Development)

```bash
pnpm --filter @rental-platform/api prisma:migrate
```

### View Data in Prisma Studio

```bash
pnpm --filter @rental-platform/api exec prisma studio
```
