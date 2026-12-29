import { AuthResponse, SignInPayload, SignUpPayload, VerifyOtpPayload, VerifyOtpResponse, ResendOtpPayload, ResendOtpResponse, ForgotPasswordPayload, ForgotPasswordResponse, ResetPasswordPayload, ResetPasswordResponse, RefreshTokenPayload, RefreshTokenResponse, AcceptTermsPayload, AcceptTermsResponse } from "./type";
import { ApiResponse } from "../common/types";
import { createApi } from "../common/api-factory";

const api = createApi("/auth");

export const authApi = {
    signUp: (payload: SignUpPayload) => api.post<AuthResponse, SignUpPayload>("/sign-up", payload) as Promise<ApiResponse<AuthResponse>>,
    signIn: (payload: SignInPayload) => api.post<AuthResponse, SignInPayload>("/sign-in", payload) as Promise<ApiResponse<AuthResponse>>,
    verifyOtp: (payload: VerifyOtpPayload) => api.post<VerifyOtpResponse, VerifyOtpPayload>("/verify-otp", payload) as Promise<ApiResponse<VerifyOtpResponse>>,
    resendOtp: (payload: ResendOtpPayload) => api.post<ResendOtpResponse, ResendOtpPayload>("/resend-otp", payload) as Promise<ApiResponse<ResendOtpResponse>>,
    forgotPassword: (payload: ForgotPasswordPayload) => api.post<ForgotPasswordResponse, ForgotPasswordPayload>("/forgot-password", payload) as Promise<ApiResponse<ForgotPasswordResponse>>,
    resetPassword: (payload: ResetPasswordPayload) => api.post<ResetPasswordResponse, ResetPasswordPayload>("/reset-password", payload) as Promise<ApiResponse<ResetPasswordResponse>>,
    refreshToken: (payload: RefreshTokenPayload) => api.post<RefreshTokenResponse, RefreshTokenPayload>("/refresh-token", payload) as Promise<ApiResponse<RefreshTokenResponse>>,
    acceptTerms: (payload: AcceptTermsPayload) => api.post<AcceptTermsResponse, AcceptTermsPayload>("/accept-terms", payload) as Promise<ApiResponse<AcceptTermsResponse>>,
};


