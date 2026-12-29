/* eslint-disable @typescript-eslint/no-unused-vars */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { paymentStorage } from '../utils/payment-storage';
import { CHECKOUT_PATHS } from '../utils/payment-constants';
import { getDashboardPath } from '../utils/order-helpers';
import type { DirectCheckoutIntentResponse } from '@/api/buyer/types';

interface UseDirectCheckoutDataProps {
    isDirectCheckout: boolean;
    currentUserRole?: string;
}

/**
 * Hook to load and manage direct checkout data from sessionStorage
 */
export const useDirectCheckoutData = ({
    isDirectCheckout,
    currentUserRole,
}: UseDirectCheckoutDataProps) => {
    const router = useRouter();
    const dashboardPath = getDashboardPath(currentUserRole);

    // Initialize state - if client-side, try to read immediately
    const [directCheckoutData, setDirectCheckoutData] = useState<DirectCheckoutIntentResponse | null>(() => {
        if (typeof window !== 'undefined' && isDirectCheckout) {
            const stored = sessionStorage.getItem('directCheckoutData');
            if (stored) {
                try {
                    return JSON.parse(stored) as DirectCheckoutIntentResponse;
                } catch (e) {
                    console.error("Failed to parse initial direct checkout data", e);
                    return null;
                }
            }
        }
        return null;
    });

    const [isLoadingDirectData, setIsLoadingDirectData] = useState<boolean>(() => {
        // If we have data, we aren't loading. If we don't and it is direct checkout, we are loading (or failed).
        // If not direct checkout, not loading.
        if (!isDirectCheckout) return false;
        if (typeof window !== 'undefined') {
            const stored = sessionStorage.getItem('directCheckoutData');
            return !stored;
        }
        return true;
    });

    useEffect(() => {
        if (!isDirectCheckout) {
            setIsLoadingDirectData(false);
            return;
        }

        const loadData = () => {
            const storedData = sessionStorage.getItem('directCheckoutData');

            if (!storedData) {
                console.error("No direct checkout data found in storage");
                toast.error("Checkout Error", {
                    description: "Unable to load checkout data. Please try purchasing again.",
                });
                paymentStorage.removeDirectCheckoutData();
                router.push(dashboardPath);
                setIsLoadingDirectData(false);
                return;
            }

            try {
                const data = JSON.parse(storedData) as DirectCheckoutIntentResponse;

                if (!data.clientSecret || !data.paymentIntentId) {
                    console.error("Direct checkout data missing required fields:", data);
                    toast.error("Invalid checkout data", {
                        description: "Checkout data is incomplete. Please try again.",
                    });
                    paymentStorage.removeDirectCheckoutData();
                    router.push(dashboardPath);
                    setIsLoadingDirectData(false);
                    return;
                }

                // Only update if the data has actually changed (compare paymentIntentId)
                setDirectCheckoutData(prevData => {
                    if (prevData?.paymentIntentId !== data.paymentIntentId) {
                        return data;
                    }
                    return prevData;
                });
                setIsLoadingDirectData(false);

            } catch (error) {
                console.error("Failed to parse direct checkout data:", error);
                toast.error("Checkout Error", {
                    description: "Failed to load checkout data. Please try again.",
                });
                paymentStorage.removeDirectCheckoutData();
                router.push(dashboardPath);
                setIsLoadingDirectData(false);
            }
        };

        // Load data initially
        loadData();

        // Poll for changes in sessionStorage (to detect updates from other parts of the app)
        const pollInterval = setInterval(() => {
            const currentStored = sessionStorage.getItem('directCheckoutData');
            if (currentStored) {
                try {
                    const newData = JSON.parse(currentStored) as DirectCheckoutIntentResponse;
                    // If paymentIntentId changed, reload data
                    setDirectCheckoutData(prevData => {
                        if (prevData?.paymentIntentId !== newData.paymentIntentId) {
                            return newData;
                        }
                        return prevData;
                    });
                } catch (e) {
                    console.error("Failed to parse during poll", e);
                }
            }
        }, 500); // Poll every 500ms

        return () => {
            clearInterval(pollInterval);
        };
    }, [isDirectCheckout, router, dashboardPath]);

    return {
        directCheckoutData,
        isLoadingDirectData,
        setDirectCheckoutData,
    };
};

