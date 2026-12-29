import { z } from "zod";
import {
    orientationOptions,
    licenseTypeOptions,
    categoryOptions,
    styleOptions,
    modelOptions,
    fileSizeOptions
} from "@/constants/options-preset";

export const uploadArtSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    orientation: z.string().min(1, "Orientation is required"),
    license: z.array(z.string()).min(1, "At least one license is required"),
    categories: z.array(z.string()).min(1, "At least one category is required"),
    style: z.string().optional(),
    model: z.string().optional(),
    fileSize: z.string().optional(),
    addToProject: z.string().optional(),
    toolsUsed: z.string().optional(),
    realPersonTalent: z.string().optional(),
});

export type UploadArtFormValues = z.infer<typeof uploadArtSchema>;

// Re-export from centralized options for backward compatibility
export { orientationOptions, categoryOptions, styleOptions, modelOptions, fileSizeOptions };
export const licenseOptions = licenseTypeOptions.filter(opt =>
    opt.id === "commercial" || opt.id === "personal"
);
