/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/store/providers/auth-provider";
import { userApi } from "@/api/user";
import { toast } from "sonner";
import { Loader } from "@/components/ui/loaders";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
    User,
    Mail,
    Calendar,
    Save,
    Loader2,
} from "lucide-react";
import Image from "next/image";
import type { UserProfile, UpdateProfileRequest } from "@/api/common/profile-types";
import ChangePasswordSection from "@/components/composed/profile/change-password-section";

export default function AdminProfileView() {
    const { currentUser, setCurrentUser } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");

    const [formData, setFormData] = useState({
        username: "",
        bio: "",
        location: "",
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setIsLoading(true);
            const response = await userApi.getCurrentUser();
            if (response.success && response.data) {
                setProfile(response.data);
                setFormData({
                    username: response.data.username || "",
                    bio: response.data.bio || "",
                    location: response.data.location || "",
                });
            }
        } catch (error) {
            console.error("Error fetching profile:", error);
            toast.error("Failed to load profile");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        try {
            setIsSaving(true);
            const updateData: UpdateProfileRequest = {
                username: formData.username,
                bio: formData.bio || undefined,
                location: formData.location || undefined,
            };

            const response: any = await userApi.updateProfile(updateData);
            if (response.success && response.data) {
                setProfile(response.data);
                // Update current user in auth context
                if (currentUser) {
                    setCurrentUser({
                        ...currentUser,
                        username: response.data.username,
                    });
                }
                toast.success("Profile updated successfully");
            } else {
                toast.error(response.message || "Failed to update profile");
            }
        } catch (error: any) {
            console.error("Error updating profile:", error);
            toast.error(error?.message || "Failed to update profile");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader  />
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <p className="text-muted-foreground">Failed to load profile</p>
                    <Button onClick={fetchProfile} className="mt-4">
                        Retry
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold">Admin Profile</h1>
                    <p className="text-muted-foreground mt-1">Manage your account settings</p>
                </div>

                {/* Profile Header */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            {profile.avtarUrl ? (
                                <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-primary/20 flex-shrink-0">
                                    <Image
                                        src={profile.avtarUrl}
                                        alt={profile.username}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                            ) : (
                                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center border-2 border-primary/20">
                                    <User className="h-10 w-10 text-muted-foreground" />
                                </div>
                            )}
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <h2 className="text-2xl font-semibold">{profile.username}</h2>
                                    <Badge variant="destructive">Admin</Badge>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Mail className="h-4 w-4" />
                                    <span>{profile.email}</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Tabs */}
                <div className="flex gap-2 mb-6 border-b">
                    <button
                        onClick={() => setActiveTab("profile")}
                        className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${activeTab === "profile"
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        Profile Information
                    </button>
                    <button
                        onClick={() => setActiveTab("security")}
                        className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${activeTab === "security"
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        Security
                    </button>
                </div>

                {/* Profile Tab */}
                {activeTab === "profile" && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Profile Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="username">Username</Label>
                                    <Input
                                        id="username"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        value={profile.email}
                                        disabled
                                        className="mt-1 bg-muted"
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
                                </div>
                            </div>

                            <Separator />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Account Status</span>
                                    <div className="mt-1">
                                        <Badge variant={profile.status === "active" ? "default" : "secondary"}>
                                            {profile.status}
                                        </Badge>
                                    </div>
                                </div>
                                <div>
                                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        Created
                                    </span>
                                    <div className="mt-1 text-sm">
                                        {new Date(profile.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        Last Updated
                                    </span>
                                    <div className="mt-1 text-sm">
                                        {new Date(profile.updatedAt).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <Button
                                    onClick={handleSaveProfile}
                                    disabled={isSaving}
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4 mr-2" />
                                            Save Changes
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Security Tab */}
                {activeTab === "security" && (
                    <Card>
                        <CardContent className="p-0">
                            <ChangePasswordSection
                                collapsible={false}
                                className="bg-transparent border-0 shadow-none p-6"
                                description="Update your password to keep your account secure"
                            />
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}

