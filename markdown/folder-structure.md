# Project Directory Structure

```
src/
├── app/                  # App Router Layouts and Routing Groups
│   ├── (auth)/           # Authentication layout and login/register routes
│   ├── (dashboard)/      # Guest dashboard layout and profile pages
│   ├── (admin)/          # Admin panel layout and inventory/bookings managers
│   └── (public)/         # Front-end pages (Home, Stay, Experiences, About, Contact)
├── components/           # Reusable Components
│   ├── ui/               # Lower-level primitive UI buttons, selectors (Shadcn UI)
│   ├── shared/           # Section wrappers, Page banners, standard cards (Room, Stats)
│   ├── layout/           # Shared Navbar & Footer templates
│   ├── booking/          # Search bar forms and calculations widgets
│   ├── rooms/            # Room cards
│   └── forms/            # Form validations (Login, Contact, Register)
├── config/               # Branding and SEO configs
├── context/              # Custom context states (Theme, Modals)
├── lib/                  # Library settings (MongoDB connection client)
├── models/               # Mongoose DB schema designs (User, Room, Booking, Payment)
├── providers/            # React wrapper providers (NextAuth, toast, modals)
└── styles/               # Design systems stylesheet (Tailwind v4 theme variables)
```
