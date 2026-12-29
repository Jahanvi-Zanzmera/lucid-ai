import { createApi } from '../common/api-factory';
import { ApiResponse } from '../common/types';
import {
    User,
    UserFilters,
    UserDetails,
    PaginatedResponse,
    Artwork,
    ArtworkFilters,
    Report,
    ReportFilters,
    QuestionnaireQuestion,
    CreateQuestionnaireQuestionRequest,
    UpdateQuestionnaireQuestionRequest,
    QuestionnaireTemplate,
    CreateQuestionnaireTemplateRequest,
    UpdateQuestionnaireTemplateRequest,
    DashboardStats,
    RecentActivity,
    AnalyticsData,
    // License Configuration Types
    LicenseConfig,
    LicenseConfigFilters,
    CreateLicenseConfigRequest,
    UpdateLicenseConfigRequest,
    LicenseConfigStats,
    LicenseCustomizationRequest,
    LicenseCustomizationFilters,
    UpdateLicenseCustomizationStatusPayload,
    // License Assignment Types
    LicenseAssignment,
    LicenseAssignmentFilter,
    CreateLicenseAssignmentRequest,
    UpdateLicenseAssignmentRequest,
    LicenseAssignmentStats,
    // Legacy types for backward compatibility
    License,
    LicenseFilters,
    CreateLicenseRequest,
    UpdateLicenseRequest,
    LicenseStats,
    // Notification Management Types
    EmailTemplate,
    EmailTemplateFilters,
    CreateEmailTemplateRequest,
    UpdateEmailTemplateRequest,
    SendSystemAnnouncementRequest,
    SendSystemAnnouncementResponse,
    NotificationHistoryResponse,
    NotificationHistoryFilters,
    // Chat History Types
    ChatUsersResponse,
    ChatHistoryResponse,
    UserChatHistory,
} from './types';

// Re-export types
export * from './types';

const ADMIN_BASE_URL = '/admin';

const api = createApi(ADMIN_BASE_URL);

export const adminApi = {
    // User Management
    listUsers: (filters: UserFilters) =>
        api.get<PaginatedResponse<User>>('/users', filters),

    getUserById: (userId: string) =>
        api.get<ApiResponse<User>>(`/users/${userId}`),

    getUserDetails: (userId: string) =>
        api.get<ApiResponse<UserDetails>>(`/users/${userId}/details`),

    approveArtist: (userId: string) =>
        api.post<ApiResponse<User>>(`/artist/${userId}/approve`, {}),

    suspendArtist: (userId: string) =>
        api.post<ApiResponse<User>>(`/artist/${userId}/suspend`, {}),

    softDeleteUser: (userId: string) =>
        api.post<ApiResponse<User>>(`/user/${userId}/soft-delete`, {}),

    restoreUser: (userId: string) =>
        api.post<ApiResponse<User>>(`/user/${userId}/restore`, {}),

    // Artwork Management
    listArtworks: (filters: ArtworkFilters) =>
        api.get<PaginatedResponse<Artwork>>('/artworks', filters),

    getArtworkById: (artworkId: string) =>
        api.get<ApiResponse<Artwork>>(`/artworks/${artworkId}`),

    bulkUpdateArtworks: (artworkIds: string[], status?: string, action?: string, reason?: string) =>
        api.post<ApiResponse<{ updatedCount: number; totalRequested: number; validIds: number; status: string }>>('/artworks/bulk-update', { artworkIds, status, action, reason }),

    getReviewQueue: (params?: { type?: string; page?: number; limit?: number }) =>
        api.get<PaginatedResponse<Artwork & { reportCount?: number; pendingReportCount?: number }>>('/artworks/review-queue', params),

    // Report Management
    listReports: (filters: ReportFilters) =>
        api.get<PaginatedResponse<Report>>('/reports', filters),

    getReportById: (reportId: string) =>
        api.get<ApiResponse<Report>>(`/reports/${reportId}`),

    updateReportStatus: (reportId: string, status: string) =>
        api.patch<ApiResponse<Report>>(`/reports/${reportId}/status`, { status }),

    // Questionnaire Question Management
    createQuestionnaireQuestion: (data: CreateQuestionnaireQuestionRequest) =>
        api.post<ApiResponse<QuestionnaireQuestion>>('/questionnaire/questions', data),

    updateQuestionnaireQuestion: (questionId: string, data: UpdateQuestionnaireQuestionRequest) =>
        api.put<ApiResponse<QuestionnaireQuestion>>(`/questionnaire/questions/${questionId}`, data),

    deleteQuestionnaireQuestion: (questionId: string) =>
        api.delete<ApiResponse<null>>(`/questionnaire/questions/${questionId}`),

    getQuestionnaireQuestions: () =>
        api.get<ApiResponse<QuestionnaireQuestion[]>>('/questionnaire/questions'),

    // Questionnaire Template Management
    createQuestionnaireTemplate: (data: CreateQuestionnaireTemplateRequest) =>
        api.post<ApiResponse<QuestionnaireTemplate>>('/questionnaire/template', data),

    updateQuestionnaireTemplate: (templateId: string, data: UpdateQuestionnaireTemplateRequest) =>
        api.put<ApiResponse<QuestionnaireTemplate>>(`/questionnaire/template/${templateId}`, data),

    deleteQuestionnaireTemplate: (templateId: string) =>
        api.delete<ApiResponse<null>>(`/questionnaire/template/${templateId}`),

    getQuestionnaireTemplates: () =>
        api.get<ApiResponse<QuestionnaireTemplate[]>>('/questionnaire/template'),

    // License Configuration Management
    listLicenseConfigs: (filters: LicenseConfigFilters) =>
        api.get<PaginatedResponse<LicenseConfig>>('/license-configs', filters),

    getLicenseConfigById: (configId: string) =>
        api.get<ApiResponse<LicenseConfig>>(`/license-configs/${configId}`),

    createLicenseConfig: (data: CreateLicenseConfigRequest) =>
        api.post<ApiResponse<LicenseConfig>>('/license-configs', data),

    updateLicenseConfig: (configId: string, data: UpdateLicenseConfigRequest) =>
        api.put<ApiResponse<LicenseConfig>>(`/license-configs/${configId}`, data),

    deleteLicenseConfig: (configId: string) =>
        api.delete<ApiResponse<null>>(`/license-configs/${configId}`),

    getLicenseConfigStats: () =>
        api.get<LicenseConfigStats>('/license-configs/stats'),

    // License customization requests
    listLicenseCustomizationRequests: (filters: LicenseCustomizationFilters) =>
        api.get<PaginatedResponse<LicenseCustomizationRequest>>('/license-customization-requests', filters),

    getLicenseCustomizationRequestById: (requestId: string) =>
        api.get<ApiResponse<LicenseCustomizationRequest>>(`/license-customization-requests/${requestId}`),

    updateLicenseCustomizationRequestStatus: (requestId: string, data: UpdateLicenseCustomizationStatusPayload) =>
        api.patch<ApiResponse<LicenseCustomizationRequest>>(`/license-customization-requests/${requestId}`, data),

    // License Assignment Management
    listLicenseAssignments: (filters: LicenseAssignmentFilter) =>
        api.get<PaginatedResponse<LicenseAssignment>>('/license-assignments', filters),

    getLicenseAssignmentById: (assignmentId: string) =>
        api.get<ApiResponse<LicenseAssignment>>(`/license-assignments/${assignmentId}`),

    createLicenseAssignment: (data: CreateLicenseAssignmentRequest) =>
        api.post<ApiResponse<LicenseAssignment>>('/license-assignments', data),

    updateLicenseAssignment: (assignmentId: string, data: UpdateLicenseAssignmentRequest) =>
        api.put<ApiResponse<LicenseAssignment>>(`/license-assignments/${assignmentId}`, data),

    deleteLicenseAssignment: (assignmentId: string) =>
        api.delete<ApiResponse<null>>(`/license-assignments/${assignmentId}`),

    getLicenseAssignmentsByArtwork: (artworkId: string, filters?: Omit<LicenseAssignmentFilter, 'artworkId'>) =>
        api.get<PaginatedResponse<LicenseAssignment>>(`/license-assignments/artwork/${artworkId}`, filters),

    getLicenseAssignmentsByBuyer: (buyerId: string, filters?: Omit<LicenseAssignmentFilter, 'buyerId'>) =>
        api.get<PaginatedResponse<LicenseAssignment>>(`/license-assignments/buyer/${buyerId}`, filters),

    getLicenseAssignmentStats: () =>
        api.get<LicenseAssignmentStats>('/license-assignments/stats'),

    // Dashboard
    getDashboardStats: () =>
        api.get<ApiResponse<DashboardStats>>('/dashboard/stats'),

    getDashboardRecentActivity: (limit: number = 10) =>
        api.get<ApiResponse<RecentActivity[]>>(`/dashboard/activity?limit=${limit}`),

    // Legacy License Management (deprecated - use license assignments instead)
    listLicenses: (filters: LicenseFilters) =>
        api.get<PaginatedResponse<License>>('/license-assignments', filters),

    getLicenseById: (licenseId: string) =>
        api.get<ApiResponse<License>>(`/license-assignments/${licenseId}`),

    createLicense: (data: CreateLicenseRequest) =>
        api.post<ApiResponse<License>>('/license-assignments', data),

    updateLicense: (licenseId: string, data: UpdateLicenseRequest) =>
        api.put<ApiResponse<License>>(`/license-assignments/${licenseId}`, data),

    deleteLicense: (licenseId: string) =>
        api.delete<ApiResponse<null>>(`/license-assignments/${licenseId}`),

    getLicensesByArtwork: (artworkId: string, filters?: Omit<LicenseFilters, 'artworkId'>) =>
        api.get<PaginatedResponse<License>>(`/license-assignments/artwork/${artworkId}`, filters),

    getLicensesByBuyer: (buyerId: string, filters?: Omit<LicenseFilters, 'buyerId'>) =>
        api.get<PaginatedResponse<License>>(`/license-assignments/buyer/${buyerId}`, filters),

    getLicenseStats: () =>
        api.get<ApiResponse<LicenseStats>>('/license-assignments/stats'),

    // Analytics
    getAnalytics: (params?: { period?: string; limit?: number }) =>
        api.get<ApiResponse<AnalyticsData>>('/analytics', params),

    getRecentActivity: (params?: { limit?: number }) =>
        api.get<ApiResponse<RecentActivity[]>>('/activity/recent', params),

    // Notification Management
    listEmailTemplates: (filters?: EmailTemplateFilters) =>
        api.get<ApiResponse<{ templates: EmailTemplate[]; pagination: { page: number; limit: number; total: number; pages: number } }>>('/email-templates', filters),

    getEmailTemplateById: (templateId: string) =>
        api.get<ApiResponse<EmailTemplate>>(`/email-templates/${templateId}`),

    createEmailTemplate: (data: CreateEmailTemplateRequest) =>
        api.post<ApiResponse<EmailTemplate>>('/email-templates', data),

    updateEmailTemplate: (templateId: string, data: UpdateEmailTemplateRequest) =>
        api.put<ApiResponse<EmailTemplate>>(`/email-templates/${templateId}`, data),

    deleteEmailTemplate: (templateId: string) =>
        api.delete<ApiResponse<null>>(`/email-templates/${templateId}`),

    sendSystemAnnouncement: (data: SendSystemAnnouncementRequest) =>
        api.post<ApiResponse<SendSystemAnnouncementResponse>>('/announcements/send', data),

    getNotificationHistory: (filters?: NotificationHistoryFilters) =>
        api.get<NotificationHistoryResponse>('/notifications/history', filters),

    // Chat History Management (Note: Using full path since these are under /api/luci not /api/admin)
    // Optimized: Get list of users with chat (without full messages)
    getChatUsers: () =>
        api.get<ChatUsersResponse>('/../luci/admin/chat-users'),

    // Get full chat history for all users (DEPRECATED - slow, use getChatUsers instead)
    getChatHistory: () =>
        api.get<ChatHistoryResponse>('/../luci/admin/chat-history'),

    // Get chat history for specific user
    getUserChatHistory: (userId: string) =>
        api.get<UserChatHistory>(`/../luci/session/${userId}/history`),
};
