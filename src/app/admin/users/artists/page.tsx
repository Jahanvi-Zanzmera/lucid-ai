import ArtistTable from "@/modules/admin/page/users/artist-table";

export default function AdminArtistsPage() {
    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Artist Management</h1>
                    <p className="text-gray-600 mt-2">Manage all artists in the system with detailed information</p>
                </div>
                <ArtistTable />
            </div>
        </div>
    );
}

