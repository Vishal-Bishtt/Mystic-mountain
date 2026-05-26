"use client";

import React, { useState, useEffect } from "react";
import { UploadCloud, Trash2, Loader2, Image as ImageIcon, Eye } from "lucide-react";
import { toast } from "sonner";

interface GalleryItem {
  _id: string;
  image: string;
  title: string;
  category: string;
  createdAt: string;
}

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  // Form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("suites");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);

  // Fetch gallery items
  const fetchItems = async () => {
    try {
      const res = await fetch("/api/gallery");
      const data = await res.json();
      if (data.success) {
        setItems(data.data);
      } else {
        toast.error(data.message || "Failed to fetch gallery items");
      }
    } catch (error) {
      console.error("Error fetching gallery items:", error);
      toast.error("Error connecting to gallery API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // Handle file select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File is too large. Max size is 10MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
      setBase64Image(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle upload submit
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!base64Image) {
      toast.error("Please select or drag an image first.");
      return;
    }

    setUploading(true);
    try {
      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64Image,
          title,
          category,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Image uploaded to Cloudinary & registered successfully!");
        // Reset states
        setTitle("");
        setPreviewUrl(null);
        setBase64Image(null);
        // Refresh list
        fetchItems();
      } else {
        toast.error(data.message || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("An error occurred during upload.");
    } finally {
      setUploading(false);
    }
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this media asset?")) return;

    try {
      const res = await fetch(`/api/gallery?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Media asset deleted successfully");
        setItems(items.filter((item) => item._id !== id));
      } else {
        toast.error(data.message || "Delete failed");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("An error occurred during asset deletion.");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-neutral-100 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-light uppercase tracking-wider">
            Resort Media Assets
          </h1>
          <p className="text-xs text-neutral-500 font-light">
            Upload suite preview photos and marketing graphics directly to Cloudinary buckets.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Form Section */}
        <div className="bg-neutral-900 border border-white/5 rounded-xl p-6 h-fit space-y-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-primary border-b border-white/5 pb-3">
            Add New Media Asset
          </h2>

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            {/* Drag & Drop File Container */}
            <div className="relative border-2 border-dashed border-white/10 hover:border-primary/50 bg-neutral-950 rounded-lg p-6 text-center transition-colors cursor-pointer group">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              {previewUrl ? (
                <div className="space-y-3">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded object-cover border border-white/10 shadow-lg"
                  />
                  <p className="text-[10px] text-neutral-500">Click or drag another file to replace</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <UploadCloud className="h-8 w-8 text-primary mx-auto group-hover:scale-110 transition-transform" />
                  <div className="space-y-1">
                    <p className="font-medium text-neutral-200 text-xs">Drag and drop, or click to browse</p>
                    <p className="text-[10px] text-neutral-500">Supports JPEG, PNG, WEBP files up to 10MB</p>
                  </div>
                </div>
              )}
            </div>

            {/* Title Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest text-neutral-400 font-semibold">
                Asset Title
              </label>
              <input
                type="text"
                placeholder="e.g. Valley View Suite Sunset View"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-neutral-950 border border-white/10 rounded px-3 py-2 text-xs outline-none focus:border-primary transition-colors text-white"
              />
            </div>

            {/* Category Select */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest text-neutral-400 font-semibold">
                Display Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-neutral-950 border border-white/10 rounded px-3 py-2 text-xs outline-none focus:border-primary transition-colors text-white cursor-pointer"
              >
                <option value="suites">Suites</option>
                <option value="villas">Villas</option>
                <option value="deluxe">Deluxe Rooms</option>
                <option value="wellness">Wellness & Spa</option>
                <option value="dining">Dining & Restaurant</option>
                <option value="outdoors">Outdoors & Peak Activities</option>
              </select>
            </div>

            {/* Upload Action Button */}
            <button
              type="submit"
              disabled={uploading || !base64Image}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest py-3 rounded font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Uploading to Cloudinary...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>Upload Asset</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Existing Assets Section */}
        <div className="lg:col-span-2 bg-neutral-900 border border-white/5 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-primary">
              Registered Assets ({items.length})
            </h2>
          </div>

          {loading ? (
            <div className="py-24 text-center text-neutral-500 space-y-3">
              <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto" />
              <p className="text-xs uppercase tracking-widest">Retrieving resort gallery files...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="py-24 text-center text-neutral-500 space-y-2 border border-dashed border-white/5 rounded-lg bg-neutral-950/20">
              <ImageIcon className="h-8 w-8 text-neutral-600 mx-auto" />
              <p className="text-xs">No media assets found in database.</p>
              <p className="text-[10px] text-neutral-600">Upload your first photo using the left panel.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto pr-2">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="group relative bg-neutral-950 border border-white/5 rounded-lg overflow-hidden flex flex-col hover:border-primary/30 transition-all shadow-md"
                >
                  {/* Image wrapper */}
                  <div className="relative aspect-video w-full bg-neutral-900 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title || "Gallery Item"}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-[8px] text-primary font-semibold uppercase tracking-wider px-2 py-0.5 rounded border border-primary/20">
                      {item.category}
                    </div>
                  </div>

                  {/* Metadata and Actions */}
                  <div className="p-3 flex-grow flex flex-col justify-between gap-2">
                    <div>
                      <h3 className="text-[11px] font-medium text-neutral-200 truncate" title={item.title}>
                        {item.title || "Untitled Asset"}
                      </h3>
                      <p className="text-[9px] text-neutral-600">
                        {new Date(item.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-white/5">
                      <a
                        href={item.image}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-neutral-400 hover:text-primary transition-colors hover:bg-white/5 rounded"
                        title="View Fullsize"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </a>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="p-1.5 text-neutral-400 hover:text-destructive transition-colors hover:bg-destructive/10 rounded"
                        title="Delete Asset"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
