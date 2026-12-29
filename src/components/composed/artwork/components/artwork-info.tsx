"use client";

import Image from "next/image";
import Link from "next/link";
import { ArtworkWithLicenses } from "../artwork-details.types";

interface ArtworkInfoProps {
    artwork: ArtworkWithLicenses;
    artistAvatarError: boolean;
    onArtistAvatarError: () => void;
}

export function ArtworkInfo({ artwork, artistAvatarError, onArtistAvatarError }: ArtworkInfoProps) {
    return (
        <div className="mt-2">
            <div className="space-y-4">
                <div>
                    <h3 className="text-sm font-medium mb-2">Vision for work:</h3>
                    <div className="flex flex-wrap gap-2">
                        <p className="text-sm text-gray-600">
                            {artwork.description || 'No description'}
                        </p>
                    </div>
                </div>

                <div>
                    <h3 className="text-sm font-medium mb-2">Tools Used:</h3>
                    <div className="flex flex-wrap gap-2">
                        <p className="text-sm text-gray-600">
                            {artwork.toolsUsed || 'No tools used'}
                        </p>
                    </div>
                </div>

                {artwork.artist && (() => {
                    const artistAvatarUrl = (artwork.artist as { avatarUrl?: string; avtarUrl?: string }).avatarUrl || artwork.artist.avtarUrl;
                    return (
                        <div className="flex items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-muted overflow-hidden relative flex-shrink-0">
                                {artistAvatarUrl && !artistAvatarError ? (
                                    <Image
                                        src={artistAvatarUrl}
                                        alt={artwork.artist.username}
                                        fill
                                        className="object-cover"
                                        onError={onArtistAvatarError}
                                    />
                                ) : (
                                    <div className="w-full h-full rounded-full flex items-center justify-center bg-night-sky/10 text-tengerine font-medium text-sm">
                                        {artwork.artist.username.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>
                            {/* <h3 className="text-sm font-medium whitespace-nowrap">Artist:</h3> */}
                            <Link className="text-sm text-tangerine hover:underline" href={`/artist/profile/${artwork.artist.id}`}>
                                {artwork.artist.username}&apos;s Art
                            </Link>
                        </div>
                    );
                })()}
            </div>
        </div>
    );
}

