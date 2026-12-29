import ArtworksTable from "@/modules/admin/page/artworks/artworks-table";

export default function AdminArtworksPage() {
    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Artworks Management</h1>
                    <p className="text-gray-600 mt-2">Review and manage all artworks</p>
                </div>
                <ArtworksTable />
            </div>
        </div>
    );
}


