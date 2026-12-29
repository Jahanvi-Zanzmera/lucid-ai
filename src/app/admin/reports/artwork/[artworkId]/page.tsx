"use client";

import { useParams } from "next/navigation";
import ArtworkReportsPage from "@/modules/admin/page/reports/artwork-reports-page";

export default function ArtworkReportsRoute() {
    const params = useParams();
    const artworkId = params.artworkId as string;

    return <ArtworkReportsPage artworkId={artworkId} />;
}

