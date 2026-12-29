import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { orderApi } from "@/api/buyer";
import { OrderHistoryResponse } from "@/api/buyer/types";

export const useOrderHistory = (
    page: number = 1, 
    limit: number = 20,
    options?: Omit<UseQueryOptions<OrderHistoryResponse, Error>, 'queryKey' | 'queryFn'>
) => {
    return useQuery({
        queryKey: ["orderHistory", page, limit],
        queryFn: async () => {
            const response = await orderApi.getHistory({ page, limit });
            if (!response.success || !response.data) {
                throw new Error(response.message || "Failed to fetch order history");
            }
            return response.data;
        },
        ...options,
    });
};

