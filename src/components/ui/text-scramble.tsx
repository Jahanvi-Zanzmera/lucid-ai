/* eslint-disable @typescript-eslint/no-unused-vars */
import { motion, useAnimationControls } from "framer-motion";
import { useEffect, useRef, useState } from "react";

interface TextScrambleProps {
    text: string;
    className?: string;
    onAnimationComplete?: () => void;
    delay?: number;
}

// Use characters that match video style - cleaner, letter-like scramble
// Focus on characters that look similar to actual letters for smoother transition
const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Helper function to generate initial scrambled text
// Use cleaner, letter-like characters only
const getInitialScrambled = (text: string) => {
    return text
        .split("")
        .map((char) => {
            if (char === " " || !/[A-Za-z]/.test(char)) return char;
            // Use only uppercase letters for cleaner look
            return characters[Math.floor(Math.random() * 26)]; // First 26 are A-Z
        })
        .join("");
};

export default function TextScramble({
    text,
    className = "",
    onAnimationComplete,
    delay = 0
}: TextScrambleProps) {
    const controls = useAnimationControls();
    // Start with scrambled text instead of actual text
    const [displayText, setDisplayText] = useState(() => getInitialScrambled(text));
    const [isAnimating, setIsAnimating] = useState(false);
    const hasAnimatedRef = useRef(false);
    const onCompleteRef = useRef(onAnimationComplete);

    // Keep latest callback in a ref without retriggering the animation
    useEffect(() => {
        onCompleteRef.current = onAnimationComplete;
    }, [onAnimationComplete]);

    useEffect(() => {
        // If the text changes, allow re-animation; otherwise only run once
        hasAnimatedRef.current = false;
        setDisplayText(getInitialScrambled(text));
    }, [text]);

    useEffect(() => {
        let timeout: NodeJS.Timeout;
        let frame: number = 0;
        let animationId: number;
        // Faster animation - completes in a fraction of a second
        const frames = 25; // Reduced frames for faster completion
        const scrambleSpeed = 15; // Faster updates for rapid cycling (15ms = ~67fps)

        const animate = () => {
            if (frame >= frames) {
                setDisplayText(text);
                setIsAnimating(false);
                if (onCompleteRef.current) onCompleteRef.current();
                return;
            }

            frame++;
            const progress = frame / frames;

            const scrambledText = text
                .split("")
                .map((char, idx) => {
                    // Skip spaces and punctuation - keep them as-is
                    if (char === " " || !/[A-Za-z]/.test(char)) return char;
                    
                    // Left-to-right stagger: each character has a delay before it starts locking
                    // More pronounced stagger - earlier characters lock in sooner
                    const staggerDelay = idx * 0.08; // Each character starts 8% later
                    const charStartProgress = staggerDelay;
                    const charEndProgress = charStartProgress + 0.15; // Each char takes 15% of total progress to lock
                    
                    // Character is fully locked
                    if (progress >= charEndProgress) {
                        return char;
                    }
                    
                    // Character is in the process of locking - still cycles but more likely to show correct char
                    if (progress >= charStartProgress) {
                        const charProgress = (progress - charStartProgress) / (charEndProgress - charStartProgress);
                        // As we get closer to lock, show correct char more often (but still cycle)
                        if (Math.random() < charProgress * 0.7) {
                            return char;
                        }
                    }

                    // Rapid cycling for unlocked characters - glitch effect
                    return characters[Math.floor(Math.random() * characters.length)];
                })
                .join("");

            setDisplayText(scrambledText);
            animationId = requestAnimationFrame(() => {
                timeout = setTimeout(animate, scrambleSpeed);
            });
        };

        const startAnimation = () => {
            setIsAnimating(true);
            frame = 0;
            animate();
        };

        // Do not restart if we've already animated for this text
        if (hasAnimatedRef.current) {
            return () => {
                clearTimeout(timeout);
                if (animationId) cancelAnimationFrame(animationId);
            };
        }

        const delayTimeout = setTimeout(() => {
            hasAnimatedRef.current = true;
            startAnimation();
        }, delay);

        return () => {
            clearTimeout(timeout);
            clearTimeout(delayTimeout);
            if (animationId) cancelAnimationFrame(animationId);
        };
    }, [delay, text]);

    return (
        <motion.span
            className={className}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
        >
            {displayText}
        </motion.span>
    );
}