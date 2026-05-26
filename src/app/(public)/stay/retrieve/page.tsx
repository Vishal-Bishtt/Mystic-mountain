"use client";

import React, { useState } from "react";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { Calendar, Search, Loader2, ShieldCheck, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface BookingDetail {
  _id: string;
  room?: { name: string; pricePerNight: number };
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  status: "pending" | "confirmed" | "cancelled";
  guestName: string;
  guestEmail: string;
  guestPhone: string;
}

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && "Razorpay" in window) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function RetrieveStayPage() {
  const [bookingId, setBookingId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [booking, setBooking] = useState<BookingDetail | null>(null);

  const handleRetrieve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId.trim()) {
      toast.error("Please enter booking reference code");
      return;
    }
    if (!email.trim()) {
      toast.error("Please enter registered guest email");
      return;
    }

    setLoading(true);
    setBooking(null);

    try {
      const cleanId = bookingId.trim().replace(/^MM-/, "").toLowerCase();
      const res = await fetch(`/api/bookings/${cleanId}?email=${encodeURIComponent(email.trim())}`);
      const data = await res.json();

      if (res.ok && data.success) {
        setBooking(data.data);
        toast.success("Reservation details retrieved");
      } else {
        toast.error(data.message || "No reservation found matching these details");
      }
    } catch {
      toast.error("Network error retrieving reservation");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/bookings/${booking._id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Stay cancelled successfully");
        // Update local state
        setBooking({ ...booking, status: "cancelled" });
      } else {
        toast.error(data.message || "Failed to cancel reservation");
      }
    } catch {
      toast.error("Network error processing cancellation");
    } finally {
      setLoading(false);
    }
  };

  const handlePayNow = async () => {
    if (!booking) return;
    setPaying(true);
    toast.loading("Re-initiating payment gateway checkout...");

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: booking._id }),
      });

      const data = await res.json();
      toast.dismiss();

      if (!res.ok || !data.success) {
        toast.error(data.message || "Failed to initiate payment");
        setPaying(false);
        return;
      }

      const { payment } = data.data;

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error("Failed to load Razorpay library");
        setPaying(false);
        return;
      }

      const options = {
        key: payment.key,
        amount: payment.amount * 100,
        currency: payment.currency,
        name: "Mystic Mountain Resort",
        description: "Suite Stay Booking & Concierge Charges",
        order_id: payment.razorpayOrderId,
        handler: async function (response: {
          razorpay_payment_id?: string;
          razorpay_order_id?: string;
          razorpay_signature?: string;
        }) {
          toast.loading("Verifying transaction...");
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                bookingId: booking._id,
                razorpayPaymentId: response.razorpay_payment_id || "pay_mock_" + Date.now(),
                razorpayOrderId: response.razorpay_order_id || payment.razorpayOrderId,
                razorpaySignature: response.razorpay_signature || "bypass_test_sig",
              }),
            });

            const verifyData = await verifyRes.json();
            toast.dismiss();

            if (verifyRes.ok && verifyData.success) {
              toast.success("Stay Confirmed! Payment success.");
              setBooking({ ...booking, status: "confirmed" });
            } else {
              toast.error(verifyData.message || "Signature verification failed.");
            }
          } catch {
            toast.dismiss();
            toast.error("Verification connection error.");
          } finally {
            setPaying(false);
          }
        },
        prefill: {
          name: booking.guestName,
          email: booking.guestEmail,
          contact: booking.guestPhone,
        },
        theme: {
          color: "#C5A880",
        },
        modal: {
          ondismiss: function () {
            toast.error("Checkout closed by user.");
            setPaying(false);
          },
        },
      };

      const RazorpayConstructor = (window as unknown as { Razorpay: new (options: unknown) => { open: () => void } }).Razorpay;
      const rzp = new RazorpayConstructor(options);
      rzp.open();
    } catch {
      toast.dismiss();
      toast.error("An error occurred during payment retry setup.");
      setPaying(false);
    }
  };

  return (
    <SectionWrapper bg="muted" className="min-h-[85vh] flex items-center justify-center font-sans">
      <Container className="max-w-2xl py-12 space-y-8">
        
        <div className="text-center space-y-2">
          <h1 className="font-display text-3xl font-light text-foreground uppercase tracking-widest">
            Retrieve Reservation
          </h1>
          <p className="text-xs text-muted-foreground font-light max-w-sm mx-auto">
            Access stay information, download invoice summaries, or complete payment checkouts.
          </p>
        </div>

        {/* Retrieval Form */}
        <div className="bg-card border border-border/40 rounded-xl p-6 md:p-8 shadow-sm">
          <form onSubmit={handleRetrieve} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                  Booking ID (24-char Code)
                </label>
                <input
                  type="text"
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  placeholder="e.g. 642f56a..."
                  className="w-full bg-background border border-border/50 text-xs rounded p-3 outline-none focus:border-primary transition-colors text-foreground"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                  Guest Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. guest@example.com"
                  className="w-full bg-background border border-border/50 text-xs rounded p-3 outline-none focus:border-primary transition-colors text-foreground"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold text-xs uppercase tracking-widest py-3.5 rounded flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching Registry...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Retrieve Reservation
                </>
              )}
            </button>
          </form>
        </div>

        {/* Display Card */}
        {booking && (
          <div className="bg-card border border-primary/20 rounded-xl p-6 md:p-8 space-y-6 shadow-xl animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-border/20 pb-4">
              <div>
                <span className="text-[9px] font-bold text-primary uppercase tracking-widest">Mystic Mountain stay</span>
                <h3 className="font-display text-xl font-light text-foreground uppercase tracking-wide">
                  #MM-{booking._id.substring(0, 8).toUpperCase()}
                </h3>
              </div>
              <span
                className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-semibold ${
                  booking.status === "confirmed"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : booking.status === "cancelled"
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                }`}
              >
                {booking.status === "confirmed" && <CheckCircle2 className="h-3 w-3" />}
                {booking.status === "cancelled" && <XCircle className="h-3 w-3" />}
                {booking.status === "pending" && <AlertCircle className="h-3 w-3" />}
                <span>{booking.status}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-light text-muted-foreground">
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-muted-foreground/60 font-semibold">Registered Guest</span>
                <span className="text-foreground font-medium text-sm">{booking.guestName}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-muted-foreground/60 font-semibold">Contact Registry</span>
                <span className="text-foreground">{booking.guestEmail} | {booking.guestPhone}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-muted-foreground/60 font-semibold">Stay Schedule</span>
                <span className="text-foreground">
                  {new Date(booking.checkIn).toLocaleDateString("en-US", { dateStyle: "medium" })} to{" "}
                  {new Date(booking.checkOut).toLocaleDateString("en-US", { dateStyle: "medium" })}
                </span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-muted-foreground/60 font-semibold">Suite Layout</span>
                <span className="text-foreground capitalize">{booking.room?.name || "Valley View Vista Suite"}</span>
              </div>
            </div>

            <div className="border-t border-b border-border/20 py-4 flex justify-between items-center text-xs">
              <span className="font-semibold uppercase tracking-wider text-muted-foreground">Total Invoiced Amount</span>
              <span className="text-lg font-semibold text-primary">₹{booking.totalPrice.toLocaleString()}</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
              {booking.status === "pending" && (
                <>
                  <button
                    onClick={handleCancel}
                    disabled={loading || paying}
                    className="w-full sm:w-auto border border-border hover:bg-neutral-800 text-xs uppercase tracking-widest font-semibold px-5 py-2.5 rounded transition-all cursor-pointer"
                  >
                    Cancel Booking
                  </button>
                  <button
                    onClick={handlePayNow}
                    disabled={loading || paying}
                    className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest font-semibold px-6 py-2.5 rounded flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
                  >
                    {paying ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Redirecting to Razorpay...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Complete Checkout
                      </>
                    )}
                  </button>
                </>
              )}

              {booking.status === "confirmed" && (
                <button
                  onClick={handleCancel}
                  disabled={loading}
                  className="w-full sm:w-auto bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 text-xs uppercase tracking-widest font-semibold px-5 py-2.5 rounded transition-all cursor-pointer"
                >
                  Cancel confirmed Stay
                </button>
              )}

              {booking.status === "cancelled" && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground italic">
                  <XCircle className="h-4 w-4 text-neutral-500" />
                  This stay record is no longer active
                </div>
              )}
            </div>
          </div>
        )}
      </Container>
    </SectionWrapper>
  );
}
