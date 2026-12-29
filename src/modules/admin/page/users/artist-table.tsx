/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { adminApi, UserDetails } from "@/api/admin";
import UserTable from "./user-table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import UserDetailsView from "./user-details-view";
import Loader from "@/components/ui/loader";
import { toast } from "sonner";

export default function ArtistTable() {
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
    const [isDetailsLoading, setIsDetailsLoading] = useState(false);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const handleViewDetails = async (userId: string) => {
        setSelectedUserId(userId);
        setIsDetailsOpen(true);
        setIsDetailsLoading(true);
        try {
            const response:any = await adminApi.getUserDetails(userId);
            if (response.success && response.data) {
                setUserDetails(response.data);
            } else {
                toast.error("Failed to load user details");
            }
        } catch (error) {
            console.error('Error fetching user details:', error);
            toast.error("Failed to load user details");
        } finally {
            setIsDetailsLoading(false);
        }
    };

    return (
        <>
            <UserTable
                role="artist"
                onViewDetails={handleViewDetails}
            />
            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Artist Details</DialogTitle>
                    </DialogHeader>
                    {isDetailsLoading ? (
                        <div className="flex items-center justify-center p-8">
                            <Loader />
                        </div>
                    ) : userDetails ? (
                        <UserDetailsView userDetails={userDetails} />
                    ) : (
                        <div className="p-8 text-center text-muted-foreground">
                            No details available
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

