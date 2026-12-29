/* eslint-disable @typescript-eslint/no-explicit-any */
// Base API Response
export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data: T;
}


// Pagination
export interface PaginationParams {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
    items: T[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    stats?: {
        total: number;
        [key: string]: number;
    };
}

// User Types
export interface User {
    id: string;
    username: string;
    email: string;
    role: 'buyer' | 'artist' | 'admin';
    status: 'active' | 'suspended' | 'pending';
    isVerified: boolean;
    isDeleted: boolean;
    termsAccepted?: boolean;
    createdAt: string;
    updatedAt: string;
    bio?: string;
    avtarUrl?: string;
    featuredImageUrl?: string;
    lastLogin?: string;
}

export interface UserFilters extends PaginationParams {
    q?: string;
    role?: 'buyer' | 'artist' | 'admin';
    status?: 'active' | 'suspended' | 'pending';
    isVerified?: boolean;
    isDeleted?: boolean;
}

// Artwork Types
export interface ArtworkAsset {
    type: 'image' | 'video';
    key: string;
    url: string;
    mimeType: string;
    width?: number;
    height?: number;
    durationSeconds?: number;
    thumbnailUrl?: string;
    sizeBytes: number;
    checksum?: string;
    originalFilename: string;
    watermarkedKey?: string;
    watermarkedUrl?: string;
}

export interface ArtworkLicense {
    id: string;
    name?: string;
    licenseType: string; // Flexible: allows any license type
    currency: string;
    price: number;
    isPerpetual?: boolean;
    validUntil?: string;
    maxCopies?: number;
    usageRights?: string[];
    restrictions?: string[];
    status: 'active' | 'revoked' | 'refunded' | 'expired';
}

export interface Artwork {
    id: string;
    title: string;
    description: string;
    status: 'draft' | 'published' | 'rejected' | 'pending' | 'flagged' | 'removed' | 'archived';
    orientation: 'landscape' | 'portrait' | 'square' | 'panorama';
    artistId: string;
    artist?: {
        id: string;
        username: string;
        email: string;
        bio?: string;
        avtarUrl?: string;
        location?: string;
        status: 'active' | 'suspended' | 'pending';
        isVerified: boolean;
        createdAt: string;
    };
    assets: ArtworkAsset[];
    primaryAssetIndex: number;
    totalAssets?: number; // Helper field: count of assets
    hasMultipleAssets?: boolean; // Helper field: boolean for multiple assets
    tags: string[];
    categories: string[];
    category?: string; // Legacy field
    style: string[];
    mood: string[];
    license?: ArtworkLicense[]; // Array of license objects
    allowPrint: boolean;
    minPrintPrice?: number;
    viewsCount: number;
    savesCount: number;
    projectId?: string;
    price?: number;
    isInLightbox?: boolean; // Indicates if artwork is in user's lightbox
    createdAt: string;
    updatedAt: string;
}

export interface ArtworkFilters extends PaginationParams {
    q?: string;
    status?: 'draft' | 'published' | 'rejected' | 'pending';
    artistId?: string;
    artistSearch?: string;
    orientation?: string;
    categories?: string;
    style?: string;
    mood?: string;
    license?: string;
    sortBy?: string;
    mediaType?: string;
    model?: string;
    userId?: string;
}

// Report Types
export interface Report {
    id: string;
    reason: string;
    description: string;
    status: 'pending' | 'resolved' | 'dismissed';
    reporterId: string;
    reporter?: {
        id: string;
        username: string;
        email: string;
        role: string;
    };
    artworkId: string;
    artwork?: {
        id: string;
        title: string;
        artistId: string;
        artist?: {
            id: string;
            username: string;
            email: string;
            role: string;
        };
    };
    createdAt: string;
    updatedAt: string;
}

export interface ReportFilters extends PaginationParams {
    status?: 'pending' | 'resolved' | 'dismissed';
    reason?: string;
    reporterId?: string;
    artworkId?: string;
}

// Questionnaire Question Types
export interface QuestionnaireQuestion {
    id: string;
    question: string;
    description: string;
    type: 'text' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'file';
    category: string;
    options: string[];
    required: boolean;
    order: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateQuestionnaireQuestionRequest {
    question: string;
    description?: string;
    type: 'text' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'file';
    category: string;
    options?: string[];
    required?: boolean;
    order?: number;
}

export interface UpdateQuestionnaireQuestionRequest extends Partial<CreateQuestionnaireQuestionRequest> {
    isActive?: boolean;
}

// Questionnaire Template Types
export interface QuestionnaireTemplate {
    id: string;
    name: string;
    description: string;
    questions: string[]; // Array of question IDs
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateQuestionnaireTemplateRequest {
    name: string;
    description?: string;
    questions: string[]; // Array of question IDs
}

export interface UpdateQuestionnaireTemplateRequest extends Partial<CreateQuestionnaireTemplateRequest> {
    isActive?: boolean;
}

// User Actions
export interface UserActionRequest {
    userId: string;
}

export interface UserActionResponse {
    success: boolean;
    message: string;
    data: User;
}

// Dashboard Stats
export interface DashboardStats {
    totalUsers: number;
    totalArtists: number;
    totalBuyers: number;
    pendingApplications: number;
    totalArtworks: number;
    totalReports: number;
    activeUsers: number;
    suspendedUsers: number;
    totalRevenue: number;
    recentActivity: number;
}

// Recent Activity
export interface RecentActivity {
    id: string;
    type: 'application' | 'purchase' | 'upload' | 'approval' | 'report' | 'suspension' | 'user_registration' | 'artwork_upload' | 'artwork_reported' | 'artist_application';
    title: string;
    description: string;
    user?: {
        id: string;
        username?: string;
        email: string;
        role?: string;
    };
    artwork?: {
        id: string;
        title: string;
        status?: string;
    };
    reason?: string;
    status: 'pending' | 'completed' | 'approved' | 'rejected';
    timestamp: string;
    createdAt: string;
}

// Analytics Types
export interface AnalyticsOverview {
    totalUsers: number;
    totalArtists: number;
    totalBuyers: number;
    totalArtworks: number;
    publishedArtworks: number;
    totalReports: number;
}

export interface UserGrowthData {
    _id: {
        year: number;
        month: number;
        day: number;
    };
    count: number;
    artists: number;
    buyers: number;
}

export interface ArtworkPerformanceData {
    _id: {
        year: number;
        month: number;
        day: number;
    };
    count: number;
    published: number;
    totalViews: number;
    totalSaves: number;
}

export interface TopArtwork {
    id: string;
    title: string;
    viewsCount: number;
    savesCount: number;
    artist: {
        id: string;
        username: string;
        email: string;
    } | null;
    createdAt: string;
}

export interface TopArtist {
    artistId: string;
    username: string;
    email: string;
    artworkCount: number;
    totalViews: number;
    totalSaves: number;
}

export interface EngagementStats {
    artwork: {
        totalViews: number;
        totalSaves: number;
        avgViews: number;
        avgSaves: number;
    };
    lightbox: {
        totalFavorites: number;
        uniqueUsers: number;
    };
    cart: {
        totalCartItems: number;
        uniqueUsers: number;
    };
}

export interface CategoryAnalytics {
    _id: string;
    count: number;
    totalViews: number;
    totalSaves: number;
}

export interface ReportAnalytics {
    total: number;
    byStatus: Record<string, number>;
}

export interface AnalyticsData {
    overview: AnalyticsOverview;
    userGrowth: UserGrowthData[];
    artworkPerformance: ArtworkPerformanceData[];
    topArtworks: TopArtwork[];
    topArtists: TopArtist[];
    engagement: EngagementStats;
    categoryAnalytics: CategoryAnalytics[];
    reportAnalytics: ReportAnalytics;
}

// License Configuration Types
export interface LicenseConfig {
    id: string;
    licenseType: string; // Flexible: allows any license type
    price: number;
    currency: string;
    status: 'active' | 'revoked' | 'refunded' | 'expired';
    receiptUrl?: string;
    validFrom: string;
    validUntil?: string; // Deprecated for configs - use durationYears instead
    durationYears?: number; // Duration in years (for license configurations)
    isPerpetual: boolean;
    autoRenew: boolean;
    usageRights: ('print' | 'digital' | 'web' | 'social_media' | 'advertising' | 'merchandise' | 'broadcast' | 'unlimited')[];
    restrictions: ('no_resale' | 'attribution_required' | 'no_modification' | 'no_commercial' | 'territory_restricted' | 'time_limited')[];
    maxCopies?: number;
    maxPrintSize?: string;
    territory?: string[];
    distributionChannels?: string[];
    attributionRequired: boolean;
    attributionText?: string;
    commercialUseAllowed: boolean;
    resaleAllowed: boolean;
    modificationAllowed: boolean;
    createdBy: {
        id: string;
        username: string;
        email: string;
    };
    isReusable: boolean;
    name: string;
    description?: string;
    createdAt: string;
    updatedAt: string;
}

export interface LicenseConfigFilters extends PaginationParams {
    q?: string;
    status?: 'active' | 'revoked' | 'refunded' | 'expired';
    licenseType?: string; // Flexible: allows any license type
    isReusable?: boolean;
}

export interface CreateLicenseConfigRequest {
    licenseType: string; // Flexible: allows any license type
    price: number;
    currency: string;
    name: string;
    description?: string;
    durationYears?: number; // Duration in years (for license configurations)
    validUntil?: string; // Deprecated for configs - use durationYears instead
    isPerpetual?: boolean;
    autoRenew?: boolean;
    usageRights?: ('print' | 'digital' | 'web' | 'social_media' | 'advertising' | 'merchandise' | 'broadcast' | 'unlimited')[];
    restrictions?: ('no_resale' | 'attribution_required' | 'no_modification' | 'no_commercial' | 'territory_restricted' | 'time_limited')[];
    maxCopies?: number;
    maxPrintSize?: string;
    territory?: string[];
    distributionChannels?: string[];
    attributionRequired?: boolean;
    attributionText?: string;
    commercialUseAllowed?: boolean;
    resaleAllowed?: boolean;
    modificationAllowed?: boolean;
}

export interface UpdateLicenseConfigRequest {
    licenseType?: string; // Flexible: allows any license type
    price?: number;
    currency?: string;
    name?: string;
    description?: string;
    status?: 'active' | 'revoked' | 'refunded' | 'expired';
    durationYears?: number; // Duration in years (for license configurations)
    validUntil?: string; // Deprecated for configs - use durationYears instead
    isPerpetual?: boolean;
    autoRenew?: boolean;
    usageRights?: ('print' | 'digital' | 'web' | 'social_media' | 'advertising' | 'merchandise' | 'broadcast' | 'unlimited')[];
    restrictions?: ('no_resale' | 'attribution_required' | 'no_modification' | 'no_commercial' | 'territory_restricted' | 'time_limited')[];
    maxCopies?: number;
    maxPrintSize?: string;
    territory?: string[];
    distributionChannels?: string[];
    attributionRequired?: boolean;
    attributionText?: string;
    commercialUseAllowed?: boolean;
    resaleAllowed?: boolean;
    modificationAllowed?: boolean;
}

export interface LicenseConfigStats {
    totalConfigurations: number;
    activeConfigurations: number;
    personalConfigurations: number;
    commercialConfigurations: number;
    exclusiveConfigurations: number;
    configurationsByType: Array<{
        _id: string;
        count: number;
    }>;
}

// License Assignment Types
export interface LicenseAssignment {
    id: string;
    licenseId: {
        id: string;
        name: string;
        description?: string;
    };
    artworkId: string;
    buyerId: string;
    artistId: string;
    licenseType: string; // Flexible: allows any license type
    price: number;
    currency: string;
    status: 'active' | 'revoked' | 'refunded';
    receiptUrl?: string;
    usageRights: ('print' | 'digital' | 'web' | 'social_media' | 'advertising' | 'merchandise' | 'broadcast' | 'unlimited')[];
    restrictions: ('no_resale' | 'attribution_required' | 'no_modification' | 'no_commercial' | 'territory_restricted' | 'time_limited')[];
    maxCopies?: number;
    maxPrintSize?: string;
    territory?: string[];
    distributionChannels?: string[];
    attributionRequired: boolean;
    attributionText?: string;
    commercialUseAllowed: boolean;
    resaleAllowed: boolean;
    modificationAllowed: boolean;
    assignedBy: {
        id: string;
        username: string;
        email: string;
    };
    assignedAt: string;
    expiresAt?: string;
    notes?: string;
    artwork?: {
        id: string;
        title: string;
        description: string;
        status: string;
        orientation: string;
        assets?: any[];
        primaryAssetIndex?: number;
    };
    buyer?: {
        id: string;
        username: string;
        email: string;
        bio?: string;
        avatarUrl?: string;
        location?: string;
        status: string;
        isVerified: boolean;
    };
    artist?: {
        id: string;
        username: string;
        email: string;
        bio?: string;
        avatarUrl?: string;
        location?: string;
        status: string;
        isVerified: boolean;
    };
    createdAt: string;
    updatedAt: string;
}

export interface LicenseAssignmentFilter extends PaginationParams {
    q?: string;
    status?: 'active' | 'revoked' | 'refunded';
    licenseType?: string; // Flexible: allows any license type
    buyerId?: string;
    artistId?: string;
    artworkId?: string;
}

export interface CreateLicenseAssignmentRequest {
    artworkId: string;
    buyerId: string;
    artistId: string;
    licenseType: 'personal' | 'commercial' | 'exclusive';
    price: number;
    currency: string;
    receiptUrl?: string;
    validUntil?: string;
    usageRights?: ('print' | 'digital' | 'web' | 'social_media' | 'advertising' | 'merchandise' | 'broadcast' | 'unlimited')[];
    restrictions?: ('no_resale' | 'attribution_required' | 'no_modification' | 'no_commercial' | 'territory_restricted' | 'time_limited')[];
    maxCopies?: number;
    maxPrintSize?: string;
    territory?: string[];
    distributionChannels?: string[];
    attributionRequired?: boolean;
    attributionText?: string;
    commercialUseAllowed?: boolean;
    resaleAllowed?: boolean;
    modificationAllowed?: boolean;
    notes?: string;
}

export interface UpdateLicenseAssignmentRequest {
    licenseType?: string; // Flexible: allows any license type
    price?: number;
    currency?: string;
    status?: 'active' | 'revoked' | 'refunded';
    receiptUrl?: string;
    validUntil?: string;
    isPerpetual?: boolean;
    autoRenew?: boolean;
    usageRights?: ('print' | 'digital' | 'web' | 'social_media' | 'advertising' | 'merchandise' | 'broadcast' | 'unlimited')[];
    restrictions?: ('no_resale' | 'attribution_required' | 'no_modification' | 'no_commercial' | 'territory_restricted' | 'time_limited')[];
    maxCopies?: number;
    maxPrintSize?: string;
    territory?: string[];
    distributionChannels?: string[];
    attributionRequired?: boolean;
    attributionText?: string;
    commercialUseAllowed?: boolean;
    resaleAllowed?: boolean;
    modificationAllowed?: boolean;
    notes?: string;
}

export interface LicenseAssignmentStats {
    totalAssignments: number;
    activeAssignments: number;
    revokedAssignments: number;
    refundedAssignments: number;
    personalAssignments: number;
    commercialAssignments: number;
    exclusiveAssignments: number;
    totalRevenue: number;
}

// License Customization Request Types
export type LicenseCustomizationStatus = 'pending' | 'in_review' | 'approved' | 'rejected' | 'completed';
export type LicenseCustomizationRequestType = 'new_license' | 'update_license' | 'other';
export type LicenseCustomizationPriority = 'low' | 'medium' | 'high';

export interface LicenseCustomizationPayload {
    message: string;
    desiredLicenseType?: 'personal' | 'commercial' | 'exclusive';
    desiredPrice?: number;
    desiredCurrency?: string;
    desiredDurationDays?: number;
    usageRights?: ('print' | 'digital' | 'web' | 'social_media' | 'advertising' | 'merchandise' | 'broadcast' | 'unlimited')[];
    restrictions?: ('no_resale' | 'attribution_required' | 'no_modification' | 'no_commercial' | 'territory_restricted' | 'time_limited')[];
}

export interface LicenseCustomizationRequest {
    id: string;
    requesterId: {
        id: string;
        username: string;
        email: string;
        role: 'artist' | 'buyer' | 'admin';
    } | string;
    requesterRole: 'artist' | 'buyer';
    requestType: LicenseCustomizationRequestType;
    artworkId?: {
        id: string;
        title: string;
    } | string;
    licenseConfigId?: string;
    currentLicenseId?: string;
    priority: LicenseCustomizationPriority;
    status: LicenseCustomizationStatus;
    payload: LicenseCustomizationPayload;
    adminNotes?: string;
    adminId?: string;
    respondedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface LicenseCustomizationFilters extends PaginationParams {
    status?: LicenseCustomizationStatus;
    requestType?: LicenseCustomizationRequestType;
    requesterRole?: 'artist' | 'buyer';
    priority?: LicenseCustomizationPriority;
    artworkId?: string;
    q?: string;
}

export interface CreateLicenseCustomizationRequestPayload {
    requestType?: LicenseCustomizationRequestType;
    artworkId?: string;
    licenseConfigId?: string;
    currentLicenseId?: string;
    priority?: LicenseCustomizationPriority;
    message: string;
    desiredLicenseType?: 'personal' | 'commercial' | 'exclusive';
    desiredPrice?: number;
    desiredCurrency?: string;
    desiredDurationDays?: number;
    usageRights?: ('print' | 'digital' | 'web' | 'social_media' | 'advertising' | 'merchandise' | 'broadcast' | 'unlimited')[];
    restrictions?: ('no_resale' | 'attribution_required' | 'no_modification' | 'no_commercial' | 'territory_restricted' | 'time_limited')[];
}

export interface UpdateLicenseCustomizationStatusPayload {
    status?: LicenseCustomizationStatus;
    adminNotes?: string;
    requestType?: LicenseCustomizationRequestType;
    priority?: LicenseCustomizationPriority;
    payload?: Partial<LicenseCustomizationPayload>;
    artworkId?: string;
    licenseConfigId?: string;
    currentLicenseId?: string;
}

// User Details Types
// Email Template Types
export type EmailTemplateCategory = 'system' | 'user' | 'transaction' | 'marketing' | 'notification';

export interface EmailTemplate {
    id: string;
    name: string;
    subject: string;
    htmlContent: string;
    textContent: string | null;
    variables: string[];
    category: EmailTemplateCategory;
    isActive: boolean;
    description: string | null;
    createdBy: {
        id: string;
        username: string;
        email: string;
    };
    lastModifiedBy: {
        id: string;
        username: string;
        email: string;
    } | null;
    createdAt: string;
    updatedAt: string;
}

export interface EmailTemplateFilters extends PaginationParams {
    category?: EmailTemplateCategory;
    isActive?: boolean;
    search?: string;
}

export interface CreateEmailTemplateRequest {
    name: string;
    subject: string;
    htmlContent: string;
    textContent?: string;
    variables?: string[];
    category?: EmailTemplateCategory;
    description?: string;
}

export interface UpdateEmailTemplateRequest extends Partial<CreateEmailTemplateRequest> {
    isActive?: boolean;
}

// System Announcement Types
export type AnnouncementRecipients = 'all' | 'buyers' | 'artists' | 'admins';

export interface SendSystemAnnouncementRequest {
    title: string;
    message: string;
    recipients: AnnouncementRecipients;
    sendEmail?: boolean;
    emailTemplateId?: string;
    emailSubject?: string;
    emailContent?: string;
}

export interface SendSystemAnnouncementResponse {
    notificationsCreated: number;
    emailsSent: number;
    emailsFailed: number;
    totalRecipients: number;
}

// Notification History Types
export interface NotificationHistoryItem {
    id: string;
    userId: {
        id: string;
        username: string;
        email: string;
        role: 'buyer' | 'artist' | 'admin';
    };
    type: 'sale' | 'payout' | 'flagged' | 'system';
    message: string;
    read: boolean;
    createdAt: string;
}

export interface NotificationHistoryFilters extends PaginationParams {
    userId?: string;
    type?: 'sale' | 'payout' | 'flagged' | 'system';
    read?: boolean;
    startDate?: string;
    endDate?: string;
    search?: string;
}

export interface NotificationHistoryStats {
    total: number;
    read: number;
    unread: number;
    byType: {
        system: number;
        sale: number;
        payout: number;
        flagged: number;
    };
}

export interface NotificationHistoryResponse {
    notifications: NotificationHistoryItem[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
    stats: NotificationHistoryStats;
}

export interface UserDetails {
    personalDetails: User & {
        location?: string;
        socialLinks?: {
            website?: string;
            twitter?: string;
            instagram?: string;
            facebook?: string;
            youtube?: string;
            tiktok?: string;
        };
        featuredImageUrl?: string;
    };
    stats: {
        artworksCount: number;
        reportsCount: number;
        favoritesCount: number;
        cartItemsCount: number;
    };
    artworks?: Array<{
        id: string;
        title: string;
        description?: string;
        status: string;
        orientation?: string;
        price?: number;
        currency?: string;
        tags?: string[];
        categories?: string[];
        style?: string[];
        mood?: string[];
        viewsCount?: number;
        savesCount?: number;
        assets?: ArtworkAsset[];
        primaryAssetIndex?: number;
        thumbnail?: string;
        createdAt: string;
        updatedAt: string;
    }>;
    reportedArtworks: Array<{
        id: string;
        reason: string;
        description?: string;
        status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
        adminNotes?: string;
        createdAt: string;
        updatedAt: string;
        artwork: {
            id: string;
            title: string;
            description?: string;
            artist: {
                id: string;
                username: string;
                email: string;
                role: string;
                avtarUrl?: string;
                bio?: string;
                location?: string;
                isVerified: boolean;
            } | null;
            status: string;
            thumbnail?: string;
        } | null;
    }>;
    favoriteArts: Array<{
        id: string;
        title: string;
        description?: string;
        artist: {
            id: string;
            username: string;
            email: string;
            role: string;
            avtarUrl?: string;
            bio?: string;
            location?: string;
            isVerified: boolean;
        } | null;
        status: string;
        price?: number;
        currency?: string;
        thumbnail?: string;
        createdAt: string;
    }>;
    artistApplication: {
        id: string;
        status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';
        currentStep: string;
        basicInfo?: {
            fullName: string;
            email: string;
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
        sampleWorks: Array<{
            title: string;
            description: string;
            theme: string;
            tags: string[];
            file: {
                key: string;
                url: string;
                mimeType: string;
                width?: number;
                height?: number;
                sizeBytes: number;
                originalFilename: string;
            };
        }>;
        questionnaireAnswers: Array<{
            questionId: string;
            question: string;
            answer: string | string[];
            questionType: 'text' | 'multiple_choice' | 'rating' | 'boolean';
        }>;
        adminNotes?: string;
        reviewedBy?: {
            id: string;
            username: string;
            email: string;
        };
        reviewedAt?: string;
        submittedAt?: string;
        createdAt: string;
        updatedAt: string;
    } | null;
    cartItems: Array<{
        id: string;
        artwork: {
            id: string;
            title: string;
            description?: string;
            artist: {
                id: string;
                username: string;
                email: string;
                role: string;
                avtarUrl?: string;
                bio?: string;
                location?: string;
                isVerified: boolean;
            } | null;
            status: string;
            thumbnail?: string;
        } | null;
        license: {
            id: string;
            name: string;
            type: string;
            description?: string;
            price?: number;
        } | null;
        quantity: number;
        unitPrice: number;
        currency: string;
        artworkTitle: string;
        thumbnailUrl?: string;
    }>;
    cartSummary: {
        subtotal: number;
        discountTotal: number;
        total: number;
        currency: string;
    } | null;
}

// Legacy types for backward compatibility (deprecated)
export type License = LicenseAssignment;
export type LicenseFilters = LicenseAssignmentFilter;
export type CreateLicenseRequest = CreateLicenseAssignmentRequest;
export type UpdateLicenseRequest = UpdateLicenseAssignmentRequest;
export type LicenseStats = LicenseAssignmentStats;

// Chat History Types
export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}

export interface ChatUser {
    userId: string;
    username: string;
    fullName: string;
    email: string;
    role: 'buyer' | 'artist' | 'admin';
    totalMessages: number;
    lastActive: string;
    lastMessage: string;
}

export interface UserChatHistory {
    userId: string;
    username: string;
    fullName: string;
    email: string;
    role: 'buyer' | 'artist' | 'admin';
    chatHistory: ChatMessage[];
    totalMessages: number;
    lastActive: string;
    interactionCount?: number;
}

export interface ChatUsersResponse {
    success: boolean;
    totalUsers: number;
    users: ChatUser[];
}

export interface ChatHistoryResponse {
    success: boolean;
    totalUsers: number;
    users: UserChatHistory[];
}
