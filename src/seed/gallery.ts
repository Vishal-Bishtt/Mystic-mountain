import Gallery from "../models/Gallery";

export const seedGallery = async () => {
  console.log("Seeding gallery...");

  const galleryImages = [
    {
      image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=600&auto=format&fit=crop",
      title: "Valley View Vista Suite Interior",
      category: "Suites",
    },
    {
      image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=600&auto=format&fit=crop",
      title: "Mystic Peak Private Villa Pool",
      category: "Villas",
    },
    {
      image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=600&auto=format&fit=crop",
      title: "Alpen Sky Penthouse Living Room",
      category: "Suites",
    },
    {
      image: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=600&auto=format&fit=crop",
      title: "Standard Evergreen Room Bed Setup",
      category: "Deluxe",
    },
    {
      image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=600&auto=format&fit=crop",
      title: "Soma Spa Wellness Lobby",
      category: "Wellness",
    },
    {
      image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=600&auto=format&fit=crop",
      title: "Michelin Heights Dining Set",
      category: "Dining",
    },
    {
      image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=600&auto=format&fit=crop",
      title: "Guided Alpine Mountain Peaks",
      category: "Outdoors",
    },
    {
      image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=600&auto=format&fit=crop",
      title: "Morning Vinyasa Yoga Session",
      category: "Wellness",
    },
  ];

  const seededGallery = [];
  for (const item of galleryImages) {
    // Normalise category format
    const categoryNorm = item.category.toLowerCase().trim();
    let galleryItem = await Gallery.findOne({ image: item.image });
    if (!galleryItem) {
      galleryItem = await Gallery.create({
        image: item.image,
        title: item.title,
        category: categoryNorm,
      });
      console.log(`Created gallery item: ${item.title}`);
    } else {
      console.log(`Gallery item already exists: ${item.title}`);
    }
    seededGallery.push(galleryItem);
  }

  return seededGallery;
};
