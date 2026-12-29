/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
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
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import TextArea from "@/components/ui/text-area";
import { CreateLicenseAssignmentRequest } from "@/api/admin/types";
import {
    Plus,
    User,
    ImageIcon,
    DollarSign,
    Shield,
    FileText,
    Search,
    Users
} from "lucide-react";

interface LicenseAssignmentCreateProps {
    onCreateAssignment?: (data: CreateLicenseAssignmentRequest) => void;
}

export default function LicenseAssignmentCreate({ onCreateAssignment }: LicenseAssignmentCreateProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState<CreateLicenseAssignmentRequest>({
        artworkId: "",
        buyerId: "",
        artistId: "",
        licenseType: "personal",
        price: 0,
        currency: "USD",
        receiptUrl: "",
        notes: "",
        attributionRequired: false,
        commercialUseAllowed: false,
        resaleAllowed: false,
        modificationAllowed: false,
        usageRights: [],
        restrictions: [],
        territory: [],
        distributionChannels: []
    });

    const handleInputChange = (field: keyof CreateLicenseAssignmentRequest, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (onCreateAssignment) {
            onCreateAssignment(formData);
        }
        setIsOpen(false);
        // Reset form
        setFormData({
            artworkId: "",
            buyerId: "",
            artistId: "",
            licenseType: "personal",
            price: 0,
            currency: "USD",
            receiptUrl: "",
            notes: "",
            attributionRequired: false,
            commercialUseAllowed: false,
            resaleAllowed: false,
            modificationAllowed: false,
            usageRights: [],
            restrictions: [],
            territory: [],
            distributionChannels: []
        });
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
                <Button className="rounded-full bg-primary hover:bg-primary/90 text-white" size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Assignment
                </Button>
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
                    <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                        <Shield className="h-6 w-6 text-primary" />
                        Create License Assignment
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Left Column - License Details */}
                        <div className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Shield className="h-5 w-5" />
                                        License Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="licenseType" className="text-sm font-medium">License Type</label>
                                            <Select
                                                value={formData.licenseType}
                                                onValueChange={(value) => handleInputChange("licenseType", value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select license type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="personal">Personal</SelectItem>
                                                    <SelectItem value="commercial">Commercial</SelectItem>
                                                    <SelectItem value="exclusive">Exclusive</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <label htmlFor="currency" className="text-sm font-medium">Currency</label>
                                            <Select
                                                value={formData.currency}
                                                onValueChange={(value) => handleInputChange("currency", value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select currency" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="USD">USD</SelectItem>
                                                    <SelectItem value="EUR">EUR</SelectItem>
                                                    <SelectItem value="GBP">GBP</SelectItem>
                                                    <SelectItem value="CAD">CAD</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="price" className="text-sm font-medium">Price</label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <Input
                                                id="price"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={formData.price}
                                                onChange={(e) => handleInputChange("price", parseFloat(e.target.value) || 0)}
                                                className="pl-9"
                                                placeholder="0.00"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="receiptUrl" className="text-sm font-medium">Receipt URL (Optional)</label>
                                        <Input
                                            id="receiptUrl"
                                            type="url"
                                            value={formData.receiptUrl}
                                            onChange={(e) => handleInputChange("receiptUrl", e.target.value)}
                                            placeholder="https://example.com/receipt.pdf"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="validUntil" className="text-sm font-medium">Valid Until (Optional)</label>
                                        <Input
                                            id="validUntil"
                                            type="date"
                                            value={formData.validUntil}
                                            onChange={(e) => handleInputChange("validUntil", e.target.value)}
                                        />
                                    </div>

                                    <div className="p-3 bg-muted rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Shield className="h-4 w-4" />
                                            <span className="font-medium text-sm">Selected License Type</span>
                                        </div>
                                        <Badge className={getLicenseTypeColor(formData.licenseType)}>
                                            {formData.licenseType.charAt(0).toUpperCase() + formData.licenseType.slice(1)}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column - Related Information */}
                        <div className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <ImageIcon className="h-5 w-5" />
                                        Artwork Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label htmlFor="artworkId" className="text-sm font-medium">Artwork ID</label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <Input
                                                id="artworkId"
                                                value={formData.artworkId}
                                                onChange={(e) => handleInputChange("artworkId", e.target.value)}
                                                className="pl-9"
                                                placeholder="Enter artwork ID"
                                                required
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Enter the ID of the artwork to license
                                        </p>
                                    </div>

                                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                                        <div className="flex items-center gap-2 mb-2">
                                            <ImageIcon className="h-4 w-4 text-blue-600" />
                                            <span className="font-medium text-sm text-blue-800">Artwork Preview</span>
                                        </div>
                                        <p className="text-sm text-blue-700">
                                            {formData.artworkId ? `Artwork ID: ${formData.artworkId}` : "Enter artwork ID to see details"}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <User className="h-5 w-5" />
                                        Buyer Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label htmlFor="buyerId" className="text-sm font-medium">Buyer ID</label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <Input
                                                id="buyerId"
                                                value={formData.buyerId}
                                                onChange={(e) => handleInputChange("buyerId", e.target.value)}
                                                className="pl-9"
                                                placeholder="Enter buyer ID"
                                                required
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Enter the ID of the buyer purchasing the license
                                        </p>
                                    </div>

                                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                                        <div className="flex items-center gap-2 mb-2">
                                            <User className="h-4 w-4 text-green-600" />
                                            <span className="font-medium text-sm text-green-800">Buyer Details</span>
                                        </div>
                                        <p className="text-sm text-green-700">
                                            {formData.buyerId ? `Buyer ID: ${formData.buyerId}` : "Enter buyer ID to see details"}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Users className="h-5 w-5" />
                                        Artist Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label htmlFor="artistId" className="text-sm font-medium">Artist ID</label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <Input
                                                id="artistId"
                                                value={formData.artistId}
                                                onChange={(e) => handleInputChange("artistId", e.target.value)}
                                                className="pl-9"
                                                placeholder="Enter artist ID"
                                                required
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Enter the ID of the artist who created the artwork
                                        </p>
                                    </div>

                                    <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Users className="h-4 w-4 text-purple-600" />
                                            <span className="font-medium text-sm text-purple-800">Artist Details</span>
                                        </div>
                                        <p className="text-sm text-purple-700">
                                            {formData.artistId ? `Artist ID: ${formData.artistId}` : "Enter artist ID to see details"}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <FileText className="h-5 w-5" />
                                        Additional Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label htmlFor="notes" className="text-sm font-medium">Notes (Optional)</label>
                                        <TextArea
                                            id="notes"
                                            value={formData.notes}
                                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleInputChange("notes", e.target.value)}
                                            placeholder="Add any additional notes about this license assignment..."
                                            rows={3}
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Summary Card */}
                    <Card className="mt-6">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Assignment Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold text-primary">
                                        {formData.currency} {formData.price.toFixed(2)}
                                    </div>
                                    <div className="text-sm text-muted-foreground">License Price</div>
                                </div>
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold text-primary">
                                        {formData.licenseType.charAt(0).toUpperCase() + formData.licenseType.slice(1)}
                                    </div>
                                    <div className="text-sm text-muted-foreground">License Type</div>
                                </div>
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold text-primary">
                                        {formData.artworkId ? "✓" : "✗"}
                                    </div>
                                    <div className="text-sm text-muted-foreground">Artwork Selected</div>
                                </div>
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold text-primary">
                                        {formData.buyerId && formData.artistId ? "✓" : "✗"}
                                    </div>
                                    <div className="text-sm text-muted-foreground">Parties Selected</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <CardFooter className="pt-6 border-t">
                        <div className="flex justify-end w-full gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={!formData.artworkId || !formData.buyerId || !formData.artistId}
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Create Assignment
                            </Button>
                        </div>
                    </CardFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
