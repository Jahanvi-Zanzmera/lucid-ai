/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ArtistApplication {
    id: string;
    userId?: string; // Optional for guest applications
    sessionId?: string; // For guest applications
    email?: string; // For guest applications
    status: "draft" | "submitted" | "under_review" | "approved" | "rejected";
    currentStep: "basic_info" | "submitted";
    basicInfo?: {
        fullName: string;
        email: string;
        username: string;
        phone?: string;
        location: string;
        bio: string;
        website?: string;
        socialLinks?: {
            instagram?: string;
            twitter?: string;
            facebook?: string;
            youtube?: string;
            tiktok?: string;
        };
    };
    adminNotes?: string;
    reviewedBy?: string;
    reviewedAt?: string;
    submittedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface QuestionnaireQuestion {
    id: string;
    question: string;
    description?: string;
    type: "text" | "multiple_choice" | "rating" | "boolean";
    category: string;
    options?: Array<{
        id: string;
        text: string;
        value: string;
    }>;
    required: boolean;
    order: number;
    isActive: boolean;
}

export interface QuestionnaireTemplate {
    id: string;
    name: string;
    description?: string;
    version: string;
    questions: QuestionnaireQuestion[];
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Artwork {
    id: string;
    title: string;
    description: string;
    status: 'draft' | 'published' | 'archived';
    projectId?: string;
    assets: Array<{
        type?: 'image' | 'video';
        key: string;
        url?: string;
        mimeType?: string;
        width?: number;
        height?: number;
        durationSeconds?: number;
        thumbnailUrl?: string;
        sizeBytes?: number;
        checksum?: string;
        originalFilename?: string;
        watermarkedKey?: string;
        watermarkedUrl?: string;
        metadata?: Record<string, any>;
    }>;
    primaryAssetIndex?: number;
    tags: string[];
    category: string;
    price?: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateProjectRequest {
    title: string;
    description?: string;
    categories: string[];
    tags?: string[];
    status: 'draft' | 'published' | 'archived';
}

export interface Project {
    id: string;
    title: string;
    description?: string;
    categories: string[];
    tags: string[];
    artworkIds?: string[];
    coverArtworkId?: string;
    status: 'draft' | 'published' | 'archived';
    coverImage?: {
        key: string;
        url: string;
        mimeType: string;
        width?: number;
        height?: number;
        sizeBytes: number;
        originalFilename: string;
    };
    createdAt: string;
    updatedAt: string;
}