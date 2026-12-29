import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

/**
 * Luci API Route Handler
 * 
 * Connects frontend to the Luci AI backend service.
 * Uses token-based authentication to get user ID.
 */

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// Helper to get user from token
async function getUserFromToken(token: string | undefined): Promise<{ id: string; role: string } | null> {
    if (!token) return null;

    try {
        const response = await fetch(`${BACKEND_URL}/api/auth/me`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });

        if (response.ok) {
            const data = await response.json();
            return {
                id: data.data?._id || data.data?.id || data._id || data.id,
                role: data.data?.role || data.role || "guest"
            };
        }
    } catch (error) {
        console.error("Error fetching user from token:", error);
    }
    return null;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { message, userId: bodyUserId, role: bodyRole, stream, includeHistory, useRAG } = body;

        if (!message) {
            return NextResponse.json(
                { success: false, error: "message is required" },
                { status: 400 }
            );
        }

        // Get token from cookies or header
        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value ||
            request.headers.get("Authorization")?.replace("Bearer ", "");

        // Get user from token if not provided in body
        let userId = bodyUserId;
        let role = bodyRole;

        if (!userId && token) {
            const user = await getUserFromToken(token);
            if (user) {
                userId = user.id;
                role = role || user.role;
            }
        }

        // Fallback to anonymous if no user
        if (!userId) {
            userId = `guest_${Date.now()}`;
            role = "guest";
        }

        // Call the backend Luci API
        try {
            const response = await fetch(`${BACKEND_URL}/api/luci/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { "Authorization": `Bearer ${token}` }),
                },
                body: JSON.stringify({
                    message,
                    userId,
                    role: role || "guest",
                    stream: stream || false,
                    includeHistory: includeHistory || false,
                    useRAG: useRAG !== false, // Default true
                }),
            });

            if (response.ok) {
                const data = await response.json();

                // Transform response for frontend compatibility
                return NextResponse.json({
                    success: true,
                    data: {
                        message: data.response,
                        response: data.response,
                        intent: data.intent,
                        sessionId: data.sessionId,
                        metadata: data.metadata,
                        timestamp: data.metadata?.timestamp || new Date().toISOString(),
                    },
                });
            } else {
                const errorData = await response.json();
                console.error("Backend error:", errorData);
                throw new Error(errorData.error || "Backend API failed");
            }
        } catch (fetchError) {
            console.error("Backend API error:", fetchError);
            // Fallback response
            return NextResponse.json({
                success: true,
                data: {
                    message: "I'm having trouble connecting right now. Please try again in a moment! ✨",
                    response: "I'm having trouble connecting right now. Please try again in a moment! ✨",
                    timestamp: new Date().toISOString(),
                },
            });
        }
    } catch (error) {
        console.error("Luci API error:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function GET() {
    return NextResponse.json({
        success: true,
        data: {
            status: "ok",
            agent: "luci",
            version: "2.0.0",
            timestamp: new Date().toISOString(),
        },
    });
}

