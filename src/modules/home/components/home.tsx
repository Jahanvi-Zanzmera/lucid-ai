/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
} from "framer-motion";

// All images from public folder - hero-assets directory
// 9 images total: first 8 exit/move outward, last one becomes full screen background
const artImages = [
  "/img/landing-page/blue-castle.png",
  "/img/landing-page/girl-hair-art.png",
  "/img/landing-page/chritian-girl.png",
  "/img/landing-page/car-and-beach.png",
  "/img/landing-page/pink-building.webp",
  "/img/landing-page/underwater-girl.png",
  // Final 2 images that move outward towards edges
  "/img/landing-page/swimmer.png",
  "/img/landing-page/girl-hair-art.png",
  // Last image (9) - becomes full screen background
  "/img/landing-page/three-eyes-girl.png",
];

interface ZoomingImageProps {
  image: string;
  index: number;
  scrollYProgress: any;
}

function ZoomingImage({ image, index, scrollYProgress }: ZoomingImageProps) {
  const ZOOM_OFF_COUNT = 6; // First 6 images exit off sides
  const LAST_IMAGE_INDEX_LOCAL = 8; // Last image becomes full screen
  const shouldExitOff = index < ZOOM_OFF_COUNT;
  const isFinalMovingImage =
    index >= ZOOM_OFF_COUNT && index < LAST_IMAGE_INDEX_LOCAL;
  const isLastImage = index === LAST_IMAGE_INDEX_LOCAL;

  // Adjust timing for 4-5 images visible simultaneously
  // When image 1 is leaving, image 4 should already be visible
  const animationDuration = 0.2; // Duration per image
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
    { clamp: !shouldExitOff }, // Clamp final images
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
    { clamp: !shouldExitOff && !isLastImage },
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
        { x: -1800, y: 0 }, // Move left towards left edge
        { x: 1800, y: 0 }, // Move right towards right edge
      ];
      return finalDirections[index - ZOOM_OFF_COUNT];
    }

    // First 6 images: exit off different sides of the page
    const exitDirections = [
      { x: -2500, y: 0 }, // Exit left
      { x: 2500, y: 0 }, // Exit right
      { x: 0, y: -2000 }, // Exit top
      { x: 0, y: 2000 }, // Exit bottom
      { x: -2200, y: -1500 }, // Exit top-left
      { x: 2200, y: 1500 }, // Exit bottom-right
    ];
    return exitDirections[index];
  };

  const direction = getDirection();

  // Position animation - all images start at center (0, 0) and move outward
  const xPos = useTransform(
    imageProgress,
    [0, shouldExitOff ? 1.5 : isLastImage ? 1.2 : 1],
    [0, direction.x],
    { clamp: !shouldExitOff && !isLastImage },
  );
  const yPos = useTransform(
    imageProgress,
    [0, shouldExitOff ? 1.5 : isLastImage ? 1.2 : 1],
    [0, direction.y],
    { clamp: !shouldExitOff && !isLastImage },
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
    { clamp: !shouldExitOff && !isLastImage },
  );

  // Images should always render, but opacity/visibility controlled by scroll progress
  // This ensures scroll animation works even if video hasn't started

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
        {/* Image container with overlay */}
        <div className="relative">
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
            }}
          />
          {/* Dark blue overlay */}
          <div
            className="absolute inset-0"
            style={
              {
                // backgroundColor: 'rgba(0, 16, 50, 0.65)',
              }
            }
          />
        </div>
      </motion.div>
    );
  }

  // All other images start at center and move outward
  return (
    <motion.div
      className="absolute left-[40%] top-[40%] -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const [textAnimationComplete, setTextAnimationComplete] = useState(false);
  const [videoStarted, setVideoStarted] = useState(false);
  // Initialize with consistent value for SSR (will update on client after mount)
  const [viewportHeight, setViewportHeight] = useState(1080);
  const viewportHeightRef = useRef(1080);

  // Calculate when all images finish animating - simplified
  const animationDuration = 0.2;
  const staggerInterval = 0.05;
  const LAST_IMAGE_INDEX = 8;
  const lastImageStartCalc = LAST_IMAGE_INDEX * staggerInterval;
  const lastImageEndCalc = lastImageStartCalc + animationDuration * 2.5; // Much less scrolling
  const allImagesCompleteProgress = lastImageEndCalc; // When all images are done

  // Calculate when last image starts and completes - much less scrolling needed
  const lastImageStart = lastImageStartCalc;
  const lastImageEnd = lastImageStart + animationDuration * 2.5; // Much less scrolling - simplified

  // Calculate responsive animation values based on viewport height
  // Use consistent initial value (1080) to avoid hydration mismatch
  const DEFAULT_VH = 1080;
  const titleYOffset = viewportHeight * 0.18; // ~18% of viewport height (scales from ~200px on 1080p)
  const statementYOffset = viewportHeight * 0.18; // ~18% of viewport height (scales from ~200px on 1080p)

  // Use motion values for responsive animations - initialize with consistent value for SSR
  const titleY = useMotionValue(0);
  const statementY = useMotionValue(DEFAULT_VH * 0.18);
  const initialStatementY = useMotionValue(DEFAULT_VH * 0.14); // Use motion value for responsive initial position

  // Track viewport height for responsive animations (client-side only)
  useEffect(() => {
    const updateViewportHeight = () => {
      const height = window.innerHeight;
      setViewportHeight(height);
      viewportHeightRef.current = height;
      // Update motion values with responsive values based on actual viewport height
      const currentStatementYOffset = height * 0.18;
      const currentInitialStatementY = height * 0.14;
      statementY.set(currentStatementYOffset);
      initialStatementY.set(currentInitialStatementY);
    };

    // Update immediately and on resize (only runs on client)
    updateViewportHeight();
    window.addEventListener("resize", updateViewportHeight);
    // Also update after a small delay to catch mobile browser UI changes
    const timeoutId = setTimeout(updateViewportHeight, 100);

    return () => {
      window.removeEventListener("resize", updateViewportHeight);
      clearTimeout(timeoutId);
    };
  }, []);

  // Temporarily disabled for video test
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // Lock scroll while video is playing
  useEffect(() => {
    if (!textAnimationComplete) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [textAnimationComplete]);

  // Scroll progress is tracked via scrollYProgress transform

  // Fallback: Show images after 4 seconds if video hasn't started (for mobile devices that block autoplay)
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      const video = videoRef.current;
      // Only trigger fallback if video is NOT playing and hasn't started
      if (!videoStarted && (!video || video.paused)) {
        setTextAnimationComplete(true);
      }
    }, 8000);

    return () => clearTimeout(fallbackTimer);
  }, [videoStarted]);

  // Handle video play with aggressive mobile autoplay handling
  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      console.warn("Video ref is null");
      return;
    }

    console.log("Video element found:", {
      tagName: video.tagName,
      src: video.src,
      currentSrc: video.currentSrc,
      readyState: video.readyState,
      networkState: video.networkState,
      paused: video.paused,
      muted: video.muted,
      playsInline: video.playsInline,
    });

    let playAttempted = false;
    let interactionListenersAdded = false;

    // Check for WebM support immediately
    const checkSupport = () => {
      const canPlayWebM = video.canPlayType("video/webm");
      console.log("WebM Support Check:", canPlayWebM);

      if (canPlayWebM === "") {
        console.warn(
          "Browser does not support WebM. Triggering fallback immediately.",
        );
        setTextAnimationComplete(true);
        return false;
      }
      return true;
    };

    if (!checkSupport()) return;

    const tryPlayVideo = async () => {
      // Don't try if already playing
      if (!video.paused) return;
      if (video.ended) return;

      try {
        // Ensure video is muted and has playsInline for mobile
        video.muted = true;
        video.playsInline = true;

        const playPromise = video.play();
        if (playPromise !== undefined) {
          await playPromise;
          playAttempted = true;
        }
      } catch (error) {
        // Autoplay was prevented - common on mobile
        if (!interactionListenersAdded) {
          addInteractionListeners();
          interactionListenersAdded = true;
        }
      }
    };

    const addInteractionListeners = () => {
      const playOnInteraction = () => {
        tryPlayVideo();
        // Remove listeners after first interaction
        document.removeEventListener("touchstart", playOnInteraction);
        document.removeEventListener("touchend", playOnInteraction);
        document.removeEventListener("click", playOnInteraction);
        document.removeEventListener("scroll", playOnInteraction);
        window.removeEventListener("focus", playOnInteraction);
      };

      // Add multiple interaction listeners for mobile
      document.addEventListener("touchstart", playOnInteraction, {
        once: true,
        passive: true,
      });
      document.addEventListener("touchend", playOnInteraction, {
        once: true,
        passive: true,
      });
      document.addEventListener("click", playOnInteraction, { once: true });
      document.addEventListener("scroll", playOnInteraction, {
        once: true,
        passive: true,
      });
      window.addEventListener("focus", playOnInteraction, { once: true });
    };

    const handlePlay = () => {
      setVideoStarted(true);
      // Don't complete text animation on play - wait for end
      // setTextAnimationComplete(true);
      playAttempted = true;
    };

    const handleEnded = () => {
      if (video.duration && video.duration > 0) {
        video.pause();
      }
      setTextAnimationComplete(true);
    };

    const handleError = (e: Event) => {
      console.error("Video error:", e);
      const video = videoRef.current;
      if (video) {
        console.error("Video error details:", {
          error: video.error,
          errorCode: video.error?.code,
          errorMessage: video.error?.message,
          networkState: video.networkState,
          readyState: video.readyState,
          src: video.currentSrc || video.src,
          sources: Array.from(video.querySelectorAll("source")).map((s) => ({
            src: s.src,
            type: s.type,
          })),
        });
      }
      // Show images immediately if video fails
      setTextAnimationComplete(true);
    };

    const handleLoadedMetadata = () => {
      console.log("Video metadata loaded:", {
        duration: video.duration,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
        readyState: video.readyState,
      });
      // Try to play when metadata is loaded
      tryPlayVideo();
    };

    const handleCanPlay = () => {
      // Try to play when video can play
      tryPlayVideo();
    };

    const handleCanPlayThrough = () => {
      // Try to play when video can play through
      tryPlayVideo();
    };

    // Handle page visibility - play when page becomes visible
    const handleVisibilityChange = () => {
      if (!document.hidden && video.paused) {
        tryPlayVideo();
      }
    };

    // Add event listeners
    video.addEventListener("play", handlePlay);
    video.addEventListener("ended", handleEnded);
    video.addEventListener("error", handleError);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("canplay", handleCanPlay);
    video.addEventListener("canplaythrough", handleCanPlayThrough);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Load the video
    if (video.readyState === 0) {
      video.load();
    }

    // Try to play immediately
    tryPlayVideo();

    // Also try after delays (for slow connections)
    const timeout1 = setTimeout(tryPlayVideo, 300);
    const timeout2 = setTimeout(tryPlayVideo, 1000);

    // Add interaction listeners as fallback
    addInteractionListeners();

    return () => {
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("ended", handleEnded);
      video.removeEventListener("error", handleError);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("canplay", handleCanPlay);
      video.removeEventListener("canplaythrough", handleCanPlayThrough);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, []);

  // Lock scrolling only when animation is complete and user tries to scroll past
  useEffect(() => {
    if (!textAnimationComplete) return;

    let lastTouchY = 0;

    const handleWheel = (e: WheelEvent) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const containerTop = rect.top + scrollTop;
      const currentScroll = scrollTop;

      // Calculate max scroll based on allImagesCompleteProgress
      const maxScroll = containerTop + rect.height * allImagesCompleteProgress;

      // Only prevent scrolling DOWN when we've reached the max scroll point
      // Allow scrolling UP at any time
      if (currentScroll >= maxScroll && e.deltaY > 0) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) {
        lastTouchY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const containerTop = rect.top + scrollTop;
      const maxScroll = containerTop + rect.height * allImagesCompleteProgress;

      // Only prevent touch scrolling when we've reached the max scroll point
      if (scrollTop >= maxScroll && e.touches[0]) {
        const touchY = e.touches[0].clientY;
        // If scrolling down (touch moving up), prevent it
        if (touchY < lastTouchY) {
          e.preventDefault();
        }
        lastTouchY = touchY;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const containerTop = rect.top + scrollTop;
        const maxScroll =
          containerTop + rect.height * allImagesCompleteProgress;

        // Only prevent scrolling DOWN when we've reached the max scroll point
        if (scrollTop >= maxScroll) {
          e.preventDefault();
        }
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [textAnimationComplete, allImagesCompleteProgress]);

  // Update titleY based on scroll progress with responsive values
  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const titleStart = lastImageStart;
    const titleEnd = lastImageStart + animationDuration * 1;
    const currentTitleYOffset = viewportHeightRef.current * 0.18;

    if (latest >= titleStart && latest <= titleEnd) {
      const progress = (latest - titleStart) / (titleEnd - titleStart);
      const clampedProgress = Math.max(0, Math.min(1, progress));
      titleY.set(-currentTitleYOffset * clampedProgress);
    } else if (latest > titleEnd) {
      titleY.set(-currentTitleYOffset);
    } else {
      titleY.set(0);
    }
  });

  // Statement text opacity
  // Staggered text opacity for paragraphs
  const textDuration = lastImageEnd - lastImageStart;

  const para1Opacity = useTransform(
    smoothProgress,
    [lastImageStart, lastImageStart + textDuration * 0.65],
    [0, 1],
    { clamp: true },
  );

  const para2Opacity = useTransform(
    smoothProgress,
    [lastImageStart + textDuration * 0.35, lastImageEnd],
    [0, 1],
    { clamp: true },
  );

  // Update statementY based on scroll progress with responsive values
  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const currentStatementYOffset = viewportHeightRef.current * 0.18;

    if (latest >= lastImageStart && latest <= lastImageEnd) {
      const progress =
        (latest - lastImageStart) / (lastImageEnd - lastImageStart);
      const clampedProgress = Math.max(0, Math.min(1, progress));
      statementY.set(currentStatementYOffset * (1 - clampedProgress));
    } else if (latest > lastImageEnd) {
      statementY.set(0);
    } else {
      statementY.set(currentStatementYOffset);
    }
  });

  // Background fades to transparent as last image becomes full screen
  // const backgroundColor = useTransform(
  //   smoothProgress,
  //   [lastImageStart, lastImageStart + (animationDuration * 1.5)],
  //   ['#001032', 'transparent'],
  //   { clamp: true }
  // );

  // Calculate container height based on when all images complete
  // Ensure enough scroll distance for all images to animate
  const containerHeight = Math.max(
    800,
    (allImagesCompleteProgress + 0.2) * 1000,
  ); // Add buffer

  return (
    <div
      ref={containerRef}
      className="relative -mt-[80px]"
      style={{ minHeight: `${containerHeight}vh` }}
    >
      <div
        className="sticky top-0 w-full overflow-hidden"
        style={{ height: "100dvh" }}
      >
        <motion.div
          className="absolute inset-0 flex items-center justify-center overflow-hidden"
          style={{
            // backgroundColor: backgroundColor,
            width: "100%",
            height: "100%",
          }}
        >
          {/* Video Background */}
          <div className="absolute inset-0 z-[0] overflow-hidden bg-night-sky flex items-center justify-center">
            <video
              ref={videoRef}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 object-contain"
              muted
              playsInline
              autoPlay
              loop={false}
              preload="auto"
              onPlay={() => setVideoStarted(true)}
              onEnded={() => setTextAnimationComplete(true)}
              onError={(e) => {
                console.error("Video error:", e);
                setTextAnimationComplete(true);
              }}
              style={{
                pointerEvents: "none",
                backgroundColor: 'var(--color-night-sky)',
                width: "85vw",
                height: "auto",
                maxWidth: "85vw",
                maxHeight: "80vh",
                objectFit: "contain",
                objectPosition: "center center",
              }}
            >
              <source
                // src="https://buck-lucid-ai.s3.us-west-2.amazonaws.com/artworks/c86525c2-fbf9-4323-b12e-507410a4c770.mp4" -- tiger
                src="/vid/hero.mp4" 
                type="video/mp4"
              />
              <source
                src="/vid/hero.webm"
                type="video/webm"
              />
              Your browser does not support the video tag.
            </video>
          </div>

          {/* Zooming Images - Behind text (z-10 is behind text z-30) */}
          <motion.div
            className={`absolute inset-0 pointer-events-none z-[10] transition-opacity duration-1000 ${!textAnimationComplete ? "opacity-0" : "opacity-100"}`}
            style={{ y: textAnimationComplete ? titleY : 0 }}
          >
            {artImages.map((image, index) => (
              <ZoomingImage
                key={index}
                image={image}
                index={index}
                scrollYProgress={smoothProgress}
              />
            ))}
          </motion.div>

          {/* Statement Text - appears ONLY when last image is shown, overlaying the image */}
          <motion.div
            className="absolute top-[80px] bottom-0 w-full z-[50] flex items-center justify-center px-6 sm:px-10 md:px-14 lg:px-20 pointer-events-none"
            style={{
              // Parent stays visible once active, children handle opacity
              opacity: textAnimationComplete ? 1 : 0,
              y: textAnimationComplete ? statementY : initialStatementY,
            }}
          >
            <div className="font-montserrat text-keylime text-[22px] md:text-[20px] lg:text-[24px] xl:text-[30px] 2xl:text-[30px] text-center uppercase tracking-[0.15em] max-w-[85%] sm:max-w-[80%] md:max-w-[85%] lg:max-w-[1000px] xl:max-w-[1200px] 2xl:max-w-[1400px] pt-8">
              <motion.p style={{ opacity: para1Opacity }}>
                lucid art intelligence brings clarity in creation. here, art and
                ai converge to elevate human artistry, transforming artificial
                intelligence into a trusted collaborator.
              </motion.p>
              <motion.p className="mt-6" style={{ opacity: para2Opacity }}>
                lucid is the marketplace for ethical, rights-managed art,
                expressing the full spectrum of human art intelligence.
              </motion.p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export default function HomeComponent() {
  return (
    <div className="min-h-screen ">
      <HeroSection />
    </div>
  );
}
