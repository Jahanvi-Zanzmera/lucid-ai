/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { Suspense, lazy, ComponentType } from "react";

interface LoadingProps {
    className?: string;
}

/**
 * Default loading component displayed while lazy-loaded components are loading
 */
const DefaultLoading = ({ className = "" }: LoadingProps) => (
    <div className={`flex items-center justify-center p-4 ${className}`}>
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
);

/**
 * Creates a dynamically imported component with suspense
 * @param importFn Function that imports the component
 * @param LoadingComponent Optional custom loading component
 * @returns Lazy-loaded component wrapped in Suspense
 */
export function dynamicImport<T extends ComponentType<any>>(
    importFn: () => Promise<{ default: T }>,
    LoadingComponent: React.ComponentType<LoadingProps> = DefaultLoading
) {
    const LazyComponent = lazy(importFn);

    return function DynamicComponent(props: React.ComponentProps<T> & { loadingClassName?: string }) {
        const { loadingClassName, ...componentProps } = props;

        return (
            <Suspense fallback={<LoadingComponent className={loadingClassName} />}>
                <LazyComponent {...(componentProps as any)} />
            </Suspense>
        );
    };
}

/**
 * Creates a dynamically imported component with suspense and error boundary
 * @param importFn Function that imports the component 
 * @param LoadingComponent Optional custom loading component
 * @returns Lazy-loaded component wrapped in Suspense and ErrorBoundary
 */
export function dynamicImportWithErrorBoundary<T extends ComponentType<any>>(
    importFn: () => Promise<{ default: T }>,
    LoadingComponent: React.ComponentType<LoadingProps> = DefaultLoading,
    ErrorComponent: React.ComponentType<{ error: Error }> = ({ error }) => (
        <div className="p-4 text-red-500">
            <h3 className="font-medium">Error loading component</h3>
            <p>{error.message}</p>
        </div>
    )
) {
    const DynamicComponent = dynamicImport(importFn, LoadingComponent);

    return function DynamicComponentWithErrorBoundary(
        props: React.ComponentProps<T> & { loadingClassName?: string }
    ) {
        return (
            <ErrorBoundary fallback={(error) => <ErrorComponent error={error} />}>
                <DynamicComponent {...props} />
            </ErrorBoundary>
        );
    };
}

/**
 * Simple error boundary for dynamic imports
 */
class ErrorBoundary extends React.Component<
    { children: React.ReactNode; fallback: (error: Error) => React.ReactNode },
    { hasError: boolean; error: Error | null }
> {
    constructor(props: { children: React.ReactNode; fallback: (error: Error) => React.ReactNode }) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    render() {
        if (this.state.hasError && this.state.error) {
            return this.props.fallback(this.state.error);
        }
        return this.props.children;
    }
}
