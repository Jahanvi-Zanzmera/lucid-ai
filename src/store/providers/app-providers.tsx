"use client";

import React from "react";
import ReactQueryProvider from "./react-query-provider";
import ReduxProvider from "./redux-provider";
import AuthProvider from "./auth-provider";
import { Toaster } from "@/components/ui/sonner";
import ErrorBoundary from "@/components/error/error-boundary";
import { handleError } from "@/utils/error-handler";
import GlobalSmoothScroll from "@/components/ui/global-smooth-scroll";

interface AppProvidersProps {
    children: React.ReactNode;
}

/**
 * AppProviders component consolidates all application providers in one place
 * This improves code organization and makes the provider hierarchy clear
 */
export default function AppProviders({ children }: AppProvidersProps) {
    return (
        <ErrorBoundary
            onError={(error) => handleError(error)}
        >
            <ReduxProvider>
                <ReactQueryProvider>
                    <AuthProvider>
                        <GlobalSmoothScroll>
                            {children}
                            <Toaster richColors position="bottom-right" />
                        </GlobalSmoothScroll>
                    </AuthProvider>
                </ReactQueryProvider>
            </ReduxProvider>
        </ErrorBoundary>
    );
}
