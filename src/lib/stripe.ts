import { loadStripe, Stripe } from "@stripe/stripe-js";

let stripePromise: Promise<Stripe | null> | null = null;
let stripeKeyCache: string | null = null;

/**
 * Fetches the Stripe public key from the server API
 * This keeps the key secure on the server side
 */
async function fetchStripePublicKey(): Promise<string> {
    if (stripeKeyCache) {
        return stripeKeyCache;
    }

    try {
        const response = await fetch('/api/stripe/public-key');
        if (!response.ok) {
            throw new Error('Failed to fetch Stripe public key');
        }
        const data = await response.json();
        if (!data.publicKey || typeof data.publicKey !== 'string') {
            throw new Error('Invalid Stripe public key received from server');
        }
        const publicKey: string = data.publicKey;
        stripeKeyCache = publicKey;
        return publicKey;
    } catch (error) {
        console.error('Error fetching Stripe public key:', error);
        throw new Error('Failed to initialize Stripe. Please try again.');
    }
}

/**
 * Gets or initializes the Stripe instance
 * The public key is fetched from the server API to keep it secure
 */
export const getStripe = async (): Promise<Stripe | null> => {
    if (!stripePromise) {
        stripePromise = (async () => {
            const stripeKey = await fetchStripePublicKey();
            return loadStripe(stripeKey);
        })();
    }
    return stripePromise;
};

