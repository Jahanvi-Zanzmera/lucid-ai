/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useMotionValue, useMotionValueEvent, animate, AnimationPlaybackControls } from "framer-motion";


// All images from public folder - hero-assets directory
// 9 images total: first 8 exit/move outward, last one becomes full screen background
const artImages = [
  "/hero-assets/1.png",
  "/hero-assets/2.png",
  "/hero-assets/3.png",
  "/hero-assets/4.png",
  "/hero-assets/2f57f131086f48a2dec3f8bcbb7a1df11df36707.png",
  "/hero-assets/a34ceec306353c6f93f99447cc6f4139864a35c8.png",
  // Final 2 images that move outward towards edges
  "/hero-assets/1.png",
  "/hero-assets/2.png",
  // Last image (9) - becomes full screen background
  "/hero-assets/a34ceec306353c6f93f99447cc6f4139864a35c8.png",
];

const scrambleChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function ScrollTextScramble({
  text,
  className = "",
  scrollProgress,
  startProgress,
  endProgress,
  onAnimationComplete,
}: {
  text: string;
  className?: string;
  scrollProgress: any;
  startProgress: number;
  endProgress: number;
  onAnimationComplete?: () => void;
}) {
  const [displayText, setDisplayText] = useState(text);
  const [isMounted, setIsMounted] = useState(false);
  const lastUpdateRef = useRef<number>(0);
  const onCompleteRef = useRef(onAnimationComplete);

  useEffect(() => {
    setIsMounted(true);
    const scrambled = text
      .split("")
      .map((char) => {
        if (char === " ") return char;
        return scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
      })
      .join("");
    setDisplayText(scrambled);
  }, [text]);

  useEffect(() => {
    onCompleteRef.current = onAnimationComplete;
  }, [onAnimationComplete]);

  const normalized = useTransform(scrollProgress, [startProgress, endProgress], [0, 1]);

  useMotionValueEvent(normalized, "change", (progress: number) => {
    if (!isMounted) return;
    const now = performance.now();
    if (now - lastUpdateRef.current < 16) return;
    lastUpdateRef.current = now;
    const clamped = Math.max(0, Math.min(1, progress));
    const eased = clamped * clamped * (3 - 2 * clamped); // smoothstep

    if (eased <= 0) {
      const scrambled = text
        .split("")
        .map((char) => {
          if (char === " ") return char;
          return scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
        })
        .join("");
      setDisplayText(scrambled);
    } else if (eased >= 1) {
      setDisplayText(text);
      if (onCompleteRef.current) onCompleteRef.current();
    } else {
      const scrambledText = text
        .split("")
        .map((char, idx) => {
          const charProgress = eased * text.length - idx;
          const shouldLockChar = charProgress > 0.25;
          if (shouldLockChar) {
            if (Math.random() > 0.1) return char;
          }
          if (char === " ") return char;
          return scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
        })
        .join("");
      setDisplayText(scrambledText);
    }
  });

  return <span className={className}>{displayText}</span>;
}

interface ZoomingImageProps {
  image: string;
  index: number;
  scrollYProgress: any;
  textAnimationComplete: boolean;
}

function ZoomingImage({ image, index, scrollYProgress, textAnimationComplete }: ZoomingImageProps) {
  const ZOOM_OFF_COUNT = 6; // First 6 images exit off sides
  const LAST_IMAGE_INDEX_LOCAL = 8; // Last image becomes full screen
  const shouldExitOff = index < ZOOM_OFF_COUNT;
  const isFinalMovingImage = index >= ZOOM_OFF_COUNT && index < LAST_IMAGE_INDEX_LOCAL;
  const isLastImage = index === LAST_IMAGE_INDEX_LOCAL;

  // Adjust timing for 4-5 images visible simultaneously
  // When image 1 is leaving, image 4 should already be visible
  const animationDuration = 0.20; // Duration per image
  const staggerInterval = 0.05; // Interval ensures 4-5 images visible (image 4 starts when image 1 is 1/4 through)

  // Calculate scroll progress range for this image
  const startPoint = index * staggerInterval;
  let endPoint: number;

  if (shouldExitOff) {
    endPoint = startPoint + animationDuration * 4; // Exit off sides
  } else if (isFinalMovingImage) {
    // Final moving images: move outward towards edges
    endPoint = startPoint + animationDuration * 3;
  } else {
    // Last image: much less scrolling needed
    endPoint = startPoint + animationDuration * 2.5;
  }

  // All images start at center and move outward
  const imageProgress = useTransform(
    scrollYProgress,
    [startPoint, endPoint],
    [0, shouldExitOff ? 1.5 : 1],
    { clamp: !shouldExitOff } // Clamp final images
  );

  // Scale animation - images start SMALLER at center and scale as they move
  const scale = useTransform(
    imageProgress,
    isLastImage
      ? [0, 0.1, 0.25, 0.4, 0.6, 0.8, 1, 1.2]
      : [0, 0.2, 0.4, 0.6, 0.8, 1, shouldExitOff ? 1.5 : 1],
    isLastImage
      ? [0.15, 0.3, 0.5, 0.7, 0.9, 1.1, 1.2, 1.3] // Last image: reduced zoom, just enough to cover screen
      : shouldExitOff
        ? [0.2, 0.5, 0.9, 1.4, 2, 2.8, 4] // Exit images: start smaller, scale up as they move off
        : [0.2, 0.4, 0.7, 1.1, 1.4, 1.7, 1.7], // Final moving images: moderate scale
    { clamp: !shouldExitOff && !isLastImage }
  );

  // Calculate directional movement - all images start at center and move outward
  const getDirection = () => {
    if (isLastImage) {
      // Last image: moves down from center and expands to full screen
      return { x: 0, y: 250 }; // Moves down slightly
    }

    if (isFinalMovingImage) {
      // Final 2 moving images: move outward towards edges (left and right)
      const finalDirections = [
        { x: -1800, y: 0 },   // Move left towards left edge
        { x: 1800, y: 0 },    // Move right towards right edge
      ];
      return finalDirections[index - ZOOM_OFF_COUNT];
    }

    // First 6 images: exit off different sides of the page
    const exitDirections = [
      { x: -2500, y: 0 },      // Exit left
      { x: 2500, y: 0 },      // Exit right
      { x: 0, y: -2000 },     // Exit top
      { x: 0, y: 2000 },      // Exit bottom
      { x: -2200, y: -1500 }, // Exit top-left
      { x: 2200, y: 1500 },   // Exit bottom-right
    ];
    return exitDirections[index];
  };

  const direction = getDirection();

  // Position animation - all images start at center (0, 0) and move outward
  const xPos = useTransform(
    imageProgress,
    [0, shouldExitOff ? 1.5 : isLastImage ? 1.2 : 1],
    [0, direction.x],
    { clamp: !shouldExitOff && !isLastImage }
  );
  const yPos = useTransform(
    imageProgress,
    [0, shouldExitOff ? 1.5 : isLastImage ? 1.2 : 1],
    [0, direction.y],
    { clamp: !shouldExitOff && !isLastImage }
  );

  // Opacity animation - images fade in and decrease as they exit
  const opacity = useTransform(
    imageProgress,
    isLastImage
      ? [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1, 1.2]
      : [0, 0.1, 0.5, 0.8, 1, shouldExitOff ? 1.5 : 1],
    isLastImage
      ? [0, 0.3, 0.6, 0.85, 0.95, 1, 1, 1] // Last image: fades in and stays visible
      : shouldExitOff
        ? [0, 0.7, 1, 1, 0.8, 0] // Exit images: fade in, then fade out as they exit
        : [0, 0.7, 1, 1, 1, 1], // Final moving images: fade in and stay visible
    { clamp: !shouldExitOff && !isLastImage }
  );

  // Don't render until text animation is complete
  if (!textAnimationComplete) {
    return null;
  }

  // Last image becomes full screen background
  if (isLastImage) {
    return (
      <motion.div
        className="absolute inset-0 z-[1] flex items-center justify-center"
        style={{
          scale,
          opacity,
          x: xPos,
          y: yPos,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
  src={image}
  alt={`Art ${index + 1}`}
  style={{
    width: "80vw",
    height: "80vh",
    maxWidth: "1303px",
    maxHeight: "694px",
    objectFit: "cover",
    objectPosition: "center",
    filter: "brightness(0.75) contrast(1.15)",
  }}
/>

      </motion.div>
    );
  }

  // All other images start at center and move outward
  return (
    <motion.div
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
      style={{
        x: xPos,
        y: yPos,
        scale,
        opacity,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt={`Art ${index + 1}`}
        className="w-[400px] h-[300px] object-cover"
        style={{
          filter: "brightness(0.9) contrast(1.1)",
        }}
      />
    </motion.div>
  );
}

function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const ificialRef = useRef<HTMLDivElement>(null);
  const textProgress = useMotionValue(0);
  const [textAnimationComplete, setTextAnimationComplete] = useState(false);
  const [showFinalText, setShowFinalText] = useState(false);
  const [scrambleComplete, setScrambleComplete] = useState(false);
  const [barWidth, setBarWidth] = useState(0);
  const [barLeft, setBarLeft] = useState(0);
  const [ificialMask, setIficialMask] = useState<string | undefined>(undefined);
  const [barCoverStartLeft, setBarCoverStartLeft] = useState(0);
  const barSequencePlayedRef = useRef(false);

  // Calculate when all images finish animating - simplified
  const animationDuration = 0.20;
  const staggerInterval = 0.05;
  const LAST_IMAGE_INDEX = 8;
  const lastImageStartCalc = LAST_IMAGE_INDEX * staggerInterval;
  const lastImageEndCalc = lastImageStartCalc + (animationDuration * 2.5); // Much less scrolling
  const allImagesCompleteProgress = lastImageEndCalc; // When all images are done

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  // Text animation values (time-based, not scroll-driven)
  const barCoverWidth = useMotionValue(0);
  const barCoverLeft = useMotionValue(0);
  const barCoverOpacity = useMotionValue(0);
  const barShortenWidth = useMotionValue("0px");
  const barShortenOpacity = useMotionValue(0);
  const ificialOpacity = useMotionValue(1);
  const textGap = useMotionValue("0.5rem");
  const ificialWidth = useMotionValue("auto");
  const intelligenceTranslateX = useMotionValue("0px");

  // Track scroll progress to determine when all images are complete
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    if (!textAnimationComplete) return;

    const unsubscribe = scrollYProgress.on('change', (latest) => {
      // Allow scrolling only after all images have completed
      if (latest >= allImagesCompleteProgress) {
        setCanScroll(true);
      } else {
        setCanScroll(false);
      }
    });

    return () => unsubscribe();
  }, [textAnimationComplete, scrollYProgress, allImagesCompleteProgress]);

  // Lock scrolling until all images have animated
  useEffect(() => {
    if (!textAnimationComplete || canScroll) return;

    const handleWheel = (e: WheelEvent) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const containerTop = rect.top + scrollTop;
      const currentScroll = scrollTop;

      // Calculate max scroll based on allImagesCompleteProgress
      const maxScroll = containerTop + (rect.height * allImagesCompleteProgress);

      // Prevent scrolling beyond the point where all images complete
      if (currentScroll >= maxScroll && e.deltaY > 0) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const containerTop = rect.top + scrollTop;
      const maxScroll = containerTop + (rect.height * allImagesCompleteProgress);

      if (scrollTop >= maxScroll) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const containerTop = rect.top + scrollTop;
        const maxScroll = containerTop + (rect.height * allImagesCompleteProgress);

        if (scrollTop >= maxScroll) {
          e.preventDefault();
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [textAnimationComplete, canScroll, allImagesCompleteProgress]);

  // Measure IFICIAL position when scramble completes
  useEffect(() => {
    if (!scrambleComplete || !ificialRef.current || !lineRef.current) return;

    const ificialRect = ificialRef.current.getBoundingClientRect();
    const parentRect = lineRef.current.getBoundingClientRect();

    const width = ificialRect.width;
    const left = ificialRect.left - parentRect.left;
    setBarWidth(width); // Exact width of IFICIAL text
    setBarLeft(left); // Left position of IFICIAL for strike animation
    ificialWidth.set(`${width}px`);
    barShortenWidth.set(`${width}px`);

    // Start from the right border of the line (off to the right of INTELLIGENCE)
    const startLeft = parentRect.width + 40; // 40px beyond right edge of the text line
    setBarCoverStartLeft(startLeft);
    barCoverLeft.set(startLeft);
  }, [scrambleComplete, ificialWidth, barShortenWidth, barCoverLeft]);

  // Handle scramble completion and trigger bar animation (time-based, not scroll)
  useEffect(() => {
    if (!scrambleComplete || barWidth <= 0 || barSequencePlayedRef.current) return;

    let innerTimeout: NodeJS.Timeout | null = null;
    const controls: AnimationPlaybackControls[] = [];

    // Wait for text animation to fully complete before starting strike animation
    // Text animation duration is 5.0 seconds, wait a bit more to ensure it's fully settled
    const textAnimationDelay = setTimeout(() => {
      barSequencePlayedRef.current = true;

      // Reset starting values (single-run)
      barCoverOpacity.set(1);
      barCoverWidth.set(barWidth);
      barCoverLeft.set(barCoverStartLeft);
      barShortenOpacity.set(0);
      barShortenWidth.set(`${barWidth}px`);
      ificialWidth.set(`${barWidth}px`);
      ificialOpacity.set(1);
      textGap.set("0.5rem"); // tighter initial gap so collapse leaves only a space
      intelligenceTranslateX.set("0px");
      setIficialMask("linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 100%)");

      // Cover bar slides slowly from far right (end of INTELLIGENCE) to cover IFICIAL
      controls.push(animate(barCoverLeft, barLeft, { duration: 1.2, ease: "easeInOut" }));

      // After cover completes, start shortening / fading / closing (slower)
      innerTimeout = setTimeout(() => {
        // Make shorten bar visible when IFICIAL starts fading
        barShortenOpacity.set(1);
        // Fade out the long cover bar so only the shortening bar remains
        controls.push(animate(barCoverOpacity, 0, { duration: 0.3, ease: "easeInOut" }));
        // Bar shorten + IFICIAL collapse + fade, all together
        controls.push(animate(barShortenWidth, "0px", { duration: 1.0, ease: "easeInOut" }));
        controls.push(animate(ificialWidth, "0px", { duration: 1.0, ease: "easeInOut" }));
        controls.push(animate(ificialOpacity, 0, { duration: 1.0, ease: "easeInOut" }));
        controls.push(animate(barShortenOpacity, 0, { duration: 1.0, ease: "easeInOut" }));
        controls.push(animate(textGap, "0.25rem", { duration: 1.0, ease: "easeInOut" }));
        controls.push(animate(intelligenceTranslateX, "-8px", { duration: 1.0, ease: "easeInOut" }));
        // Edge fade for IFICIAL: sides fade first
        const edgeAnim = animate(0, 40, {
          duration: 1.0,
          ease: "easeInOut",
          onUpdate: (v) => {
            const edge = Math.min(45, v);
            const innerStart = edge + 10;
            const innerEnd = 100 - edge - 10;
            setIficialMask(
              `linear-gradient(90deg, rgba(0,0,0,0) ${edge}%, rgba(0,0,0,1) ${innerStart}%, rgba(0,0,0,1) ${innerEnd}%, rgba(0,0,0,0) ${100 - edge}%)`
            );
          }
        });
        // store stop function for cleanup
        controls.push({ stop: () => edgeAnim.stop() } as AnimationPlaybackControls);

        // When shorten done, mark final state visible
        setTimeout(() => {
          setShowFinalText(true);
          setTextAnimationComplete(true);
        }, 1000);
      }, 1200);
    }, 500); // Wait 500ms after scrambleComplete to ensure text animation is fully done

    return () => {
      clearTimeout(textAnimationDelay);
      if (innerTimeout) clearTimeout(innerTimeout);
      controls.forEach(ctrl => ctrl?.stop && ctrl.stop());
    };
  }, [scrambleComplete, barWidth, barCoverLeft, barCoverOpacity, barCoverStartLeft, barCoverWidth, barLeft, barShortenOpacity, barShortenWidth, ificialOpacity, ificialWidth, intelligenceTranslateX, textGap]);

  // Drive text scramble automatically (time-based)
  useEffect(() => {
    textProgress.set(0);
    animate(textProgress, 1, { duration: 5.0, ease: "easeInOut" });
  }, [textProgress]);

  // Calculate when last image starts and completes - much less scrolling needed
  const lastImageStart = lastImageStartCalc;
  const lastImageEnd = lastImageStart + (animationDuration * 2.5); // Much less scrolling - simplified

  // Title text moves UP and OFF the page as we scroll down (like scrolling past it)
  const titleY = useTransform(
    scrollYProgress,
    [lastImageStart, lastImageStart + (animationDuration * 1)],
    [0, -200], // Moves up and off screen quickly
    { clamp: true }
  );

  const titleOpacity = useTransform(
    scrollYProgress,
    [lastImageStart, lastImageStart + (animationDuration * 1)],
    [1, 0], // Fades out as it moves up
    { clamp: true }
  );

  // Statement text appears FROM BOTTOM when last image starts appearing
  // Starts floating up immediately when last image begins
  const statementOpacity = useTransform(
    scrollYProgress,
    [lastImageStart, lastImageEnd],
    [0, 1], // Start at 0% opacity when last image starts, go to 100%
    { clamp: true }
  );

  const statementY = useTransform(
    scrollYProgress,
    [lastImageStart, lastImageEnd],
    [200, 0], // Float up from below (starts at 200px below, moves to center)
    { clamp: true }
  );

  // Background fades to transparent as last image becomes full screen
  const backgroundColor = useTransform(
    scrollYProgress,
    [lastImageStart, lastImageStart + (animationDuration * 1.5)],
    ['#001032', 'transparent'],
    { clamp: true }
  );

  // Calculate container height based on when all images complete
  // Ensure enough scroll distance for all images to animate
  const containerHeight = Math.max(800, (allImagesCompleteProgress + 0.2) * 1000); // Add buffer

  return (
    <div ref={containerRef} className="relative" style={{ minHeight: `${containerHeight}vh` }}>
      {/* Fixed hero viewport - stays sticky until all animations complete */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <motion.div
          className="absolute inset-0 flex items-center justify-center overflow-hidden"
          style={{
            backgroundColor: backgroundColor
          }}
        >
          {/* Animated Text - Moves up and off page as last image expands */}
          <motion.div
            className="relative z-30 font-medium text-center w-full px-4"
            style={{
              fontFamily: 'Montserrat, sans-serif',
              opacity: textAnimationComplete ? titleOpacity : 1,
              y: textAnimationComplete ? titleY : 0
            }}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="flex items-center justify-center w-full"
            >
              {!showFinalText ? (
                // Initial: ARTIFICIAL INTELLIGENCE with scramble - All in one line
                <div ref={lineRef} className="relative flex items-center justify-center flex-nowrap whitespace-nowrap overflow-visible">
                  <ScrollTextScramble
                    text="ART"
                    className="text-[#F2FFB3] inline-block text-[40px] sm:text-[53px] md:text-[67px] lg:text-[80px] leading-tight whitespace-nowrap"
                    scrollProgress={textProgress}
                    startProgress={0}
                    endProgress={0.20}
                  />
                  <motion.span
                    ref={ificialRef}
                    className="relative inline-block z-20"
                    style={{
                      opacity: ificialOpacity,
                      width: ificialWidth,
                      overflow: "hidden",
                      minWidth: 0,
                      WebkitMaskImage: ificialMask,
                      maskImage: ificialMask
                    }}
                  >
                    <ScrollTextScramble
                      text="IFICIAL"
                      className="text-[#FC4015] inline-block text-[40px] sm:text-[53px] md:text-[67px] lg:text-[80px] leading-tight whitespace-nowrap"
                      scrollProgress={textProgress}
                      startProgress={0.05}
                      endProgress={0.25}
                    />
                    {/* Shorten bar */}
                    <motion.span
                      className="absolute top-1/2 -translate-y-1/2 z-30"
                      style={{
                        backgroundColor: '#F2FFB3',
                        height: '5px',
                        width: ificialWidth,
                        left: `${barLeft}px`,
                        opacity: barShortenOpacity
                      }}
                    />
                  </motion.span>
                  <motion.span
                    className="inline-block"
                    style={{ width: textGap, minWidth: 0 }}
                  />
                  {/* Cover bar across ART + IFICIAL + INTELLIGENCE */}
                  <motion.span
                    className="absolute top-1/2 -translate-y-1/2 z-30"
                    style={{
                      backgroundColor: '#F2FFB3',
                      height: '5px',
                      width: barCoverWidth,
                      left: barCoverLeft,
                      opacity: barCoverOpacity
                    }}
                  />
                  <motion.span
                    className="inline-block"
                    style={{ x: intelligenceTranslateX }}
                  >
                    <ScrollTextScramble
                      text="INTELLIGENCE"
                      className="text-[#FC4015] inline-block text-[40px] sm:text-[53px] md:text-[67px] lg:text-[80px] leading-tight whitespace-nowrap"
                      scrollProgress={textProgress}
                      startProgress={0.10}
                      endProgress={0.30}
                      onAnimationComplete={() => setScrambleComplete(true)}
                    />
                  </motion.span>
                </div>
              ) : (
                // Final: ART INTELLIGENCE - static, no replayed bar
                <div className="flex items-center justify-center flex-nowrap whitespace-nowrap overflow-visible relative gap-[1.5rem]">
                  <span className="text-[#F2FFB3] inline-block text-[40px] sm:text-[53px] md:text-[67px] lg:text-[80px] leading-tight whitespace-nowrap">
                    ART
                  </span>
                  <span className="text-[#FC4015] inline-block text-[40px] sm:text-[53px] md:text-[67px] lg:text-[80px] leading-tight whitespace-nowrap">
                    INTELLIGENCE
                  </span>
                </div>
              )}
            </motion.div>
          </motion.div>

          {/* Zooming Images - Behind text (z-10 is behind text z-30) */}
          {/* Last image needs to be at z-0, others at z-10 */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{ y: textAnimationComplete ? titleY : 0 }}
          >
            {artImages.map((image, index) => (
              <ZoomingImage
                key={index}
                image={image}
                index={index}
                scrollYProgress={scrollYProgress}
                textAnimationComplete={textAnimationComplete}
              />
            ))}
          </motion.div>

          {/* Statement Text - appears ONLY when last image is shown, overlaying the image */}
          <motion.div
            className="absolute inset-0 z-[50] flex items-center justify-center px-8 pointer-events-none"
            style={{
              opacity: textAnimationComplete ? statementOpacity : 0,
              y: textAnimationComplete ? statementY : 150
            }}
          >
            <div
              className="font-medium text-[#F2FFB3] text-[28px] text-center uppercase max-w-[1269px] leading-[45px]"
              style={{
                fontFamily: 'Montserrat, sans-serif',
              }}
            >
              <p>Lucid redefines the future of creativity, transforming AI into a trusted collaborator. With human artistry at its core, Lucid is the marketplace for authentic, ethical, and impactful rights-managed art that expresses the full spectrum of human art intelligence.</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export default function HeroWithTextAnimation() {
  return (
    <div className=" min-h-screen">
      <HeroSection />
    </div>
  );
}
