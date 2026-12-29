/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import TextArea from "@/components/ui/text-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { artistApi } from "@/api/artist";
import { buyerLicenseRequestsApi } from "@/api/buyer";
import {
    CreateLicenseCustomizationRequestPayload,
    LicenseCustomizationRequest,
    LicenseCustomizationStatus
} from "@/api/admin/types";
import { CURRENCIES, LICENSE_TYPES, RESTRICTIONS_PRESET, USAGE_RIGHTS_PRESET } from "@/constants/dropdown-preset";
import { HelpCircle, ChevronDown, ChevronUp, Info } from "lucide-react";
import Loader from "@/components/ui/loader";

const formSchema = z.object({
    requestType: z.enum(["new_license", "update_license", "other"]),
    priority: z.enum(["low", "medium", "high"]),
    artworkId: z.string().optional(),
    licenseConfigId: z.string().optional(),
    currentLicenseId: z.string().optional(),
    desiredLicenseType: z.enum(["personal", "commercial", "exclusive"]).optional(),
    desiredPrice: z
        .union([z.number({ message: "Price must be a number" }), z.nan()])
        .transform((value) => (Number.isNaN(value) ? undefined : value))
        .optional(),
    desiredCurrency: z.string().optional(),
    desiredDurationDays: z
        .union([z.number({ message: "Duration must be a number" }), z.nan()])
        .transform((value) => (Number.isNaN(value) ? undefined : value))
        .optional(),
    usageRights: z.array(z.string()).optional(),
    restrictions: z.array(z.string()).optional(),
    message: z.string().min(10, "Please provide more details"),
});

type FormValues = z.infer<typeof formSchema>;

const STATUS_OPTIONS: { label: string; value: LicenseCustomizationStatus | "all" }[] = [
    { label: "All statuses", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "In Review", value: "in_review" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Completed", value: "completed" },
];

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

interface LicenseRequestPanelProps {
    role: "artist" | "buyer";
}

export function LicenseRequestPanel({ role }: LicenseRequestPanelProps) {
    const searchParams = useSearchParams();
    const [requests, setRequests] = useState<LicenseCustomizationRequest[]>([]);
    const [statusFilter, setStatusFilter] = useState<LicenseCustomizationStatus | undefined>(undefined);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [refreshToken, setRefreshToken] = useState(0);
    const [showAdvancedFields, setShowAdvancedFields] = useState(false);

    // Get artworkId from URL params if present
    const artworkIdFromUrl = searchParams?.get("artworkId") || undefined;
    const licenseConfigIdFromUrl = searchParams?.get("licenseConfigId") || undefined;

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            requestType: "new_license",
            priority: "medium",
            message: "",
            usageRights: [],
            restrictions: [],
            desiredCurrency: "USD",
            artworkId: artworkIdFromUrl,
            licenseConfigId: licenseConfigIdFromUrl,
        },
    });

    // Update form when URL params change
    useEffect(() => {
        if (artworkIdFromUrl) {
            form.setValue("artworkId", artworkIdFromUrl);
        }
        if (licenseConfigIdFromUrl) {
            form.setValue("licenseConfigId", licenseConfigIdFromUrl);
        }
    }, [artworkIdFromUrl, licenseConfigIdFromUrl, form]);

    const requestApi = useMemo(() => {
        if (role === "artist") {
            return {
                create: (payload: CreateLicenseCustomizationRequestPayload) => artistApi.createLicenseCustomizationRequest(payload),
                list: (filters: Record<string, unknown>) => artistApi.listLicenseCustomizationRequests(filters),
            };
        }
        return {
            create: (payload: CreateLicenseCustomizationRequestPayload) => buyerLicenseRequestsApi.create(payload),
            list: (filters: Record<string, unknown>) => buyerLicenseRequestsApi.list(filters),
        };
    }, [role]);

    const loadRequests = async () => {
        try {
            setIsLoading(true);
            const response = await requestApi.list({
                status: statusFilter,
                page,
                limit: 10,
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
            toast.error("Failed to fetch license requests");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [statusFilter, page, refreshToken]);

    const onSubmit = async (values: FormValues) => {
        try {
            setIsSubmitting(true);
            const payload: CreateLicenseCustomizationRequestPayload = {
                requestType: values.requestType,
                priority: values.priority,
                artworkId: values.artworkId || undefined,
                licenseConfigId: values.licenseConfigId || undefined,
                currentLicenseId: values.currentLicenseId || undefined,
                message: values.message,
                desiredLicenseType: values.desiredLicenseType,
                desiredPrice: values.desiredPrice,
                desiredCurrency: values.desiredCurrency,
                desiredDurationDays: values.desiredDurationDays,
                usageRights: values.usageRights as any,
                restrictions: values.restrictions as any,
            };

            const response = await requestApi.create(payload);
            if (response.success) {
                toast.success("Request submitted successfully");
                form.reset();
                setRefreshToken((prev) => prev + 1);
            } else {
                toast.error(response.message || "Failed to submit request");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to submit request");
        } finally {
            setIsSubmitting(false);
        }
    };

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

    return (
        <div className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Submit a License Customization Request</CardTitle>
                    <p className="text-sm text-muted-foreground mt-2">
                        Request a custom license for an artwork or modify an existing license to better suit your needs.
                    </p>
                </CardHeader>
                <CardContent>
                    <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
                        {/* Basic Information */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-foreground">Basic Information</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-foreground mb-1 block">
                                        Request Type <span className="text-muted-foreground font-normal">(required)</span>
                                    </label>
                                    <Select value={form.watch("requestType")} onValueChange={(value) => form.setValue("requestType", value as FormValues["requestType"])}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select request type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="new_license">
                                                <div>
                                                    <div className="font-medium">New License</div>
                                                    <div className="text-xs text-muted-foreground">Request a new custom license</div>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="update_license">
                                                <div>
                                                    <div className="font-medium">Update Existing License</div>
                                                    <div className="text-xs text-muted-foreground">Modify an existing license you own</div>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="other">
                                                <div>
                                                    <div className="font-medium">Other</div>
                                                    <div className="text-xs text-muted-foreground">General inquiry or special request</div>
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-foreground mb-1 block">
                                        Priority <span className="text-muted-foreground font-normal">(required)</span>
                                    </label>
                                    <Select value={form.watch("priority")} onValueChange={(value) => form.setValue("priority", value as FormValues["priority"])}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select priority" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">Low - No rush</SelectItem>
                                            <SelectItem value="medium">Medium - Standard processing</SelectItem>
                                            <SelectItem value="high">High - Urgent request</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {/* Artwork Selection */}
                            <div>
                                <label className="text-sm font-medium text-foreground mb-1 block">
                                    Artwork <span className="text-muted-foreground font-normal">(optional)</span>
                                </label>
                                {artworkIdFromUrl ? (
                                    <div className="p-3 bg-muted/40 rounded-md border">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium">Artwork Selected</p>
                                                <p className="text-xs text-muted-foreground mt-1">ID: {artworkIdFromUrl}</p>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    form.setValue("artworkId", "");
                                                }}
                                            >
                                                Change
                                            </Button>
                                        </div>
                                        <input type="hidden" {...form.register("artworkId")} value={artworkIdFromUrl} />
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <Input
                                            placeholder="Enter artwork ID (found in artwork URL)"
                                            {...form.register("artworkId")}
                                            value={form.watch("artworkId") || ""}
                                        />
                                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Info className="h-3 w-3" />
                                            You can find the artwork ID in the artwork page URL, or leave blank if this request is not for a specific artwork.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Desired License Details */}
                        <div className="space-y-4 border-t pt-6">
                            <h3 className="text-sm font-semibold text-foreground">Desired License Details</h3>
                            <p className="text-xs text-muted-foreground">
                                Specify what kind of license you need. Leave fields blank if you&apos;re flexible.
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-foreground mb-1 block">
                                        License Type
                                    </label>
                                    <Select value={form.watch("desiredLicenseType") || ""} onValueChange={(value) => {
                                        if (value && ["personal", "commercial", "exclusive"].includes(value)) {
                                            form.setValue("desiredLicenseType", value as "personal" | "commercial" | "exclusive");
                                        } else {
                                            form.setValue("desiredLicenseType", undefined);
                                        }
                                    }}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select license type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {LICENSE_TYPES.map((opt) => (
                                                <SelectItem key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-foreground mb-1 block">
                                        Price
                                    </label>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        placeholder="Enter desired price"
                                        {...form.register("desiredPrice", { valueAsNumber: true })}
                                        className="py-[0.9rem]"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-foreground mb-1 block">
                                        Currency
                                    </label>
                                    <Select value={form.watch("desiredCurrency") || "USD"} onValueChange={(value) => form.setValue("desiredCurrency", value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Currency" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CURRENCIES.map((opt) => (
                                                <SelectItem key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-foreground mb-1 block">
                                    License Duration
                                </label>
                                <Select
                                    value={form.watch("desiredDurationDays")?.toString() || "perpetual"}
                                    onValueChange={(value) => {
                                        if (value === "perpetual") {
                                            form.setValue("desiredDurationDays", undefined);
                                        } else {
                                            const days = parseInt(value, 10);
                                            if (!isNaN(days)) {
                                                form.setValue("desiredDurationDays", days);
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
                                <p className="text-xs text-muted-foreground mt-1">
                                    Select how long the license should be valid. Choose &quot;Perpetual&quot; for a permanent license.
                                </p>
                            </div>

                            {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Select value={form.watch("desiredLicenseType")} onValueChange={(value) => form.setValue("desiredLicenseType", value as FormValues["desiredLicenseType"])}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Desired license type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {LICENSE_TYPES.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Input
                                    type="number"
                                    step="0.01"
                                    placeholder="Desired price"
                                    {...form.register("desiredPrice", { valueAsNumber: true })}
                                />
                                <Select value={form.watch("desiredCurrency")} onValueChange={(value) => form.setValue("desiredCurrency", value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Currency" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CURRENCIES.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div> */}

                            <div>
                                <label className="text-sm font-medium text-foreground mb-2 block">
                                    Usage Rights
                                </label>
                                <p className="text-xs text-muted-foreground mb-2">
                                    Select what you want to do with the artwork
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {USAGE_RIGHTS_PRESET.map((opt) => {
                                        const selected = new Set(form.watch("usageRights") || []);
                                        const isActive = selected.has(opt.value);
                                        return (
                                            <button
                                                type="button"
                                                key={opt.value}
                                                className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${isActive ? "bg-tangerine text-white border-tangerine" : "border-muted-foreground/20 hover:border-primary/50"}`}
                                                onClick={() => {
                                                    if (isActive) {
                                                        selected.delete(opt.value);
                                                    } else {
                                                        selected.add(opt.value);
                                                    }
                                                    form.setValue("usageRights", Array.from(selected));
                                                }}
                                            >
                                                {opt.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-foreground mb-2 block">
                                    Restrictions
                                </label>
                                <p className="text-xs text-muted-foreground mb-2">
                                    Specify any limitations you&apos;re willing to accept
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {RESTRICTIONS_PRESET.map((opt) => {
                                        const selected = new Set(form.watch("restrictions") || []);
                                        const isActive = selected.has(opt.value);
                                        return (
                                            <button
                                                type="button"
                                                key={opt.value}
                                                className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${isActive ? "bg-tangerine text-white border-tangerine" : "border-muted-foreground/20 hover:border-primary/50"}`}
                                                onClick={() => {
                                                    if (isActive) {
                                                        selected.delete(opt.value);
                                                    } else {
                                                        selected.add(opt.value);
                                                    }
                                                    form.setValue("restrictions", Array.from(selected));
                                                }}
                                            >
                                                {opt.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Request Description */}
                        <div className="space-y-2 border-t pt-6">
                            <label className="text-sm font-medium text-foreground block">
                                Request Description <span className="text-red-500">*</span>
                            </label>
                            <TextArea
                                rows={5}
                                placeholder="Please describe your license customization request in detail. Include any specific requirements, use cases, or questions you have..."
                                {...form.register("message")}
                            />
                            <p className="text-xs text-muted-foreground">
                                Minimum 10 characters. Be as detailed as possible to help us understand your needs.
                            </p>
                            {form.formState.errors.message && (
                                <p className="text-xs text-red-500 mt-1">{form.formState.errors.message.message}</p>
                            )}
                        </div>

                        {/* Advanced Fields (Collapsible) */}
                        <div className="border-t pt-4">
                            <Button
                                type="button"
                                variant="ghost"
                                className="w-full justify-between"
                                onClick={() => setShowAdvancedFields(!showAdvancedFields)}
                            >
                                <span className="flex items-center gap-2">
                                    <HelpCircle className="h-4 w-4" />
                                    Advanced Options (Optional)
                                </span>
                                {showAdvancedFields ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </Button>
                            {showAdvancedFields && (
                                <div className="space-y-4 pt-4 mt-4 border-t">
                                    {/* <div>
                                        <label className="text-sm font-medium text-foreground mb-1 block">
                                            License Template ID
                                        </label>
                                        <Input
                                            placeholder="Enter license template ID if you want to base your request on a specific template"
                                            {...form.register("licenseConfigId")}
                                        />
                                        <p className="text-xs text-muted-foreground mt-1">
                                            If you&apos;re requesting a license based on an existing template, enter its ID here. This is optional and usually not needed.
                                        </p>
                                    </div> */}
                                    <div>
                                        <label className="text-sm font-medium text-foreground mb-1 block">
                                            Existing License ID
                                        </label>
                                        <Input
                                            placeholder="Enter your existing license ID if you want to update it"
                                            {...form.register("currentLicenseId")}
                                        />
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Only fill this if you&apos;re requesting to modify a license you already own. You can find this in your license assignments.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-3">
                            <Button type="button" variant="secondary" onClick={() => form.reset()} disabled={isSubmitting}>
                                Reset
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <span className="flex items-center gap-2">
                                        <Loader />
                                        Submitting
                                    </span>
                                ) : (
                                    "Submit request"
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Your requests</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            Track the status of your customization requests
                        </p>
                    </div>
                    <Select
                        value={statusFilter || "all"}
                        onValueChange={(value) => {
                            setPage(1);
                            setStatusFilter(value === "all" ? undefined : (value as LicenseCustomizationStatus));
                        }}
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            {STATUS_OPTIONS.map((opt) => (
                                <SelectItem key={opt.label} value={opt.value}>
                                    {opt.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-16">
                            <Loader />
                        </div>
                    ) : requests.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-10 text-center">No requests yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {requests.map((request) => (
                                <div key={request.id} className="border rounded-lg p-4 space-y-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <p className="text-sm text-muted-foreground">#{request.id.slice(0, 8)}</p>
                                            <p className="font-medium">
                                                {request.payload.message.slice(0, 80)}
                                                {request.payload.message.length > 80 ? "…" : ""}
                                            </p>
                                        </div>
                                        <Badge className={statusColor(request.status)}>
                                            {request.status.replace(/_/g, " ")}
                                        </Badge>
                                    </div>
                                    {request.artworkId && typeof request.artworkId === 'object' && (
                                        <div className="mb-2 p-2 bg-muted/40 rounded-md">
                                            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Artwork</p>
                                            <Link
                                                href={`/${role}/artwork/${request.artworkId.id}`}
                                                className="text-sm font-medium text-tangerine hover:underline"
                                            >
                                                {request.artworkId.title}
                                            </Link>
                                        </div>
                                    )}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-muted-foreground">
                                        <div>
                                            <p className="uppercase tracking-wide">Type</p>
                                            <p className="text-sm text-foreground">{request.requestType.replace(/_/g, " ")}</p>
                                        </div>
                                        <div>
                                            <p className="uppercase tracking-wide">Priority</p>
                                            <p className="text-sm text-foreground capitalize">{request.priority}</p>
                                        </div>
                                        <div>
                                            <p className="uppercase tracking-wide">Created</p>
                                            <p className="text-sm text-foreground">{new Date(request.createdAt).toLocaleString()}</p>
                                        </div>
                                        <div>
                                            <p className="uppercase tracking-wide">Updated</p>
                                            <p className="text-sm text-foreground">{new Date(request.updatedAt).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    {request.adminNotes && (
                                        <div className="text-sm bg-muted/40 rounded-md p-3">
                                            <p className="font-medium mb-1">Admin feedback</p>
                                            <p>{request.adminNotes}</p>
                                        </div>
                                    )}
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
        </div>
    );
}

