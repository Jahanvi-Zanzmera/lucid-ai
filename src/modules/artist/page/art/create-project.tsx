/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { useProjectCreation } from "@/modules/artist/hooks/use-project-creation";
import {
    createProjectSchema,
    CreateProjectFormValues,
    categoryOptions,
    statusOptions
} from "@/modules/artist/schemas/create-project-schema";
import { CreateProjectRequest } from "@/api/artist/type";
import { Button } from "@/components/ui";
import Input from "@/components/ui/input";
import TextArea from "@/components/ui/text-area";
import Checkbox from "@/components/ui/checkbox";
import { useFileUpload } from "@/modules/artist/hooks/use-file-upload";
import { FileUploadArea } from "@/modules/artist/components/upload/file-upload-area";
import Loader from "@/components/ui/loader";


type SectionId = "categories" | "status";

export default function CreateProjectPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const returnTo = searchParams.get('returnTo');
    const [selectedCategories, setSelectedCategories] = useState<string[]>(['photography']);
    const [selectedStatus, setSelectedStatus] = useState<string>('draft');
    const [progress, setProgress] = useState<number>(0);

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

    const { createProject, isCreating, error } = useProjectCreation({
        onSuccess: (project) => {
            toast.success("Project created successfully!", {
                description: `"${project.title}" has been created and is ready to use.`
            });
            // Clear form after successful creation
            clearForm();

            // Check if we need to return to upload page
            if (returnTo === 'upload') {
                // Redirect back to upload page with the new project pre-selected
                setTimeout(() => {
                    const projectId = project.id || project._id;
                    // Update the saved form data with the new project ID
                    if (typeof window !== 'undefined') {
                        const savedData = sessionStorage.getItem('pendingArtworkUpload');
                        if (savedData) {
                            try {
                                const parsed = JSON.parse(savedData);
                                parsed.selectedProject = projectId;
                                sessionStorage.setItem('pendingArtworkUpload', JSON.stringify(parsed));
                            } catch (e) {
                                console.error('Failed to update saved form data:', e);
                            }
                        }
                    }
                    router.push('/artist/upload');
                }, 1500);
            } else {
                // Default redirect to media-library
                setTimeout(() => {
                    router.push('/artist/media-library');
                }, 2000);
            }
        },
        onError: (error) => {
            console.error("💥 Project creation failed:", error);
            toast.error("Failed to create project", {
                description: typeof error === 'string' ? error : "Please try again later."
            });
        }
    });

    // Simulated progress bar while project is being created
    useEffect(() => {
        if (!isCreating) {
            setProgress(0);
            return;
        }

        // Start from a small value so the bar is visible quickly
        setProgress(10);

        const interval = setInterval(() => {
            setProgress((prev) => {
                // Cap at 90% while waiting for the actual creation to finish
                if (prev >= 90) return prev;
                return prev + 5;
            });
        }, 300);

        return () => clearInterval(interval);
    }, [isCreating]);

    // Toggle states for expandable sections
    const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>({
        categories: false,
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
    const toggleCategory = (category: string) => {
        setSelectedCategories(prev => {
            const newCategories = prev.includes(category)
                ? prev.filter(c => c !== category)
                : [...prev, category];
            setValue('categories', newCategories);
            return newCategories;
        });
    };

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

    return (
        <div className="bg-paper min-h-screen">
            <div className="container mx-auto py-6 px-4">
                {/* <div className="flex justify-end mb-4">
                    <Link href="/artist/profile" className="my-3 underline text-sm text-night-sky flex items-center">
                        Back to profile
                    </Link>
                </div> */}

                <form onSubmit={handleSubmit(onSubmit)} className="bg-paper my-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
                        {/* Left Column - Cover Image Upload */}
                        <div className="space-y-6">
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
                                    inputId="cover-image-upload"
                                    accept="image/jpeg,image/jpg,image/png,image/webp,image/bmp,image/tiff"
                                />
                            </div>
                        </div>

                        {/* Right Column - Project Info */}
                        <div className="space-y-6">
                            <div>
                                <p className="text-black text-base font-normal leading-none mb-6">Project Title</p>
                                <Input
                                    {...register("title")}
                                    placeholder="Enter project title"
                                    hasError={!!errors.title}
                                    rounded="md"
                                />
                                {errors.title && (
                                    <p className="text-xs text-red-500 mt-1">{errors.title.message as string}</p>
                                )}
                            </div>

                            {/* <div>
                                <p className="text-black text-base font-normal leading-none mb-2">Description</p>
                                <TextArea
                                    {...register("description")}
                                    placeholder="Enter project description"
                                    hasError={!!errors.description}
                                    rows={4}
                                />
                                {errors.description && (
                                    <p className="text-xs text-red-500 mt-1">{errors.description.message as string}</p>
                                )}
                            </div> */}

                            {/* Status */}
                            <div className="space-y-3">
                                <div className="flex items-center">
                                    <p className="text-black text-base font-normal leading-none mb-2">Project Status</p>
                                    <div className="flex-1"></div>
                                    <button
                                        type="button"
                                        onClick={() => toggleSection('status')}
                                        className="flex items-center justify-center"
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
                                    <div className="space-y-2 pt-2">
                                        {statusOptions.map((status) => (
                                            <Checkbox
                                                key={status.id}
                                                id={status.id}
                                                label={status.label}
                                                checked={selectedStatus === status.id}
                                                onChange={() => toggleStatus(status.id)}
                                                labelPosition="left"
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* About Projects and Action Buttons Row - At Bottom */}
                        <div className="lg:col-span-2 mt-0">
                            <div className="p-4 rounded-lg">
                                <h4 className="text-black text-base font-normal leading-none mb-2">About Projects</h4>
                                <ul className="text-xs text-night-sky space-y-1 mb-3">
                                    <li>• Organize your artworks into collections</li>
                                    <li>• Control project visibility</li>
                                    <li>• Update project content anytime</li>
                                </ul>

                                {/* Paragraph and Action Buttons - Stack on mobile, row on desktop */}
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                    <p className="text-xs text-night-sky leading-relaxed flex-1">
                                        Projects help organize your artworks into collections. You can organize your artworks into projects later from your media library.
                                    </p>

                                    {/* Action Buttons - Right-aligned on mobile with top spacing */}
                                    <div className="flex items-center gap-3 self-end md:self-auto mt-4 md:mt-0 sm:flex-shrink-0">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="rounded-full px-6"
                                            onClick={() => router.back()}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            size="sm"
                                            variant="tangerine"
                                            className="rounded-full px-6"
                                            disabled={isCreating}
                                        >
                                            {isCreating ? "Creating Project..." : "Create Project"}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </form>
            </div>

            {/* Loading Overlay */}
            {isCreating && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-night-sky/70 backdrop-blur-sm">
                    <div className="relative w-[min(520px,90vw)] overflow-hidden rounded-2xl bg-paper shadow-2xl border border-grey">
                        <div className="p-8 sm:p-10 flex flex-col items-center gap-6 text-night-sky">
                            <Loader size="lg" text="Creating your project..." />
                            <div className="w-full space-y-2">
                                <div className="w-full h-3 rounded-full bg-night-sky/10 overflow-hidden">
                                    <div
                                        className="h-full bg-tangerine transition-all duration-300"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <div className="flex items-center justify-between text-xs sm:text-sm text-night-sky/70">
                                    <span>Processing</span>
                                    <span className="font-semibold text-night-sky">{Math.round(progress)}%</span>
                                </div>
                            </div>
                            <p className="text-sm sm:text-base text-tangerine text-center">
                                Please keep this page open.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
