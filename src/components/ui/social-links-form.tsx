/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form";
import { Input } from "./input";
import { Button } from "./button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { SocialLinks } from "@/api/common/profile-types";
import { Plus, X } from "lucide-react";

interface SocialLinksFormProps {
    register: UseFormRegister<any>;
    setValue: UseFormSetValue<any>;
    watch: UseFormWatch<any>;
    errors: any;
    socialLinks?: SocialLinks;
    onValidationChange?: (hasErrors: boolean) => void;
}

export type SocialLinkPlatform = 'website' | 'twitter' | 'instagram' | 'facebook' | 'youtube' | 'tiktok' | 'linkedin' | 'behance' | 'dribbble' | 'pinterest';

interface SocialLinkEntry {
    id: string;
    platform: SocialLinkPlatform | '';
    url: string;
}

const socialPlatforms: { value: SocialLinkPlatform; label: string }[] = [
    { value: 'website', label: 'Personal Website' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'twitter', label: 'X (Twitter)' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'behance', label: 'Behance' },
    { value: 'dribbble', label: 'Dribbble' },
    { value: 'pinterest', label: 'Pinterest' },
];

// Platform-specific URL validation patterns
const platformUrlPatterns: Record<SocialLinkPlatform, RegExp> = {
    website: /^https?:\/\/(www\.)?[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*(\.[a-zA-Z]{2,})(\/.*)?$/i,
    instagram: /^https?:\/\/(www\.)?(instagram\.com|instagr\.am)\/.+$/i,
    twitter: /^https?:\/\/(www\.)?(twitter\.com|x\.com)\/.+$/i,
    facebook: /^https?:\/\/(www\.)?(facebook\.com|fb\.com|m\.facebook\.com)\/.+$/i,
    youtube: /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+$/i,
    tiktok: /^https?:\/\/(www\.)?(tiktok\.com|vm\.tiktok\.com)\/.+$/i,
    linkedin: /^https?:\/\/(www\.)?(linkedin\.com|lnkd\.in)\/.+$/i,
    behance: /^https?:\/\/(www\.)?behance\.net\/.+$/i,
    dribbble: /^https?:\/\/(www\.)?dribbble\.com\/.+$/i,
    pinterest: /^https?:\/\/(www\.)?(pinterest\.com|pin\.it)\/.+$/i,
};

// Normalize URL by adding protocol if missing
const normalizeUrl = (url: string): string => {
    const trimmed = url.trim();
    if (!trimmed) return trimmed;

    // If URL doesn't start with http:// or https://, add https://
    if (!/^https?:\/\//i.test(trimmed)) {
        return `https://${trimmed}`;
    }
    return trimmed;
};

// Validate an entry
const validateEntry = (entry: SocialLinkEntry): string | null => {
    if (!entry.platform && !entry.url.trim()) {
        return null; // Empty entry is allowed (will be filtered out)
    }
    if (!entry.platform) {
        return "Please select a platform";
    }
    if (!entry.url.trim()) {
        return "Please enter a URL";
    }

    const url = entry.url.trim();
    const normalizedUrl = normalizeUrl(url);

    // Basic URL validation
    try {
        new URL(normalizedUrl);
    } catch {
        return "Please enter a valid URL";
    }

    // Platform-specific URL validation
    if (entry.platform && entry.platform !== 'website') {
        const pattern = platformUrlPatterns[entry.platform];
        if (pattern && !pattern.test(normalizedUrl)) {
            const platformLabels: Record<SocialLinkPlatform, string> = {
                website: 'Personal Website',
                instagram: 'Instagram',
                twitter: 'X (Twitter)',
                facebook: 'Facebook',
                youtube: 'YouTube',
                tiktok: 'TikTok',
                linkedin: 'LinkedIn',
                behance: 'Behance',
                dribbble: 'Dribbble',
                pinterest: 'Pinterest',
            };
            return `Please enter a valid ${platformLabels[entry.platform]} URL`;
        }
    }

    return null;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function SocialLinksForm({ register, setValue, watch: _watch, errors, socialLinks, onValidationChange }: SocialLinksFormProps) {
    // Convert existing socialLinks object to array format
    const convertSocialLinksToArray = (links?: SocialLinks): SocialLinkEntry[] => {
        if (!links) return [{ id: '1', platform: '', url: '' }];

        const entries: SocialLinkEntry[] = [];
        let idCounter = 1;

        Object.entries(links).forEach(([platform, url]) => {
            if (url && url.trim()) {
                // Check if platform is in our supported list, otherwise use it as-is
                const isValidPlatform = socialPlatforms.some(p => p.value === platform);
                entries.push({
                    id: String(idCounter++),
                    platform: (isValidPlatform ? platform : platform) as SocialLinkPlatform,
                    url: url.trim(),
                });
            }
        });

        // If no existing links, return one empty entry
        if (entries.length === 0) {
            return [{ id: '1', platform: '', url: '' }];
        }

        return entries;
    };

    const [socialLinkEntries, setSocialLinkEntries] = useState<SocialLinkEntry[]>(() =>
        convertSocialLinksToArray(socialLinks)
    );
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});


    // Update form values when entries change
    useEffect(() => {
        const socialLinksObject: any = {};
        const errors: Record<string, string> = {};

        // Check for duplicate platforms
        const platformCounts: Record<string, number> = {};
        socialLinkEntries.forEach((entry) => {
            if (entry.platform) {
                platformCounts[entry.platform] = (platformCounts[entry.platform] || 0) + 1;
            }
        });

        socialLinkEntries.forEach((entry) => {
            // Check for duplicate platform
            if (entry.platform && platformCounts[entry.platform] > 1) {
                errors[entry.id] = 'This platform is already selected in another entry';
            } else {
                const error = validateEntry(entry);
                if (error) {
                    errors[entry.id] = error;
                }
            }

            if (entry.platform && entry.url.trim()) {
                // Only include entries with both platform and URL
                // If there are duplicates, only keep the first one
                if (!socialLinksObject[entry.platform]) {
                    // Normalize URL (add https:// if missing) before saving
                    socialLinksObject[entry.platform] = normalizeUrl(entry.url.trim());
                }
            }
        });

        setValidationErrors(errors);
        setValue('socialLinks', socialLinksObject);

        // Notify parent component about validation state
        if (onValidationChange) {
            const hasErrors = Object.keys(errors).length > 0;
            onValidationChange(hasErrors);
        }
    }, [socialLinkEntries, setValue, onValidationChange]);

    // Clean up empty entries and enforce maximum limit
    useEffect(() => {
        // Remove completely empty entries (no platform and no URL)
        const hasCompletelyEmptyEntries = socialLinkEntries.some(
            entry => !entry.platform && !entry.url.trim()
        );

        // Get completed entries
        const completedEntries = socialLinkEntries.filter(
            entry => entry.platform && entry.url.trim()
        );
        const selectedPlatforms = completedEntries.map(entry => entry.platform);
        const allPlatformsSelected = selectedPlatforms.length === socialPlatforms.length;

        // If all platforms are selected, remove any incomplete entries
        if (allPlatformsSelected) {
            const hasIncompleteEntries = socialLinkEntries.some(
                entry => (entry.platform && !entry.url.trim()) || (!entry.platform && entry.url.trim())
            );

            if (hasIncompleteEntries || hasCompletelyEmptyEntries) {
                setSocialLinkEntries(completedEntries);
                return;
            }
        }

        // Remove duplicate empty entries (keep only one empty entry if any)
        if (hasCompletelyEmptyEntries) {
            const emptyEntries = socialLinkEntries.filter(
                entry => !entry.platform && !entry.url.trim()
            );
            if (emptyEntries.length > 1) {
                // Keep only the first empty entry, remove the rest
                const firstEmptyId = emptyEntries[0].id;
                setSocialLinkEntries(
                    socialLinkEntries.filter(
                        entry => entry.platform || entry.url.trim() || entry.id === firstEmptyId
                    )
                );
                return;
            }
        }

        // Enforce maximum entries limit (should not exceed available platforms)
        if (socialLinkEntries.length > socialPlatforms.length) {
            // Keep only the first N entries (where N = number of platforms)
            // Prioritize completed entries
            const sortedEntries = [...socialLinkEntries].sort((a, b) => {
                const aComplete = a.platform && a.url.trim();
                const bComplete = b.platform && b.url.trim();
                if (aComplete && !bComplete) return -1;
                if (!aComplete && bComplete) return 1;
                return 0;
            });
            setSocialLinkEntries(sortedEntries.slice(0, socialPlatforms.length));
        }
    }, [socialLinkEntries]);

    const addNewLink = () => {
        // Get all completed entries (with both platform and URL)
        const completedEntries = socialLinkEntries.filter(
            entry => entry.platform && entry.url.trim()
        );
        const selectedPlatforms = completedEntries.map(entry => entry.platform);

        // Check if all platforms are already selected
        if (selectedPlatforms.length === socialPlatforms.length) {
            return; // All platforms are selected, don't add new link
        }

        // Check if we've reached the maximum number of entries (should not exceed available platforms)
        const totalEntries = socialLinkEntries.length;
        if (totalEntries >= socialPlatforms.length) {
            return; // Maximum entries reached
        }

        // Check if current entries are valid before adding new one
        const hasIncompleteEntries = socialLinkEntries.some(entry => {
            const hasPlatform = !!entry.platform;
            const hasUrl = !!entry.url.trim();
            // Entry is incomplete if it has one but not both
            return (hasPlatform && !hasUrl) || (!hasPlatform && hasUrl);
        });

        if (hasIncompleteEntries) {
            // Update validation errors to show which entries are incomplete
            const errors: Record<string, string> = {};
            socialLinkEntries.forEach(entry => {
                const error = validateEntry(entry);
                if (error) {
                    errors[entry.id] = error;
                }
            });
            setValidationErrors(errors);
            return; // Don't add new link if there are incomplete entries
        }

        // Check for empty entries - if there are any, don't add more
        const hasEmptyEntries = socialLinkEntries.some(
            entry => !entry.platform && !entry.url.trim()
        );

        if (hasEmptyEntries) {
            return; // Don't add new link if there are already empty entries
        }

        const newId = String(Date.now());
        setSocialLinkEntries([...socialLinkEntries, { id: newId, platform: '', url: '' }]);
    };

    const removeLink = (id: string) => {
        if (socialLinkEntries.length > 1) {
            setSocialLinkEntries(socialLinkEntries.filter(entry => entry.id !== id));
        }
    };

    const updateEntry = (id: string, field: 'platform' | 'url', value: string) => {
        setSocialLinkEntries(socialLinkEntries.map(entry => {
            if (entry.id === id) {
                // If updating platform, check for duplicates
                if (field === 'platform' && value) {
                    // Check if this platform is already selected in another entry
                    const isDuplicate = socialLinkEntries.some(
                        e => e.id !== id && e.platform === value
                    );
                    if (isDuplicate) {
                        // Don't update if duplicate - this should be prevented by the Select component
                        // but adding as a safety check
                        return entry;
                    }
                }
                return { ...entry, [field]: value };
            }
            return entry;
        }));
    };

    // Get available platforms (exclude already selected ones, except for current entry)
    const getAvailablePlatforms = (currentEntryId: string) => {
        const selectedPlatforms = socialLinkEntries
            .filter(entry => entry.id !== currentEntryId && entry.platform)
            .map(entry => entry.platform);

        return socialPlatforms.filter(platform =>
            !selectedPlatforms.includes(platform.value)
        );
    };

    return (
        <div className="space-y-6">
            {socialLinkEntries.map((entry) => {
                const availablePlatforms = getAvailablePlatforms(entry.id);
                const currentPlatform = socialPlatforms.find(p => p.value === entry.platform);

                return (
                    <div key={entry.id} className="space-y-3 p-4 border border-gray-200 rounded-lg bg-gray-50/50">
                        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                            {/* Platform Dropdown */}
                            <div className="w-full sm:w-[200px] flex-shrink-0">
                                <label className="text-xs text-gray-600 mb-1.5 block font-medium">
                                    Platform
                                </label>
                                <Select
                                    value={entry.platform || undefined}
                                    onValueChange={(value) => {
                                        // Filter out placeholder value
                                        if (value !== '__placeholder__') {
                                            // Check if this platform is already selected in another entry
                                            const isDuplicate = socialLinkEntries.some(
                                                e => e.id !== entry.id && e.platform === value
                                            );
                                            if (isDuplicate) {
                                                // Show error for duplicate platform
                                                setValidationErrors(prev => ({
                                                    ...prev,
                                                    [entry.id]: 'This platform is already selected'
                                                }));
                                                return;
                                            }
                                            updateEntry(entry.id, 'platform', value);
                                            // Clear error when user selects platform
                                            if (validationErrors[entry.id]) {
                                                setValidationErrors(prev => {
                                                    const newErrors = { ...prev };
                                                    delete newErrors[entry.id];
                                                    return newErrors;
                                                });
                                            }
                                        }
                                    }}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select platform" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availablePlatforms.length > 0 ? (
                                            availablePlatforms.map((platform) => (
                                                <SelectItem key={platform.value} value={platform.value}>
                                                    {platform.label}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <SelectItem
                                                value={entry.platform || '__placeholder__'}
                                                disabled
                                            >
                                                {currentPlatform?.label || 'No platforms available'}
                                            </SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* URL Input */}
                            <div className="flex-1 w-full">
                                <label className="text-xs text-gray-600 mb-1.5 block font-medium">
                                    Link URL
                                </label>
                                <Input
                                    {...register(`socialLink_${entry.id}_url`)}
                                    value={entry.url}
                                    onChange={(e) => {
                                        updateEntry(entry.id, 'url', e.target.value);
                                        // Clear error when user starts typing
                                        if (validationErrors[entry.id]) {
                                            setValidationErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors[entry.id];
                                                return newErrors;
                                            });
                                        }
                                    }}
                                    placeholder="https://example.com"
                                    type="url"
                                    rounded="md"
                                    uiSize="sm"
                                    hasError={!!validationErrors[entry.id]}
                                />
                                {validationErrors[entry.id] && (
                                    <p className="mt-1 text-xs text-red-600">{validationErrors[entry.id]}</p>
                                )}
                            </div>

                            {/* Remove Button */}
                            <div className="w-full sm:w-auto flex justify-end sm:justify-start pt-5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => removeLink(entry.id)}
                                    disabled={socialLinkEntries.length === 1}
                                    className="flex-shrink-0 w-10 h-10 p-0  disabled:opacity-40 disabled:cursor-not-allowed"
                                    aria-label="Remove link"
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                );
            })}

            {/* Add New Link Button */}
            <div className="pt-2">
                {(() => {
                    const completedEntries = socialLinkEntries.filter(
                        entry => entry.platform && entry.url.trim()
                    );
                    const selectedPlatforms = completedEntries.map(entry => entry.platform);
                    const allPlatformsSelected = selectedPlatforms.length === socialPlatforms.length;
                    const hasValidationErrors = Object.keys(validationErrors).length > 0;
                    const hasIncompleteEntries = socialLinkEntries.some(entry => {
                        const hasPlatform = !!entry.platform;
                        const hasUrl = !!entry.url.trim();
                        return (hasPlatform && !hasUrl) || (!hasPlatform && hasUrl);
                    });
                    const hasEmptyEntries = socialLinkEntries.some(
                        entry => !entry.platform && !entry.url.trim()
                    );
                    const maxEntriesReached = socialLinkEntries.length >= socialPlatforms.length;
                    const canAddNewLink = !allPlatformsSelected &&
                        !hasIncompleteEntries &&
                        !hasEmptyEntries &&
                        !maxEntriesReached;

                    return (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={addNewLink}
                                disabled={!canAddNewLink}
                                className="w-full sm:w-auto border border-tangerine text-tangerine disabled:opacity-40 disabled:cursor-not-allowed"
                                title={
                                    allPlatformsSelected
                                        ? "All platforms are already selected"
                                        : maxEntriesReached
                                            ? `Maximum ${socialPlatforms.length} links allowed`
                                            : hasValidationErrors || hasIncompleteEntries
                                                ? "Please complete all social link entries before adding a new one"
                                                : hasEmptyEntries
                                                    ? "Please remove empty entries before adding a new one"
                                                    : "Add a new social media link"
                                }
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Add new link
                            </Button>
                            {hasValidationErrors && (
                                <p className="mt-2 text-xs text-amber-600">
                                    Please complete all social link entries (select platform and enter URL) before adding a new one.
                                </p>
                            )}
                            {hasEmptyEntries && (
                                <p className="mt-2 text-xs text-amber-600">
                                    Please remove empty entries before adding a new one.
                                </p>
                            )}
                            {maxEntriesReached && !allPlatformsSelected && (
                                <p className="mt-2 text-xs text-amber-600">
                                    Maximum {socialPlatforms.length} links allowed. Please remove an existing link to add a new one.
                                </p>
                            )}
                            {allPlatformsSelected && (
                                <p className="mt-2 text-xs text-gray-500">
                                    All available platforms have been added.
                                </p>
                            )}
                        </>
                    );
                })()}
            </div>

            {/* Error Display */}
            {errors.socialLinks && (
                <p className="text-sm text-red-500 mt-2">{errors.socialLinks.message}</p>
            )}
        </div>
    );
}
