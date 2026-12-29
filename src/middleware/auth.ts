import { NextRequest, NextResponse } from 'next/server';

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL ;

// Token refresh logic compatible with Edge runtime (fetch only)
async function refreshAccessToken(refreshToken: string) {
    try {
        const res = await fetch(`${baseURL}/auth/refresh-token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
            // credentials not needed since we send token in body
        });
        if (!res.ok) return null;
        const json = await res.json();
        return json?.data ?? null;
    } catch (error) {
        console.error('Token refresh failed:', error);
        return null;
    }
}

// Check if token is expired (with 5 minute buffer)
function isTokenExpired(token: string): boolean {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000);
        // Add 5 minute buffer to refresh before actual expiration
        return payload.exp < (currentTime + 300);
    } catch {
        return true;
    }
}

// Authentication middleware
export async function authMiddleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Skip middleware for public routes
    const publicRoutes = ['/signin', '/signup', '/forgot-password', '/reset-password', '/verify-otp', '/', '/artist/onboarding', '/signup-artist', '/general-terms-of-service'];
    const guestAccessibleRoutes = [
        '/buyer/dashboard',
        '/artist/dashboard',
        '/buyer/artwork',
        '/artist/artwork',
    ];

    if (publicRoutes.includes(pathname) || guestAccessibleRoutes.some(route => pathname.startsWith(route))) {
        return NextResponse.next();
    }

    // Get tokens from cookies or headers
    const accessToken = request.cookies.get('accessToken')?.value;
    const refreshToken = request.cookies.get('refreshToken')?.value;

    // If no tokens, redirect to signin
    if (!accessToken || !refreshToken) {
        return NextResponse.redirect(new URL('/signin', request.url));
    }

    // Check if access token is expired
    if (isTokenExpired(accessToken)) {
        // Try to refresh the token
        const newTokens = await refreshAccessToken(refreshToken);

        if (newTokens) {
            // Create response with new tokens
            const response = NextResponse.next();

            // Set new tokens as cookies
            response.cookies.set('accessToken', newTokens.accessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 24 * 60 * 60, // 24 hours
            });

            response.cookies.set('refreshToken', newTokens.refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 7 * 24 * 60 * 60, // 7 days
            });

            return response;
        } else {
            // Refresh failed, redirect to signin
            return NextResponse.redirect(new URL('/signin', request.url));
        }
    }

    return NextResponse.next();
}

// Export the middleware configuration
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder
         */
        '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
    ],
};