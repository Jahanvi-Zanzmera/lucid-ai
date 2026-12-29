export const PAYMENT_STORAGE_KEYS = {
    COMPLETED_PAYMENT: 'completedPayment',
    DIRECT_CHECKOUT_DATA: 'directCheckoutData',
    PAYMENT_CONFIRMATION: 'paymentConfirmation',
} as const;

export const PAYMENT_TIMEOUTS = {
    COMPLETED_PAYMENT_EXPIRY: 5 * 60 * 1000, // 5 minutes
    PROCESSING_DELAY: 3000, // 3 seconds
} as const;

export const CHECKOUT_PATHS = {
    CONFIRMATION: '/checkout/confirmation',
    CHECKOUT: '/checkout',
    CART: '/cart',
} as const;

