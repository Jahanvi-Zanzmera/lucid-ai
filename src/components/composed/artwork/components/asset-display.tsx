/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import Image from "next/image";
import ImageLightbox from "@/components/ui/image-lightbox";
import Loader from "@/components/ui/loader";
import { ArtworkAsset, ArtworkWithLicenses } from "../artwork-details.types";
import { isVideoAsset, getAssetDisplayUrl } from "../artwork-details.utils";

interface AssetDisplayProps {
    artwork: ArtworkWithLicenses;
    currentAssetIndex: number;
    isSwitchingAsset?: boolean;
}

export function AssetDisplay({ artwork, currentAssetIndex, isSwitchingAsset = false }: AssetDisplayProps) {
    const [isImageLightboxOpen, setIsImageLightboxOpen] = useState(false);
    const [triggerRect, setTriggerRect] = useState<DOMRect | null>(null);

    const allAssets = artwork.assets || [];
    const primaryAssetIndex = artwork.primaryAssetIndex ?? 0;
    const safeIndex = currentAssetIndex < allAssets.length ? currentAssetIndex : primaryAssetIndex;
    const currentAsset = allAssets[safeIndex] || allAssets[0];
    const displayUrl = getAssetDisplayUrl(currentAsset);
    const isCurrentAssetVideo = isVideoAsset(currentAsset);

    const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isCurrentAssetVideo) {
            const rect = e.currentTarget.getBoundingClientRect();
            setTriggerRect(rect);
            setIsImageLightboxOpen(true);
        }
    };

    return (
        <>
            <div className="relative mb-4 mx-auto max-w-[85%]">
                {isSwitchingAsset && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-paper/80">
                        <Loader />
                    </div>
                )}
                <div
                    className="relative aspect-[16/10] w-full cursor-pointer"
                    onClick={handleImageClick}
                >
                    {isCurrentAssetVideo ? (
                        <video
                            src={displayUrl}
                            className="w-full h-full object-contain"
                            controls
                            playsInline
                            preload="metadata"
                        />
                    ) : (
                        <Image
                            src={displayUrl}
                            alt={`${artwork.title} - Image ${currentAssetIndex + 1}`}
                            fill
                            className="object-contain hover:opacity-90 transition-opacity"
                            priority
                        />
                    )}
                </div>
            </div>

            {/* Image Lightbox - Only for images, not videos */}
            {!isCurrentAssetVideo && (
                <ImageLightbox
                    isOpen={isImageLightboxOpen}
                    imageUrl={displayUrl}
                    alt={`${artwork.title} - Image ${currentAssetIndex + 1}`}
                    onClose={() => {
                        setIsImageLightboxOpen(false);
                        setTriggerRect(null);
                    }}
                    triggerRect={triggerRect}
                />
            )}
        </>
    );
}

