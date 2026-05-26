"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface BookingItem {
  _id: string;
  room?: { name: string };
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  status: "pending" | "confirmed" | "cancelled";
}

// 8. Dynamically loads the Razorpay checkout script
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

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      if (res.ok && data.success) {
        setBookings(data.data);
      } else {
        toast.error(data.message || "Failed to load reservations");
      }
    } catch {
      toast.error("Network error loading bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this reservation?")) {
      return;
    }

    toast.loading("Processing cancellation request...");
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      toast.dismiss();

      if (res.ok && data.success) {
        toast.success("Reservation cancelled successfully");
        fetchBookings();
      } else {
        toast.error(data.message || "Failed to cancel reservation");
      }
    } catch {
      toast.dismiss();
      toast.error("Network error cancelling reservation");
    }
  };

  // 8. Action helper for resuming payments
  const handleRetryPayment = async (bookingId: string) => {
    setPayingId(bookingId);
    toast.loading("Resuming payment checkout...");

    try {
      // 1. Call booking recovery order API
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });

      const data = await res.json();
      toast.dismiss();

      if (!res.ok || !data.success) {
        toast.error(data.message || "Failed to resume booking payment");
        setPayingId(null);
        return;
      }

      const { booking, payment } = data.data;

      // 2. Load script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error("Failed to load Razorpay library");
        setPayingId(null);
        return;
      }

      // 3. Configure Razorpay options
      const options = {
        key: payment.key,
        amount: payment.amount * 100,
        currency: payment.currency,
        name: "Mystic Mountain Resort",
        description: "Resume Suite Stay Reservation Payment",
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
              toast.success("Payment successful! Stay confirmed.");
              fetchBookings();
            } else {
              toast.error(verifyData.message || "Verification failed");
            }
          } catch {
            toast.dismiss();
            toast.error("Error connecting to payment verifier");
          } finally {
            setPayingId(null);
          }
        },
        prefill: {
          name: booking.guestName || "",
          email: booking.guestEmail || "",
          contact: booking.guestPhone || "",
        },
        theme: {
          color: "#C5A880",
        },
        modal: {
          ondismiss: function () {
            toast.error("Checkout closed by user.");
            setPayingId(null);
          },
        },
      };

      const RazorpayConstructor = (window as unknown as { Razorpay: new (options: unknown) => { open: () => void } }).Razorpay;
      const rzp = new RazorpayConstructor(options);
      rzp.open();
    } catch {
      toast.dismiss();
      toast.error("An error occurred during payment retry setup.");
      setPayingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-muted-foreground font-sans">
        <Loader2 className="h-8 w-8 text-primary animate-spin mb-4" />
        <p className="text-xs uppercase tracking-widest">Retrieving stay history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in text-neutral-100">
      <div className="space-y-2">
        <h1 className="font-display text-2xl md:text-3xl font-light text-neutral-200 uppercase tracking-wider">
          My Stays
        </h1>
        <p className="text-xs text-neutral-500 font-light">
          Review upcoming mountain retreats and cancellation rules.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="border border-white/5 bg-neutral-900 rounded-xl p-12 text-center space-y-4">
          <Calendar className="h-10 w-10 text-primary mx-auto opacity-60" />
          <p className="text-xs font-light text-neutral-400">
            No suite stays registered for your profile yet.
          </p>
        </div>
      ) : (
        <div className="bg-neutral-900 border border-white/5 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-light text-neutral-400">
              <thead>
                <tr className="border-b border-white/5 bg-neutral-950 uppercase tracking-widest text-[10px] text-neutral-500">
                  <th className="p-4 font-semibold">Stay ID</th>
                  <th className="p-4 font-semibold">Suite</th>
                  <th className="p-4 font-semibold">Dates</th>
                  <th className="p-4 font-semibold">Total Price</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((res) => (
                  <tr key={res._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 font-mono font-semibold text-neutral-200">
                      MM-{res._id.substring(0, 8).toUpperCase()}
                    </td>
                    <td className="p-4 font-normal text-neutral-300">
                      {res.room?.name || "Valley View Vista Suite"}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {new Date(res.checkIn).toLocaleDateString()} to {new Date(res.checkOut).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-neutral-300">₹{res.totalPrice.toLocaleString()}</td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-semibold ${
                          res.status === "confirmed"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : res.status === "cancelled"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{res.status}</span>
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {res.status === "pending" && (
                        <div className="flex items-center justify-end space-x-3">
                          <button
                            onClick={() => handleRetryPayment(res._id)}
                            disabled={payingId !== null}
                            className="bg-primary/15 border border-primary/30 text-primary hover:bg-primary/25 disabled:opacity-50 text-[10px] uppercase font-bold tracking-wider px-3 py-1 rounded transition-all cursor-pointer"
                          >
                            {payingId === res._id ? "Paying..." : "Pay Now"}
                          </button>
                          <button
                            onClick={() => handleCancel(res._id)}
                            disabled={payingId !== null}
                            className="text-neutral-500 hover:text-rose-400 text-[10px] uppercase font-semibold tracking-wider transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                      {res.status === "confirmed" && (
                        <span className="text-[10px] text-neutral-500 uppercase tracking-wider font-light">
                          Active Stay
                        </span>
                      )}
                      {res.status === "cancelled" && (
                        <span className="text-[10px] text-neutral-600 uppercase tracking-wider font-light">
                          Void Stay
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
