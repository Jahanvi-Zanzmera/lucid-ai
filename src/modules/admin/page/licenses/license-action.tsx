"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LicenseAssignment } from "@/api/admin/types";
import { Eye, User, ImageIcon, Shield, Calendar, DollarSign, Download } from "lucide-react";
import { format } from "date-fns";

interface LicenseActionProps {
    license: LicenseAssignment;
}

export default function LicenseAction({ license }: LicenseActionProps) {
    const [isOpen, setIsOpen] = useState(false);

    const formatDate = (dateString: string) => {
        return format(new Date(dateString), "MMM dd, yyyy 'at' HH:mm");
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return 'bg-green-100 text-green-800';
            case 'revoked':
                return 'bg-red-100 text-red-800';
            case 'refunded':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getLicenseTypeColor = (type: string) => {
        switch (type) {
            case 'personal':
                return 'bg-blue-100 text-blue-800';
            case 'commercial':
                return 'bg-green-100 text-green-800';
            case 'exclusive':
                return 'bg-purple-100 text-purple-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <div className="flex items-center px-2 py-1.5 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-sm">
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                </div>
            </DialogTrigger>
            <DialogContent
                className="max-w-4xl max-h-[95vh] overflow-y-auto"
                style={{
                    animation: 'slideInFromBottom 0.3s ease-out',
                }}
            >
                <style jsx>{`
                    @keyframes slideInFromBottom {
                        from {
                            transform: translateY(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateY(0);
                            opacity: 1;
                        }
                    }
                `}</style>

                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">License Details</DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Column - License Information */}
                    <div className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Shield className="h-5 w-5" />
                                    License Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <span className="text-sm font-medium text-muted-foreground">License ID</span>
                                    <div className="mt-1 font-mono text-sm break-all bg-muted p-2 rounded">
                                        {license.id}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <span className="text-sm font-medium text-muted-foreground">Status</span>
                                        <div className="mt-1">
                                            <Badge className={getStatusColor(license.status)}>
                                                {license.status.charAt(0).toUpperCase() + license.status.slice(1)}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-sm font-medium text-muted-foreground">Type</span>
                                        <div className="mt-1">
                                            <Badge className={getLicenseTypeColor(license.licenseType)}>
                                                {license.licenseType.charAt(0).toUpperCase() + license.licenseType.slice(1)}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <span className="text-sm font-medium text-muted-foreground">Price</span>
                                        <div className="mt-1 text-lg font-semibold flex items-center gap-1">
                                            <DollarSign className="h-4 w-4" />
                                            {license.currency} {license.price}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-sm font-medium text-muted-foreground">Currency</span>
                                        <div className="mt-1 text-sm font-medium">{license.currency}</div>
                                    </div>
                                </div>

                                {license.receiptUrl && (
                                    <div>
                                        <span className="text-sm font-medium text-muted-foreground">Receipt</span>
                                        <div className="mt-1">
                                            <a
                                                href={license.receiptUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary hover:underline text-sm"
                                            >
                                                View Receipt
                                            </a>
                                        </div>
                                    </div>
                                )}

                                <Separator />

                                <div className="space-y-3">
                                    <div>
                                        <span className="text-sm font-medium text-muted-foreground">Created</span>
                                        <div className="mt-1 text-sm flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            {formatDate(license.createdAt)}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-sm font-medium text-muted-foreground">Last Updated</span>
                                        <div className="mt-1 text-sm flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            {formatDate(license.updatedAt)}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Related Information */}
                    <div className="space-y-4">
                        {/* Artwork Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <ImageIcon className="h-5 w-5" />
                                    Artwork Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {license.artwork ? (
                                    <div className="space-y-3">
                                        <div>
                                            <span className="text-sm font-medium text-muted-foreground">Title</span>
                                            <div className="mt-1 font-medium">{license.artwork.title}</div>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-muted-foreground">Artwork ID</span>
                                            <div className="mt-1 font-mono text-sm bg-muted p-2 rounded">
                                                {license.artwork.id}
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-muted-foreground">Status</span>
                                            <div className="mt-1">
                                                <Badge variant="outline" className="capitalize">
                                                    {license.artwork.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-muted-foreground">No artwork information available</div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Buyer Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Buyer Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {license.buyer ? (
                                    <div className="space-y-3">
                                        <div>
                                            <span className="text-sm font-medium text-muted-foreground">Username</span>
                                            <div className="mt-1 font-medium">{license.buyer.username}</div>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-muted-foreground">Email</span>
                                            <div className="mt-1">
                                                <a
                                                    href={`mailto:${license.buyer.email}`}
                                                    className="text-primary hover:underline"
                                                >
                                                    {license.buyer.email}
                                                </a>
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-muted-foreground">Buyer ID</span>
                                            <div className="mt-1 font-mono text-sm bg-muted p-2 rounded">
                                                {license.buyer.id}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-muted-foreground">No buyer information available</div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Artist Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Artist Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {license.artist ? (
                                    <div className="space-y-3">
                                        <div>
                                            <span className="text-sm font-medium text-muted-foreground">Username</span>
                                            <div className="mt-1 font-medium">{license.artist.username}</div>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-muted-foreground">Email</span>
                                            <div className="mt-1">
                                                <a
                                                    href={`mailto:${license.artist.email}`}
                                                    className="text-primary hover:underline"
                                                >
                                                    {license.artist.email}
                                                </a>
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-muted-foreground">Artist ID</span>
                                            <div className="mt-1 font-mono text-sm bg-muted p-2 rounded">
                                                {license.artist.id}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-muted-foreground">No artist information available</div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex justify-end space-x-3">
                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                        Close
                    </Button>
                    <Button variant="outline">
                        {/* <Edit className="mr-2 h-4 w-4" /> */}
                        Edit License
                    </Button>
                    {license.receiptUrl && (
                        <Button>
                            <Download className="mr-2 h-4 w-4" />
                            Download Receipt
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
