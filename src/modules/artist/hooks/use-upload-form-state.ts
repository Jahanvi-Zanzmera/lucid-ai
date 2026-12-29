/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useCallback } from "react";
import { UseFormSetValue, UseFormSetError, UseFormClearErrors } from "react-hook-form";
import { UploadArtFormValues } from "@/modules/artist/schemas/upload-art-schema";

type SectionId = "style" | "model" | "license" | "orientation" | "categories" | "fileSize";

interface UseUploadFormStateOptions {
    setValue: UseFormSetValue<UploadArtFormValues>;
    setError: UseFormSetError<UploadArtFormValues>;
    clearErrors: UseFormClearErrors<UploadArtFormValues>;
}

export function useUploadFormState({ setValue, setError, clearErrors }: UseUploadFormStateOptions) {
    const [selectedLicense, setSelectedLicense] = useState<string[]>([]);
    const [selectedOrientation, setSelectedOrientation] = useState<string | null>(null);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
    const [selectedModels, setSelectedModels] = useState<string[]>([]);
    const [selectedFileSize, setSelectedFileSize] = useState<string | null>(null);
    const [selectedProject, setSelectedProject] = useState<string | undefined>(undefined);
    const [realPersonTalent, setRealPersonTalent] = useState<string>("");
    const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>({
        categories: false,
        orientation: false,
        license: false,
        style: false,
        model: false,
        fileSize: false
    });

    const toggleCategory = useCallback((category: string) => {
        setSelectedCategories(prev => {
            const newCategories = prev.includes(category)
                ? prev.filter(c => c !== category)
                : [...prev, category];
            setValue('categories', newCategories);
            return newCategories;
        });
    }, [setValue]);

    const toggleStyle = useCallback((style: string) => {
        setSelectedStyles(prev => {
            const newStyles = prev.includes(style)
                ? prev.filter(s => s !== style)
                : [...prev, style];
            setValue('style', newStyles.join(", "));
            return newStyles;
        });
    }, [setValue]);

    const toggleModel = useCallback((model: string) => {
        setSelectedModels(prev => {
            const newModels = prev.includes(model)
                ? prev.filter(m => m !== model)
                : [...prev, model];
            setValue('model', newModels.join(", "));

            // Clear realPersonTalent if Mixed is deselected
            if (model === "mixed" && !newModels.includes("mixed")) {
                setRealPersonTalent("");
                setValue('realPersonTalent', "");
            }

            return newModels;
        });
    }, [setValue]);

    const toggleLicense = useCallback((license: string) => {
        setSelectedLicense(prev => {
            const newLicenses = prev.includes(license)
                ? prev.filter(l => l !== license)
                : [...prev, license];
            setValue('license', newLicenses);
            return newLicenses;
        });
    }, [setValue]);

    const toggleOrientation = useCallback((orientation: string) => {
        const newOrientation = selectedOrientation === orientation ? null : orientation;
        setSelectedOrientation(newOrientation);
        const backendOrientation = newOrientation ? newOrientation.toLowerCase() : "";
        setValue('orientation', backendOrientation);
    }, [selectedOrientation, setValue]);

    const toggleFileSize = useCallback((fileSize: string) => {
        const newFileSize = selectedFileSize === fileSize ? null : fileSize;
        setSelectedFileSize(newFileSize);
        setValue('fileSize', newFileSize || "");
    }, [selectedFileSize, setValue]);

    const toggleSection = useCallback((id: SectionId) => {
        setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));
    }, []);

    const updateRealPersonTalent = useCallback((value: string) => {
        setRealPersonTalent(value);
        setValue('realPersonTalent', value);
    }, [setValue]);

    const resetFormState = useCallback(() => {
        setSelectedLicense([]);
        setSelectedOrientation(null);
        setSelectedCategories([]);
        setSelectedStyles([]);
        setSelectedModels([]);
        setSelectedFileSize(null);
        setSelectedProject(undefined);
        setRealPersonTalent("");
        setOpenSections({
            categories: false,
            orientation: false,
            license: false,
            style: false,
            model: false,
            fileSize: false
        });
    }, []);

    return {
        // State
        selectedLicense,
        selectedOrientation,
        selectedCategories,
        selectedStyles,
        selectedModels,
        selectedFileSize,
        selectedProject,
        realPersonTalent,
        openSections,
        // Setters
        setSelectedLicense,
        setSelectedOrientation,
        setSelectedCategories,
        setSelectedStyles,
        setSelectedModels,
        setSelectedFileSize,
        setSelectedProject,
        setRealPersonTalent,
        setOpenSections,
        // Actions
        toggleCategory,
        toggleStyle,
        toggleModel,
        toggleLicense,
        toggleOrientation,
        toggleFileSize,
        toggleSection,
        updateRealPersonTalent,
        resetFormState,
    };
}

