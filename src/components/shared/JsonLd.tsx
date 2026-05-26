import React from "react";

export default function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    "name": "Mystic Mountain Resort & Spa",
    "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945",
    "description": "Ultra-luxury hotel & wilderness spa nestled in chalet heights of Himachal Pradesh, offering premium suites and wilderness dining experiences.",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Chalet Heights, Peak Road",
      "addressLocality": "Manali",
      "addressRegion": "Himachal Pradesh",
      "postalCode": "175103",
      "addressCountry": "IN",
    },
    "telephone": "+911902450000",
    "starRating": {
      "@type": "Rating",
      "ratingValue": "5",
    },
    "priceRange": "₹₹₹₹",
    "amenityFeature": [
      { "@type": "LocationFeatureSpecification", "name": "Wilderness Heated Pool", "value": true },
      { "@type": "LocationFeatureSpecification", "name": "Private Mountain Observatory", "value": true },
      { "@type": "LocationFeatureSpecification", "name": "Organic Forest Spa", "value": true },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
