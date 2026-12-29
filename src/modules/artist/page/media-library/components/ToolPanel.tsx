import { useRouter } from "next/navigation";
import { Upload, Grid3x3, List, Filter, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui";
import type { ViewMode } from "../types";

interface ToolPanelProps {
    viewMode: ViewMode;
    showFilters: boolean;
    onViewModeChange: (mode: ViewMode) => void;
    onToggleFilters: () => void;
}

export default function ToolPanel({ viewMode, showFilters, onViewModeChange, onToggleFilters }: ToolPanelProps) {
    const router = useRouter();

    return (
        <div className="mb-6 bg-paper border border-grey-100  p-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-2">
                    <Button
                        variant="danger"
                        size="sm"
                        onClick={() => router.push('/artist/upload')}
                    >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Artwork
                    </Button>
                    {/* <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push('/artist/projects/create')}
                    >
                        <FolderPlus className="w-4 h-4 mr-2" />
                        New Project
                    </Button> */}
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onViewModeChange(viewMode === 'grid' ? 'list' : 'grid')}
                    >
                        {viewMode === 'grid' ? (
                            <>
                                <List className="w-4 h-4 mr-2" />
                                List View
                            </>
                        ) : (
                            <>
                                <Grid3x3 className="w-4 h-4 mr-2" />
                                Grid View
                            </>
                        )}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onToggleFilters}
                    >
                        <Filter className="w-4 h-4 mr-2" />
                        Filters
                        {showFilters ? (
                            <ChevronUp className="w-4 h-4 ml-2" />
                        ) : (
                            <ChevronDown className="w-4 h-4 ml-2" />
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}

