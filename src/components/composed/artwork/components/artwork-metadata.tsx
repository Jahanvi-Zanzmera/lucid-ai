"use client";

import { ArtworkWithLicenses, ArtworkAsset } from "../artwork-details.types";
import { formatDate, getPPI, calculateDimensionsInInches } from "../artwork-details.utils";

interface ArtworkMetadataProps {
    artwork: ArtworkWithLicenses;
    currentAsset: ArtworkAsset;
}

export function ArtworkMetadata({ artwork, currentAsset }: ArtworkMetadataProps) {
    // Calculate image dimensions - prefer technicalMetadata, fallback to direct width/height
    const imageWidth = currentAsset?.technicalMetadata?.width || currentAsset?.width || 0;
    const imageHeight = currentAsset?.technicalMetadata?.height || currentAsset?.height || 0;
    const imageDimensions = imageWidth && imageHeight ? `${imageWidth} x ${imageHeight}` : '';

    // Extract PPI from fileSize or technicalMetadata
    const ppi = getPPI(currentAsset, artwork.fileSize);
    const { widthInches, heightInches } = calculateDimensionsInInches(imageWidth, imageHeight, ppi);

    // Get color space from technicalMetadata or default to RGB
    const colorSpace = currentAsset?.technicalMetadata?.colorSpace || 'RGB';

    return (
        <div className="border-gray-300 text-sm pt-10">
            <div className="mb-1">
                {imageDimensions ? (
                    <>
                        <span className="font-semibold">Largest Size:</span> {imageDimensions} px ({widthInches} x {heightInches} in) · {ppi} dpi · {colorSpace}
                    </>
                ) : (
                    <>
                        <span className="font-semibold">Largest Size:</span> Dimensions not available
                    </>
                )}
            </div>
            <div className="mb-1">
                <span className="font-semibold">Media ID:</span> {artwork.id}
            </div>
            <div className="mb-1">
                <span className="font-semibold">Upload date:</span> {formatDate(artwork.createdAt)}
            </div>
        </div>
    );
}

