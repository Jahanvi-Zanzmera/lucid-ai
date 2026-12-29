/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/api/admin";
import {
    LicenseCustomizationFilters,
    LicenseCustomizationRequest,
    LicenseCustomizationStatus,
    LicenseCustomizationRequestType,
    LicenseCustomizationPriority
} from "@/api/admin/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import TextArea from "@/components/ui/text-area";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import Loader from "@/components/ui/loader";
import { Checkbox } from "@/components/ui/checkbox";

const statusOptions: LicenseCustomizationStatus[] = ["pending", "in_review", "approved", "rejected", "completed"];

const DURATION_OPTIONS = [
    { label: "Perpetual (Permanent)", value: undefined },
    { label: "30 Days", value: 30 },
    { label: "60 Days", value: 60 },
    { label: "90 Days", value: 90 },
    { label: "6 Months", value: 180 },
    { label: "1 Year", value: 365 },
    { label: "2 Years", value: 730 },
    { label: "3 Years", value: 1095 },
    { label: "5 Years", value: 1825 },
];

const statusColor = (status: LicenseCustomizationStatus) => {
    switch (status) {
        case "approved":
            return "bg-emerald-100 text-emerald-700";
        case "rejected":
            return "bg-red-100 text-red-700";
        case "in_review":
            return "bg-blue-100 text-blue-700";
        case "completed":
            return "bg-purple-100 text-purple-700";
        default:
            return "bg-amber-100 text-amber-800";
    }
};

export function LicenseRequestAdminPanel() {
    const [requests, setRequests] = useState<LicenseCustomizationRequest[]>([]);
    const [filters, setFilters] = useState<Partial<LicenseCustomizationFilters>>({
        status: undefined,
        requesterRole: undefined,
        requestType: undefined,
    });
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedRequest, setSelectedRequest] = useState<LicenseCustomizationRequest | null>(null);
    const [decisionStatus, setDecisionStatus] = useState<LicenseCustomizationStatus>("in_review");
    const [adminNotes, setAdminNotes] = useState("");
    const [editableRequestType, setEditableRequestType] = useState<LicenseCustomizationRequestType>("other");
    const [editablePriority, setEditablePriority] = useState<LicenseCustomizationPriority>("medium");
    const [editableMessage, setEditableMessage] = useState("");
    const [editableLicenseType, setEditableLicenseType] = useState<'personal' | 'commercial' | 'exclusive' | undefined>(undefined);
    const [editablePrice, setEditablePrice] = useState<number | undefined>(undefined);
    const [editableCurrency, setEditableCurrency] = useState<string>("");
    const [editableDurationDays, setEditableDurationDays] = useState<number | undefined>(undefined);
    const [editableUsageRights, setEditableUsageRights] = useState<string[]>([]);
    const [editableRestrictions, setEditableRestrictions] = useState<string[]>([]);
    const [savingDecision, setSavingDecision] = useState(false);

    const loadRequests = async () => {
        try {
            setLoading(true);
            const response = await adminApi.listLicenseCustomizationRequests({
                ...filters,
                page,
                limit: 15,
            });
            if (response.success) {
                const payload = response.data;
                setRequests(payload.items);
                setTotalPages(payload.totalPages || 1);
            } else {
                toast.error(response.message || "Unable to fetch requests");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to load license requests");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filters, page]);

    const openRequest = (request: LicenseCustomizationRequest) => {
        setSelectedRequest(request);
        setDecisionStatus(request.status);
        setAdminNotes(request.adminNotes || "");
        setEditableRequestType(request.requestType);
        setEditablePriority(request.priority);
        setEditableMessage(request.payload.message || "");
        setEditableLicenseType(request.payload.desiredLicenseType);
        setEditablePrice(request.payload.desiredPrice);
        setEditableCurrency(request.payload.desiredCurrency || "");
        setEditableDurationDays(request.payload.desiredDurationDays);
        setEditableUsageRights(request.payload.usageRights || []);
        setEditableRestrictions(request.payload.restrictions || []);
    };

    const handleDecision = async () => {
        if (!selectedRequest) return;
        try {
            setSavingDecision(true);
            const response = await adminApi.updateLicenseCustomizationRequestStatus(selectedRequest.id, {
                status: decisionStatus,
                adminNotes,
                requestType: editableRequestType,
                priority: editablePriority,
                payload: {
                    message: editableMessage,
                    desiredLicenseType: editableLicenseType,
                    desiredPrice: editablePrice,
                    desiredCurrency: editableCurrency || undefined,
                    desiredDurationDays: editableDurationDays,
                    usageRights: editableUsageRights.length > 0 ? editableUsageRights as any : undefined,
                    restrictions: editableRestrictions.length > 0 ? editableRestrictions as any : undefined,
                }
            });
            if (response.success) {
                toast.success("Request updated successfully");
                setSelectedRequest(null);
                loadRequests();
            } else {
                toast.error(response.message || "Unable to update request");
            }
        } catch (error) {
            console.error(error);
            toast.error("Unable to update request");
        } finally {
            setSavingDecision(false);
        }
    };

    const toggleUsageRight = (right: string) => {
        setEditableUsageRights(prev =>
            prev.includes(right) ? prev.filter(r => r !== right) : [...prev, right]
        );
    };

    const toggleRestriction = (restriction: string) => {
        setEditableRestrictions(prev =>
            prev.includes(restriction) ? prev.filter(r => r !== restriction) : [...prev, restriction]
        );
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Select
                        value={filters.status}
                        onValueChange={(value) => {
                            setPage(1);
                            setFilters((prev: any) => ({ ...prev, status: value || undefined }));
                        }}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All statuses</SelectItem>
                            {statusOptions.map((option) => (
                                <SelectItem key={option} value={option}>
                                    {option.replace(/_/g, " ")}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.requesterRole}
                        onValueChange={(value) => {
                            setPage(1);
                            setFilters((prev: any) => ({ ...prev, requesterRole: value || undefined }));
                        }}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Requester role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All </SelectItem>
                            <SelectItem value="artist">Artist</SelectItem>
                            <SelectItem value="buyer">Buyer</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.requestType}
                        onValueChange={(value) => {
                            setPage(1);
                            setFilters((prev: any) => ({ ...prev, requestType: value || undefined }));
                        }}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Request type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All types</SelectItem>
                            <SelectItem value="new_license">New license</SelectItem>
                            <SelectItem value="update_license">Update license</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>License customization requests</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <Loader />
                        </div>
                    ) : requests.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-8">No requests found.</p>
                    ) : (
                        <div className="space-y-4">
                            {requests.map((request) => (
                                <div key={request.id} className="border rounded-lg p-4 space-y-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <p className="text-xs text-muted-foreground">#{request.id.slice(0, 8)}</p>
                                            <p className="font-semibold">{request.payload.message.slice(0, 90)}{request.payload.message.length > 90 ? "…" : ""}</p>
                                        </div>
                                        <Badge className={statusColor(request.status)}>{request.status.replace(/_/g, " ")}</Badge>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-muted-foreground">
                                        <div>
                                            <p className="uppercase tracking-wide">Requester</p>
                                            <p className="text-sm text-foreground">
                                                {typeof request.requesterId === "string" ? request.requesterId : request.requesterId?.username}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="uppercase tracking-wide">Role</p>
                                            <p className="text-sm text-foreground capitalize">{request.requesterRole}</p>
                                        </div>
                                        <div>
                                            <p className="uppercase tracking-wide">Type</p>
                                            <p className="text-sm text-foreground">{request.requestType.replace(/_/g, " ")}</p>
                                        </div>
                                        <div>
                                            <p className="uppercase tracking-wide">Priority</p>
                                            <p className="text-sm text-foreground capitalize">{request.priority}</p>
                                        </div>
                                    </div>
                                    <div className="flex justify-end">
                                        <Button variant="outline" size="sm" onClick={() => openRequest(request)}>
                                            Review
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {totalPages > 1 && (
                        <div className="flex items-center justify-between mt-6">
                            <Button variant="outline" disabled={page === 1} onClick={() => setPage((prev) => Math.max(1, prev - 1))}>
                                Previous
                            </Button>
                            <p className="text-sm text-muted-foreground">
                                Page {page} of {totalPages}
                            </p>
                            <Button
                                variant="outline"
                                disabled={page === totalPages}
                                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={!!selectedRequest} onOpenChange={(open) => !open && setSelectedRequest(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            License request #{selectedRequest?.id.slice(0, 8)}
                        </DialogTitle>
                    </DialogHeader>
                    {selectedRequest && (
                        <div className="space-y-4 max-h-[70vh] overflow-y-auto">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-1">Requester</p>
                                    <p className="font-medium">
                                        {typeof selectedRequest.requesterId === "string" ? selectedRequest.requesterId : selectedRequest.requesterId?.username}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-1">Role</p>
                                    <p className="font-medium capitalize">{selectedRequest.requesterRole}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-1">Request type</p>
                                    <Select value={editableRequestType} onValueChange={(value) => setEditableRequestType(value as LicenseCustomizationRequestType)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="new_license">New license</SelectItem>
                                            <SelectItem value="update_license">Update license</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-1">Priority</p>
                                    <Select value={editablePriority} onValueChange={(value) => setEditablePriority(value as LicenseCustomizationPriority)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">Low</SelectItem>
                                            <SelectItem value="medium">Medium</SelectItem>
                                            <SelectItem value="high">High</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div>
                                <p className="text-muted-foreground text-xs uppercase mb-1">Message</p>
                                <TextArea
                                    rows={4}
                                    value={editableMessage}
                                    onChange={(e) => setEditableMessage(e.target.value)}
                                    placeholder="Request message..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-1">License type</p>
                                    <Select value={editableLicenseType || ""} onValueChange={(value) => setEditableLicenseType(value as any || undefined)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="personal">Personal</SelectItem>
                                            <SelectItem value="commercial">Commercial</SelectItem>
                                            <SelectItem value="exclusive">Exclusive</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-1">Price</p>
                                    <Input
                                        type="number"
                                        value={editablePrice || ""}
                                        onChange={(e) => setEditablePrice(e.target.value ? parseFloat(e.target.value) : undefined)}
                                        placeholder="Price"
                                    />
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-1">Currency</p>
                                    <Input
                                        value={editableCurrency}
                                        onChange={(e) => setEditableCurrency(e.target.value)}
                                        placeholder="USD"
                                    />
                                </div>
                            </div>

                            <div>
                                <p className="text-muted-foreground text-xs uppercase mb-1">License Duration</p>
                                <Select
                                    value={editableDurationDays?.toString() || "perpetual"}
                                    onValueChange={(value) => {
                                        if (value === "perpetual") {
                                            setEditableDurationDays(undefined);
                                        } else {
                                            const days = parseInt(value, 10);
                                            if (!isNaN(days)) {
                                                setEditableDurationDays(days);
                                            }
                                        }
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select license duration" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {DURATION_OPTIONS.map((option) => (
                                            <SelectItem
                                                key={option.value?.toString() || "perpetual"}
                                                value={option.value?.toString() || "perpetual"}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-2">Usage rights</p>
                                    <div className="space-y-2 max-h-32 overflow-y-auto border rounded p-2">
                                        {['print', 'digital', 'web', 'social_media', 'advertising', 'merchandise', 'broadcast', 'unlimited'].map((right) => (
                                            <Checkbox
                                                key={right}
                                                id={`usage-${right}`}
                                                label={right.replace(/_/g, " ")}
                                                checked={editableUsageRights.includes(right)}
                                                onChange={() => toggleUsageRight(right)}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-2">Restrictions</p>
                                    <div className="space-y-2 max-h-32 overflow-y-auto border rounded p-2">
                                        {['no_resale', 'attribution_required', 'no_modification', 'no_commercial', 'territory_restricted', 'time_limited'].map((restriction) => (
                                            <Checkbox
                                                key={restriction}
                                                id={`restriction-${restriction}`}
                                                label={restriction.replace(/_/g, " ")}
                                                checked={editableRestrictions.includes(restriction)}
                                                onChange={() => toggleRestriction(restriction)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-1">Set status</p>
                                    <Select value={decisionStatus} onValueChange={(value) => setDecisionStatus(value as LicenseCustomizationStatus)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {statusOptions.map((option) => (
                                                <SelectItem key={option} value={option}>
                                                    {option.replace(/_/g, " ")}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase mb-1">Admin notes</p>
                                    <TextArea
                                        rows={4}
                                        placeholder="Provide guidance for the requester..."
                                        value={adminNotes}
                                        onChange={(event) => setAdminNotes(event.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter className="mt-4">
                        <Button variant="outline" onClick={() => setSelectedRequest(null)} disabled={savingDecision}>
                            Cancel
                        </Button>
                        <Button onClick={handleDecision} disabled={savingDecision}>
                            {savingDecision ? (
                                <span className="flex items-center gap-2">
                                    <Loader />
                                    Saving
                                </span>
                            ) : (
                                "Save decision"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

