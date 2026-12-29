"use client";

import { useEffect, useRef } from "react";

export default function HomeComponentMobile() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = true;
      videoRef.current.play().catch((e) => console.log("Autoplay failed:", e));
    }
  }, []);

  return (
    <div className="relative w-full h-screen bg-night-sky overflow-hidden">
      <video
        ref={videoRef}
        className="absolute top-0 left-0 w-full h-full object-cover"
        // iOS requires playsInline for inline playback
        playsInline
        // Muted is required for autoplay
        muted
        // Autoplay attribute for standard behavior
        autoPlay
        // Loop if desired
        loop
        preload="auto"
      >
        {/* Prefer MP4 for iOS compatibility if available, otherwise WebM */}
        {/* Local MP4 fallback if the S3 WebM fails or isn't supported */}
        <source src="/vid/hero.mp4" type="video/mp4" />
        <source
          src="https://buck-lucid-ai.s3.us-west-2.amazonaws.com/artworks/35da1620-73ef-43f3-bd2a-6c56bb305b76.webm"
          type="video/webm"
        />
      </video>
    </div>
  );
}
