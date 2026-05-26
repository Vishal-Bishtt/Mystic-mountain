/**
 * Mocks and stubs for third-party integrations (Resend, Razorpay, MongoDB)
 * to facilitate localized integration and unit testing.
 */

export const mockResendInstance = {
  emails: {
    send: async (payload: { to: string; subject: string; html: string }) => {
      return {
        data: { id: `mock_email_${Math.random().toString(36).substring(7)}` },
        error: null,
      };
    },
  },
};

export const mockRazorpayInstance = {
  orders: {
    create: async (options: { amount: number; currency: string; receipt: string }) => {
      return {
        id: `order_mock_${Math.random().toString(36).substring(7)}`,
        entity: "order",
        amount: options.amount,
        amount_paid: 0,
        amount_due: options.amount,
        currency: options.currency,
        receipt: options.receipt,
        status: "created",
        attempts: 0,
        notes: [],
        created_at: Math.floor(Date.now() / 1000),
      };
    },
  },
  payments: {
    fetch: async (paymentId: string) => {
      return {
        id: paymentId,
        entity: "payment",
        amount: 2400000, // in paise
        currency: "INR",
        status: "captured",
        order_id: "order_mock_123",
        invoice_id: null,
        international: false,
        method: "card",
        amount_refunded: 0,
        refund_status: null,
        captured: true,
        description: "Mystic Mountain Booking Payment",
        card_id: "card_mock_123",
        bank: null,
        wallet: null,
        vpa: null,
        email: "guest@example.com",
        contact: "+919999999999",
      };
    },
  },
};
