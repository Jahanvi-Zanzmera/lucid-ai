/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { toast } from 'sonner';
import { artistApi } from '@/api/artist';
import { CreateProjectRequest } from '@/api/artist/type';
import { uploadToS3 } from '@/utils/s3Upload';

interface UseProjectCreationOptions {
    onSuccess?: (project: any) => void;
    onError?: (error: any) => void;
}

export const useProjectCreation = (options: UseProjectCreationOptions = {}) => {
    const [isCreating, setIsCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createProject = async (projectData: CreateProjectRequest, coverImageFile?: File) => {
        setIsCreating(true);
        setError(null);

        try {
            // Upload cover image to S3 first if available
            let coverImageS3Key: string | undefined;
            if (coverImageFile) {
                try {
                    const uploadResult = await uploadToS3({
                        file: coverImageFile,
                        folder: 'project-covers'
                    });
                    coverImageS3Key = uploadResult.key;
                } catch (uploadError) {
                    toast.error("Failed to upload cover image");
                    throw uploadError;
                }
            }

            const response = await artistApi.createProject(projectData, undefined, coverImageS3Key);

            if (response.success) {
                options.onSuccess?.(response.data);
                return response.data;
            } else {
                const errorMessage = response.message || "Failed to create project";
                setError(errorMessage);
                options.onError?.(errorMessage);
                throw new Error(errorMessage);
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An error occurred while creating the project";
            console.error("💥 Project creation error:", err);
            setError(errorMessage);
            options.onError?.(err);
            throw err;
        } finally {
            setIsCreating(false);
        }
    };

    return {
        createProject,
        isCreating,
        error,
        clearError: () => setError(null),
    };
};
