/* eslint-disable @typescript-eslint/no-unused-vars */
 
"use client";

import Link from "next/link";
import Image from "next/image";
import { HorizontalSlider } from "../horizontal-slider";
import { RelatedImage, ArtworkWithLicenses } from "../artwork-details.types";
import { isVideoAsset, getAssetDisplayUrl } from "../artwork-details.utils";

interface RelatedArtworksProps {
    similarImages: RelatedImage[];
    userRole: string;
    onAssetClick?: (assetIndex: number) => void;
}

export function RelatedArtworks({ similarImages, userRole, onAssetClick }: RelatedArtworksProps) {
    return (
        <div className="px-6 sm:px-12 w-full max-w-full overflow-x-hidden">
            <div className="border-t-2 border-gray-300 pt-4">
                <h2 className="text-2xl font-semibold mb-4">Related Images</h2>
            </div>

            <HorizontalSlider className="p-3">
                {similarImages.length > 0 ? (
                    similarImages.map((item, index) => {
                        // If it's from the current artwork, don't make it a link (or make it scroll to top)
                        // Otherwise, link to the artwork page
                        const isCurrentArtworkAsset = item.isCurrentArtworkAsset === true;

                        const content = (
                            <>
                                {item.isVideo ? (
                                    <video
                                        src={item.imageUrl}
                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                        muted
                                        playsInline
                                        preload="metadata"
                                    />
                                ) : (
                                    <Image
                                        src={item.imageUrl}
                                        alt={item.title || `Related image ${index + 1}`}
                                        fill
                                        className="object-cover hover:scale-105 transition-transform duration-300"
                                        unoptimized={item.imageUrl?.startsWith('http')}
                                        sizes="(max-width: 640px) 192px, 224px"
                                    />
                                )}
                            </>
                        );

                        if (isCurrentArtworkAsset) {
                            // For current artwork assets, make them clickable to switch main display
                            const assetIndex = item.assetIndex;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => assetIndex !== undefined && onAssetClick?.(assetIndex)}
                                    className="flex-shrink-0 aspect-square relative bg-gray-100 w-48 sm:w-56 cursor-pointer hover:opacity-90 transition-opacity overflow-hidden opacity-70 hover:opacity-100"
                                    type="button"
                                    aria-label={`View ${item.title}`}
                                >
                                    {content}
                                </button>
                            );
                        }

                        // For similar artworks, link to their artwork page
                        return (
                            <Link
                                href={`/${userRole}/artwork/${item.id}`}
                                key={item.id}
                                className="flex-shrink-0 aspect-square relative overflow-hidden bg-gray-100 w-48 sm:w-56"
                            >
                                {content}
                            </Link>
                        );
                    })
                ) : (
                    <div className="text-center text-gray-500 py-8">
                        No related images available
                    </div>
                )}
            </HorizontalSlider>
        </div>
    );
}

