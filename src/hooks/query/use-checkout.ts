import { useMutation, useQueryClient } from "@tanstack/react-query";
import { checkoutApi } from "@/api/buyer";
import { getUserFriendlyErrorMessage } from "@/utils/error-handler";

export const useCreateCheckoutIntent = () => {
    return useMutation({
        mutationFn: async () => {
            // Clear any previous completed payment marker to allow new checkout
            if (typeof window !== 'undefined') {
                sessionStorage.removeItem('completedPayment');
            }

            const response = await checkoutApi.createIntent();
            if (!response.success || !response.data) {
                const errorMessage = getUserFriendlyErrorMessage(
                    new Error(response.message || "Failed to create checkout intent")
                );
                throw new Error(errorMessage);
            }
            return response.data;
        },
        // Don't show toast here - let the component handle it with better UX
    });
};

export const useConfirmPayment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (paymentIntentId: string) => {
            const response = await checkoutApi.confirmPayment({ paymentIntentId });
            if (!response.success || !response.data) {
                const errorMessage = getUserFriendlyErrorMessage(
                    new Error(response.message || "Failed to confirm payment")
                );
                throw new Error(errorMessage);
            }
            return response.data;
        },
        onSuccess: () => {
            // Invalidate cart query to refresh cart state (cart will be cleared on backend)
            queryClient.invalidateQueries({ queryKey: ["cart"] });
        },
        // Don't show toast here - let the confirmation page handle it
    });
};

