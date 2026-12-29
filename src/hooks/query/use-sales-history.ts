/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { artistApi } from "@/api/artist";

interface SalesHistoryResponse {
    sales: any[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export const useSalesHistory = (
    page: number = 1, 
    limit: number = 20,
    options?: Omit<UseQueryOptions<SalesHistoryResponse, Error>, 'queryKey' | 'queryFn'>
) => {
    return useQuery({
        queryKey: ["salesHistory", page, limit],
        queryFn: async () => {
            const response = await artistApi.getSalesHistory({ page, limit });
            if (!response.success || !response.data) {
                throw new Error(response.message || "Failed to fetch sales history");
            }
            return response.data;
        },
        ...options,
    });
};

