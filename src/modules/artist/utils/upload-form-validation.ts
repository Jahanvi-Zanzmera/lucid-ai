import { UseFormSetError } from "react-hook-form";
import { UploadArtFormValues } from "@/modules/artist/schemas/upload-art-schema";

interface ValidationState {
    files: File[];
    selectedOrientation: string | null;
    selectedCategories: string[];
    selectedStyles: string[];
    selectedModels: string[];
    selectedLicense: string[];
    realPersonTalent: string;
    isUpdateMode: boolean;
    existingAssetsCount: number;
    isSingleAssetUpdate?: boolean;
}

interface ValidationResult {
    hasErrors: boolean;
}

export function validateUploadForm(
    formData: Record<string, unknown>,
    state: ValidationState,
    setError: UseFormSetError<UploadArtFormValues>,
    setOpenSections?: (updater: (prev: Record<string, boolean>) => Record<string, boolean>) => void
): ValidationResult {
    let hasErrors = false;

    // Files validation
    const MAX_FILES = 9;

    // Special handling for single asset updates
    if (state.isSingleAssetUpdate) {
        // Allow 0 files (metadata-only update) or 1 file (replace asset)
        if (state.files.length > 1) {
            setError("root", { type: "maxFiles", message: "You can only upload 1 file when updating a single asset" });
            hasErrors = true;
        }
    } else {
        // Normal validation for create and full artwork update modes
        const totalFiles = state.files.length + (state.isUpdateMode ? state.existingAssetsCount : 0);

        if (state.files.length === 0) {
            if (state.isUpdateMode && state.existingAssetsCount === 0) {
                setError("root", { type: "required", message: "Please upload at least one file" });
                hasErrors = true;
            } else if (!state.isUpdateMode) {
                setError("root", { type: "required", message: "Please upload at least one file" });
                hasErrors = true;
            }
        }

        // Check maximum file limit (images + videos combined)
        // In update mode, check total including existing assets
        if (totalFiles > MAX_FILES) {
            const message = state.isUpdateMode
                ? `Maximum ${MAX_FILES} files allowed (images + videos combined). You have ${state.existingAssetsCount} existing file${state.existingAssetsCount !== 1 ? 's' : ''} and ${state.files.length} new file${state.files.length !== 1 ? 's' : ''} selected (${totalFiles} total).`
                : `Maximum ${MAX_FILES} files allowed (images + videos combined). You have ${state.files.length} file${state.files.length !== 1 ? 's' : ''} selected.`;

            setError("root", {
                type: "maxFiles",
                message
            });
            hasErrors = true;
        } else if (state.files.length > MAX_FILES) {
            // Also check new files alone don't exceed limit
            setError("root", {
                type: "maxFiles",
                message: `Maximum ${MAX_FILES} files allowed. You have ${state.files.length} files selected.`
            });
            hasErrors = true;
        }
    }

    // Title validation (skip for single asset updates - title is read-only)
    if (!state.isSingleAssetUpdate) {
        if (!formData.title || (formData.title as string).trim() === "") {
            setError("title", { type: "required", message: "Please enter a title" });
            hasErrors = true;
        }

        // Description validation (skip for single asset updates - description is read-only)
        if (!formData.description || (formData.description as string).trim() === "") {
            setError("description", { type: "required", message: "Please enter a description" });
            hasErrors = true;
        }
    }

    // Skip metadata validation for single asset updates (all metadata is shared and read-only)
    if (!state.isSingleAssetUpdate) {
        // Orientation validation
        if (!state.selectedOrientation) {
            setError("orientation", { type: "required", message: "Please select an orientation" });
            hasErrors = true;
        }

        // Categories validation
        if (state.selectedCategories.length === 0) {
            setError("categories", { type: "required", message: "Please select at least one category" });
            hasErrors = true;
        }

        // Style validation
        if (state.selectedStyles.length === 0) {
            setError("style", { type: "required", message: "Please select at least one style" });
            if (setOpenSections) {
                setOpenSections(prev => ({ ...prev, style: true }));
            }
            hasErrors = true;
        }

        // Model validation
        if (state.selectedModels.length === 0) {
            setError("model", { type: "required", message: "Please select at least one model" });
            if (setOpenSections) {
                setOpenSections(prev => ({ ...prev, model: true }));
            }
            hasErrors = true;
        }

        // License validation
        if (state.selectedLicense.length === 0) {
            setError("license", { type: "required", message: "Please select at least one license" });
            hasErrors = true;
        }

        // Real person talent validation
        if (state.selectedModels.includes("mixed")) {
            if (!state.realPersonTalent || state.realPersonTalent.trim() === "") {
                setError("realPersonTalent", {
                    type: "required",
                    message: "Please identify the real person/talent when using Mixed model"
                });
                hasErrors = true;
            }
        }
    }

    return { hasErrors };
}

