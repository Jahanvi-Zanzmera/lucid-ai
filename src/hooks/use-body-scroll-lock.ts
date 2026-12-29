import { useEffect } from "react";

interface UseBodyScrollLockOptions {
    /**
     * If true, only applies the lock when window width is below the breakpoint.
     * Default: true (matches original RefineSidebar behavior)
     */
    mobileOnly?: boolean;
    /**
     * Breakpoint in pixels to consider as "mobile" if mobileOnly is true.
     * Default: 1024 (matches original RefineSidebar behavior)
     */
    breakpoint?: number;
}

export function useBodyScrollLock(
    isLocked: boolean,
    { mobileOnly = true, breakpoint = 1024 }: UseBodyScrollLockOptions = {}
) {
    useEffect(() => {
        const checkAndLock = () => {
            const isMobile = window.innerWidth < breakpoint;
            // Determine if we should apply the lock based on conditions
            const shouldLock = mobileOnly ? (isMobile && isLocked) : isLocked;

            // Current state of the body - check if overflow is hidden
            const isAlreadyLocked = document.body.style.overflow === "hidden";

            if (shouldLock) {
                if (!isAlreadyLocked) {
                    // Apply lock - use overflow: hidden instead of position: fixed
                    // This prevents background scrolling while allowing nested scrollable elements
                    document.body.style.overflow = "hidden";
                    document.documentElement.style.overflow = "hidden";
                }
            } else {
                // If we shouldn't be locked, but we are, unlock it.
                if (isAlreadyLocked) {
                    document.body.style.overflow = "";
                    document.documentElement.style.overflow = "";
                }
            }
        };

        // Initial check
        checkAndLock();

        // Listen for resize to handle crossing the breakpoint
        window.addEventListener("resize", checkAndLock);

        return () => {
            window.removeEventListener("resize", checkAndLock);
            // On unmount, always clean up if we were locking
            if (mobileOnly) {
                // If we were in mobile mode and locked, we should unlock
                if (window.innerWidth < breakpoint && isLocked) {
                    document.body.style.overflow = "";
                    document.documentElement.style.overflow = "";
                }
            } else if (isLocked) {
                 // If unconditionally locked
                 document.body.style.overflow = "";
                 document.documentElement.style.overflow = "";
            }
        };
    }, [isLocked, mobileOnly, breakpoint]);
}
