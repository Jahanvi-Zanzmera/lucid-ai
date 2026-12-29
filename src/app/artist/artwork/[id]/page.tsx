"use client";

import { useParams } from "next/navigation";
import ArtworkDetails from "@/components/composed/artwork/artwork-details";

export default function ArtworkDetailsPage() {
    const params = useParams();
    const artworkId = params.id as string;

    return <ArtworkDetails artworkId={artworkId} />;
}

