"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { toast } from "sonner";
import { useProjectCreation } from "@/modules/artist/hooks/use-project-creation";
import {
    createProjectSchema,
    CreateProjectFormValues,
    statusOptions,
} from "@/modules/artist/schemas/create-project-schema";
import { CreateProjectRequest } from "@/api/artist/type";
import { Button } from "@/components/ui";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import Input from "@/components/ui/input";
import Checkbox from "@/components/ui/checkbox";
import { useFileUpload } from "@/modules/artist/hooks/use-file-upload";
import { FileUploadArea } from "@/modules/artist/components/upload/file-upload-area";
import Loader from "@/components/ui/loader";

type SectionId = "status";

interface CreateProjectDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onProjectCreated: (projectId: string) => void;
}

export function CreateProjectDialog({
    open,
    onOpenChange,
    onProjectCreated,
}: CreateProjectDialogProps) {
    const [selectedCategories, setSelectedCategories] = useState<string[]>(['photography']);
    const [selectedStatus, setSelectedStatus] = useState<string>('draft');

    // File handling for cover image (single image only)
    const {
        files,
        filePreviews,
        fileTypes,
        fileError,
        replaceFiles,
        removeFile,
        clearAllFiles,
    } = useFileUpload({ maxFiles: 1 });

    const { createProject, isCreating } = useProjectCreation({
        onSuccess: (project) => {
            toast.success("Project created successfully!", {
                description: `"${project.title}" has been created and is ready to use.`
            });

            const projectId = project.id || project._id;
            onProjectCreated(projectId);

            // Clear form and close dialog
            clearForm();
            onOpenChange(false);
        },
        onError: (error) => {
            console.error("💥 Project creation failed:", error);
            toast.error("Failed to create project", {
                description: typeof error === 'string' ? error : "Please try again later."
            });
        }
    });

    // Toggle states for expandable sections
    const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>({
        status: true, // Default to open so status options are visible
    });

    const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm<CreateProjectFormValues>({
        resolver: zodResolver(createProjectSchema),
        defaultValues: {
            title: "",
            description: "",
            categories: ["photography"],
            tags: [],
            status: "draft" as const,
        }
    });

    // Function to clear the form
    const clearForm = () => {
        reset({
            title: "",
            description: "",
            categories: ["photography"],
            tags: [],
            status: "draft" as const,
        });
        setSelectedCategories(['photography']);
        setSelectedStatus('draft');
        clearAllFiles();
    };

    // Selection handlers
    const toggleStatus = (status: string) => {
        setSelectedStatus(status);
        setValue('status', status as 'draft' | 'published' | 'archived');
    };

    const toggleSection = (id: SectionId) => {
        setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));
    };

    // File handling for cover image - only static images allowed (no GIFs, no videos)
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

            await replaceFiles(validImageFiles);
        }
    };

    const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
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

            await replaceFiles(validImageFiles);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    // Form submission
    const onSubmit = async (formData: CreateProjectFormValues) => {
        // Use selected categories or default to photography if none selected
        const finalCategories = selectedCategories.length > 0 ? selectedCategories : ['photography'];

        // Prepare project data
        const projectData: CreateProjectRequest = {
            title: formData.title,
            description: formData.description,
            categories: finalCategories,
            tags: formData.tags || [],
            status: selectedStatus as 'draft' | 'published' | 'archived',
        };

        // Pass cover image file if available
        const coverImageFile = files.length > 0 ? files[0] : undefined;
        await createProject(projectData, coverImageFile);
    };

    const handleClose = () => {
        if (!isCreating) {
            clearForm();
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
                <DialogContent 
                    className="w-full max-w-4xl h-full md:h-auto md:max-h-[90vh] overflow-y-auto p-4 md:p-6 overscroll-contain touch-pan-y"
                    onWheel={(e) => e.stopPropagation()}
                    onTouchMove={(e) => e.stopPropagation()}
                >
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold">Create New Project</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex flex-col md:grid md:grid-cols-2 gap-6">
                        {/* 1. Cover Image Upload (Order 1) */}
                        <div className="space-y-4 order-1">
                            <div>
                                <p className="text-black text-base font-normal leading-none mb-6">Cover Image</p>
                                <FileUploadArea
                                    filePreviews={filePreviews}
                                    files={files}
                                    fileTypes={fileTypes}
                                    onFileChange={handleFileChange}
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    onRemoveFile={removeFile}
                                    error={fileError || undefined}
                                    inputId="cover-image-upload-dialog"
                                    accept="image/jpeg,image/jpg,image/png,image/webp,image/bmp,image/tiff"
                                />
                            </div>
                        </div>

                        {/* 2. Project Info - Title & Status (Order 2) */}
                        <div className="space-y-4 order-2">
                            <div>
                                <p className="text-black text-base font-normal leading-none mb-6">Project Title</p>
                                <Input
                                    {...register("title")}
                                    placeholder="Enter project title"
                                    hasError={!!errors.title}
                                    rounded="md"
                                    disabled={isCreating}
                                />
                                {errors.title && (
                                    <p className="text-xs text-red-500 mt-1">{errors.title.message as string}</p>
                                )}
                            </div>

                            {/* Status */}
                            <div className="space-y-3">
                                <div className="flex items-center">
                                    <p className="text-black text-base font-normal leading-none mb-2">Project Status</p>
                                    <div className="flex-1"></div>
                                    <button
                                        type="button"
                                        onClick={() => toggleSection('status')}
                                        className="flex items-center justify-center"
                                        disabled={isCreating}
                                        aria-label={openSections.status ? "Collapse status options" : "Expand status options"}
                                    >
                                        {openSections.status ? (
                                            <Image src="/icon/minus_icon_red.svg" alt="collapse" width={18} height={18} />
                                        ) : (
                                            <Image src="/icon/plus_icon_red.svg" alt="expand" width={18} height={18} />
                                        )}
                                    </button>
                                </div>
                                <div
                                    className={`overflow-hidden transition-all duration-300 ease-in-out ${openSections.status
                                        ? 'max-h-96 opacity-100'
                                        : 'max-h-0 opacity-0'
                                        }`}
                                >
                                    <div className="space-y-2 pt-2 pb-8">
                                        {statusOptions.map((status) => (
                                            <Checkbox
                                                key={status.id}
                                                id={`status-${status.id}-dialog`}
                                                label={status.label}
                                                checked={selectedStatus === status.id}
                                                onChange={() => toggleStatus(status.id)}
                                                labelPosition="left"
                                                disabled={isCreating}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Desktop Action Buttons (Hidden on mobile) */}
                            <div className="hidden md:flex items-center gap-3 justify-end mt-16">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="rounded-full px-6"
                                    onClick={handleClose}
                                    disabled={isCreating}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant="tangerine"
                                    size="sm"
                                    className="rounded-full px-6"
                                    disabled={isCreating}
                                >
                                    {isCreating ? "Creating Project..." : "Create Project"}
                                </Button>
                            </div>
                        </div>

                        {/* 3. About Projects (Order 3 on mobile, bottom row on desktop) */}
                        <div className="order-3 md:col-span-2 md:order-4">
                            <div className="p-4 rounded-lg ">
                                <h4 className="text-black text-base font-normal leading-none mb-2">About Projects</h4>
                                <ul className="text-xs text-night-sky space-y-1 mb-3">
                                    <li>• Organize your artworks into collections</li>
                                    <li>• Control project visibility</li>
                                    <li>• Update project content anytime</li>
                                </ul>
                                <p className="text-xs text-night-sky leading-relaxed">
                                    Projects help organize your artworks into collections. You can organize your artworks into projects later from your media library.
                                </p>
                            </div>
                        </div>

                        {/* 4. Mobile Action Buttons (Order 4 - Last on mobile) */}
                        <div className="flex md:hidden items-center gap-3 justify-end mt-8 order-4">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="rounded-full px-6"
                                onClick={handleClose}
                                disabled={isCreating}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="tangerine"
                                size="sm"
                                className="rounded-full px-6"
                                disabled={isCreating}
                            >
                                {isCreating ? "Creating Project..." : "Create Project"}
                            </Button>
                        </div>
                    </form>

                {/* Loading Overlay */}
                {isCreating && (
                    <div className="absolute inset-0 bg-paper/80 flex items-center justify-center z-10 rounded-lg">
                        <div className="flex flex-col items-center gap-4">
                            <Loader size="lg" />
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

