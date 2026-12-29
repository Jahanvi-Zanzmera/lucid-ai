import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/api/admin';
import type { User, UserFilters } from '@/api/admin';

export function useUsers(filters: UserFilters = {}) {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });

    const fetchUsers = useCallback(async (newFilters?: Partial<UserFilters>) => {
        setLoading(true);
        setError(null);

        try {
            const currentFilters = { ...filters, ...newFilters };
            const response = await adminApi.listUsers(currentFilters);

            if (response.success) {
                setUsers(response.data.items);
                setPagination({
                    page: response.data.page,
                    limit: response.data.limit,
                    total: response.data.total,
                    totalPages: response.data.totalPages,
                });
            } else {
                throw new Error(response.message || 'Failed to fetch users');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error fetching users:', err);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const refetch = () => {
        fetchUsers();
    };

    const updateFilters = (newFilters: Partial<UserFilters>) => {
        fetchUsers(newFilters);
    };

    return {
        users,
        loading,
        error,
        pagination,
        refetch,
        updateFilters,
    };
}

// Hook for user actions
export function useUserActions() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const performAction = async (action: () => Promise<unknown>) => {
        setLoading(true);
        setError(null);

        try {
            const result = await action();
            return result;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error performing user action:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const suspendUser = (userId: string) => performAction(() => adminApi.suspendArtist(userId));
    const activateUser = (userId: string) => performAction(() => adminApi.approveArtist(userId));
    const deleteUser = (userId: string) => performAction(() => adminApi.softDeleteUser(userId));
    const restoreUser = (userId: string) => performAction(() => adminApi.restoreUser(userId));
    const approveArtistAction = (userId: string) => performAction(() => adminApi.approveArtist(userId));

    return {
        loading,
        error,
        suspendUser,
        activateUser,
        deleteUser,
        restoreUser,
        approveArtist: approveArtistAction,
    };
}
