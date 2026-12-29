"use client";

import Link from "next/link";
import Image from "next/image";
import { HorizontalSlider } from "../horizontal-slider";
import { ArtworkWithLicenses } from "../artwork-details.types";
import { isVideoAsset } from "../artwork-details.utils";

interface ArtistArtworksProps {
    artistArtworks: ArtworkWithLicenses[];
    userRole: string;
}

export function ArtistArtworks({ artistArtworks, userRole }: ArtistArtworksProps) {
    const validArtistArtworks = artistArtworks.filter((artistArtwork) => {
        const asset = artistArtwork.assets?.[artistArtwork.primaryAssetIndex ?? 0];
        return asset?.url;
    });

    if (validArtistArtworks.length === 0) {
        return null;
    }

    return (
        <div className="px-6 sm:px-12 py-8 w-full max-w-full overflow-x-hidden">
            <div className="border-t-2 border-gray-300 pt-4">
                <h2 className="text-2xl font-semibold mb-4">Also by this artist</h2>
            </div>

            <div className="p-3">
                <HorizontalSlider>
                    {validArtistArtworks.map((artistArtwork) => {
                        const asset = artistArtwork.assets?.[artistArtwork.primaryAssetIndex ?? 0];
                        // Use non-watermarked URL for "Also by this artist" section
                        const assetUrl = asset?.url || "";
                        if (!assetUrl) return null;
                        const isAssetVideo = isVideoAsset(asset || {});

                        return (
                            <Link
                                href={`/${userRole}/artwork/${artistArtwork.id}`}
                                key={artistArtwork.id}
                                className="relative flex-shrink-0 aspect-square w-48 sm:w-56 overflow-hidden bg-gray-100"
                            >
                                {isAssetVideo ? (
                                    <video
                                        src={assetUrl}
                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                        muted
                                        playsInline
                                        preload="metadata"
                                    />
                                ) : (
                                    <Image
                                        src={assetUrl}
                                        alt={artistArtwork.title}
                                        fill
                                        className="object-cover hover:scale-105 transition-transform duration-300"
                                        unoptimized={assetUrl?.startsWith('http')}
                                        sizes="(max-width: 640px) 192px, 224px"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </HorizontalSlider>

                {/* "Show all" button if more than 15 artworks */}
                {validArtistArtworks.length > 15 && (
                    <div className="mt-4">
                        <button className="text-sm font-medium text-blue-600 hover:underline">
                            Show all related art
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

