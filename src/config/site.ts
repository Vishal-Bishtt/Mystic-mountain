export const siteConfig = {
  name: "Mystic Mountain Resort",
  shortName: "Mystic Mountain",
  description: "A sanctuary of luxury tucked in the misty heights. Experience high-end accommodations, fine dining, and pristine mountain nature at our five-star resort.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://mysticmountain.com",
  ogImage: process.env.NEXT_PUBLIC_OG_IMAGE_URL || "",
  author: "Mystic Mountain Luxury Hotels Group",
  address: "Chalet 14, Whispering Pine Heights, Himachal Pradesh, India",
  phone: "+91 98765 43210",
  email: "reservations@mysticmountain.com",
  socials: {
    instagram: "https://instagram.com/mysticmountain",
    facebook: "https://facebook.com/mysticmountain",
    twitter: "https://twitter.com/mysticmtn",
  },
  amenities: [
    "Infinity Heated Pool",
    "Private Mountain Chalets",
    "Ayurvedic Spa & Wellness",
    "Michelin Star Dining",
    "Private Heliport Access",
    "Guided Alpine Trekking",
  ],
};

export type SiteConfig = typeof siteConfig;
