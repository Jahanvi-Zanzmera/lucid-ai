import { z } from "zod";

// Social links validation
export const socialLinksSchema = z.object({
    website: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    twitter: z.string()
        // .regex(/^@?[a-zA-Z0-9_]+$/, "Twitter handle must be valid format (e.g., @username or username)")
        .optional()
        .or(z.literal("")),
    instagram: z.string()
        // .regex(/^@?[a-zA-Z0-9_.]+$/, "Instagram handle must be valid format (e.g., @username or username)")
        .optional()
        .or(z.literal("")),
    facebook: z.string().optional().or(z.literal("")),
    youtube: z.string().optional().or(z.literal("")),
    tiktok: z.string()
        // .regex(/^@?[a-zA-Z0-9_.]+$/, "TikTok handle must be valid format (e.g., @username or username)")
        .optional()
        .or(z.literal("")),
    linkedin: z.string().optional().or(z.literal("")),
    behance: z.string().optional().or(z.literal("")),
    dribbble: z.string().optional().or(z.literal("")),
    pinterest: z.string().optional().or(z.literal("")),
});

// Base profile update schema
export const baseProfileSchema = z.object({
    username: z.string()
        .min(3, "Username must be at least 3 characters")
        .max(32, "Username must be less than 32 characters")
        .regex(/^[a-zA-Z0-9_.-]+$/, "Username can only contain letters, numbers, underscores, periods, and hyphens"),
    bio: z.string()
        .max(600, "Vision must be less than 600 characters")
        .optional()
        .or(z.literal("")),
    location: z.string()
        .max(25, "Location must be less than 25 characters")
        .optional()
        .or(z.literal("")),
    socialLinks: socialLinksSchema.optional(),
});

// Artist-specific profile schema
export const artistProfileSchema = baseProfileSchema.extend({
    portfolio: z.string()
        .url("Must be a valid URL")
        .optional()
        .or(z.literal("")),
    availableForAssignment: z.boolean().optional(),
});

// Buyer-specific profile schema
export const buyerProfileSchema = baseProfileSchema.extend({
    newsletterSubscribed: z.boolean().optional(),
});

// Password change schema
export const changePasswordSchema = z.object({
    oldPassword: z.string()
        .min(1, "Current password is required"),
    newPassword: z.string()
        .min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one lowercase letter, one uppercase letter, and one number"),
    confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

// Avatar upload validation
export const avatarUploadSchema = z.object({
    avatar: z.instanceof(File)
        .refine((file) => file.size <= 5 * 1024 * 1024, "File size must be less than 5MB")
        .refine(
            (file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type),
            "Only JPEG, PNG, and WebP files are allowed"
        ),
});

// Featured image upload validation
export const featuredImageUploadSchema = z.object({
    featuredImage: z.instanceof(File)
        .refine((file) => file.size <= 10 * 1024 * 1024, "File size must be less than 10MB")
        .refine(
            (file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type),
            "Only JPEG, PNG, and WebP files are allowed"
        ),
});

// Export types
export type BaseProfileFormData = z.infer<typeof baseProfileSchema>;
export type ArtistProfileFormData = z.infer<typeof artistProfileSchema>;
export type BuyerProfileFormData = z.infer<typeof buyerProfileSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
export type AvatarUploadFormData = z.infer<typeof avatarUploadSchema>;
export type FeaturedImageUploadFormData = z.infer<typeof featuredImageUploadSchema>;