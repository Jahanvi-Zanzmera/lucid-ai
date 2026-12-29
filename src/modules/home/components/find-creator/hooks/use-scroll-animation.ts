import { useState, useEffect, useRef, RefObject } from "react";

interface UseScrollAnimationProps {
    sectionRef: RefObject<HTMLElement | null>;
}

interface UseScrollAnimationReturn {
    hasAnimationPlayed: boolean;
    isDesktop: boolean;
}

/**
 * Simple hook: triggers animation ONCE when section enters viewport
 */
export function useScrollAnimation({ sectionRef }: UseScrollAnimationProps): UseScrollAnimationReturn {
    const [hasAnimationPlayed, setHasAnimationPlayed] = useState(false);
    const [isDesktop, setIsDesktop] = useState(false);
    const hasTriggeredRef = useRef(false);

    useEffect(() => {
        // Check desktop
        const checkDesktop = () => {
            const desktop = window.innerWidth >= 640;
            setIsDesktop(desktop);
            // Reset animation if switching between mobile/desktop
            if (!desktop) {
                setHasAnimationPlayed(false);
                hasTriggeredRef.current = false;
            }
        };

        checkDesktop();
        window.addEventListener('resize', checkDesktop);

        // Simple intersection observer - trigger once when section is visible
        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                if (entry.isIntersecting && !hasTriggeredRef.current && window.innerWidth >= 640) {
                    hasTriggeredRef.current = true;
                    // Delay so user sees the full-width state first, then animation
                    setTimeout(() => {
                        setHasAnimationPlayed(true);
                    }, 800);
                }
            },
            { threshold: 0.5 } // Trigger when 50% visible
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', checkDesktop);
        };
    }, [sectionRef]);

    return { hasAnimationPlayed, isDesktop };
}
