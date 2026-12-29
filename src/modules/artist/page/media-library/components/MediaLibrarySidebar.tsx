/* eslint-disable @typescript-eslint/no-unused-vars */
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Folder, FolderOpen, FolderPlus, ImageIcon, Calendar, Eye, EyeOff, Pencil } from "lucide-react";
import { Button } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { FileUploadArea } from "@/modules/artist/components/upload/file-upload-area";
import { useFileUpload } from "@/modules/artist/hooks/use-file-upload";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { Project, Artwork } from "@/api/artist/type";
import type { ProjectStatusFilter, ProjectSortOption } from "../types";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";
import { artistApi } from "@/api/artist";

interface MediaLibrarySidebarProps {
    projects: Project[];
    selectedProjectId: string | null;
    projectSearchQuery: string;
    projectStatusFilter: ProjectStatusFilter;
    projectSortOption: ProjectSortOption;
    stats: {
        totalArtworks: number;
        totalProjects: number;
        publishedProjects: number;
        draftProjects: number;
        totalMediaItems: number;
    };
    onProjectSelect: (projectId: string | null) => void;
    onProjectSearchChange: (query: string) => void;
    onProjectStatusFilterChange: (filter: ProjectStatusFilter) => void;
    onProjectSortChange: (sort: ProjectSortOption) => void;
    onProjectArchived: (projectId: string) => Promise<void> | void;
    onProjectUnarchived: (projectId: string) => Promise<void> | void;
    onProjectUpdated?: (projectId: string) => Promise<void> | void;
    onArtworksDropped?: (projectId: string, artworkIds: string[]) => Promise<void> | void;
    selectedArtworkIds?: Set<string>;
    artworks?: Artwork[]; // Add artworks prop for validation
}

export default function MediaLibrarySidebar({
    projects,
    selectedProjectId,
    projectSearchQuery,
    projectStatusFilter,
    projectSortOption,
    stats,
    onProjectSelect,
    onProjectSearchChange,
    onProjectStatusFilterChange,
    onProjectSortChange,
    onProjectArchived,
    onProjectUnarchived,
    onProjectUpdated,
    onArtworksDropped,
    selectedArtworkIds = new Set(),
    artworks = [],
    className
}: MediaLibrarySidebarProps & { className?: string }) {
    const router = useRouter();
    const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
    const [unarchiveDialogOpen, setUnarchiveDialogOpen] = useState(false);
    const [addArtworksDialogOpen, setAddArtworksDialogOpen] = useState(false);
    const [projectPendingArchive, setProjectPendingArchive] = useState<Project | null>(null);
    const [projectPendingUnarchive, setProjectPendingUnarchive] = useState<Project | null>(null);
    const [projectPendingAddArtworks, setProjectPendingAddArtworks] = useState<Project | null>(null);
    const [artworkIdsToAdd, setArtworkIdsToAdd] = useState<string[]>([]);
    const [isArchiving, setIsArchiving] = useState(false);
    const [isUnarchiving, setIsUnarchiving] = useState(false);
    const [isAddingArtworks, setIsAddingArtworks] = useState(false);
    const [isUpdatingProject, setIsUpdatingProject] = useState(false);
    const [dragOverProjectId, setDragOverProjectId] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragCount, setDragCount] = useState(0);
    const [successProjectId, setSuccessProjectId] = useState<string | null>(null);
    const [projectBeingEdited, setProjectBeingEdited] = useState<Project | null>(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editProjectData, setEditProjectData] = useState<{
        title: string;
        description: string;
        status: Project["status"];
    }>({
        title: "",
        description: "",
        status: "draft",
    });

    const [deleteProjectDialogOpen, setDeleteProjectDialogOpen] = useState(false);
    const [isDeletingProject, setIsDeletingProject] = useState(false);

    // File upload for cover image in edit dialog
    const {
        files: editFiles,
        filePreviews: editFilePreviews,
        fileTypes: editFileTypes,
        fileError: editFileError,
        replaceFiles: editReplaceFiles,
        removeFile: editRemoveFile,
        clearAllFiles: editClearAllFiles,
        setExistingPreviews: editSetExistingPreviews,
    } = useFileUpload({ maxFiles: 1 });

    const handleArchiveDialogOpenChange = (open: boolean) => {
        if (!open && !isArchiving) {
            setProjectPendingArchive(null);
        }
        setArchiveDialogOpen(open);
    };

    const handleUnarchiveDialogOpenChange = (open: boolean) => {
        if (!open && !isUnarchiving) {
            setProjectPendingUnarchive(null);
        }
        setUnarchiveDialogOpen(open);
    };

    const handleArchiveProject = (project: Project) => {
        setProjectPendingArchive(project);
        setArchiveDialogOpen(true);
    };

    const handleUnarchiveProject = (project: Project) => {
        setProjectPendingUnarchive(project);
        setUnarchiveDialogOpen(true);
    };

    const confirmArchive = async () => {
        if (!projectPendingArchive) return;

        setIsArchiving(true);
        try {
            const response = await artistApi.archiveProject(projectPendingArchive.id);
            if (!response.success) {
                throw new Error(response.message || "Failed to archive project");
            }

            const archivedCount = response.data?.archivedArtworks ?? 0;
            const successMessage = response.message || (archivedCount
                ? `Project archived successfully (${archivedCount} artwork${archivedCount === 1 ? '' : 's'} archived)`
                : "Project archived successfully");
            toast.success(successMessage);

            await onProjectArchived(projectPendingArchive.id);
        } catch (error) {
            console.error("Error archiving project:", error);
            toast.error(error instanceof Error ? error.message : "Failed to archive project");
        } finally {
            setIsArchiving(false);
            setArchiveDialogOpen(false);
            setProjectPendingArchive(null);
        }
    };

    const confirmUnarchive = async () => {
        if (!projectPendingUnarchive) return;

        setIsUnarchiving(true);
        try {
            const response = await artistApi.unarchiveProject(projectPendingUnarchive.id);
            if (!response.success) {
                throw new Error(response.message || "Failed to unarchive project");
            }

            const unarchivedCount = response.data?.unarchivedArtworks ?? 0;
            const successMessage = response.message || (unarchivedCount
                ? `Project unarchived successfully (${unarchivedCount} artwork${unarchivedCount === 1 ? '' : 's'} unarchived)`
                : "Project unarchived successfully");
            toast.success(successMessage);

            await onProjectUnarchived(projectPendingUnarchive.id);
        } catch (error) {
            console.error("Error unarchiving project:", error);
            toast.error(error instanceof Error ? error.message : "Failed to unarchive project");
        } finally {
            setIsUnarchiving(false);
            setUnarchiveDialogOpen(false);
            setProjectPendingUnarchive(null);
        }
    };

    const handleDragOver = (e: React.DragEvent, projectId: string) => {
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = 'move';
        setDragOverProjectId(projectId);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        // Only clear if we're leaving the project area entirely
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const x = e.clientX;
        const y = e.clientY;
        if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
            setDragOverProjectId(null);
            // Check if leaving the entire sidebar
            const sidebarRect = (e.currentTarget as HTMLElement).closest('.sidebar-container')?.getBoundingClientRect();
            if (sidebarRect && (x < sidebarRect.left || x > sidebarRect.right || y < sidebarRect.top || y > sidebarRect.bottom)) {
                setIsDragging(false);
                setDragCount(0);
            }
        }
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);

        // Try to get drag count from data transfer or selected items
        try {
            const dragData = e.dataTransfer.getData('application/json');
            if (dragData) {
                const count = selectedArtworkIds.size > 0 ? selectedArtworkIds.size : 1;
                setDragCount(count);
            } else {
                setDragCount(selectedArtworkIds.size || 1);
            }
        } catch {
            setDragCount(selectedArtworkIds.size || 1);
        }
    };

    const handleDrop = (e: React.DragEvent, project: Project) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOverProjectId(null);
        setIsDragging(false);
        setDragCount(0);

        try {
            // Get dragged artwork ID from data transfer
            const dragData = e.dataTransfer.getData('application/json');
            if (!dragData) return;

            const { artworkId } = JSON.parse(dragData);

            // Get all selected artwork IDs (including the dragged one)
            const selectedMediaItems = Array.from(selectedArtworkIds);
            const artworkIds = new Set<string>();

            // Add the dragged artwork
            if (artworkId) {
                artworkIds.add(artworkId);
            }

            // Add other selected artworks (extract artworkId from media item IDs)
            selectedMediaItems.forEach(mediaItemId => {
                // Media item ID format is "artworkId-index", so extract artworkId
                const parts = mediaItemId.split('-');
                if (parts.length > 0) {
                    artworkIds.add(parts[0]);
                }
            });

            const artworkIdsArray = Array.from(artworkIds);
            if (artworkIdsArray.length === 0) return;

            // Show confirm dialog
            setProjectPendingAddArtworks(project);
            setArtworkIdsToAdd(artworkIdsArray);
            setAddArtworksDialogOpen(true);
        } catch (error) {
            console.error("Error handling drop:", error);
        }
    };

    const confirmAddArtworks = async () => {
        if (!projectPendingAddArtworks || artworkIdsToAdd.length === 0) return;

        // Validate: Check if any artwork already belongs to another project
        const artworksWithProjects: Array<{ id: string; title: string; projectId: string }> = [];
        const targetProjectId = projectPendingAddArtworks.id;

        for (const artworkId of artworkIdsToAdd) {
            const artwork = artworks.find(aw => aw.id === artworkId);
            if (artwork && artwork.projectId && artwork.projectId !== targetProjectId) {
                // Find the project name for better error message
                const existingProject = projects.find(p => p.id === artwork.projectId);
                artworksWithProjects.push({
                    id: artwork.id,
                    title: artwork.title || 'Untitled',
                    projectId: artwork.projectId
                });
            }
        }

        // If any artworks already belong to another project, show error and prevent addition
        if (artworksWithProjects.length > 0) {
            const artworkTitles = artworksWithProjects.map(aw => `"${aw.title}"`).join(', ');
            const projectNames = artworksWithProjects.map(aw => {
                const project = projects.find(p => p.id === aw.projectId);
                return project ? `"${project.title}"` : 'another project';
            });
            const uniqueProjectNames = Array.from(new Set(projectNames));

            if (artworksWithProjects.length === 1) {
                toast.error(
                    `Cannot add artwork ${artworkTitles}. It already belongs to ${uniqueProjectNames[0]}.`
                );
            } else {
                toast.error(
                    `Cannot add ${artworksWithProjects.length} artwork(s). They already belong to other projects.`
                );
            }
            setAddArtworksDialogOpen(false);
            setProjectPendingAddArtworks(null);
            setArtworkIdsToAdd([]);
            return;
        }

        setIsAddingArtworks(true);
        try {
            const response = await artistApi.updateProject(projectPendingAddArtworks.id, {
                addArtworkIds: artworkIdsToAdd
            } as Record<string, unknown>);

            if (!response.success) {
                throw new Error(response.message || "Failed to add artworks to project");
            }

            toast.success(response.message || `${artworkIdsToAdd.length} artwork(s) added to project successfully`);

            // Show success animation
            setSuccessProjectId(projectPendingAddArtworks.id);
            setTimeout(() => setSuccessProjectId(null), 2000);

            if (onArtworksDropped) {
                await onArtworksDropped(projectPendingAddArtworks.id, artworkIdsToAdd);
            }
        } catch (error) {
            console.error("Error adding artworks to project:", error);
            toast.error(error instanceof Error ? error.message : "Failed to add artworks to project");
        } finally {
            setIsAddingArtworks(false);
            setAddArtworksDialogOpen(false);
            setProjectPendingAddArtworks(null);
            setArtworkIdsToAdd([]);
        }
    };

    const openEditDialog = (project: Project) => {
        setProjectBeingEdited(project);
        setEditProjectData({
            title: project.title || "",
            description: project.description || "",
            status: project.status,
        });
        // Clear any previous file uploads
        editClearAllFiles();
        // Set existing cover image if available
        if (project.coverImage?.url) {
            editSetExistingPreviews([project.coverImage.url], ['image']);
        }
        setEditDialogOpen(true);
    };

    const closeEditDialog = () => {
        if (isUpdatingProject) return;
        setEditDialogOpen(false);
        setProjectBeingEdited(null);
        editClearAllFiles();
    };

    const handleEditFieldChange = (field: "title" | "description", value: string) => {
        setEditProjectData((prev) => ({ ...prev, [field]: value }));
    };

    const handleEditStatusChange = (status: Project["status"]) => {
        setEditProjectData((prev) => ({ ...prev, status }));
    };

    const handleUpdateProject = async () => {
        if (!projectBeingEdited) return;
        if (!editProjectData.title.trim()) {
            toast.error("Project title is required");
            return;
        }

        setIsUpdatingProject(true);
        try {
            const coverImageFile = editFiles.length > 0 ? editFiles[0] : undefined;
            const response = await artistApi.updateProject(
                projectBeingEdited.id,
                {
                    title: editProjectData.title.trim(),
                    description: editProjectData.description.trim(),
                    status: editProjectData.status,
                } as Record<string, unknown>,
                coverImageFile
            );

            if (!response.success) {
                throw new Error(response.message || "Failed to update project");
            }

            toast.success(response.message || `"${editProjectData.title}" updated successfully`);

            if (onProjectUpdated) {
                await onProjectUpdated(projectBeingEdited.id);
            }

            closeEditDialog();
        } catch (error) {
            console.error("Error updating project:", error);
            toast.error(error instanceof Error ? error.message : "Failed to update project");
        } finally {
            setIsUpdatingProject(false);
        }
    };

    const handleDeleteProjectClick = () => {
        if (!projectBeingEdited) return;
        setDeleteProjectDialogOpen(true);
    };

    const confirmDeleteProject = async () => {
        if (!projectBeingEdited) return;

        setIsDeletingProject(true);
        try {
            const response = await artistApi.deleteProject(projectBeingEdited.id);
            if (!response.success) {
                throw new Error(response.message || "Failed to delete project");
            }

            toast.success(response.message || `"${projectBeingEdited.title}" deleted successfully`);

            // If the deleted project is currently selected, clear the selection
            if (selectedProjectId === projectBeingEdited.id) {
                onProjectSelect(null);
            }

            if (onProjectUpdated) {
                await onProjectUpdated(projectBeingEdited.id);
            }

            closeEditDialog();
        } catch (error) {
            console.error("Error deleting project:", error);
            toast.error(error instanceof Error ? error.message : "Failed to delete project");
        } finally {
            setIsDeletingProject(false);
            setDeleteProjectDialogOpen(false);
        }
    };

    // File handling for cover image in edit dialog - only static images allowed (no GIFs, no videos)
    const handleEditFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const newFiles = Array.from(e.target.files);
            // Filter only static image files (exclude GIFs and videos)
            const validImageFiles = newFiles.filter(file => {
                const isImage = file.type.startsWith('image/');
                const isGif = file.type === 'image/gif';
                const isVideo = file.type.startsWith('video/');
                return isImage && !isGif && !isVideo;
            });

            if (validImageFiles.length === 0) {
                const hasGif = newFiles.some(file => file.type === 'image/gif');
                const hasVideo = newFiles.some(file => file.type.startsWith('video/'));
                if (hasGif) {
                    toast.error("GIF files are not allowed for project cover images");
                } else if (hasVideo) {
                    toast.error("Video files are not allowed for project cover images");
                } else {
                    toast.error("Please select a valid image file (JPG, PNG, etc.)");
                }
                return;
            }

            if (validImageFiles.length < newFiles.length) {
                toast.warning("Some files were skipped. Only static images (JPG, PNG, etc.) are allowed for project covers.");
            }

            await editReplaceFiles(validImageFiles);
        }
    };

    const handleEditDrop = async (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const newFiles = Array.from(e.dataTransfer.files);
            // Filter only static image files (exclude GIFs and videos)
            const validImageFiles = newFiles.filter(file => {
                const isImage = file.type.startsWith('image/');
                const isGif = file.type === 'image/gif';
                const isVideo = file.type.startsWith('video/');
                return isImage && !isGif && !isVideo;
            });

            if (validImageFiles.length === 0) {
                const hasGif = newFiles.some(file => file.type === 'image/gif');
                const hasVideo = newFiles.some(file => file.type.startsWith('video/'));
                if (hasGif) {
                    toast.error("GIF files are not allowed for project cover images");
                } else if (hasVideo) {
                    toast.error("Video files are not allowed for project cover images");
                } else {
                    toast.error("Please select a valid image file (JPG, PNG, etc.)");
                }
                return;
            }

            if (validImageFiles.length < newFiles.length) {
                toast.warning("Some files were skipped. Only static images (JPG, PNG, etc.) are allowed for project covers.");
            }

            await editReplaceFiles(validImageFiles);
        }
    };

    const handleEditDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    // Filter and sort projects
    const filteredAndSortedProjects = projects
        .filter(project => {
            // Search filter
            if (projectSearchQuery) {
                const query = projectSearchQuery.toLowerCase();
                const matchesSearch =
                    project.title.toLowerCase().includes(query) ||
                    project.description?.toLowerCase().includes(query);
                if (!matchesSearch) return false;
            }

            // Status filter
            if (projectStatusFilter !== 'all' && project.status !== projectStatusFilter) {
                return false;
            }

            return true;
        })
        .sort((a, b) => {
            switch (projectSortOption) {
                case 'recent':
                    return new Date(b.createdAt || b.updatedAt).getTime() - new Date(a.createdAt || a.updatedAt).getTime();
                case 'name':
                    return a.title.localeCompare(b.title);
                case 'artwork-count':
                    return (b.artworkIds?.length || 0) - (a.artworkIds?.length || 0);
                default:
                    return 0;
            }
        });

    return (
        <div className={cn("w-full md:w-80 border-r border-night-sky/10 bg-paper flex-shrink-0 flex flex-col sidebar-container transition-all duration-300 min-h-screen", className)}>
            {/* Sidebar Header */}
            <div className="p-6 border-b border-night-sky/10 bg-paper to-transparent">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-xl font-bold text-night-sky mb-1 flex items-center gap-2">
                            <Folder className="w-5 h-5" />
                            Media Library
                        </h2>
                        {/* <p className="text-sm text-night-sky/60">{stats.totalProjects} projects • {stats.totalMediaItems} items</p> */}
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                    <div className="bg-paper  p-2 border border-night-sky/10">
                        <div className="text-xs text-night-sky/60 mb-1">Total Artworks</div>
                        <div className="text-lg font-bold text-night-sky">{stats.totalArtworks}</div>
                        {/* <div className="text-xs font-bold text-night-sky">Published</div> */}
                    </div>
                    <div className="bg-paper p-2 border border-night-sky/10">
                        <div className="text-xs text-night-sky/60 mb-1">Published Project</div>
                        <div className="text-lg font-bold text-night-sky">{stats.publishedProjects}</div>
                    </div>
                </div>
            </div>
            {/* 
            

            {/* Project Search and Filters */}
            <div className="p-4 border-b border-night-sky/10 space-y-3 bg-night-sky/2">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-night-sky/50 w-4 h-4 z-10" />
                    <Input
                        type="text"
                        placeholder="Search projects..."
                        value={projectSearchQuery}
                        onChange={(e) => onProjectSearchChange(e.target.value)}
                        className="pl-9"
                        uiSize="sm"
                        rounded="md"
                    />
                </div>
                <div className="flex gap-2">
                    <Select
                        value={projectStatusFilter}
                        onValueChange={(value) => onProjectStatusFilterChange(value as ProjectStatusFilter)}
                    >
                        <SelectTrigger className="flex-1 text-xs">
                            <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent className="z-50">
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="published">Published</SelectItem>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                    </Select>
                 
                </div>
            </div>

            {/* Projects List */}
            <div
                className="flex-1 overflow-y-auto relative"
                onDragEnter={handleDragEnter}
                onDragLeave={(e) => {
                    // Only clear if leaving the entire projects list area
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    const x = e.clientX;
                    const y = e.clientY;
                    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
                        setIsDragging(false);
                        setDragCount(0);
                        setDragOverProjectId(null);
                    }
                }}
            >
                {/* Drag Overlay Hint - only in projects list when dragging and not over a project */}
                {isDragging && !dragOverProjectId && filteredAndSortedProjects.length > 0 && (
                    <div className="absolute inset-0 bg-tangerine/5 border-2 border-dashed border-tangerine/30 m-2 flex items-center justify-center z-30 pointer-events-none">
                        <div className="text-center">
                            <div className="text-tangerine text-lg font-semibold mb-1">Drop artworks here</div>
                            <div className="text-night-sky/60 text-sm">Drag to a project to add artworks</div>
                        </div>
                    </div>
                )}
                {filteredAndSortedProjects.length === 0 ? (
                    <div className="p-6 text-center text-night-sky/60">
                        <Folder className="w-12 h-12 mx-auto mb-3 text-night-sky/30" />
                        <p className="text-sm font-medium mb-1">No projects found</p>
                        <p className="text-xs text-night-sky/50 mb-4">
                            {projectSearchQuery || projectStatusFilter !== 'all'
                                ? "Try adjusting your filters"
                                : "Create your first project"}
                        </p>
                       
                    </div>
                ) : (
                    <div className="p-2 space-y-2">
                        {filteredAndSortedProjects.map((project) => {
                            const isSelected = selectedProjectId === project.id;
                            const artworkCount = project.artworkIds?.length || 0;
                            const statusBadgeConfig: Record<Project["status"], { variant: "default" | "secondary" | "destructive" | "outline"; className?: string }> = {
                                published: { variant: "default", className: "bg-night-sky text-paper border-transparent capitalize" },
                                draft: { variant: "destructive", className: "capitalize" },
                                archived: { variant: "outline", className: "capitalize" }
                            };
                            const statusBadge = statusBadgeConfig[project.status] ?? { variant: "secondary", className: "capitalize" };

                            const isDragOver = dragOverProjectId === project.id;
                            const isSuccess = successProjectId === project.id;

                            return (
                                <div
                                    key={project.id}
                                    className={`group relative w-full p-3 transition-all duration-200 ${isSelected
                                        ? 'bg-mercury/10 border-2 border-mercury shadow-sm'
                                        : isSuccess
                                            ? 'bg-green-50 border-2 border-green-400 shadow-lg scale-[1.02] ring-2 ring-green-200'
                                            : isDragOver
                                                ? 'bg-tangerine/10 border-2 border-tangerine shadow-lg scale-[1.02] ring-2 ring-tangerine/20'
                                                : 'bg-paper border-2 border-transparent hover:bg-night-sky/5 hover:border-night-sky/10'
                                        }`}
                                    onDragOver={(e) => handleDragOver(e, project.id)}
                                    onDragLeave={handleDragLeave}
                                    onDrop={(e) => handleDrop(e, project)}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <button
                                            onClick={() => onProjectSelect(project.id)}
                                            className="flex-1 text-left min-w-0"
                                        >
                                            <div className="flex items-center gap-2 mb-1">
                                                {isSelected ? (
                                                    <FolderOpen className="w-4 h-4 text-mercury flex-shrink-0" />
                                                ) : (
                                                    <Folder className="w-4 h-4 text-night-sky/40 flex-shrink-0" />
                                                )}
                                                <h3 className="font-semibold text-night-sky truncate text-sm">
                                                    {project.title}
                                                </h3>
                                                {isDragOver && dragCount > 0 && (
                                                    <div className="ml-2 px-2 py-0.5 bg-tangerine text-white text-xs font-bold rounded-full animate-pulse">
                                                        +{dragCount}
                                                    </div>
                                                )}
                                            </div>
                                            {project.description && (
                                                <p className="text-xs text-night-sky/60 line-clamp-2 mb-2">
                                                    {project.description}
                                                </p>
                                            )}
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <Badge variant={statusBadge.variant} className={statusBadge.className}>
                                                    {project.status}
                                                </Badge>
                                                <span className="text-xs text-night-sky/50 flex items-center gap-1">
                                                    <ImageIcon className="w-3 h-3" />
                                                    {artworkCount}
                                                </span>
                                                {project.updatedAt && (
                                                    <span className="text-xs text-night-sky/40 flex items-center gap-1">
                                                        <Calendar className="w-3 h-3" />
                                                        {new Date(project.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    openEditDialog(project);
                                                }}
                                                className="p-1.5 hover:bg-night-sky/10 rounded transition-colors"
                                                title="Edit project"
                                            >
                                                <Pencil className="w-4 h-4 text-night-sky/60 hover:text-night-sky" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (project.status === 'archived') {
                                                        handleUnarchiveProject(project);
                                                    } else {
                                                        handleArchiveProject(project);
                                                    }
                                                }}
                                                className="p-1.5 hover:bg-night-sky/10 rounded transition-colors"
                                                title={project.status === 'archived' ? "Unarchive project" : "Archive project"}
                                            >
                                                {project.status === 'archived' ? (
                                                    <EyeOff className="w-4 h-4 text-night-sky/60 hover:text-night-sky" />
                                                ) : (
                                                    <Eye className="w-4 h-4 text-night-sky/60 hover:text-night-sky" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Create New Project Button */}
                <div className="p-4 border-t border-night-sky/10">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push('/artist/projects/create')}
                        className="w-full py-6"
                    >
                        <FolderPlus className="w-5 h-5 mr-2" />
                        Create New Project
                    </Button>
                </div>
            </div>

            <ConfirmDialog
                open={archiveDialogOpen}
                onOpenChange={handleArchiveDialogOpenChange}
                title="Archive project"
                description={projectPendingArchive
                    ? `Are you sure you want to archive "${projectPendingArchive.title}"?`
                    : "Are you sure you want to archive this project?"}
                warningText={projectPendingArchive
                    ? `All ${projectPendingArchive.artworkIds?.length || 0} artwork${(projectPendingArchive.artworkIds?.length || 0) === 1 ? '' : 's'} linked to this project will also be archived.`
                    : "All artworks linked to this project will also be archived."}
                confirmLabel={isArchiving ? "Archiving..." : "Archive"}
                cancelLabel="Cancel"
                onConfirm={confirmArchive}
                loading={isArchiving}
                variant="danger"
            />

            <ConfirmDialog
                open={unarchiveDialogOpen}
                onOpenChange={handleUnarchiveDialogOpenChange}
                title="Unarchive project"
                description={projectPendingUnarchive
                    ? `Are you sure you want to unarchive "${projectPendingUnarchive.title}"?`
                    : "Are you sure you want to unarchive this project?"}
                warningText={projectPendingUnarchive
                    ? `All ${projectPendingUnarchive.artworkIds?.length || 0} artwork${(projectPendingUnarchive.artworkIds?.length || 0) === 1 ? '' : 's'} linked to this project will also be unarchived. The project will be restored to draft status.`
                    : "All artworks linked to this project will also be unarchived. The project will be restored to draft status."}
                confirmLabel={isUnarchiving ? "Unarchiving..." : "Unarchive"}
                cancelLabel="Cancel"
                onConfirm={confirmUnarchive}
                loading={isUnarchiving}
                variant="default"
            />

            <ConfirmDialog
                open={addArtworksDialogOpen}
                onOpenChange={(open) => {
                    if (!open && !isAddingArtworks) {
                        setProjectPendingAddArtworks(null);
                        setArtworkIdsToAdd([]);
                    }
                    setAddArtworksDialogOpen(open);
                }}
                title="Add artworks to project"
                description={projectPendingAddArtworks
                    ? `Are you sure you want to add ${artworkIdsToAdd.length} artwork${artworkIdsToAdd.length === 1 ? '' : 's'} to "${projectPendingAddArtworks.title}"?`
                    : `Are you sure you want to add ${artworkIdsToAdd.length} artwork${artworkIdsToAdd.length === 1 ? '' : 's'} to this project?`}
                warningText={projectPendingAddArtworks
                    ? `The selected artwork${artworkIdsToAdd.length === 1 ? '' : 's'} will be added to "${projectPendingAddArtworks.title}".`
                    : `The selected artwork${artworkIdsToAdd.length === 1 ? '' : 's'} will be added to this project.`}
                confirmLabel={isAddingArtworks ? "Adding..." : "Add"}
                cancelLabel="Cancel"
                onConfirm={confirmAddArtworks}
                loading={isAddingArtworks}
                variant="default"
            />

            <Dialog
                open={editDialogOpen}
                onOpenChange={(open) => {
                    if (!open && !isUpdatingProject && !isDeletingProject) {
                        closeEditDialog();
                    } else {
                        setEditDialogOpen(open);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Project</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 bg-paper">
                        <div>
                            <label className="text-xs font-medium text-night-sky/70 mb-1 block">Cover Image</label>
                            <FileUploadArea
                                filePreviews={editFilePreviews}
                                files={editFiles}
                                fileTypes={editFileTypes}
                                onFileChange={handleEditFileChange}
                                onDrop={handleEditDrop}
                                onDragOver={handleEditDragOver}
                                onRemoveFile={editRemoveFile}
                                error={editFileError || undefined}
                                inputId="edit-cover-image-upload"
                                accept="image/jpeg,image/jpg,image/png,image/webp,image/bmp,image/tiff"
                                existingImageUrl={projectBeingEdited?.coverImage?.url ? String(projectBeingEdited.coverImage.url) : undefined}
                                disabled={isUpdatingProject}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-night-sky/70 mb-1 block">Title</label>
                            <Input
                                value={editProjectData.title}
                                onChange={(e) => handleEditFieldChange("title", e.target.value)}
                                placeholder="Project title"
                                disabled={isUpdatingProject}
                                rounded="md"
                            />
                        </div>
                        {/* <div>
                            <label className="text-xs font-medium text-night-sky/70 mb-1 block">Description</label>
                            <TextArea
                                value={editProjectData.description}
                                onChange={(e) => handleEditFieldChange("description", e.target.value)}
                                placeholder="Describe your project..."
                                rows={4}
                                disabled={isUpdatingProject}
                            />
                        </div> */}
                        <div>
                            <label className="text-xs font-medium text-night-sky/70 mb-1 block">Status</label>
                            <Select
                                value={editProjectData.status}
                                onValueChange={(value) => handleEditStatusChange(value as Project["status"])}
                                disabled={isUpdatingProject}
                            >
                                <SelectTrigger className="text-sm">
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="published">Published</SelectItem>
                                    <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter className="pt-2 flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={handleDeleteProjectClick}
                            disabled={isUpdatingProject || isDeletingProject || !projectBeingEdited}
                        >
                            {isDeletingProject ? "Deleting..." : "Delete Project"}
                        </Button>
                        <Button
                            onClick={handleUpdateProject}
                            size="sm"
                            disabled={isUpdatingProject || isDeletingProject || !editProjectData.title.trim()}
                        >
                            {isUpdatingProject ? "Saving..." : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deleteProjectDialogOpen}
                onOpenChange={(open) => {
                    if (!open && !isDeletingProject) {
                        setDeleteProjectDialogOpen(false);
                    } else {
                        setDeleteProjectDialogOpen(open);
                    }
                }}
                title="Delete project"
                description={projectBeingEdited
                    ? `Are you sure you want to permanently delete the project "${projectBeingEdited.title}"?`
                    : "Are you sure you want to permanently delete this project?"}
                warningText="This will remove the project from your library. Artworks linked to this project will remain in your media library, but they will no longer be associated with this project. This action cannot be undone."
                confirmLabel={isDeletingProject ? "Deleting..." : "Delete"}
                cancelLabel="Cancel"
                onConfirm={confirmDeleteProject}
                loading={isDeletingProject}
                variant="danger"
            />
        </div>
    );
}

