# Mystic Mountain Resort — Launch Readiness & Handover Guide

This document outlines the production-ready state, environment parameters, operational commands, and system verification routines for the **Mystic Mountain Resort** luxury booking platform.

---

## 1. System Credentials Reference (Local Development / Seeded)

For local evaluation, run `npx ts-node src/scripts/seed.ts` or compile via Node.js to populate the database with these default profiles:

| Account Type | Email | Password | Assigned Role |
| :--- | :--- | :--- | :--- |
| **Resort Administrator** | `admin@mysticmountain.com` | `luxuryadmin123` | `admin` |
| **Resort Guest User** | `guest@mysticmountain.com` | `luxuryguest123` | `guest` |

---

## 2. Dynamic Routing & Architecture Notes

### A. Next.js 16 Proxy Convention
* **File Location:** `src/proxy.ts` (Edge-compatible).
* **Purpose:** Implements global CORS adjustments, security header injection, and client request rate limiting.
* **Config Matcher:** Applies to `/api/:path*`.

### B. SEO & Structured Data
* **Global Metadata:** Embedded via `src/components/shared/JsonLd.tsx` for core Schema.org ratings.
* **Dynamic Search Mapping:** `src/app/sitemap.ts` and `src/app/robots.ts` dynamically generate search index maps.

---

## 3. Environment Variables Template

Add the following to your production `.env` key store:

```env
# MongoDB Connection
MONGODB_URI="mongodb+srv://..."

# Auth.js / NextAuth (Syncing JWT)
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="secure-32-char-string"

# Google Auth Oauth
GOOGLE_CLIENT_ID="google-client-id"
GOOGLE_CLIENT_SECRET="google-client-secret"

# Payment Gateways (Razorpay)
RAZORPAY_KEY_ID="rzp_live_..."
RAZORPAY_KEY_SECRET="secret..."

# Media CDN (Cloudinary)
CLOUDINARY_URL="cloudinary://..."

# Mail Delivery (Resend)
RESEND_API_KEY="re_..."
```

---

## 4. Run Scripts Command Index

* **Seeding Database:** `npx ts-node src/scripts/seed.ts`
* **Local Suite Unit Tests:** `npx ts-node src/tests/booking.test.ts`
* **Production Build:** `npm run build`
* **Server Start:** `npm run start`
