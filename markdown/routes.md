# Route Directory Guide

All routes are split into Next.js App Router routing groups:

## 1. Public Routes `(public)`
- `/` — Homepage (Featured Rooms, Search Bar, Testimonials)
- `/stay` — Accommodations listings Catalog
- `/stay/[id]` — Detailed room profile with calendar booking widget
- `/experiences` — Dine, spa, and adventure activities catalog
- `/gallery` — Media previews click-to-zoom index
- `/about` — Resort heritage history & ecology focus
- `/contact` — Support and guest inquiry forms
- `/booking` — Direct reservation billing invoice checkout

## 2. Authentication Portal `(auth)`
- `/login` — Credentials sign-in
- `/register` — Guest account creation
- `/forgot-password` — Password recovery transmission desk

## 3. Guest Dashboard `(dashboard)`
- `/profile` — Active reservations, rewards points and details card
- `/my-bookings` — Upcoming stays list with printable invoice download link
- `/settings` — Communication alerts and access settings form

## 4. Admin Management `(admin)`
- `/admin` — Revenue metrics, active occupants, system status overview
- `/admin/bookings` — Arrival registries search logs
- `/admin/rooms` — Inventory listings check controls
- `/admin/users` — Accounts hierarchy settings
- `/admin/gallery` — Cloudinary media upload interfaces
- `/admin/pricing` — Seasonal rates adjust rule desk
- `/admin/settings` — Check-in hours configuration
- Access is restricted to `admin` roles only.
