/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Converts Stripe error codes to user-friendly messages
 */
export const getStripeErrorMessage = (error: any): string => {
    if (!error) {
        return "An unexpected error occurred. Please try again.";
    }

    // Handle Stripe error objects
    if (error.type && error.message) {
        const errorType = error.type;
        const errorCode = error.code || error.decline_code;

        // Card errors
        if (errorType === "card_error") {
            switch (errorCode) {
                case "card_declined":
                    return "Your card was declined. Please try a different payment method or contact your bank.";
                case "insufficient_funds":
                    return "Your card has insufficient funds. Please try a different payment method.";
                case "expired_card":
                    return "Your card has expired. Please use a different card.";
                case "incorrect_cvc":
                    return "Your card's security code is incorrect. Please check and try again.";
                case "incorrect_number":
                    return "Your card number is incorrect. Please check and try again.";
                case "invalid_cvc":
                    return "Your card's security code is invalid. Please check and try again.";
                case "invalid_expiry_month":
                    return "Your card's expiration month is invalid. Please check and try again.";
                case "invalid_expiry_year":
                    return "Your card's expiration year is invalid. Please check and try again.";
                case "invalid_number":
                    return "Your card number is invalid. Please check and try again.";
                case "processing_error":
                    return "An error occurred while processing your card. Please try again.";
                case "generic_decline":
                    return "Your card was declined. Please try a different payment method or contact your bank.";
                default:
                    return error.message || "Your card was declined. Please try a different payment method.";
            }
        }

        // API errors
        if (errorType === "api_error") {
            return "A payment system error occurred. Please try again in a few moments.";
        }

        // Authentication errors
        if (errorType === "authentication_error") {
            return "Authentication failed. Please try again.";
        }

        // Invalid request errors
        if (errorType === "invalid_request_error") {
            return "Invalid payment request. Please check your payment details and try again.";
        }

        // Rate limit errors
        if (errorType === "rate_limit_error") {
            return "Too many requests. Please wait a moment and try again.";
        }

        // Fallback to error message
        return error.message || "Payment failed. Please try again.";
    }

    // Handle string errors
    if (typeof error === "string") {
        return error;
    }

    // Handle Error objects
    if (error instanceof Error) {
        return error.message;
    }

    // Handle error objects with message property
    if (error.message) {
        return error.message;
    }

    return "An unexpected error occurred. Please try again.";
};

