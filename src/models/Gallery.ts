import mongoose, { Schema, Document, model, models } from "mongoose";

export interface IGallery extends Document {
  image: string;
  title: string;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

const GallerySchema = new Schema<IGallery>(
  {
    image: {
      type: String,
      required: [true, "Image URL is required"],
    },
    title: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Gallery = models.Gallery || model<IGallery>("Gallery", GallerySchema);

export default Gallery;
