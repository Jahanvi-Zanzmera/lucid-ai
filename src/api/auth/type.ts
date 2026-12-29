export type AuthUser = {
    id: string;
    email: string;
    username: string;
    role: string;
    status: string;
    termsAccepted?: boolean;
};

export type AuthResponse = {
    accessToken: string;
    refreshToken: string;
    user: AuthUser;
};

export type SignInPayload = {
    emailOrUsername: string;
    password: string;
};

export type SignUpPayload = {
    username?: string;
    email: string;
    password: string;
    fullName?: string;
    role?: string;
};

export type VerifyOtpPayload = {
    email: string;
    otp: string;
};

export type VerifyOtpResponse = {
    verified: boolean;
    termsAccepted?: boolean;
};

export type ResendOtpPayload = {
    email: string;
};

export type ResendOtpResponse = {
    sent: boolean;
};

export type ForgotPasswordPayload = {
    email: string;
};

export type ForgotPasswordResponse = {
    sent: boolean;
};

export type ResetPasswordPayload = {
    uid: string;
    token: string;
    newPassword: string;
};

export type ResetPasswordResponse = {
    reset: boolean;
};

export type RefreshTokenPayload = {
    refreshToken: string;
};

export type RefreshTokenResponse = {
    accessToken: string;
    refreshToken: string;
};

export type AcceptTermsPayload = {
    email: string;
};

export type AcceptTermsResponse = {
    accepted: boolean;
};


