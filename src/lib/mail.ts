import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Base configuration options
const DEFAULT_FROM = "Mystic Mountain <reservations@mysticmountain.resort>";
const ADMIN_EMAIL = "admin@mysticmountain.com";

// Type definitions
interface BookingEmailParams {
  to: string;
  guestName: string;
  bookingId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  paymentId?: string;
  guestEmail?: string;
  guestPhone?: string;
}

// 8. Retry logic helper with exponential backoff
async function retryEmailSend<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 1) {
      throw error;
    }
    console.warn(`[Mail Queue Warning] Send failed, retrying in ${delay}ms... (${retries - 1} left)`);
    await new Promise((resolve) => setTimeout(resolve, delay));
    return retryEmailSend(fn, retries - 1, delay * 2);
  }
}

// 6. Responsive branded template wrapper
const getBrandedHtmlLayout = (title: string, bodyContent: string) => `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        body {
          font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
          background-color: #f7f5f2;
          color: #2b2b2b;
          margin: 0;
          padding: 0;
          -webkit-font-smoothing: antialiased;
        }
        .wrapper {
          width: 100%;
          background-color: #f7f5f2;
          padding: 40px 0;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          border: 1px solid #e5dfd5;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.03);
        }
        .header {
          background-color: #1a1a1a;
          padding: 40px 30px;
          text-align: center;
          border-bottom: 2px solid #C5A880;
        }
        .header h1 {
          color: #C5A880;
          font-size: 28px;
          font-weight: 300;
          letter-spacing: 4px;
          margin: 0 0 10px 0;
          text-transform: uppercase;
        }
        .header p {
          color: #999999;
          font-size: 11px;
          letter-spacing: 2px;
          margin: 0;
          text-transform: uppercase;
        }
        .content {
          padding: 40px 35px;
        }
        .greeting {
          font-size: 20px;
          font-weight: 300;
          margin-top: 0;
          margin-bottom: 20px;
          color: #1a1a1a;
        }
        .intro {
          font-size: 14px;
          line-height: 1.6;
          color: #666666;
          margin-bottom: 30px;
        }
        .details-card {
          background-color: #FAF8F5;
          border: 1px solid #eae2d5;
          border-radius: 8px;
          padding: 25px;
          margin-bottom: 35px;
        }
        .details-header {
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: #C5A880;
          margin-bottom: 15px;
          border-bottom: 1px solid #eae2d5;
          padding-bottom: 10px;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          font-size: 14px;
        }
        .detail-label {
          color: #888888;
          font-weight: 400;
        }
        .detail-value {
          color: #1a1a1a;
          font-weight: 600;
          text-align: right;
        }
        .divider {
          height: 1px;
          background-color: #eae2d5;
          margin: 20px 0;
        }
        .footer {
          background-color: #FAF8F5;
          padding: 30px;
          text-align: center;
          border-top: 1px solid #e5dfd5;
          font-size: 12px;
          color: #888888;
        }
        .footer p {
          margin: 5px 0;
          line-height: 1.5;
        }
        .footer a {
          color: #C5A880;
          text-decoration: none;
        }
        .button-container {
          text-align: center;
          margin-top: 30px;
        }
        .btn {
          background-color: #C5A880;
          color: #ffffff !important;
          padding: 12px 30px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          text-decoration: none;
          display: inline-block;
        }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="container">
          <div class="header">
            <h1>Mystic Mountain</h1>
            <p>Luxury Resort &amp; Wilderness Spa</p>
          </div>
          <div class="content">
            ${bodyContent}
          </div>
          <div class="footer">
            <p><strong>Mystic Mountain Resort &amp; Spa</strong></p>
            <p>Chalet Heights, Peak Road, Manali, Himachal Pradesh, India</p>
            <p>Concierge Desk: +91 1902 450000 | <a href="mailto:concierge@mysticmountain.resort">concierge@mysticmountain.resort</a></p>
            <p style="margin-top: 15px; font-size: 10px; color: #b5b5b5;">&copy; 2026 Mystic Mountain. All rights reserved.</p>
          </div>
        </div>
      </div>
    </body>
  </html>
`;

// Helper for currency formatting
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

// 7. Email abstraction wrapper
async function sendMail({ to, subject, html }: { to: string; subject: string; html: string }) {
  if (!resend) {
    console.log("-----------------------------------------");
    console.log(`[EMAIL BYPASS] Sandbox log sending email to: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log("-----------------------------------------");
    return { success: true, bypassed: true };
  }

  return retryEmailSend(async () => {
    const data = await resend.emails.send({
      from: DEFAULT_FROM,
      to: [to],
      subject,
      html,
    });
    if (data.error) {
      throw new Error(data.error.message);
    }
    return { success: true, id: data.data?.id };
  });
}

// 2. Booking confirmation receipt template
export async function sendBookingConfirmationEmail(params: BookingEmailParams) {
  const formattedPrice = formatCurrency(params.totalPrice);
  const bodyContent = `
    <h2 class="greeting">Dear ${params.guestName},</h2>
    <p class="intro">
      Your reservation at Mystic Mountain has been successfully confirmed. We are preparing our finest services to make your mountain escape an unforgettable experience.
    </p>
    
    <div class="details-card">
      <div class="details-header">Reservation Receipt</div>
      
      <div class="detail-row">
        <span class="detail-label">Booking Reference</span>
        <span class="detail-value">#MM-${params.bookingId.substring(0, 8).toUpperCase()}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Suite Type</span>
        <span class="detail-value">${params.roomName}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Check-In Date</span>
        <span class="detail-value">${params.checkIn}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Check-Out Date</span>
        <span class="detail-value">${params.checkOut}</span>
      </div>
      
      <div class="divider"></div>
      
      <div class="detail-row">
        <span class="detail-label">Transaction ID</span>
        <span class="detail-value">${params.paymentId || "Captured Mock"}</span>
      </div>
      
      <div class="detail-row" style="font-size: 16px; margin-top: 15px;">
        <span class="detail-label" style="color: #1a1a1a; font-weight: 600;">Total Amount Paid</span>
        <span class="detail-value" style="color: #C5A880; font-weight: 700;">${formattedPrice}</span>
      </div>
    </div>
    
    <p class="intro" style="font-size: 13px;">
      Please present this email or your Booking Reference upon arrival. Check-in time is 2:00 PM and check-out is 11:00 AM.
    </p>
    
    <div class="button-container">
      <a href="${process.env.NEXTAUTH_URL || "https://mysticmountain.resort"}/my-bookings" class="btn" style="color: #ffffff;">View Reservation</a>
    </div>
  `;

  const html = getBrandedHtmlLayout(`Reservation Confirmed - Mystic Mountain`, bodyContent);
  return sendMail({
    to: params.to,
    subject: `Reservation Confirmed - #MM-${params.bookingId.substring(0, 8).toUpperCase()}`,
    html,
  });
}

// 3. Booking cancellation receipt template
export async function sendBookingCancellationEmail(params: BookingEmailParams) {
  const bodyContent = `
    <h2 class="greeting">Dear ${params.guestName},</h2>
    <p class="intro">
      We are writing to confirm that your reservation at Mystic Mountain has been successfully cancelled. We regret that you will not be staying with us this time.
    </p>
    
    <div class="details-card">
      <div class="details-header">Cancellation details</div>
      
      <div class="detail-row">
        <span class="detail-label">Booking Reference</span>
        <span class="detail-value">#MM-${params.bookingId.substring(0, 8).toUpperCase()}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Suite Type</span>
        <span class="detail-value">${params.roomName}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Scheduled Stay</span>
        <span class="detail-value">${params.checkIn} to ${params.checkOut}</span>
      </div>
      
      <div class="divider"></div>
      
      <div class="detail-row" style="font-size: 15px;">
        <span class="detail-label" style="color: #1a1a1a; font-weight: 600;">Refund Status</span>
        <span class="detail-value" style="color: #C5A880; font-weight: 700;">Initiated (3-5 business days)</span>
      </div>
    </div>
    
    <p class="intro" style="font-size: 13px;">
      If you did not request this cancellation, please immediately contact our 24/7 concierge desk.
    </p>
  `;

  const html = getBrandedHtmlLayout(`Reservation Cancelled - Mystic Mountain`, bodyContent);
  return sendMail({
    to: params.to,
    subject: `Reservation Cancelled - #MM-${params.bookingId.substring(0, 8).toUpperCase()}`,
    html,
  });
}

// 4. Payment success & failure receipt templates
export async function sendPaymentFailureEmail(params: BookingEmailParams) {
  const formattedPrice = formatCurrency(params.totalPrice);
  const bodyContent = `
    <h2 class="greeting">Dear ${params.guestName},</h2>
    <p class="intro">
      We noticed an issue processing your transaction for reservation reference #MM-${params.bookingId.substring(0, 8).toUpperCase()}. As a result, your booking remains pending.
    </p>
    
    <div class="details-card">
      <div class="details-header">Failed Transaction Details</div>
      
      <div class="detail-row">
        <span class="detail-label">Booking Reference</span>
        <span class="detail-value">#MM-${params.bookingId.substring(0, 8).toUpperCase()}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Suite Type</span>
        <span class="detail-value">${params.roomName}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Total Amount</span>
        <span class="detail-value">${formattedPrice}</span>
      </div>
      
      <div class="divider"></div>
      
      <div class="detail-row" style="font-size: 15px;">
        <span class="detail-label" style="color: #1a1a1a; font-weight: 600;">Payment Status</span>
        <span class="detail-value" style="color: #e11d48; font-weight: 700;">Declined / Failed</span>
      </div>
    </div>
    
    <p class="intro" style="font-size: 13px;">
      We will hold your selected suite layout for the next 30 minutes. Please visit your reservation portal to attempt the transaction again.
    </p>
    
    <div class="button-container">
      <a href="${process.env.NEXTAUTH_URL || "https://mysticmountain.resort"}/my-bookings" class="btn" style="color: #ffffff;">Retry Checkout</a>
    </div>
  `;

  const html = getBrandedHtmlLayout(`Payment Processing Failed - Mystic Mountain`, bodyContent);
  return sendMail({
    to: params.to,
    subject: `Payment Processing Failed - #MM-${params.bookingId.substring(0, 8).toUpperCase()}`,
    html,
  });
}

// 5. Admin booking notification alert template
export async function sendAdminBookingAlert(params: BookingEmailParams) {
  const formattedPrice = formatCurrency(params.totalPrice);
  const bodyContent = `
    <h2 class="greeting">Concierge Alert</h2>
    <p class="intro">
      A new reservation receipt has been confirmed on the guest booking portal.
    </p>
    
    <div class="details-card">
      <div class="details-header">Reservation Summary</div>
      
      <div class="detail-row">
        <span class="detail-label">Booking Reference</span>
        <span class="detail-value">#MM-${params.bookingId.substring(0, 8).toUpperCase()}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Guest Name</span>
        <span class="detail-value">${params.guestName}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Guest Contact</span>
        <span class="detail-value">${params.guestEmail || "N/A"} | ${params.guestPhone || "N/A"}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Suite Selected</span>
        <span class="detail-value">${params.roomName}</span>
      </div>
      
      <div class="detail-row">
        <span class="detail-label">Dates</span>
        <span class="detail-value">${params.checkIn} to ${params.checkOut}</span>
      </div>
      
      <div class="divider"></div>
      
      <div class="detail-row" style="font-size: 15px;">
        <span class="detail-label" style="color: #1a1a1a; font-weight: 600;">Total Revenue</span>
        <span class="detail-value" style="color: #C5A880; font-weight: 700;">${formattedPrice}</span>
      </div>
    </div>
  `;

  const html = getBrandedHtmlLayout(`Admin Alert: New Booking Verified`, bodyContent);
  return sendMail({
    to: ADMIN_EMAIL,
    subject: `[ADMIN ALERT] Confirmed Reservation #MM-${params.bookingId.substring(0, 8).toUpperCase()}`,
    html,
  });
}

// 9. Future-ready SMS notification structure abstraction
export class SMSService {
  static async sendSMS(to: string, message: string) {
    console.log(`[SMS Gateway Sandbox] Sending SMS to ${to}: ${message}`);
    return { success: true, provider: "twilio_sandbox" };
  }
}
