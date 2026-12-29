export interface SocialLinks {
    website?: string;
    twitter?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
    tiktok?: string;
    linkedin?: string;
    behance?: string;
    dribbble?: string;
    pinterest?: string;
}

export interface PayoutDetails {
    stripeAccountId?: string;
}

export interface UserProfile {
    id: string;
    email: string;
    username: string;
    fullName?: string;
    role: 'buyer' | 'artist' | 'admin';
    bio?: string;
    avtarUrl?: string; // Fixed: was avtarUrl (typo)
    featuredImageUrl?: string;
    location?: string;
    socialLinks?: SocialLinks;
    status: 'active' | 'suspended' | 'pending';
    payoutDetails?: PayoutDetails;
    isVerified: boolean;
    isDeleted?: boolean; // Added from API response
    availableForAssignment?: boolean; // Artist availability for assignment requests
    createdAt: string;
    updatedAt: string;
}

export interface UpdateProfileRequest {
    username?: string;
    bio?: string;
    location?: string;
    socialLinks?: SocialLinks;
}

export interface UpdateProfileResponse {
    success: boolean;
    message: string;
    data: UserProfile;
}

export interface ChangePasswordRequest {
    oldPassword: string;
    newPassword: string;
}

export interface ChangePasswordResponse {
    success: boolean;
    message: string;
    data: void;
}

export interface UploadAvatarRequest {
    avatar: File;
}

export interface UploadAvatarResponse {
    success: boolean;
    message: string;
    data: {
        avatarUrl: string; // Fixed: was avtarUrl (typo)
    };
}

export interface UploadFeaturedImageRequest {
    featuredImage: File;
}

export interface UploadFeaturedImageResponse {
    success: boolean;
    message: string;
    data: {
        featuredImageUrl: string;
    };
}

// Artist-specific interfaces
export interface ArtistSettings extends UpdateProfileRequest {
    portfolio?: string;
    specialties?: string[];
    commissionRates?: {
        custom?: number;
        commercial?: number;
        personal?: number;
    };
    availability?: 'available' | 'busy' | 'on-hiatus';
    notifications?: {
        newCommissionRequests: boolean;
        newMessages: boolean;
        payoutUpdates: boolean;
        systemUpdates: boolean;
    };
}

// Buyer-specific interfaces  
export interface BuyerSettings extends UpdateProfileRequest {
    purchaseHistory?: boolean;
    newsletterSubscribed?: boolean;
    notifications?: {
        newArtworks: boolean;
        newsletter: boolean;
        priceAlerts: boolean;
        systemUpdates: boolean;
    };
}