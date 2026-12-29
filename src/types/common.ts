/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Common types used throughout the application
 */

/**
 * Generic API response type
 */
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
    items: T[];
    meta: PaginationMeta;
}

/**
 * Common filter parameters
 */
export interface FilterParams {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortDirection?: 'asc' | 'desc';
    search?: string;
    [key: string]: any;
}

/**
 * Common status types
 */
export type Status = 'idle' | 'loading' | 'succeeded' | 'failed';

/**
 * Base entity with common fields
 */
export interface BaseEntity {
    id: string;
    createdAt: string;
    updatedAt: string;
}

/**
 * User roles
 */
export enum UserRole {
    ADMIN = 'admin',
    ARTIST = 'artist',
    BUYER = 'buyer',
    GUEST = 'guest'
}

/**
 * Common error with additional metadata
 */
export interface AppError {
    message: string;
    code?: string;
    status?: number;
    details?: Record<string, any>;
}

/**
 * Theme options
 */
export type Theme = 'light' | 'dark' | 'system';

/**
 * Layout variants
 */
export type LayoutVariant = 'default' | 'authenticated';
