import {
  LayoutDashboard,
  CalendarDays,
  BedDouble,
  Users,
  Image as ImageIcon,
  IndianRupee,
  Settings,
  User,
  History,
} from "lucide-react";

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Rooms & Suites", href: "/stay" },
  { label: "Experiences", href: "/experiences" },
  { label: "Gallery", href: "/gallery" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const userDashboardNav = [
  { label: "Profile", href: "/profile", icon: User },
  { label: "My Bookings", href: "/my-bookings", icon: History },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const adminDashboardNav = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Bookings", href: "/admin/bookings", icon: CalendarDays },
  { label: "Rooms", href: "/admin/rooms", icon: BedDouble },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Gallery Management", href: "/admin/gallery", icon: ImageIcon },
  { label: "Dynamic Pricing", href: "/admin/pricing", icon: IndianRupee },
  { label: "Resort Settings", href: "/admin/settings", icon: Settings },
];

export const footerNav = {
  resort: [
    { label: "Rooms & Suites", href: "/stay" },
    { label: "Spa & Wellness", href: "/experiences#spa" },
    { label: "Fine Dining", href: "/experiences#dining" },
    { label: "Special Offers", href: "/offers" },
  ],
  explore: [
    { label: "Local Excursions", href: "/experiences#excursions" },
    { label: "Resort Gallery", href: "/gallery" },
    { label: "Guest Reviews", href: "/#reviews" },
    { label: "Sustainability", href: "/about#sustainability" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cancellation Policy", href: "/cancellation" },
  ],
};
