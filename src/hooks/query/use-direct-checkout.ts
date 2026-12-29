import { useMutation } from "@tanstack/react-query";
import { checkoutApi } from "@/api/buyer";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export const useCreateDirectCheckoutIntent = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: async (payload: { artworkId: string; licenseIds?: string[]; selectedAssetIndex?: number }) => {
            const response = await checkoutApi.createDirectIntent(payload);
            if (!response.success || !response.data) {
                throw new Error(response.message || "Failed to create checkout intent");
            }
            return response.data;
        },
        onSuccess: (data) => {
            // Validate that we have the required data before storing
            if (!data.clientSecret || !data.paymentIntentId) {
                console.error("Invalid checkout response:", data);
                toast.error("Invalid Response", {
                    description: "Invalid checkout response. Please try again.",
                });
                return;
            }

            console.log("✅ Direct checkout API response:", data);
            console.log("📦 Licenses in response:", data.licenses);

            // Store in sessionStorage for checkout page to retrieve
            try {
                // Clear any previous completed payment marker to allow new checkout
                sessionStorage.removeItem('completedPayment');

                const dataString = JSON.stringify(data);
                sessionStorage.setItem('directCheckoutData', dataString);

                // Verify it was stored correctly
                const verify = sessionStorage.getItem('directCheckoutData');
                if (!verify || verify !== dataString) {
                    console.error("Failed to verify sessionStorage write");
                    toast.error("Storage Error", {
                        description: "Failed to save checkout data. Please try again.",
                    });
                    return;
                }

                console.log("✅ Direct checkout data stored in sessionStorage");
                console.log("🔍 Stored data verification:", JSON.parse(verify));
                // Navigate to checkout page
                router.push('/checkout?direct=true');
            } catch (error) {
                console.error("Failed to store checkout data:", error);
                toast.error("Checkout Initialization Failed", {
                    description: "Failed to initialize checkout. Please try again.",
                });
            }
        },
        onError: (error: Error) => {
            toast.error("Checkout Initialization Failed", {
                description: error.message || "Failed to initialize checkout. Please try again.",
            });
        },
    });
};

