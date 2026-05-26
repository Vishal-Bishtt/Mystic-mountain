"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(4, "Subject must be at least 4 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    setLoading(true);
    // Mock API submission
    setTimeout(() => {
      setLoading(false);
      toast.success("Thank you for reaching out! A luxury concierge will contact you shortly.");
      reset();
    }, 1500);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 bg-card border border-border/40 p-6 md:p-8 rounded-xl shadow-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            Full Name
          </label>
          <input
            type="text"
            {...register("name")}
            className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors"
            placeholder="John Doe"
          />
          {errors.name && (
            <p className="text-[10px] text-rose-500 font-medium">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            Email Address
          </label>
          <input
            type="email"
            {...register("email")}
            className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors"
            placeholder="email@example.com"
          />
          {errors.email && (
            <p className="text-[10px] text-rose-500 font-medium">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
          Subject
        </label>
        <input
          type="text"
          {...register("subject")}
          className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors"
          placeholder="Reservation inquiry, spa details, etc."
        />
        {errors.subject && (
          <p className="text-[10px] text-rose-500 font-medium">{errors.subject.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
          Your Message
        </label>
        <textarea
          rows={5}
          {...register("message")}
          className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors resize-none"
          placeholder="How can we assist you during your stay?"
        />
        {errors.message && (
          <p className="text-[10px] text-rose-500 font-medium">{errors.message.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground text-xs uppercase tracking-widest font-semibold py-3.5 rounded flex items-center justify-center space-x-2 transition-colors mt-6 shadow-lg shadow-primary/10"
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Send className="h-3.5 w-3.5" />
        )}
        <span>Send Inquiry</span>
      </button>
    </form>
  );
}
export default ContactForm;
