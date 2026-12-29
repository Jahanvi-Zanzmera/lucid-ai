"use client";

import type { User } from "@/api/admin/types";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
    Eye,
    Calendar,
    User as UserIcon,
    Shield,
    Clock,
    Ban,
    CheckCircle,
    AlertTriangle,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { adminApi } from "@/api/admin";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { UserStatusBadge, UserRoleBadge } from "./user-table";

interface UserActionProps {
    user: User;
    onActionComplete?: () => void;
}

export default function UserAction({ user, onActionComplete }: UserActionProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean;
        type: 'suspend' | 'activate' | null;
    }>({ open: false, type: null });

    const handleSuspend = async () => {
        setIsLoading(true);
        try {
            await adminApi.suspendArtist(user.id);
            toast.success("User suspended successfully", {
                description: `${user.username} has been suspended and cannot access their account.`,
            });
            setConfirmDialog({ open: false, type: null });
            setIsOpen(false);
            onActionComplete?.();
        } catch (error) {
            console.error('Error suspending user:', error);
            const errorMessage = error instanceof Error ? error.message : "Failed to suspend user";
            toast.error("Failed to suspend user", {
                description: errorMessage,
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleActivate = async () => {
        setIsLoading(true);
        try {
            await adminApi.approveArtist(user.id);
            toast.success("User activated successfully", {
                description: `${user.username} has been activated and can now access their account.`,
            });
            setConfirmDialog({ open: false, type: null });
            setIsOpen(false);
            onActionComplete?.();
        } catch (error) {
            console.error('Error activating user:', error);
            const errorMessage = error instanceof Error ? error.message : "Failed to activate user";
            toast.error("Failed to activate user", {
                description: errorMessage,
            });
        } finally {
            setIsLoading(false);
        }
    };

    const openConfirmDialog = (type: 'suspend' | 'activate') => {
        setConfirmDialog({ open: true, type });
    };

    const getConfirmDialogProps = () => {
        switch (confirmDialog.type) {
            case 'suspend':
                return {
                    title: 'Suspend User',
                    description: `Are you sure you want to suspend ${user.username}?`,
                    confirmLabel: 'Suspend',
                    cancelLabel: 'Cancel',
                    variant: 'danger' as const,
                    onConfirm: handleSuspend,
                    warningText: 'The user will be unable to access their account until restored.',
                };
            case 'activate':
                return {
                    title: 'Activate User',
                    description: `Are you sure you want to activate ${user.username}?`,
                    confirmLabel: 'Activate',
                    cancelLabel: 'Cancel',
                    variant: 'default' as const,
                    onConfirm: handleActivate,
                };
            default:
                return null;
        }
    };

    const confirmProps = getConfirmDialogProps();

    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    <div className="flex items-center px-2 py-1.5 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-sm">
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                    </div>
                </DialogTrigger>
                <DialogContent
                    className="max-w-4xl max-h-[95vh] overflow-y-auto p-0"                >

                    {/* Header Section */}
                    <div className="sticky top-0 z-10 bg-background border-b px-6 py-4">
                        <DialogHeader className="pb-0">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <DialogTitle className="text-2xl font-bold flex items-center gap-3 mb-2">
                                        <UserIcon className="h-6 w-6 text-primary" />
                                        {user.username}
                                    </DialogTitle>
                                    <p className="text-muted-foreground text-sm ml-9">
                                        {user.email}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <UserStatusBadge status={user.status} />
                                    <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                                        Close
                                    </Button>
                                </div>
                            </div>
                        </DialogHeader>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
                        {/* Left Column - User Profile */}
                        <div className="space-y-3">
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <UserIcon className="h-4 w-4" />
                                        Profile
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        {user.avtarUrl ? (
                                            <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-primary/20 flex-shrink-0">
                                                <Image
                                                    src={user.avtarUrl}
                                                    alt={user.username}
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                        ) : (
                                            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center border-2 border-primary/20">
                                                <UserIcon className="h-8 w-8 text-muted-foreground" />
                                            </div>
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <div className="font-semibold text-base truncate">{user.username}</div>
                                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                                <UserRoleBadge role={user.role} />
                                                <Badge variant={user.isVerified ? "default" : "secondary"} className="text-xs">
                                                    {user.isVerified ? "Verified" : "Unverified"}
                                                </Badge>
                                                {user.isDeleted && (
                                                    <Badge variant="destructive" className="text-xs">
                                                        Deleted
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="grid grid-cols-1 gap-3 text-sm">
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Email</span>
                                            <div className="mt-1">
                                                <a
                                                    href={`mailto:${user.email}`}
                                                    className="text-sm text-primary hover:underline break-all"
                                                >
                                                    {user.email}
                                                </a>
                                            </div>
                                        </div>

                                        {user.bio && (
                                            <div>
                                                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Bio</span>
                                                <div className="mt-1 text-sm text-muted-foreground leading-relaxed">
                                                    {user.bio}
                                                </div>
                                            </div>
                                        )}

                                        {user.lastLogin && (
                                            <div>
                                                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Last Login</span>
                                                <div className="mt-1 text-sm flex items-center gap-1">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {new Date(user.lastLogin).toLocaleString()}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column - Details & Actions */}
                        <div className="space-y-3">
                            {/* Account Information */}
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <Shield className="h-4 w-4" />
                                        Account Info
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">User ID</span>
                                            <div className="font-mono bg-muted p-2 rounded break-all text-xs mt-1">
                                                {user.id}
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Role</span>
                                            <div className="mt-1">
                                                <UserRoleBadge role={user.role} />
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</span>
                                            <div className="mt-1">
                                                <UserStatusBadge status={user.status} />
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Verified</span>
                                            <div className="mt-1">
                                                <Badge variant={user.isVerified ? "default" : "secondary"}>
                                                    {user.isVerified ? "Yes" : "No"}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Created</span>
                                            <div className="flex items-center gap-1 mt-1">
                                                <Calendar className="h-3.5 w-3.5" />
                                                <span className="text-sm">{new Date(user.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Updated</span>
                                            <div className="flex items-center gap-1 mt-1">
                                                <Calendar className="h-3.5 w-3.5" />
                                                <span className="text-sm">{new Date(user.updatedAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <AlertTriangle className="h-4 w-4" />
                                        Actions
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {user.status === 'suspended' && (
                                            <Button
                                                variant="primary"
                                                className="w-full justify-start"
                                                onClick={() => openConfirmDialog('activate')}
                                                disabled={isLoading}
                                            >
                                                <CheckCircle className="mr-2 h-4 w-4" />
                                                Activate User
                                            </Button>
                                        )}

                                        {user.status === 'active' && (
                                            <Button
                                                variant="outline"
                                                className="w-full justify-start"
                                                onClick={() => openConfirmDialog('suspend')}
                                                disabled={isLoading}
                                            >
                                                <Ban className="mr-2 h-4 w-4" />
                                                Suspend User
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {confirmProps && (
                <ConfirmDialog
                    open={confirmDialog.open}
                    onOpenChange={(open) => setConfirmDialog({ open, type: confirmDialog.type })}
                    loading={isLoading}
                    {...confirmProps}
                />
            )}
        </>
    );
}

