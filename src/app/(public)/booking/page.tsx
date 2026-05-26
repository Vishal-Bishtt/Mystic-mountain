"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import React, { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { CheckCircle2, CreditCard, ShieldCheck, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

// Helper to load script dynamically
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

interface SuccessBooking {
  _id: string;
  totalPrice: number;
  checkIn: string | Date;
  checkOut: string | Date;
  paymentId: string;
  guestEmail?: string;
  guestName?: string;
  guestPhone?: string;
}

function BookingContent() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const roomId = searchParams.get("roomId") || "valley-view-vista-suite";
  const checkIn = searchParams.get("checkIn") || new Date().toISOString().split("T")[0];
  const checkOut = searchParams.get("checkOut") || new Date().toISOString().split("T")[0];
  const adults = Number(searchParams.get("adults") || "2");
  const children = Number(searchParams.get("children") || "0");

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [loading, setLoading] = useState(false);
  const [successBooking, setSuccessBooking] = useState<SuccessBooking | null>(null);

  // Pre-fill fields if user is authenticated
  useEffect(() => {
    if (session?.user) {
      setGuestName(session.user.name || "");
      setGuestEmail(session.user.email || "");
    }
  }, [session]);

  const pricePerNight = 24000;
  const days = Math.max(1, Math.ceil(Math.abs(new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)));
  
  const baseRate = pricePerNight * days;
  const discount = session ? Math.round(baseRate * 0.1) : 0;
  const subtotal = baseRate - discount;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  const handlePayment = async () => {
    // 1. Client validations
    if (!guestName.trim()) {
      toast.error("Please enter guest name");
      return;
    }
    if (!guestEmail.trim()) {
      toast.error("Please enter email address");
      return;
    }
    if (!guestPhone.trim() || guestPhone.length < 10) {
      toast.error("Please enter a valid phone number (min 10 digits)");
      return;
    }

    setLoading(true);
    toast.loading("Initiating your luxury stay reservation...");

    try {
      // 2. Initialize booking & payment order on server
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId, // Dynamic room ID passed from search parameters
          checkIn,
          checkOut,
          guests: { adults, children },
          specialRequests,
          guestName,
          guestEmail,
          guestPhone,
        }),
      });

      const data = await res.json();
      toast.dismiss();

      if (!res.ok || !data.success) {
        toast.error(data.message || "Failed to initiate booking. Please try again.");
        setLoading(false);
        return;
      }

      const { booking, payment } = data.data;

      // Detect Sandbox/Demo mode for invalid or unconfigured Razorpay credentials
      if (payment.razorpayOrderId.startsWith("order_mock_")) {
        toast.info("Sandbox/Demo mode detected. Simulating secure payment processing...");
        
        setTimeout(async () => {
          try {
            toast.loading("Verifying simulated secure transaction signature...");
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                bookingId: booking._id,
                razorpayPaymentId: "pay_mock_" + Date.now(),
                razorpayOrderId: payment.razorpayOrderId,
                razorpaySignature: "bypass_test_sig",
              }),
            });

            const verifyData = await verifyRes.json();
            toast.dismiss();

            if (verifyRes.ok && verifyData.success) {
              toast.success("Sandbox Payment Verified! Stay confirmed.");
              setSuccessBooking({
                ...booking,
                paymentId: "pay_mock_" + Date.now(),
              });
            } else {
              toast.error(verifyData.message || "Signature verification failed.");
            }
          } catch {
            toast.dismiss();
            toast.error("Verification connection error.");
          } finally {
            setLoading(false);
          }
        }, 1500);
        return;
      }

      // 3. Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error("Failed to load Razorpay library. Check internet connectivity.");
        setLoading(false);
        return;
      }

      // 4. Configure Razorpay options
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
          toast.loading("Verifying secure transaction signature...");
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
              toast.success("Payment Verified! Stay confirmed.");
              setSuccessBooking({
                ...booking,
                paymentId: response.razorpay_payment_id || "Captured Mock",
              });
            } else {
              toast.error(verifyData.message || "Signature verification failed.");
            }
          } catch {
            toast.dismiss();
            toast.error("Verification connection error.");
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: guestName,
          email: guestEmail,
          contact: guestPhone,
        },
        theme: {
          color: "#C5A880",
        },
        modal: {
          ondismiss: function () {
            toast.error("Checkout closed by user.");
            setLoading(false);
          },
        },
      };

      // 5. Open checkout overlay
      const RazorpayConstructor = (window as unknown as { Razorpay: new (options: unknown) => { open: () => void } }).Razorpay;
      const rzp = new RazorpayConstructor(options);
      rzp.open();
    } catch {
      toast.dismiss();
      toast.error("An error occurred during booking setup.");
      setLoading(false);
    }
  };

  if (successBooking) {
    return (
      <SectionWrapper bg="cream" className="min-h-[80vh] flex items-center">
        <Container className="max-w-xl mx-auto text-center space-y-6 bg-card text-card-foreground border border-primary/20 p-8 rounded-xl shadow-2xl">
          <div className="h-16 w-16 bg-emerald-100 dark:bg-emerald-950/30 rounded-full flex items-center justify-center mx-auto text-emerald-600 border border-emerald-200">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold">Stay Confirmed</span>
            <h1 className="font-display text-3xl font-light text-foreground uppercase tracking-wide">
              Reservation Complete
            </h1>
            <p className="text-xs text-muted-foreground font-light max-w-sm mx-auto">
              Your suite stay details have been saved in the resort management log. Receipt transmissions have been routed to your contact registry.
            </p>
          </div>

          <div className="border-t border-b border-border/30 py-4 text-xs font-light text-left space-y-2 max-w-xs mx-auto">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Booking Reference:</span>
              <span className="font-semibold text-foreground">MM-{successBooking._id.substring(0, 8).toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Suite Type:</span>
              <span className="capitalize">{roomId.replace(/-/g, " ")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Dates:</span>
              <span>{checkIn} to {checkOut}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment ID:</span>
              <span className="font-mono text-[10px]">{successBooking.paymentId}</span>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/"
              className="bg-primary hover:bg-primary/95 text-primary-foreground text-xs uppercase tracking-widest px-6 py-3 rounded-lg transition-all w-full sm:w-auto font-semibold"
            >
              Back to Home
            </Link>
            {session && (
              <Link
                href="/my-bookings"
                className="border border-border hover:bg-muted text-xs uppercase tracking-widest px-6 py-3 rounded-lg transition-all w-full sm:w-auto"
              >
                Go to Dashboard
              </Link>
            )}
          </div>
        </Container>
      </SectionWrapper>
    );
  }

  return (
    <SectionWrapper bg="muted" className="min-h-[80vh]">
      <Container className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8">
        
        {/* Guest Details & Billing Forms */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* LOGIN OFFER BANNER */}
          {!session && (
            <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-primary">Exclusive Member Benefit</h4>
                <p className="text-[11px] text-muted-foreground font-light leading-relaxed">
                  Already have an account? <Link href={`/login?callbackUrl=/booking?roomId=${roomId}&checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}`} className="text-primary hover:underline font-semibold">Login</Link> before reserving to apply a <span className="font-bold">10% Gold Member discount</span> on your stay.
                </p>
              </div>
            </div>
          )}

          {session && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-500">Gold Account Active</h4>
                <p className="text-[11px] text-muted-foreground font-light leading-relaxed">
                  Welcome back, <span className="font-semibold text-foreground">{session.user.name}</span>. A luxury discount rate of <span className="font-bold">10% Off</span> has been applied to this stay request automatically.
                </p>
              </div>
            </div>
          )}

          {/* Form */}
          <div className="bg-card border border-border/40 rounded-xl p-6 md:p-8 space-y-6 text-card-foreground shadow-sm">
            <h2 className="font-display text-xl md:text-2xl font-light text-foreground border-b border-border/20 pb-3 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              1. Guest Particulars
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <span className="block font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">Guest Name</span>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full bg-background border border-border/50 rounded p-2.5 outline-none focus:border-primary transition-colors"
                  placeholder="First & Last Name"
                />
              </div>
              <div className="space-y-1">
                <span className="block font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">Email Address</span>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full bg-background border border-border/50 rounded p-2.5 outline-none focus:border-primary transition-colors"
                  placeholder="guest@example.com"
                />
              </div>
              <div className="space-y-1">
                <span className="block font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">Phone Number</span>
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full bg-background border border-border/50 rounded p-2.5 outline-none focus:border-primary transition-colors"
                  placeholder="+91 98765-43210"
                />
              </div>
              <div className="space-y-1">
                <span className="block font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">Special Requests</span>
                <input
                  type="text"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full bg-background border border-border/50 rounded p-2.5 outline-none focus:border-primary transition-colors"
                  placeholder="Dietary needs, bed preference"
                />
              </div>
            </div>
          </div>

          <div className="bg-card border border-border/40 rounded-xl p-6 md:p-8 space-y-6 text-card-foreground shadow-sm">
            <h2 className="font-display text-xl md:text-2xl font-light text-foreground border-b border-border/20 pb-3 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              2. Secure Payment Gateway
            </h2>
            <p className="text-xs text-muted-foreground font-light leading-relaxed">
              We process secure card, UPI, and netbanking transactions through Razorpay. Selecting checkout below verifies availability and loads the safe overlay window.
            </p>
            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/95 disabled:bg-primary/50 text-primary-foreground text-xs uppercase tracking-widest font-semibold py-4 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-primary/10 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing Reservation Checkout...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Pay ₹{total.toLocaleString()} with Razorpay
                </>
              )}
            </button>
          </div>
        </div>

        {/* Invoice Reservation Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border/40 rounded-xl p-6 space-y-6 text-card-foreground shadow-lg sticky top-28">
            <h3 className="font-display text-lg font-light text-foreground border-b border-border/30 pb-3 uppercase tracking-wider">
              Stay Invoice
            </h3>
            <div className="space-y-3 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span className="font-semibold text-foreground">Suite Reference</span>
                <span className="truncate max-w-[150px] capitalize">{roomId.replace(/-/g, " ")}</span>
              </div>
              <div className="flex justify-between">
                <span>Check-In</span>
                <span>{checkIn}</span>
              </div>
              <div className="flex justify-between">
                <span>Check-Out</span>
                <span>{checkOut}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Stay</span>
                <span>{days} nights</span>
              </div>
              <div className="flex justify-between">
                <span>Total Guests</span>
                <span>{adults} Adults {children > 0 && `, ${children} Children`}</span>
              </div>

              <div className="border-t border-border/30 pt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Room Rate ({days} Nights)</span>
                  <span>₹{baseRate.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-500 font-semibold">
                    <span>10% Member Discount</span>
                    <span>- ₹{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Luxury Tax (18%)</span>
                  <span>₹{gst.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-foreground border-t border-border/30 pt-3">
                  <span>Payable Total</span>
                  <span>₹{total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </SectionWrapper>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex flex-col items-center justify-center bg-muted/30 text-muted-foreground font-sans">
          <p className="text-xs uppercase tracking-widest animate-pulse">Loading Reservation Desk...</p>
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}
