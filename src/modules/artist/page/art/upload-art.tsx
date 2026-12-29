/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useArtUpload, ArtUploadData } from "@/modules/artist/hooks/use-art-upload";
import { uploadArtSchema, UploadArtFormValues } from "@/modules/artist/schemas/upload-art-schema";
import { artistApi } from "@/api/artist";
import { adminApi } from "@/api/admin";
import { commonApi } from "@/api/common";
import { Button } from "@/components/ui";
import { useAuth } from "@/store/providers/auth-provider";
import { isAllowedImageType } from "@/modules/artist/constants/allowed-file-types";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";

// Custom hooks
import { useFileUpload } from "@/modules/artist/hooks/use-file-upload";
import { useUploadFormState } from "@/modules/artist/hooks/use-upload-form-state";

// Utilities
import { validateUploadForm } from "@/modules/artist/utils/upload-form-validation";
import { populateFormFromArtwork } from "@/modules/artist/utils/populate-form-from-artwork";

// Components
import { FileUploadArea } from "@/modules/artist/components/upload/file-upload-area";
import { LicenseSection } from "@/modules/artist/components/upload/license-section";
import { OrientationSection } from "@/modules/artist/components/upload/orientation-section";
import { CategoriesSection } from "@/modules/artist/components/upload/categories-section";
import { StyleSection } from "@/modules/artist/components/upload/style-section";
import { ModelSection } from "@/modules/artist/components/upload/model-section";
import { FileSizeSection } from "@/modules/artist/components/upload/file-size-section";
import { FormFields } from "@/modules/artist/components/upload/form-fields";
import { CreateProjectDialog } from "@/modules/artist/components/upload/create-project-dialog";
import Loader from "@/components/ui/loader";

export default function UploadArtPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { currentUser } = useAuth();
    const artworkId = searchParams.get('id') || undefined;
    const assetIndex = searchParams.get('assetIndex');
    const assetIndexNum = assetIndex !== null ? parseInt(assetIndex, 10) : undefined;
    const isUpdateMode = !!artworkId;
    const isSingleAssetUpdate = isUpdateMode && assetIndexNum !== undefined;

    const [isLoadingArtwork, setIsLoadingArtwork] = useState(false);
    const [isMixedInfoDialogOpen, setIsMixedInfoDialogOpen] = useState(false);
    const [isCreateProjectDialogOpen, setIsCreateProjectDialogOpen] = useState(false);
    const [applyToAllChecked, setApplyToAllChecked] = useState(false);
    const queryClient = useQueryClient();

    const { handleSubmit, formState: { errors }, setValue, reset, setError, clearErrors, watch } = useForm<UploadArtFormValues>({
        resolver: zodResolver(uploadArtSchema),
        defaultValues: {
            title: "",
            description: "",
            orientation: "",
            license: [],
            categories: [],
            style: "",
            model: "",
            fileSize: "",
            addToProject: undefined,
            toolsUsed: "",
            realPersonTalent: ""
        }
    });

    // File handling - initialize with full limit first
    const MAX_FILES = 9;
    const {
        files,
        filePreviews,
        fileTypes,
        fileError,
        addFiles,
        replaceFiles,
        removeFile,
        clearAllFiles,
        setExistingPreviews,
        existingAssetsCount,
        getRemovedAssetIndices,
    } = useFileUpload({ maxFiles: MAX_FILES }); // Always use MAX_FILES, validation happens inside the hook

    // Form state management
    const {
        selectedLicense,
        selectedOrientation,
        selectedCategories,
        selectedStyles,
        selectedModels,
        selectedFileSize,
        selectedProject,
        realPersonTalent,
        openSections,
        setSelectedLicense,
        setSelectedOrientation,
        setSelectedCategories,
        setSelectedStyles,
        setSelectedModels,
        setSelectedFileSize,
        setSelectedProject,
        setRealPersonTalent,
        setOpenSections,
        toggleCategory,
        toggleStyle,
        toggleModel,
        toggleLicense,
        toggleOrientation,
        toggleFileSize,
        toggleSection,
        updateRealPersonTalent,
        resetFormState,
    } = useUploadFormState({
        setValue,
        setError,
        clearErrors,
    });
    const watchedTitle = watch("title");
    const watchedDescription = watch("description");
    const watchedToolsUsed = watch("toolsUsed");

    // Check if PPI section should be shown (only for non-GIF images, not videos)
    const shouldShowPPISection = useMemo(() => {
        // If no files, show the section (so users know it exists)
        if (files.length === 0 && filePreviews.length === 0) {
            return true;
        }

        // Check all new files are images (not videos) and not GIFs
        const allFilesAreNonGifImages = files.every(file => {
            const isImage = isAllowedImageType(file.type);
            const isGif = file.type === 'image/gif';
            return isImage && !isGif;
        });

        // Check all fileTypes are 'image' (not 'video')
        const allTypesAreImages = fileTypes.every(type => type === 'image');

        // Check existing asset URLs for GIFs (check file extension in URL)
        const existingAssetsHaveNoGifs = filePreviews.every((url, index) => {
            // Only check existing assets (those before the new files)
            if (index < existingAssetsCount) {
                const urlLower = url.toLowerCase();
                // Check if URL contains .gif extension
                return !urlLower.match(/\.gif(\?|$)/i);
            }
            return true; // New files are already checked above
        });

        // Hide only if there are files AND they are videos or GIFs
        return allFilesAreNonGifImages && allTypesAreImages && existingAssetsHaveNoGifs;
    }, [files, fileTypes, filePreviews, existingAssetsCount]);

    // Function to clear the form
    const clearForm = () => {
        reset({
            title: "",
            description: "",
            orientation: "",
            license: [],
            categories: [],
            style: "",
            model: "",
            fileSize: "",
            addToProject: undefined,
            toolsUsed: ""
        });
        clearAllFiles(); // This now also clears existingAssetsCount
        resetFormState();
        setApplyToAllChecked(false);
    };

    const { uploadArt, isUploading, progress } = useArtUpload({
        onSuccess: () => {
            clearForm();
            // Smooth redirect to profile page after successful upload
            setTimeout(() => {
                router.push('/artist/profile');
            }, 1500); // Small delay to show success toast
        },
        onError: (error) => {
            console.error("💥 Upload failed:", error);
        }
    });

    // Fetch artwork data for update mode
    const { data: artworkData, isLoading: artworkLoading } = useQuery({
        queryKey: ['artwork-details', artworkId],
        queryFn: () => commonApi.getArtworkDetails(artworkId!),
        enabled: !!artworkId,
    });

    // Fetch license configurations for selection
    const { data: licensesData, isLoading: licensesLoading } = useQuery({
        queryKey: ['license-configs', 'artist'],
        queryFn: () => adminApi.listLicenseConfigs({ page: 1, limit: 50 } as unknown as { page: number; limit: number }),
    });

    // Restore form data if returning from project creation
    useEffect(() => {
        if (typeof window !== 'undefined' && !isUpdateMode) {
            const savedData = sessionStorage.getItem('pendingArtworkUpload');
            if (savedData) {
                (async () => {
                    try {
                        const parsed = JSON.parse(savedData);
                        // Only restore if data is less than 1 hour old
                        if (Date.now() - parsed.timestamp < 3600000) {
                            // Restore files from base64
                            if (parsed.files && Array.isArray(parsed.files) && parsed.files.length > 0) {
                                const restoredFiles: File[] = [];
                                for (const fileData of parsed.files) {
                                    try {
                                        // Convert base64 back to File
                                        const base64Response = await fetch(fileData.base64);
                                        const blob = await base64Response.blob();
                                        const file = new File([blob], fileData.name, {
                                            type: fileData.type,
                                            lastModified: fileData.lastModified
                                        });
                                        restoredFiles.push(file);
                                    } catch (fileError) {
                                        console.error('Failed to restore file:', fileData.name, fileError);
                                    }
                                }

                                // Replace files in the upload area
                                if (restoredFiles.length > 0) {
                                    await replaceFiles(restoredFiles);
                                }
                            }
                            // Restore basic fields
                            setValue('title', parsed.title || '');
                            setValue('description', parsed.description || '');
                            setValue('toolsUsed', parsed.toolsUsed || '');

                            // Restore metadata selections
                            if (parsed.selectedCategories && parsed.selectedCategories.length > 0) {
                                setSelectedCategories(parsed.selectedCategories);
                                setValue('categories', parsed.selectedCategories);
                            }

                            if (parsed.selectedStyles && parsed.selectedStyles.length > 0) {
                                setSelectedStyles(parsed.selectedStyles);
                                setValue('style', parsed.selectedStyles.join(', '));
                            }

                            if (parsed.selectedModels && parsed.selectedModels.length > 0) {
                                setSelectedModels(parsed.selectedModels);
                                setValue('model', parsed.selectedModels.join(', '));
                            }

                            if (parsed.selectedOrientation) {
                                setSelectedOrientation(parsed.selectedOrientation);
                                setValue('orientation', parsed.selectedOrientation);
                            }

                            if (parsed.selectedLicense && parsed.selectedLicense.length > 0) {
                                setSelectedLicense(parsed.selectedLicense);
                                setValue('license', parsed.selectedLicense);
                            }

                            if (parsed.selectedFileSize) {
                                setSelectedFileSize(parsed.selectedFileSize);
                                setValue('fileSize', parsed.selectedFileSize);
                            }

                            if (parsed.realPersonTalent) {
                                setRealPersonTalent(parsed.realPersonTalent);
                                setValue('realPersonTalent', parsed.realPersonTalent);
                            }

                            if (parsed.selectedProject) {
                                setSelectedProject(parsed.selectedProject);
                                setValue('addToProject', parsed.selectedProject);
                            }

                            // Show success toast
                            // toast.success("Welcome back!", {
                            //     description: "Your form data and files have been restored successfully!"
                            // });
                        }
                        // Clear the saved data after restoring
                        sessionStorage.removeItem('pendingArtworkUpload');
                    } catch (e) {
                        console.error('Failed to restore form data:', e);
                        sessionStorage.removeItem('pendingArtworkUpload');
                    }
                })();
            }
        }
    }, [isUpdateMode, setValue, setSelectedProject, setSelectedCategories, setSelectedStyles, setSelectedModels, setSelectedOrientation, setSelectedLicense, setSelectedFileSize, setRealPersonTalent, replaceFiles]);

    // Populate form when artwork data is loaded (update mode)
    useEffect(() => {
        if (artworkData?.data?.artwork && isUpdateMode) {
            const artwork = artworkData.data.artwork;
            setIsLoadingArtwork(true);

            populateFormFromArtwork({
                artwork,
                licensesData: licensesData as { data?: { items?: unknown[] }; items?: unknown[] } | null,
                setValue,
                setSelectedCategories,
                setSelectedStyles,
                setSelectedModels,
                setSelectedOrientation,
                setSelectedLicense,
                setSelectedFileSize,
                setSelectedProject,
                setRealPersonTalent,
                setFilePreviews: setExistingPreviews, // This now also sets existingAssetsCount internally
                assetIndex: assetIndexNum,
            });

            setIsLoadingArtwork(false);
        }
    }, [artworkData, licensesData, isUpdateMode, assetIndexNum, setValue, setSelectedCategories, setSelectedStyles, setSelectedModels, setSelectedOrientation, setSelectedLicense, setSelectedFileSize, setSelectedProject, setRealPersonTalent, setExistingPreviews]);

    // Fetch projects for dropdown
    const { data: projectsData, isLoading: projectsLoading, refetch: refetchProjects } = useQuery({
        queryKey: ['artist-projects', currentUser?.id],
        queryFn: () => artistApi.getProjects({ limit: 50, artistId: currentUser?.id }),
        enabled: !!currentUser?.id,
    });

    // Handle project creation from dialog
    const handleProjectCreated = async (projectId: string) => {
        // Refetch projects list and wait for it to complete
        await refetchProjects();

        // Use a small delay to ensure React has processed the query update and re-rendered
        // This ensures the Select component has the updated projects array before we set the value
        setTimeout(() => {
            setSelectedProject(projectId);
            setValue('addToProject', projectId);
        }, 50);
    };

    // File handling
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const newFiles = Array.from(e.target.files);
            // If there are existing assets (in filePreviews) OR already new files, append to them
            // Only replace if there are no existing assets and no new files
            if (filePreviews.length > 0 || files.length > 0) {
                await addFiles(newFiles);
            } else {
                await replaceFiles(newFiles);
            }
            // Reset file input to allow selecting the same file again
            e.target.value = '';
        }
    };

    const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const newFiles = Array.from(e.dataTransfer.files);
            // If there are existing assets (in filePreviews) OR already new files, append to them
            // Only replace if there are no existing assets and no new files
            if (filePreviews.length > 0 || files.length > 0) {
                await addFiles(newFiles);
            } else {
                await replaceFiles(newFiles);
            }
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    // Form submission
    const onSubmit = async (formData: Record<string, unknown>) => {
        clearErrors();

        const validationResult = validateUploadForm(
            formData,
            {
                files,
                selectedOrientation,
                selectedCategories,
                selectedStyles,
                selectedModels,
                selectedLicense,
                realPersonTalent,
                isUpdateMode,
                existingAssetsCount,
                isSingleAssetUpdate,
            },
            setError,
            (updater) => setOpenSections(updater)
        );

        if (validationResult.hasErrors) {
            return;
        }

        // Calculate removed asset indices for full artwork update
        let removedAssetIndices: number[] = [];
        if (isUpdateMode && !isSingleAssetUpdate && artworkData?.data?.artwork?.assets) {
            const originalAssetCount = artworkData.data.artwork.assets.length;
            removedAssetIndices = getRemovedAssetIndices(originalAssetCount);
        }

        // Prepare upload data
        const uploadData: ArtUploadData = {
            title: formData.title as string,
            description: formData.description as string,
            orientation: selectedOrientation ? String(selectedOrientation).toLowerCase() : "",
            license: selectedLicense,
            categories: selectedCategories,
            style: selectedStyles.join(", "),
            model: selectedModels.join(", "),
            fileSize: selectedFileSize || undefined,
            addToProject: selectedProject,
            toolsUsed: formData.toolsUsed as string | undefined,
            realPersonTalent: selectedModels.includes("mixed") ? realPersonTalent : undefined,
            files,
            artworkId: artworkId,
            assetIndex: assetIndexNum,
            removedAssetIndices: removedAssetIndices.length > 0 ? removedAssetIndices : undefined,
        };

        await uploadArt(uploadData);
    };

    // Extract licenses from API response
    const licenses = ((licensesData as unknown) as { data?: { items?: unknown[] }, items?: unknown[] })?.data?.items ||
        ((licensesData as unknown) as { items?: unknown[] })?.items || [];

    // Define the desired license order
    const licenseOrder = ['personal', 'editorial', 'non-exclusive commercial'];

    // Sort licenses according to the desired order
    const sortedLicenses = [...licenses].sort((a: any, b: any) => {
        const aType = a.licenseType?.toLowerCase() || '';
        const bType = b.licenseType?.toLowerCase() || '';

        const aIndex = licenseOrder.indexOf(aType);
        const bIndex = licenseOrder.indexOf(bType);

        // If both are in the order array, sort by their position
        if (aIndex !== -1 && bIndex !== -1) {
            return aIndex - bIndex;
        }
        // If only one is in the order array, it comes first
        if (aIndex !== -1) return -1;
        if (bIndex !== -1) return 1;
        // If neither is in the order array, maintain original order
        return 0;
    });

    // Extract projects from API response
    const projects = projectsData?.data?.items || [];

    return (
        <div className="bg-paper min-h-screen">
            <div className="container mx-auto py-4 md:py-6 px-3 md:px-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-night-sky">
                        {/* {isSingleAssetUpdate ? 'Update Single Asset' : isUpdateMode ? 'Update Artwork' : 'Upload Artwork'} */}
                    </h1>
                    {/* <Link href="/artist/profile" className="text-sm underline text-night-sky flex items-center">
                        Back to profile
                    </Link> */}
                </div>
                {isLoadingArtwork && (
                    <div className="bg-paper p-4 mb-4 rounded shadow-sm">
                        <Loader />
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="my-6 md:my-10">
                    {/* Main grid - Upload Area and Metadata on desktop, reordered on mobile */}
                    <div className="flex flex-col md:grid md:grid-cols-2 gap-8 md:gap-24">
                        {/* Upload Area - Order 1 on mobile, left column on desktop */}
                        <div className="order-1 md:order-none">
                            <FileUploadArea
                                filePreviews={filePreviews}
                                files={files}
                                fileTypes={fileTypes}
                                onFileChange={handleFileChange}
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onRemoveFile={removeFile}
                                error={fileError || (errors.root?.message as string | undefined)}
                            />
                        </div>

                        {/* Metadata Sections - Order 3 on mobile, right column on desktop */}
                        <div className={`order-3 md:order-none ${isSingleAssetUpdate ? "opacity-60 pointer-events-none" : ""}`}>
                            <LicenseSection
                                isOpen={openSections.license}
                                onToggle={() => !isSingleAssetUpdate && toggleSection('license')}
                                licenses={sortedLicenses as Array<{
                                    id: string;
                                    name: string;
                                    currency: string;
                                    price: number;
                                    licenseType: string;
                                    status: string;
                                    isPerpetual?: boolean;
                                    validUntil?: string;
                                    maxCopies?: number;
                                    maxPrintSize?: string;
                                    usageRights?: string[];
                                    restrictions?: string[];
                                    description?: string;
                                }>}
                                isLoading={licensesLoading}
                                selectedLicenses={selectedLicense}
                                onToggleLicense={toggleLicense}
                                error={errors.license?.message as string | undefined}
                            />

                            <OrientationSection
                                isOpen={openSections.orientation}
                                onToggle={() => !isSingleAssetUpdate && toggleSection('orientation')}
                                selectedOrientation={selectedOrientation}
                                onToggleOrientation={toggleOrientation}
                                error={errors.orientation?.message as string | undefined}
                            />

                            <CategoriesSection
                                isOpen={openSections.categories}
                                onToggle={() => !isSingleAssetUpdate && toggleSection('categories')}
                                selectedCategories={selectedCategories}
                                onToggleCategory={toggleCategory}
                                error={errors.categories?.message as string | undefined}
                            />

                            <StyleSection
                                isOpen={openSections.style}
                                onToggle={() => !isSingleAssetUpdate && toggleSection('style')}
                                selectedStyles={selectedStyles}
                                onToggleStyle={toggleStyle}
                                error={errors.style?.message as string | undefined}
                            />

                            <ModelSection
                                isOpen={openSections.model}
                                onToggle={() => !isSingleAssetUpdate && toggleSection('model')}
                                selectedModels={selectedModels}
                                onToggleModel={toggleModel}
                                realPersonTalent={realPersonTalent}
                                onRealPersonTalentChange={updateRealPersonTalent}
                                onInfoClick={() => setIsMixedInfoDialogOpen(true)}
                                error={errors.model?.message as string | undefined}
                                realPersonTalentError={errors.realPersonTalent?.message as string | undefined}
                            />

                            <FileSizeSection
                                isOpen={openSections.fileSize}
                                onToggle={() => !isSingleAssetUpdate && toggleSection('fileSize')}
                                selectedFileSize={selectedFileSize}
                                onToggleFileSize={toggleFileSize}
                                error={errors.fileSize?.message as string | undefined}
                                shouldShow={shouldShowPPISection}
                            />
                        </div>

                        {/* Form Fields - Order 2 on mobile (inserted between upload and metadata) */}
                        <div className="order-2 md:hidden">
                            <FormFields
                                title={watchedTitle || ""}
                                description={watchedDescription || ""}
                                toolsUsed={watchedToolsUsed || ""}
                                selectedProject={selectedProject}
                                projects={projects as Array<{ id: string; title: string }>}
                                projectsLoading={projectsLoading}
                                onTitleChange={(value) => setValue('title', value)}
                                onDescriptionChange={(value) => setValue('description', value)}
                                onToolsUsedChange={(value) => setValue('toolsUsed', value)}
                                onProjectChange={setSelectedProject}
                                onCreateProjectClick={() => setIsCreateProjectDialogOpen(true)}
                                titleError={errors.title?.message as string | undefined}
                                descriptionError={errors.description?.message as string | undefined}
                                showApplyToAllCheckbox={files.length > 1}
                                applyToAllChecked={applyToAllChecked}
                                onApplyToAllChange={setApplyToAllChecked}
                                isSingleAssetUpdate={isSingleAssetUpdate}
                                totalAssets={artworkData?.data?.artwork?.assets?.length || 0}
                                artworkId={artworkId}
                                selectedCategories={selectedCategories}
                                selectedStyles={selectedStyles}
                                selectedModels={selectedModels}
                                selectedOrientation={selectedOrientation}
                                selectedLicense={selectedLicense}
                                selectedFileSize={selectedFileSize}
                                realPersonTalent={realPersonTalent}
                                files={files}
                            />
                        </div>

                        {/* Action Buttons - Order 4 on mobile (last) */}
                        <div className="order-4 md:hidden mt-4">
                            {/* Disclaimer text */}
                            <p className="text-[14px] text-night-sky/40 mb-3">
                                By uploading you confirm that your content does not violate our Terms of Service and that you have all the necessary rights to the content
                            </p>
                            {/* Buttons */}
                            <div className="flex gap-3 justify-end">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="rounded-full px-4"
                                    disabled={isUploading || isLoadingArtwork}
                                    onClick={() => router.back()}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="button"
                                    variant="tangerine"
                                    size="sm"
                                    className="rounded-full px-4"
                                    disabled={isUploading || isLoadingArtwork}
                                    onClick={handleSubmit(onSubmit)}
                                >
                                    {isUploading
                                        ? `${isSingleAssetUpdate ? 'Updating Asset' : isUpdateMode ? 'Updating' : 'Uploading'}... ${progress}%`
                                        : isSingleAssetUpdate
                                            ? "Update Asset"
                                            : isUpdateMode
                                                ? "Save changes"
                                                : "Save to Library"}
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Second Row - Form Fields and Buttons (Desktop only) */}
                    <div className="hidden md:block">
                        <div className="flex flex-col md:grid md:grid-cols-2 gap-x-8 md:gap-x-14 gap-y-4 md:gap-y-6 mt-4 md:mt-6">
                            <FormFields
                                title={watchedTitle || ""}
                                description={watchedDescription || ""}
                                toolsUsed={watchedToolsUsed || ""}
                                selectedProject={selectedProject}
                                projects={projects as Array<{ id: string; title: string }>}
                                projectsLoading={projectsLoading}
                                onTitleChange={(value) => setValue('title', value)}
                                onDescriptionChange={(value) => setValue('description', value)}
                                onToolsUsedChange={(value) => setValue('toolsUsed', value)}
                                onProjectChange={setSelectedProject}
                                onCreateProjectClick={() => setIsCreateProjectDialogOpen(true)}
                                titleError={errors.title?.message as string | undefined}
                                descriptionError={errors.description?.message as string | undefined}
                                showApplyToAllCheckbox={files.length > 1}
                                applyToAllChecked={applyToAllChecked}
                                onApplyToAllChange={setApplyToAllChecked}
                                isSingleAssetUpdate={isSingleAssetUpdate}
                                totalAssets={artworkData?.data?.artwork?.assets?.length || 0}
                                artworkId={artworkId}
                                selectedCategories={selectedCategories}
                                selectedStyles={selectedStyles}
                                selectedModels={selectedModels}
                                selectedOrientation={selectedOrientation}
                                selectedLicense={selectedLicense}
                                selectedFileSize={selectedFileSize}
                                realPersonTalent={realPersonTalent}
                                files={files}
                                buttons={
                                    <>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="rounded-full px-6"
                                            disabled={isUploading || isLoadingArtwork}
                                            onClick={() => router.back()}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="tangerine"
                                            size="sm"
                                            className="rounded-full px-6"
                                            disabled={isUploading || isLoadingArtwork}
                                            onClick={handleSubmit(onSubmit)}
                                        >
                                            {isUploading
                                                ? `${isSingleAssetUpdate ? 'Updating Asset' : isUpdateMode ? 'Updating' : 'Uploading'}... ${progress}%`
                                                : isSingleAssetUpdate
                                                    ? "Update Asset"
                                                    : isUpdateMode
                                                        ? "Save changes"
                                                        : "Save to Library"}
                                        </Button>
                                    </>
                                }
                            />
                        </div>
                    </div>
                </form>
            </div>

            {/* Loading Overlay */}
            {isUploading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-night-sky/70 backdrop-blur-sm">
                    <div className="relative w-[min(520px,90vw)] overflow-hidden rounded-2xl bg-paper shadow-2xl border border-grey">
                        <div className="p-8 sm:p-10 flex flex-col items-center gap-6 text-night-sky">
                            <Loader size="lg" text="Uploading your artwork..." />
                            <div className="w-full space-y-2">
                                <div className="w-full h-3 rounded-full bg-night-sky/10 overflow-hidden">
                                    <div
                                        className="h-full bg-tangerine transition-all duration-300"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <div className="flex items-center justify-between text-xs sm:text-sm text-night-sky/70">
                                    <span>Processing files</span>
                                    <span className="font-semibold text-night-sky">{Math.round(progress)}%</span>
                                </div>
                            </div>
                            <p className="text-sm sm:text-base text-tangerine text-center">
                                Please keep this page open while we upload your work.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Mixed Model Info Dialog */}
            <Dialog open={isMixedInfoDialogOpen} onOpenChange={setIsMixedInfoDialogOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>What does &quot;Mixed&quot; mean?</DialogTitle>
                        <DialogDescription className="pt-2">
                            <p className="text-sm text-black mb-3">
                                The &quot;Mixed&quot; model option should be selected when your artwork contains both:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-sm text-black mb-3">
                                <li>Real people or real photographs (actual human subjects or animals)</li>
                                <li>AI-generated elements or computer-generated imagery</li>
                            </ul>
                            <p className="text-sm text-black mb-3">
                                When you select &quot;Mixed&quot;, you are required to identify the real person or talent involved in the artwork. This helps ensure proper attribution and compliance with usage rights.
                            </p>
                            <p className="text-sm font-medium text-tangerine">
                                Please provide the name or description of any real people or talent featured in your artwork in the text field that appears below.
                            </p>
                        </DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>

            {/* Create Project Dialog */}
            <CreateProjectDialog
                open={isCreateProjectDialogOpen}
                onOpenChange={setIsCreateProjectDialogOpen}
                onProjectCreated={handleProjectCreated}
            />
        </div>
    );
}
