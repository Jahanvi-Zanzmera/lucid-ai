import { UseMutationOptions, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/api/common/types";

export type AppQueryOptions<TQueryFnData, TError = Error> = Omit<
    UseQueryOptions<TQueryFnData, TError, TQueryFnData, ReadonlyArray<unknown>>,
    "queryKey" | "queryFn"
> & {
    queryKey: ReadonlyArray<unknown>;
};

export type AppMutationOptions<TResult, TVariables, TError = Error> = Omit<
    UseMutationOptions<TResult, TError, TVariables, unknown>,
    "mutationFn"
>;

// Shared base types for advanced hooks
export type BaseResponse = unknown;
export type BaseMutationResponse<T extends BaseResponse> = ApiResponse<T>;
export type BaseQueryFilters = Record<string, unknown>;


