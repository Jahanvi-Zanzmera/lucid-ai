import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cartApi } from "@/api/buyer";
import type { Cart, AddCartItemRequest, UpdateCartItemRequest } from "@/api/buyer";

export const CART_QUERY_KEY = ["cart"];

export const useCartQuery = (enabled = true) => {
    return useQuery<Cart | null>({
        queryKey: CART_QUERY_KEY,
        queryFn: async () => {
            const response = await cartApi.getCart();
            return response.data ?? null;
        },
        enabled,
        staleTime: 0, // Always fetch fresh data
        refetchOnMount: 'always', // Always refetch when component mounts
        refetchOnWindowFocus: true, // Refetch when window regains focus
    });
};

const useInvalidateCart = () => {
    const queryClient = useQueryClient();
    return () => queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
};

export const useAddCartItem = () => {
    const invalidate = useInvalidateCart();
    return useMutation({
        mutationFn: async (payload: AddCartItemRequest) => {
            const response = await cartApi.addItem(payload);
            return response.data;
        },
        onSuccess: () => {
            invalidate();
        },
    });
};

export const useUpdateCartItem = () => {
    const invalidate = useInvalidateCart();
    return useMutation({
        mutationFn: async ({ itemId, payload }: { itemId: string; payload: UpdateCartItemRequest }) => {
            const response = await cartApi.updateItem(itemId, payload);
            return response.data;
        },
        onSuccess: () => {
            invalidate();
        },
    });
};

export const useRemoveCartItem = () => {
    const invalidate = useInvalidateCart();
    return useMutation({
        mutationFn: async (itemId: string) => {
            const response = await cartApi.removeItem(itemId);
            return response.data;
        },
        onSuccess: () => {
            invalidate();
        },
    });
};

export const useClearCart = () => {
    const invalidate = useInvalidateCart();
    return useMutation({
        mutationFn: async () => {
            const response = await cartApi.clearCart();
            return response.data;
        },
        onSuccess: () => {
            invalidate();
        },
    });
};


