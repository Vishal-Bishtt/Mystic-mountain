"use client";

import React, { useEffect, useState } from "react";
import { Plus, Loader2, Trash2, Edit, Save, X, Image as ImageIcon, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface RoomRecord {
  _id: string;
  name: string;
  type: string;
  pricePerNight: number;
  capacity: number;
  bedType: string;
  amenities: string[];
  images: string[];
  slug: string;
  status: "available" | "occupied" | "maintenance";
}

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<RoomRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Edit form states
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editStatus, setEditStatus] = useState<"available" | "occupied" | "maintenance">("available");

  // Create form states
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("suite");
  const [pricePerNight, setPricePerNight] = useState<number>(15000);
  const [capacity, setCapacity] = useState<number>(2);
  const [bedType, setBedType] = useState("King");
  const [amenities, setAmenities] = useState("Wi-Fi, AC, Minibar, Smart TV");
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchRooms = async () => {
    try {
      const res = await fetch("/api/rooms");
      const data = await res.json();
      if (data.success) {
        setRooms(data.data);
      } else {
        toast.error(data.message || "Failed to load suites catalog");
      }
    } catch (error) {
      console.error("Error fetching rooms:", error);
      toast.error("Error connecting to rooms API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleStartEdit = (room: RoomRecord) => {
    setEditingId(room._id);
    setEditPrice(room.pricePerNight);
    setEditStatus(room.status || "available");
  };

  const handleSaveEdit = async (id: string) => {
    try {
      const res = await fetch(`/api/rooms/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pricePerNight: editPrice,
          status: editStatus,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Room catalogue updated successfully");
        setEditingId(null);
        fetchRooms();
      } else {
        toast.error(data.message || "Failed to update room");
      }
    } catch (error) {
      console.error("Save room error:", error);
      toast.error("Error saving room details");
    }
  };

  const handleDeleteRoom = async (id: string) => {
    if (!confirm("Are you sure you want to delete this room layout from the catalogue?")) return;

    try {
      const res = await fetch(`/api/rooms/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Room layout deleted from catalogue");
        setRooms(rooms.filter((r) => r._id !== id));
      } else {
        toast.error(data.message || "Failed to delete room");
      }
    } catch (error) {
      console.error("Delete room error:", error);
      toast.error("Error deleting room layout");
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !bedType) {
      toast.error("Room name and bed type are required.");
      return;
    }

    setSubmitting(true);
    try {
      const amenitiesArr = amenities.split(",").map((a) => a.trim()).filter((a) => a.length > 0);
      const imagesArr = imageUrl ? [imageUrl] : ["https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=600"];

      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          type,
          pricePerNight,
          capacity,
          bedType,
          amenities: amenitiesArr,
          images: imagesArr,
          description: `Luxury resort stay layout: ${name}. Equipped with top amenities for a perfect retreat.`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("New room configuration added to inventory");
        setIsCreating(false);
        // Reset form
        setName("");
        setPricePerNight(15000);
        setCapacity(2);
        setBedType("King");
        setAmenities("Wi-Fi, AC, Minibar, Smart TV");
        setImageUrl("");
        fetchRooms();
      } else {
        toast.error(data.message || "Failed to create room");
      }
    } catch (error) {
      console.error("Create room error:", error);
      toast.error("Error saving new room profile");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-neutral-100 font-sans">
      <div className="flex items-center justify-between border-b border-white/5 pb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-light uppercase tracking-wider">
            Suite Inventory
          </h1>
          <p className="text-xs text-neutral-500 font-light">
            Monitor room service status, cleaning schedules, and rate catalogs.
          </p>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest font-semibold px-4 py-2.5 rounded flex items-center space-x-1.5 transition-colors cursor-pointer"
        >
          {isCreating ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{isCreating ? "Cancel" : "New Suite"}</span>
        </button>
      </div>

      {/* Creation form panel */}
      {isCreating && (
        <form onSubmit={handleCreateRoom} className="bg-neutral-900 border border-white/5 p-6 rounded-xl space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-primary border-b border-white/5 pb-2">
            Configure New Suite Layout
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-wider text-neutral-400">Suite Name</label>
              <input
                type="text"
                placeholder="e.g. Pine Ridge Chalet"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-neutral-950 border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-primary"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-wider text-neutral-400">Room Category</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-neutral-950 border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-primary cursor-pointer"
              >
                <option value="suite">Suite</option>
                <option value="villa">Villa</option>
                <option value="room">Standard Room</option>
                <option value="penthouse">Penthouse</option>
                <option value="chalet">Chalet</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-wider text-neutral-400">Nightly Rate (INR)</label>
              <input
                type="number"
                value={pricePerNight}
                onChange={(e) => setPricePerNight(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-primary"
                min={1000}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-wider text-neutral-400">Capacity (Guests)</label>
              <input
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-primary"
                min={1}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-wider text-neutral-400">Bed Configuration</label>
              <input
                type="text"
                placeholder="e.g. 1 King Bed, 1 Sofa Bed"
                value={bedType}
                onChange={(e) => setBedType(e.target.value)}
                className="w-full bg-neutral-950 border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-primary"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-wider text-neutral-400">Image URL</label>
              <input
                type="url"
                placeholder="Unsplash / Cloudinary link"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full bg-neutral-950 border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] uppercase tracking-wider text-neutral-400">Amenities (comma-separated)</label>
            <input
              type="text"
              value={amenities}
              onChange={(e) => setAmenities(e.target.value)}
              className="w-full bg-neutral-950 border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest py-2.5 px-6 rounded font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Registering Room...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Save Suite Configuration</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* Grid inventory list */}
      {loading ? (
        <div className="py-24 text-center text-neutral-500 space-y-3">
          <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-widest">Retrieving resort layouts...</p>
        </div>
      ) : rooms.length === 0 ? (
        <div className="py-20 text-center text-neutral-500 space-y-2 border border-dashed border-white/5 bg-neutral-950/20 rounded-xl">
          <ImageIcon className="h-8 w-8 text-neutral-600 mx-auto" />
          <p className="text-xs">No suites registered in inventory.</p>
        </div>
      ) : (
        <div className="bg-neutral-900 border border-white/5 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full border-collapse text-left text-xs font-light text-neutral-400">
            <thead>
              <tr className="border-b border-white/5 bg-neutral-950 uppercase tracking-widest text-[9px] text-neutral-500">
                <th className="p-4 font-semibold">Chalet Name</th>
                <th className="p-4 font-semibold">Type</th>
                <th className="p-4 font-semibold">Nightly Rate</th>
                <th className="p-4 font-semibold">Active Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => {
                const isEditing = editingId === room._id;
                return (
                  <tr key={room._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 font-semibold text-neutral-200">
                      <div className="flex items-center space-x-3">
                        <img
                          src={room.images?.[0] || "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=120"}
                          alt={room.name}
                          className="h-8 w-12 object-cover rounded border border-white/5"
                        />
                        <span>{room.name}</span>
                      </div>
                    </td>
                    <td className="p-4 uppercase text-[10px] tracking-wide">{room.type}</td>
                    <td className="p-4">
                      {isEditing ? (
                        <div className="flex items-center space-x-1.5 max-w-[120px]">
                          <span className="text-neutral-500">₹</span>
                          <input
                            type="number"
                            value={editPrice}
                            onChange={(e) => setEditPrice(Number(e.target.value))}
                            className="bg-neutral-950 border border-white/10 rounded px-2 py-1 text-xs text-white w-full outline-none focus:border-primary"
                          />
                        </div>
                      ) : (
                        <span>₹{room.pricePerNight.toLocaleString()}</span>
                      )}
                    </td>
                    <td className="p-4">
                      {isEditing ? (
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as any)}
                          className="bg-neutral-950 border border-white/10 rounded px-2 py-1 text-xs text-white outline-none cursor-pointer"
                        >
                          <option value="available">Available</option>
                          <option value="occupied">Occupied</option>
                          <option value="maintenance">Maintenance</option>
                        </select>
                      ) : (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold ${
                            (room.status || "available") === "available"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : (room.status || "available") === "occupied"
                              ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}
                        >
                          {room.status || "available"}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleSaveEdit(room._id)}
                              className="p-1.5 text-neutral-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded transition-all"
                              title="Save Changes"
                            >
                              <Save className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="p-1.5 text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-all"
                              title="Cancel"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleStartEdit(room)}
                              className="p-1.5 text-neutral-400 hover:text-primary hover:bg-white/5 rounded transition-all"
                              title="Edit Suite Catalog"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteRoom(room._id)}
                              className="p-1.5 text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-all"
                              title="Delete Room Layout"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
