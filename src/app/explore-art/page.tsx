"use client";
import ExploreArt from "@/modules/resource/page/explore-art";
import { useAuth } from "@/store/providers/auth-provider";

export default function ExploreArtPage() {
    const { isAuthenticated, currentUser } = useAuth();
    
    // Determine user role for navigation
    // - If unauthenticated: default to 'buyer'
    // - If authenticated: use actual user role (artist or buyer)
    const userRole = isAuthenticated && currentUser 
        ? (currentUser.role as "admin" | "artist" | "buyer")
        : "buyer";
    
    return <ExploreArt userRole={userRole} />;
}