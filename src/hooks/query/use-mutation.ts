/* eslint-disable @typescript-eslint/no-unused-vars */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "@/lib/axios";
import { AxiosError } from "axios";
import { get } from "lodash";
import { ApiResponse } from "@/api/common/types";
import { handleApiError } from "@/api/common/errors";
import { AppMutationOptions, BaseMutationResponse, BaseResponse } from "./type";

export function useAppMutation<TResult, TVariables>(
    mutationFn: (variables: TVariables) => Promise<TResult>,
    options?: AppMutationOptions<TResult, TVariables>,
) {
    return useMutation<TResult, Error, TVariables>({ mutationFn, ...options });
}

export interface MutationMeta {
    ERROR_SOURCE?: string;
    SUCCESS_MESSAGE?: string;
    ERROR_MESSAGE?: string;
}

interface BaseMutationOptions<T extends BaseResponse> {
    path: string;
    resourceType: string;
    invalidateQueries?: string[];
    onSuccess?: (data: BaseMutationResponse<T>) => void;
    onError?: (error: Error | AxiosError) => void;
    meta?: MutationMeta;
}

interface CreateMutationOptions<T extends BaseResponse, V> extends BaseMutationOptions<T> {
    optimisticUpdate?: (oldData: T[], newItem: V) => T[];
}

interface UpdateMutationOptions<T extends BaseResponse, V extends { id: string | number }>
    extends BaseMutationOptions<T> {
    optimisticUpdate?: (oldData: T[], updatedItem: V) => T[];
}

interface DeleteMutationOptions<T extends BaseResponse, V> extends BaseMutationOptions<T> {
    optimisticUpdate?: (oldData: T[], deletedItemId: V) => T[];
}

interface MutationResult<T extends BaseResponse, V> {
    mutate: (variables: V) => Promise<BaseMutationResponse<T>>;
    isLoading: boolean;
    isError: boolean;
    error: Error | AxiosError | null;
    data: BaseMutationResponse<T> | null;
    reset: () => void;
    isSuccess: boolean;
}

export function useMutationFactory<T extends BaseResponse, V>(
    mutationType: "create" | "update" | "delete",
    options:
        | CreateMutationOptions<T, V>
        | UpdateMutationOptions<T, V & { id: string | number }>
        | DeleteMutationOptions<T, V>,
): MutationResult<T, V> {
    const queryClient = useQueryClient();

    const { path, resourceType, invalidateQueries = [], onSuccess, onError, meta } = options;

    const mutationFn = (variables: V): Promise<BaseMutationResponse<T>> => {
        switch (mutationType) {
            case "create":
                return axios.post<ApiResponse<T>>(path, variables).then((r) => r.data);
            case "update":
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                return axios.patch<ApiResponse<T>>(`${path}/${(variables as any).id}`, variables).then((r) => r.data);
            case "delete":
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                return axios.delete<ApiResponse<T>>(`${path}/${(variables as any).id}`).then((r) => r.data);
            default:
                throw new Error(`Invalid mutation type: ${mutationType}`);
        }
    };

    const mutation = useMutation<BaseMutationResponse<T>, Error, V>({
        mutationFn,
        onSuccess: (data) => {
            invalidateQueries.forEach((query) => {
                queryClient.invalidateQueries({ queryKey: [query] });
            });
            queryClient.invalidateQueries({ queryKey: [resourceType] });
            if (onSuccess) onSuccess(data);
        },
        onError: (error) => {
            const msg = meta?.ERROR_MESSAGE || get(error, "response.data.message", error?.message);
            try {
                handleApiError(error);
            } catch (e) {
                // Swallow; consumers can also use returned error state. msg computed above is available if needed.
            }
            if (onError) onError(error);
        },
    });

    return {
        mutate: mutation.mutateAsync,
        isLoading: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        data: mutation.data || null,
        reset: mutation.reset,
        isSuccess: mutation.isSuccess,
    };
}

export function useCreateMutation<T extends BaseResponse, V>(options: CreateMutationOptions<T, V>): MutationResult<T, V> {
    return useMutationFactory<T, V>("create", options);
}

export function useUpdateMutation<T extends BaseResponse, V extends { id: string | number }>(
    options: UpdateMutationOptions<T, V>,
): MutationResult<T, V> {
    return useMutationFactory<T, V>("update", options);
}

export function useDeleteMutation<T extends BaseResponse, V extends { id: string | number }>(
    options: DeleteMutationOptions<T, V>,
): MutationResult<T, V> {
    return useMutationFactory<T, V>("delete", options);
}


