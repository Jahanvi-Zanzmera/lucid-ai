/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/store/providers/auth-provider";
import { uploadToS3 } from "@/utils/s3Upload";

import SocialLinksForm from "@/components/ui/social-links-form";
import SearchableCountrySelect from "@/components/ui/searchable-country-select";
import { TextArea, Button, UploadBox } from "@/components/ui";
import { artistProfileSchema, ArtistProfileFormData } from "@/schemas/profile-schemas";
import { artistApi } from "@/api/artist";
import { userApi } from "@/api/user";
import { UserProfile } from "@/api/common/profile-types";
import Loader from "../ui/loader";
import { X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface ProfileTabProps {
    currentUser: any;
    showSocialLinks?: boolean;
}

export default function ProfileTab({ currentUser, showSocialLinks = true }: ProfileTabProps) {
    const { setCurrentUser } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [featuredImageFile, setFeaturedImageFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [featuredImagePreview, setFeaturedImagePreview] = useState<string | null>(null);
    const [featuredMediaType, setFeaturedMediaType] = useState<'image' | 'video' | null>(null);
    const [hasSocialLinksValidationErrors, setHasSocialLinksValidationErrors] = useState(false);
    const [featuredVideoObjectUrl, setFeaturedVideoObjectUrl] = useState<string | null>(null);
    const featuredVideoObjectUrlRef = useRef<string | null>(null);
    const hasInitializedRef = useRef(false);
    const originalFeaturedImageUrlRef = useRef<string | null>(null);
    const originalAvatarUrlRef = useRef<string | null>(null);
    const [removeAvatar, setRemoveAvatar] = useState(false);
    const [removeFeaturedImage, setRemoveFeaturedImage] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        watch,
        setValue
    } = useForm<ArtistProfileFormData>({
        resolver: zodResolver(artistProfileSchema),
        defaultValues: {
            username: currentUser?.username || '',
            bio: (currentUser as any)?.bio || '',
            location: (currentUser as any)?.location || '',
            socialLinks: (currentUser as any)?.socialLinks || {},
            availableForAssignment: (currentUser as any)?.availableForAssignment !== undefined ? (currentUser as any)?.availableForAssignment : true,
        }
    });

    // Fetch complete user profile data
    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                setIsLoadingProfile(true);
                const response = await userApi.getCurrentUser();
                if (response.success && response.data) {
                    setUserProfile(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch user profile:', error);
                toast.error('Failed to load profile data');
            } finally {
                setIsLoadingProfile(false);
            }
        };

        fetchUserProfile();
    }, []);

    // Initialize form with complete user profile data and set image previews
    // Only run on initial load when userProfile is first set
    useEffect(() => {
        if (userProfile && !hasInitializedRef.current) {
            hasInitializedRef.current = true;

            reset({
                username: userProfile.username,
                bio: userProfile.bio || '',
                location: userProfile.location || '',
                socialLinks: userProfile.socialLinks || {},
                availableForAssignment: userProfile.availableForAssignment !== undefined ? userProfile.availableForAssignment : true,
            });

            // Explicitly set location value to ensure SearchableCountrySelect receives it
            if (userProfile.location) {
                setValue("location", userProfile.location, { shouldValidate: false });
            }

            // Set existing image previews using the complete profile data
            const avatarUrl = userProfile.avtarUrl; // Using the correct field name from API response
            const featuredImageUrl = userProfile.featuredImageUrl;

            if (avatarUrl) {
                // Store the original avatar URL for removal tracking
                originalAvatarUrlRef.current = avatarUrl;
                setAvatarPreview(avatarUrl);
            }
            if (featuredImageUrl) {
                // Store the original URL for restoration when cleared
                originalFeaturedImageUrlRef.current = featuredImageUrl;
                setFeaturedImagePreview(featuredImageUrl);
                // Determine if it's a video or image based on URL extension
                const urlLower = featuredImageUrl.toLowerCase();
                if (urlLower.match(/\.(mp4|webm|mov|avi)(\?|$)/i)) {
                    setFeaturedMediaType('video');
                } else {
                    setFeaturedMediaType('image');
                }
            }
        }
    }, [userProfile, reset, setValue]);

    // Update ref when object URL changes
    useEffect(() => {
        featuredVideoObjectUrlRef.current = featuredVideoObjectUrl;
    }, [featuredVideoObjectUrl]);

    // Cleanup object URLs on unmount
    useEffect(() => {
        return () => {
            if (featuredVideoObjectUrlRef.current) {
                URL.revokeObjectURL(featuredVideoObjectUrlRef.current);
            }
        };
    }, []);

    // Handle avatar file selection and preview
    const handleAvatarChange = (file: File | null) => {
        if (file) {
            const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
            const maxSize = 5 * 1024 * 1024; // 5MB

            if (!allowedTypes.includes(file.type)) {
                toast.error("Only JPEG, PNG, and WebP files are allowed for profile pictures.");
                return;
            }

            if (file.size > maxSize) {
                toast.error("Profile picture must be smaller than 5MB.");
                return;
            }
            // If a new file is selected, clear the remove flag
            setRemoveAvatar(false);
        }

        setAvatarFile(file);
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setAvatarPreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        } else {
            // Check if we're clearing an existing avatar from server
            const wasClearingSelection = avatarFile !== null || (avatarPreview && !avatarFile);
            if (wasClearingSelection && originalAvatarUrlRef.current === avatarPreview) {
                // User is clearing an existing avatar, set remove flag
                setRemoveAvatar(true);
            }
            setAvatarPreview(null);
        }
    };

    // Handle featured image/video file selection and preview
    const handleFeaturedImageChange = (file: File | null) => {
        // Clean up previous object URL if it exists
        if (featuredVideoObjectUrl) {
            URL.revokeObjectURL(featuredVideoObjectUrl);
            setFeaturedVideoObjectUrl(null);
        }

        // Check if we're clearing a previously selected file (before we set it to null)
        const wasClearingSelection = !file && featuredImageFile !== null;

        // Check if we're clearing an existing image/video from server (not a newly selected file)
        const isClearingExisting = !file && featuredImagePreview &&
            featuredImagePreview !== featuredVideoObjectUrl &&
            originalFeaturedImageUrlRef.current === featuredImagePreview;

        if (file) {
            const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];
            const allowedVideoTypes = ["video/mp4", "video/webm", "video/quicktime", "video/x-msvideo"];
            const isImage = allowedImageTypes.includes(file.type);
            const isVideo = allowedVideoTypes.includes(file.type);
            const maxImageSize = 10 * 1024 * 1024; // 10MB for images
            const maxVideoSize = 100 * 1024 * 1024; // 100MB for videos

            if (!isImage && !isVideo) {
                toast.error("Only JPEG, PNG, WebP images or MP4, WebM, MOV, AVI videos are allowed.");
                return;
            }

            if (isImage && file.size > maxImageSize) {
                toast.error("Banner image must be smaller than 10MB.");
                return;
            }

            if (isVideo && file.size > maxVideoSize) {
                toast.error("Banner video must be smaller than 100MB.");
                return;
            }

            // If a new file is selected, clear the remove flag
            setRemoveFeaturedImage(false);
            setFeaturedMediaType(isImage ? 'image' : 'video');
        } else {
            setFeaturedMediaType(null);
        }

        setFeaturedImageFile(file);
        if (file) {
            if (file.type.startsWith('video/')) {
                // Use object URL for videos to avoid CORS and performance issues with large files
                const objectUrl = URL.createObjectURL(file);
                setFeaturedVideoObjectUrl(objectUrl);
                setFeaturedImagePreview(objectUrl);
            } else {
                // Use FileReader for images
                const reader = new FileReader();
                reader.onload = (e) => {
                    setFeaturedImagePreview(e.target?.result as string);
                };
                reader.onerror = () => {
                    toast.error("Failed to load image preview");
                    setFeaturedImagePreview(null);
                };
                reader.readAsDataURL(file);
            }
        } else {
            // Handle clearing: either a newly selected file or an existing image/video from server
            if (wasClearingSelection || isClearingExisting) {
                if (isClearingExisting) {
                    // User is clearing an existing featured image/video, set remove flag
                    setRemoveFeaturedImage(true);
                }
                // User explicitly cleared a selection, so keep it cleared
                setFeaturedImagePreview(null);
                setFeaturedMediaType(null);
            }
            // If featuredImageFile was already null and not clearing existing, don't change anything (preserve current state)
        }
    };

    const onSubmit = async (data: ArtistProfileFormData) => {
        setIsLoading(true);
        try {
            let avatarS3Key: string | null = null;
            let featuredImageS3Key: string | null = null;

            // Upload files directly to S3 first (faster than going through backend)
            // This bypasses the backend server, making uploads much faster
            if (avatarFile) {
                try {
                    const avatarResult = await uploadToS3({
                        file: avatarFile,
                        folder: 'avatars',
                        metadata: {
                            'user-id': currentUser?.id || '',
                            'upload-type': 'profile-avatar'
                        }
                    });
                    avatarS3Key = avatarResult.key;
                } catch (error) {
                    console.error("Avatar upload failed:", error);
                    toast.error("Failed to upload avatar. Please try again.");
                    setIsLoading(false);
                    return;
                }
            }

            if (featuredImageFile) {
                try {
                    const featuredResult = await uploadToS3({
                        file: featuredImageFile,
                        folder: 'featured-images',
                        metadata: {
                            'user-id': currentUser?.id || '',
                            'upload-type': 'profile-featured'
                        }
                    });
                    featuredImageS3Key = featuredResult.key;
                } catch (error) {
                    console.error("Featured media upload failed:", error);
                    toast.error("Failed to upload featured media. Please try again.");
                    setIsLoading(false);
                    return;
                }
            }

            // Create FormData for the comprehensive update (no files, just metadata and S3 keys)
            const formData = new FormData();

            // Add user ID
            if (currentUser?.id) {
                formData.append('userId', currentUser.id);
            }

            // Add text fields
            formData.append('username', data.username);
            formData.append('bio', data.bio || '');
            formData.append('location', data.location || '');
            formData.append('availableForAssignment', String(data.availableForAssignment !== undefined ? data.availableForAssignment : true));

            // Always send socialLinks, even if empty object
            const socialLinks = data.socialLinks || {};
            formData.append('socialLinks', JSON.stringify(socialLinks));

            // Add S3 keys instead of files (much faster!)
            if (avatarS3Key) {
                formData.append('avatarS3Key', avatarS3Key);
            }
            if (featuredImageS3Key) {
                formData.append('featuredImageS3Key', featuredImageS3Key);
            }

            // Add removal flags if user wants to remove existing images
            if (removeAvatar) {
                formData.append('removeAvatar', 'true');
            }
            if (removeFeaturedImage) {
                formData.append('removeFeaturedImage', 'true');
            }

            // Update profile with single API call (now much faster since files are already uploaded)
            const response = await artistApi.updateProfile(formData);

            // Check if the response was successful
            if (!response.success) {
                throw new Error(response.message || "Failed to update profile");
            }

            // Update auth context with new user data
            if (currentUser && response.data) {
                const updatedUser = {
                    ...currentUser,
                    ...response.data
                };
                setCurrentUser(updatedUser);

                // Update the local userProfile state with the new data
                setUserProfile(response.data);

                // Reset form with updated data
                reset({
                    username: response.data.username,
                    bio: response.data.bio || '',
                    location: response.data.location || '',
                    socialLinks: response.data.socialLinks || {},
                    availableForAssignment: response.data.availableForAssignment !== undefined ? response.data.availableForAssignment : true,
                });

                // Explicitly set location value to ensure SearchableCountrySelect receives it
                if (response.data.location) {
                    setValue("location", response.data.location, { shouldValidate: false });
                }

                // Update image previews with new URLs from the response
                if (response.data.avatarUrl) {
                    originalAvatarUrlRef.current = response.data.avatarUrl;
                    setAvatarPreview(response.data.avatarUrl);
                } else {
                    // Avatar was removed
                    originalAvatarUrlRef.current = null;
                    setAvatarPreview(null);
                }
                if (response.data.featuredImageUrl) {
                    // Update the original URL ref with the new server URL
                    originalFeaturedImageUrlRef.current = response.data.featuredImageUrl;
                    setFeaturedImagePreview(response.data.featuredImageUrl);
                    // Determine if it's a video or image based on URL extension
                    const urlLower = response.data.featuredImageUrl.toLowerCase();
                    if (urlLower.match(/\.(mp4|webm|mov|avi)(\?|$)/i)) {
                        setFeaturedMediaType('video');
                    } else {
                        setFeaturedMediaType('image');
                    }
                    // Clean up object URL if it exists (we now have server URL)
                    if (featuredVideoObjectUrl) {
                        URL.revokeObjectURL(featuredVideoObjectUrl);
                        setFeaturedVideoObjectUrl(null);
                    }
                } else {
                    // Featured image was removed
                    originalFeaturedImageUrlRef.current = null;
                    setFeaturedImagePreview(null);
                    setFeaturedMediaType(null);
                }

                // Clear file states since they've been uploaded
                setAvatarFile(null);
                setFeaturedImageFile(null);

                // Reset removal flags after successful update
                setRemoveAvatar(false);
                setRemoveFeaturedImage(false);

                // Clean up object URL if it exists
                if (featuredVideoObjectUrl) {
                    URL.revokeObjectURL(featuredVideoObjectUrl);
                    setFeaturedVideoObjectUrl(null);
                }
            }

            toast.success("Profile updated successfully!");

            // Redirect to profile view
            router.push(`/${currentUser.role}/profile`);
        } catch (error: any) {
            console.error("Profile update failed:", error);
            toast.error(error.message || "Failed to update profile");
        } finally {
            setIsLoading(false);
        }
    };

    const onCancel = () => {
        router.push(`/${currentUser.role}/profile`);
    };

    // Show loading state while fetching profile
    if (isLoadingProfile) {
        return (
            <div className="flex items-center justify-center py-12 text-center">
                <Loader />
            </div>
        );
    }

    return (
        <div className="relative">
            {/* Loading overlay during form submission */}
            {isLoading && (
                <div className="absolute inset-0 bg-paper backdrop-blur-sm z-50 flex items-center justify-center rounded-lg">
                    <div className="flex flex-col items-center gap-4">
                        <Loader />
                    </div>
                </div>
            )}
            <form onSubmit={handleSubmit(onSubmit, (errors) => {
                console.error("Form validation errors:", errors);
                // Show first validation error to user
                const firstError = Object.values(errors)[0];
                if (firstError?.message) {
                    toast.error(firstError.message);
                } else {
                    toast.error("Please fix the form errors before submitting");
                }
            })} className="space-y-8">
                <section>
                    <h2 className="text-lg font-semibold text-night-sky mb-4">Profile Images</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                            <label className="text-sm text-night-sky font-medium mb-2 block">
                                Profile Picture
                            </label>
                            {avatarPreview ? (
                                <div className="relative">
                                    <Image
                                        src={avatarPreview}
                                        alt="Avatar preview"
                                        width={400}
                                        height={200}
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                        className="w-full h-[200px] object-cover rounded-lg border-2 border-gray-200"
                                        onError={() => {
                                            console.error('Failed to load avatar image:', avatarPreview);
                                            setAvatarPreview(null);
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            // Check if this is an existing avatar from server (not a newly selected file)
                                            const isExistingAvatar = avatarPreview &&
                                                !avatarFile &&
                                                originalAvatarUrlRef.current === avatarPreview;
                                            if (isExistingAvatar) {
                                                setRemoveAvatar(true);
                                            }
                                            handleAvatarChange(null);
                                        }}
                                        className="absolute top-1 right-1 text-white hover:text-tangerine p-1 flex items-center justify-center transition-all hover:scale-110 z-20 bg-black/60 rounded-full shadow-lg"
                                    >
                                        <X size={16} strokeWidth={2.5} />
                                    </button>
                                </div>
                            ) : (
                                <UploadBox
                                    onFile={handleAvatarChange}
                                    boxClassName="h-[200px]"
                                    label="Upload or drag avatar"
                                />
                            )}

                            {/* <p className="text-xs text-night-sky/60 mt-2">
                                PNG/JPG up to 5MB. Recommended: 400×400px
                            </p> */}
                        </div>

                        <div>
                            <label className="text-sm text-night-sky font-medium mb-2 block">
                                Featured Work
                            </label>
                            {featuredImagePreview ? (
                                <div className="relative">
                                    {featuredMediaType === 'video' ? (
                                        <video
                                            key={featuredImagePreview}
                                            src={featuredImagePreview}
                                            className="w-full h-[200px] object-cover rounded-lg border-2 border-gray-200"
                                            controls
                                            muted
                                            playsInline
                                            crossOrigin="anonymous"
                                            preload="metadata"
                                            onError={(e) => {
                                                console.error('Failed to load featured video:', featuredImagePreview, e);
                                                toast.error("Failed to load video preview. Please try again.");
                                                // Clean up object URL if it exists
                                                if (featuredVideoObjectUrl) {
                                                    URL.revokeObjectURL(featuredVideoObjectUrl);
                                                    setFeaturedVideoObjectUrl(null);
                                                }
                                                setFeaturedImagePreview(null);
                                                setFeaturedMediaType(null);
                                            }}
                                            onLoadStart={() => {
                                                // Video is starting to load
                                            }}
                                        />
                                    ) : (
                                        <Image
                                            src={featuredImagePreview}
                                            alt="Featured image preview"
                                            width={400}
                                            height={200}
                                            sizes="(max-width: 768px) 100vw, 50vw"
                                            className="w-full h-[200px] object-cover rounded-lg border-2 border-gray-200"
                                            crossOrigin="anonymous"
                                            onError={() => {
                                                console.error('Failed to load featured image:', featuredImagePreview);
                                                setFeaturedImagePreview(null);
                                                setFeaturedMediaType(null);
                                            }}
                                        />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            // Check if this is an existing featured image from server (not a newly selected file)
                                            const isExistingFeatured = featuredImagePreview &&
                                                !featuredImageFile &&
                                                originalFeaturedImageUrlRef.current === featuredImagePreview;
                                            if (isExistingFeatured) {
                                                setRemoveFeaturedImage(true);
                                            }
                                            // Clean up object URL if it exists
                                            if (featuredVideoObjectUrl) {
                                                URL.revokeObjectURL(featuredVideoObjectUrl);
                                                setFeaturedVideoObjectUrl(null);
                                            }
                                            handleFeaturedImageChange(null);
                                        }}
                                        className="absolute top-1 right-1 text-white hover:text-tangerine p-1 flex items-center justify-center transition-all hover:scale-110 z-20 bg-black/60 rounded-full shadow-lg"
                                    >
                                        <X size={16} strokeWidth={2.5} />
                                    </button>
                                </div>
                            ) : (
                                <UploadBox
                                    onFile={handleFeaturedImageChange}
                                    accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,video/x-msvideo"
                                    boxClassName="h-[200px]"
                                    label="Upload or select from media library"
                                />
                            )}
                            {/* <p className="text-xs text-night-sky/60 mt-2">
                                PNG/JPG up to 10MB. Recommended: 1600×500px
                            </p> */}
                        </div>
                    </div>
                </section>

                {/* Basic Info Section */}
                <section>
                    <h2 className="text-lg font-semibold text-night-sky mb-4">Basic Information</h2>
                    {/* Hidden username field to ensure it's registered and validated */}
                    <input type="hidden" {...register("username")} />
                    {errors.username && (
                        <p className="text-sm text-red-500 mb-2">{errors.username.message}</p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* <div className="flex flex-col gap-2">
                        <label htmlFor="email" className="text-sm text-night-sky font-medium">
                            Email (read-only)
                        </label>
                        <Input
                            id="email"
                            value={currentUser.email}
                            readOnly
                            className="bg-gray-50"
                            rounded="md"
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label htmlFor="username" className="text-sm text-night-sky font-medium">
                            Username *
                        </label>
                        <Input
                            id="username"
                            {...register("username")}
                            placeholder="your_username"
                            rounded="md"
                        />
                        {errors.username && (
                            <p className="text-sm text-red-500">{errors.username.message}</p>
                        )}
                    </div> */}
                        <div className="flex flex-col gap-2 sm:col-span-2">
                            <label htmlFor="bio" className="text-sm text-night-sky font-medium">
                                Vision
                            </label>
                            <TextArea
                                id="bio"
                                {...register("bio")}
                                rows={4}
                                placeholder="Tell the world about your art, style, and inspiration..."
                            />
                            {errors.bio && (
                                <p className="text-sm text-red-500">{errors.bio.message}</p>
                            )}
                        </div>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="location" className="text-sm text-night-sky font-medium">
                                Location
                            </label>
                            {/* Hidden input to register location field with react-hook-form */}
                            <input type="hidden" {...register("location")} />
                            <SearchableCountrySelect
                                key={watch("location") || "location-select"}
                                value={watch("location") || ""}
                                onValueChange={(value) => setValue("location", value, { shouldValidate: true })}
                                placeholder="Select your country"
                            />
                            {errors.location && (
                                <p className="text-sm text-red-500">{errors.location.message}</p>
                            )}
                        </div>

                    </div>
                </section>

                {/* Availability Section - Only show for artists */}
                {showSocialLinks && (
                    <section>
                        <div className="flex flex-col gap-2">
                            <Checkbox
                                id="availableForAssignment"
                                label="Available for assignment requests"
                                checked={watch("availableForAssignment") !== undefined ? watch("availableForAssignment") : true}
                                onChange={(e) => setValue("availableForAssignment", e.target.checked)}
                                labelPosition="right"
                            />
                            <p className="text-sm text-night-sky/60 ml-6">
                                When enabled, the "Request Assignment" button will appear on your public profile, allowing potential clients to reach out to you for custom work.
                            </p>
                        </div>
                    </section>
                )}

                {/* Social Links Section - Only show for artists */}
                {showSocialLinks && (
                    <section>
                        <h2 className="text-lg font-semibold text-night-sky mb-4">Social Media Links</h2>
                        <SocialLinksForm
                            register={register}
                            setValue={setValue}
                            watch={watch}
                            errors={errors}
                            socialLinks={userProfile?.socialLinks || {}}
                            onValidationChange={setHasSocialLinksValidationErrors}
                        />
                    </section>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-4 pt-6 pb-6">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onCancel}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        disabled={isLoading || hasSocialLinksValidationErrors}
                    >
                        {isLoading ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </form>
        </div>
    );
}
