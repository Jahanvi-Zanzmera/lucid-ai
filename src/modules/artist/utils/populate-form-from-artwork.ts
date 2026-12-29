import { UseFormSetValue } from "react-hook-form";
import { UploadArtFormValues } from "@/modules/artist/schemas/upload-art-schema";
import { orientationOptions, fileSizeOptions } from "@/modules/artist/schemas/upload-art-schema";
import { FileType } from "@/modules/artist/hooks/use-file-upload";

interface ArtworkData {
    title?: string;
    description?: string;
    orientation?: string;
    categories?: string[];
    style?: string | string[];
    model?: string | string[];
    mood?: string | string[];
    license?: string | string[] | unknown[];
    licenses?: string | string[] | unknown[];
    projectId?: string | { id?: string; _id?: string } | unknown;
    toolsUsed?: string;
    fileSize?: string;
    realPersonTalent?: string;
    assets?: Array<{ url?: string; watermarkedUrl?: string }>;
}

interface LicensesData {
    data?: { items?: unknown[] };
    items?: unknown[];
}

interface PopulateFormOptions {
    artwork: ArtworkData;
    licensesData?: LicensesData | null;
    setValue: UseFormSetValue<UploadArtFormValues>;
    setSelectedCategories: (categories: string[]) => void;
    setSelectedStyles: (styles: string[]) => void;
    setSelectedModels: (models: string[]) => void;
    setSelectedOrientation: (orientation: string | null) => void;
    setSelectedLicense: (licenses: string[]) => void;
    setSelectedFileSize: (fileSize: string | null) => void;
    setSelectedProject: (project: string | undefined) => void;
    setRealPersonTalent: (talent: string) => void;
    setFilePreviews: (urls: string[], types?: FileType[]) => void; // This now also handles existingAssetsCount internally
    assetIndex?: number; // Optional: if provided, only load this specific asset
}

export function populateFormFromArtwork(options: PopulateFormOptions) {
    const {
        artwork,
        licensesData,
        setValue,
        setSelectedCategories,
        setSelectedStyles,
        setSelectedModels,
        setSelectedOrientation,
        setSelectedLicense,
        setSelectedFileSize,
        setSelectedProject,
        setRealPersonTalent,
        setFilePreviews, // This now also sets existingAssetsCount internally
        assetIndex,
    } = options;

    // Set basic fields
    setValue('title', artwork.title || '');
    setValue('description', artwork.description || '');

    // Set categories
    if (artwork.categories && artwork.categories.length > 0) {
        setSelectedCategories(artwork.categories);
        setValue('categories', artwork.categories);
    }

    // Set style
    if (artwork.style && (Array.isArray(artwork.style) ? artwork.style.length > 0 : true)) {
        const styleArray = Array.isArray(artwork.style) ? artwork.style : [artwork.style];
        setSelectedStyles(styleArray);
        setValue('style', styleArray.join(', '));
    }

    // Set model (support subjectModel from backend; fallback to model/mood)
    const artworkModel = (artwork as Record<string, unknown>).subjectModel || artwork.model || artwork.mood;
    if (artworkModel && (Array.isArray(artworkModel) ? artworkModel.length > 0 : true)) {
        const modelArray = Array.isArray(artworkModel) ? artworkModel : [artworkModel];
        setSelectedModels(modelArray as string[]);
        setValue('model', (modelArray as string[]).join(', '));
    }

    // Set orientation - must be set after other fields to ensure proper matching
    if (artwork.orientation) {
        const orientationValue = Array.isArray(artwork.orientation) ? artwork.orientation[0] : artwork.orientation;
        // Convert orientation to string to ensure toLowerCase() works
        const orientationStr = String(orientationValue).trim();

        // Try to find matching orientation by ID first (case-insensitive)
        let matchedOption = orientationOptions.find(
            opt => opt.id.toLowerCase() === orientationStr.toLowerCase()
        );

        // If not found by ID, try to find by label (case-insensitive)
        if (!matchedOption) {
            matchedOption = orientationOptions.find(
                opt => opt.label.toLowerCase() === orientationStr.toLowerCase()
            );
        }

        if (matchedOption) {
            // Set the label for the UI component (which expects the label)
            setSelectedOrientation(matchedOption.label);
            // Set the ID (lowercase) for the form value
            setValue('orientation', matchedOption.id.toLowerCase());
        } else {
            // Fallback: if no match found, use the original value
            console.warn('Orientation not found in options:', orientationStr);
            setSelectedOrientation(orientationStr);
            setValue('orientation', orientationStr.toLowerCase());
        }
    }

    // Set license (handle both 'license' and 'licenses' field names)
    const artworkLicenses = artwork.licenses || artwork.license;

    if (artworkLicenses && licensesData) {
        let licenseIds: string[] = [];

        if (Array.isArray(artworkLicenses)) {
            licenseIds = artworkLicenses.map((lic: unknown) => {
                if (typeof lic === 'string') return lic;
                if (typeof lic === 'object' && lic !== null) {
                    const licObj = lic as { id?: string; _id?: string };
                    return licObj.id || licObj._id || String(lic);
                }
                return String(lic);
            });
        } else if (typeof artworkLicenses === 'string') {
            licenseIds = [artworkLicenses];
        }

        // Validate against available licenses
        const availableLicenses = licensesData.data?.items || licensesData.items || [];
        const validLicenseIds = licenseIds.filter(id => {
            if (!id) return false;
            return availableLicenses.some((lic: unknown) => {
                if (typeof lic === 'object' && lic !== null) {
                    const licObj = lic as { id?: string; _id?: string };
                    return licObj.id === id || licObj._id === id;
                }
                return false;
            });
        });

        setSelectedLicense(validLicenseIds);
        setValue('license', validLicenseIds);
    } else if (artworkLicenses) {
        // Set licenses even if licensesData not loaded yet
        let licenseIds: string[] = [];
        if (Array.isArray(artworkLicenses)) {
            licenseIds = artworkLicenses.map((lic: unknown) => {
                if (typeof lic === 'string') return lic;
                if (typeof lic === 'object' && lic !== null) {
                    const licObj = lic as { id?: string; _id?: string };
                    return licObj.id || licObj._id || String(lic);
                }
                return String(lic);
            });
        } else if (typeof artworkLicenses === 'string') {
            licenseIds = [artworkLicenses];
        }
        setSelectedLicense(licenseIds);
        setValue('license', licenseIds);
    }

    // Set project
    if (artwork.projectId) {
        let projectIdValue: string;
        if (typeof artwork.projectId === 'string') {
            projectIdValue = artwork.projectId;
        } else if (typeof artwork.projectId === 'object' && artwork.projectId !== null) {
            const projObj = artwork.projectId as { id?: string; _id?: string };
            projectIdValue = projObj.id || projObj._id || String(artwork.projectId);
        } else {
            projectIdValue = String(artwork.projectId);
        }
        setSelectedProject(projectIdValue);
        setValue('addToProject', projectIdValue);
    }

    // Set toolsUsed (allow empty string from backend)
    if (artwork.toolsUsed !== undefined) {
        setValue('toolsUsed', artwork.toolsUsed || '');
    }

    // Set fileSize (normalize to UI labels)
    if (artwork.fileSize) {
        const fileSizeStr = String(artwork.fileSize).trim();
        const matchedFileSize = fileSizeOptions.find(
            opt => opt.id === fileSizeStr || opt.label.toLowerCase() === fileSizeStr.toLowerCase()
        );
        const uiFileSize = matchedFileSize ? matchedFileSize.label : fileSizeStr;

        setSelectedFileSize(uiFileSize);
        setValue('fileSize', uiFileSize);
    }

    // Set realPersonTalent
    if (artwork.realPersonTalent) {
        setRealPersonTalent(artwork.realPersonTalent);
        setValue('realPersonTalent', artwork.realPersonTalent);
    }

    // Set existing file previews from assets
    if (artwork.assets && artwork.assets.length > 0) {
        // If assetIndex is provided, only load that specific asset
        const assetsToLoad = assetIndex !== undefined && assetIndex >= 0 && assetIndex < artwork.assets.length
            ? [artwork.assets[assetIndex]]
            : artwork.assets;

        const assetUrls = assetsToLoad.map((asset) =>
            asset.url || asset.watermarkedUrl || ''
        ).filter((url: string) => url);

        // Detect file types from URLs (check file extensions)
        const fileTypes: FileType[] = assetUrls.map((url: string) => {
            const urlLower = url.toLowerCase();
            // Check for common video file extensions
            if (urlLower.match(/\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv|m4v)(\?|$)/i)) {
                return 'video';
            }
            // Default to image for other file types
            return 'image';
        });

        // setFilePreviews now handles both URLs and existingAssetsCount internally
        setFilePreviews(assetUrls, fileTypes);
    }
}

