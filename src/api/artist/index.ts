/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiResponse } from "../common/types";
import { createApi } from "../common/api-factory";
import { ArtistApplication, Artwork, CreateProjectRequest, Project } from "./type";
import { CreateLicenseCustomizationRequestPayload, LicenseCustomizationFilters, LicenseCustomizationRequest } from "../admin/types";
import axios from "@/lib/axios";

const api = createApi("/artist");


// Artist Application API
export const artistApi = {

    // Update artist application (works for both authenticated and unauthenticated)
    updateArtistApplication: (data: {
        step: "basic_info";
        data: any;
        sessionId?: string;
        email?: string;
    }) => {
        // Use regular JSON request for basic_info
        return api.put<ArtistApplication>("/artist-application", data) as Promise<ApiResponse<ArtistApplication>>;
    },


    // Get artist artworks
    getArtworks: (params?: { status?: string; limit?: number; offset?: number; all?: boolean; q?: string; orientation?: string; page?: number; artistId?: string }) =>
        api.get<{ items: Artwork[]; total: number; page?: number; limit?: number; totalPages?: number }>("/artworks", params) as Promise<ApiResponse<{ items: Artwork[]; total: number; page?: number; limit?: number; totalPages?: number }>>,

    // Get projects (optionally for a specific artist when viewing their profile)
    getProjects: (params?: { status?: string; limit?: number; offset?: number; artistId?: string }) =>
        api.get<{ items: Project[]; total: number }>("/projects", params) as Promise<ApiResponse<{ items: Project[]; total: number }>>,

    // Create project
    createProject: (projectData: CreateProjectRequest, coverImageFile?: File, coverImageS3Key?: string) => {
        if (coverImageS3Key) {
            // Use JSON with S3 key (new method - direct S3 upload)
            return api.post<Project>("/projects", {
                ...projectData,
                coverImageS3Key
            }) as Promise<ApiResponse<Project>>;
        } else if (coverImageFile) {
            // Use FormData for file upload (legacy method)
            const formData = new FormData();
            formData.append('title', projectData.title);
            formData.append('description', projectData.description || '');
            formData.append('status', projectData.status);
            if (projectData.categories && projectData.categories.length > 0) {
                projectData.categories.forEach(category => {
                    formData.append('categories', category);
                });
            }
            if (projectData.tags && projectData.tags.length > 0) {
                projectData.tags.forEach(tag => {
                    formData.append('tags', tag);
                });
            }
            formData.append('file', coverImageFile); // Multer expects 'file' field for single upload
            return api.postFormData<Project>("/projects", formData) as Promise<ApiResponse<Project>>;
        } else {
            // Use regular JSON for non-file requests
            return api.post<Project>("/projects", projectData) as Promise<ApiResponse<Project>>;
        }
    },

    // Update project
    updateProject: (projectId: string, projectData: Partial<CreateProjectRequest>, coverImageFile?: File, coverImageS3Key?: string) => {
        if (coverImageS3Key) {
            // Use JSON with S3 key (new method - direct S3 upload)
            return api.patch<Project>(`/projects/${projectId}`, {
                ...projectData,
                coverImageS3Key
            }) as Promise<ApiResponse<Project>>;
        } else if (coverImageFile) {
            // Use FormData for file upload (legacy method)
            const formData = new FormData();
            if (projectData.title) formData.append('title', projectData.title);
            if (projectData.description !== undefined) formData.append('description', projectData.description || '');
            if (projectData.status) formData.append('status', projectData.status);
            if (projectData.categories && projectData.categories.length > 0) {
                projectData.categories.forEach(category => {
                    formData.append('categories', category);
                });
            }
            if (projectData.tags && projectData.tags.length > 0) {
                projectData.tags.forEach(tag => {
                    formData.append('tags', tag);
                });
            }
            formData.append('file', coverImageFile); // Multer expects 'file' field for single upload
            return api.patchFormData<Project>(`/projects/${projectId}`, formData) as Promise<ApiResponse<Project>>;
        } else {
            // Use regular JSON for non-file requests
            return api.patch<Project>(`/projects/${projectId}`, projectData) as Promise<ApiResponse<Project>>;
        }
    },

    // Delete project
    deleteProject: (projectId: string) =>
        api.delete<void>(`/projects/${projectId}`) as Promise<ApiResponse<void>>,

    // Archive project (and cascade archive artworks)
    archiveProject: (projectId: string) =>
        api.post<{ projectId: string; archivedArtworks: number }>(`/projects/${projectId}/archive`, {}) as Promise<ApiResponse<{ projectId: string; archivedArtworks: number }>>,

    // Unarchive project (and cascade unarchive artworks)
    unarchiveProject: (projectId: string) =>
        api.post<{ projectId: string; unarchivedArtworks: number }>(`/projects/${projectId}/unarchive`, {}) as Promise<ApiResponse<{ projectId: string; unarchivedArtworks: number }>>,

    // Update artist profile
    updateProfile: (formData: FormData) =>
        api.putFormData<any>("/profile", formData) as Promise<ApiResponse<any>>,

    // Create artwork
    createArtwork: (formData: FormData) =>
        api.post<any>("/artworks", formData) as Promise<ApiResponse<any>>,

    // Update artwork
    updateArtwork: (artworkId: string, formData: FormData) =>
        api.patch<any>(`/artworks/${artworkId}`, formData) as Promise<ApiResponse<any>>,

    // Update single asset in multi-asset artwork
    updateSingleAsset: (artworkId: string, assetIndex: number, formData: FormData) =>
        api.patch<any>(`/artworks/${artworkId}/assets/${assetIndex}`, formData) as Promise<ApiResponse<any>>,

    // Delete single asset in multi-asset artwork
    deleteSingleAsset: (artworkId: string, assetIndex: number) =>
        api.delete<void>(`/artworks/${artworkId}/assets/${assetIndex}`) as Promise<ApiResponse<void>>,

    // Update artwork status
    updateArtworkStatus: (artworkId: string, status: 'draft' | 'published' | 'archived' | 'flagged' | 'removed') =>
        api.patch<Artwork>(`/artworks/${artworkId}/status`, { status }) as Promise<ApiResponse<Artwork>>,

    // Delete artwork
    deleteArtwork: (artworkId: string) =>
        api.delete<void>(`/artworks/${artworkId}`) as Promise<ApiResponse<void>>,

    // Bulk delete artworks
    bulkDeleteArtworks: (artworkIds: string[]) =>
        api.post<{ deletedCount: number }>("/artworks/bulk-delete", { artworkIds }) as Promise<ApiResponse<{ deletedCount: number }>>,

    // License customization requests
    createLicenseCustomizationRequest: (payload: CreateLicenseCustomizationRequestPayload) =>
        api.post<LicenseCustomizationRequest>("/license-requests", payload) as Promise<ApiResponse<LicenseCustomizationRequest>>,

    listLicenseCustomizationRequests: (filters?: Partial<LicenseCustomizationFilters>) =>
        api.get<{ items: LicenseCustomizationRequest[]; page: number; limit: number; total: number; totalPages: number }>("/license-requests", filters) as Promise<ApiResponse<{ items: LicenseCustomizationRequest[]; page: number; limit: number; total: number; totalPages: number }>>,

    // Sales history
    getSalesHistory: (params?: { page?: number; limit?: number }) =>
        api.get<{ sales: any[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>("/sales/history", params) as Promise<ApiResponse<{ sales: any[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>>,

    // Download invoice
    downloadInvoice: async (orderId: string) => {
        try {
            const response = await axios.get(`/artist/orders/${orderId}/invoice`, {
                responseType: 'blob',
            });

            // Extract filename from Content-Disposition header or use default
            const contentDisposition = response.headers['content-disposition'];
            let filename = `invoice_${orderId}.pdf`;
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }

            // Create blob URL and trigger download
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error: unknown) {
            const axiosError = error as { response?: { data?: Blob | { message?: string } }; message?: string };
            if (axiosError.response?.data instanceof Blob) {
                try {
                    const text = await axiosError.response.data.text();
                    const errorData = JSON.parse(text) as { message?: string };
                    throw new Error(errorData.message || 'Failed to download invoice');
                } catch {
                    throw new Error('Failed to download invoice');
                }
            }
            const errorMessage =
                (axiosError.response?.data && typeof axiosError.response.data === 'object' && 'message' in axiosError.response.data
                    ? axiosError.response.data.message
                    : undefined) ||
                axiosError.message ||
                'Failed to download invoice';
            throw new Error(errorMessage);
        }
    },
};