/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Checkbox } from "@/components/ui/checkbox";
import TextArea from "@/components/ui/text-area";
import { adminApi } from "@/api/admin";
import { createLicenseConfigSchema } from "@/modules/admin/schemas/license-config-schema";
import {
    Plus,
    Shield,
    FileText,
    Settings,
    Globe,
    CheckCircle,
    XCircle,
    AlertTriangle
} from "lucide-react";
import { toast } from "sonner";
import Loader from "@/components/ui/loader";
import {
    LICENSE_TYPES,
    CURRENCIES,
    USAGE_RIGHTS_PRESET,
    RESTRICTIONS_PRESET,
    TERRITORY_PRESET,
    DISTRIBUTION_CHANNELS_PRESET,
    MAX_PRINT_SIZES,
} from "@/constants/dropdown-preset";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Trash2, MoreHorizontal, FilePenLine, Eye } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LicenseConfig } from "@/api/admin/types";
import { useEffect } from "react";

interface LicenseConfigCreateProps {
    onSuccess?: () => void;
}

const currencySymbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    CAD: 'C$',
};

type LicenseDialogMode = 'create' | 'edit' | 'view';

interface LicenseConfigDialogProps {
    mode: LicenseDialogMode;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    configId?: string;
    onCompleted?: () => Promise<void> | void; // called after successful create/update
}

function getLicenseTypeColor(type: string) {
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
}

function LicenseConfigDialog({ mode, open, onOpenChange, configId, onCompleted }: LicenseConfigDialogProps) {
    const isView = mode === 'view';
    const isEdit = mode === 'edit';

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [viewData, setViewData] = useState<LicenseConfig | null>(null);

    const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm({
        resolver: zodResolver(createLicenseConfigSchema),
        defaultValues: {
            licenseType: "personal",
            price: 0,
            currency: "USD",
            name: "",
            description: "",
            durationYears: undefined,
            isPerpetual: false,
            autoRenew: false,
            usageRights: [],
            restrictions: [],
            attributionRequired: false,
            commercialUseAllowed: false,
            resaleAllowed: false,
            modificationAllowed: false,
            territory: [],
            distributionChannels: []
        }
    });

    const w = watch();
    const currencySymbol = currencySymbols[w.currency as keyof typeof currencySymbols] || '$';

    // Get license type options - include current value if it's not in preset
    const getLicenseTypeOptions = () => {
        const currentType = w.licenseType;
        const presetValues = LICENSE_TYPES.map(opt => opt.value);
        const options = [...LICENSE_TYPES];

        // If current value exists and is not in preset, add it as an option
        if (currentType && !presetValues.includes(currentType)) {
            options.push({
                value: currentType,
                label: currentType.charAt(0).toUpperCase() + currentType.slice(1).replace(/-/g, ' ')
            });
        }

        return options;
    };

    const handleArrayChange = (field: 'usageRights' | 'restrictions' | 'territory' | 'distributionChannels', value: string, checked: boolean) => {
        const currentValue = (watch(field) as string[]) || [];
        const newValue = checked ? [...currentValue, value] : currentValue.filter((i) => i !== value);
        setValue(field, newValue as any);
    };

    const loadForEditOrView = async () => {
        if (!configId) return;
        setLoading(true);
        try {
            const res = await adminApi.getLicenseConfigById(configId);
            if (res.success && res.data) {
                const t = res.data as unknown as LicenseConfig;
                if (isView) {
                    setViewData(t);
                } else {
                    reset({
                        licenseType: (t.licenseType as any) || "personal",
                        price: t.price || 0,
                        currency: (t.currency as any) || "USD",
                        name: t.name || "",
                        description: t.description || "",
                        isPerpetual: !!t.isPerpetual,
                        autoRenew: !!t.autoRenew,
                        usageRights: (t.usageRights as any) || [],
                        restrictions: (t.restrictions as any) || [],
                        attributionRequired: !!t.attributionRequired,
                        commercialUseAllowed: !!t.commercialUseAllowed,
                        resaleAllowed: !!t.resaleAllowed,
                        modificationAllowed: !!t.modificationAllowed,
                        territory: (t.territory as any) || [],
                        distributionChannels: (t.distributionChannels as any) || [],
                        durationYears: (t as any).durationYears || undefined,
                        maxCopies: (t as any).maxCopies,
                        maxPrintSize: (t as any).maxPrintSize,
                    } as any);
                }
            } else {
                toast.error(res.message || "Failed to fetch configuration");
            }
        } catch (e: any) {
            toast.error(e?.response?.data?.message || "Failed to fetch configuration");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open && (isEdit || isView)) {
            loadForEditOrView();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, isEdit, isView, configId]);

    const onSubmit = async (data: any) => {
        if (isView) return;
        setSubmitting(true);
        try {
            const payload: any = { ...data };
            // Remove validUntil - we use durationYears instead
            delete payload.validUntil;
            // If perpetual, don't send durationYears
            if (data.isPerpetual) {
                delete payload.durationYears;
            }
            const res = isEdit && configId
                ? await adminApi.updateLicenseConfig(configId, payload)
                : await adminApi.createLicenseConfig(payload);
            if (res.success) {
                toast.success(isEdit ? "License configuration updated" : "License configuration created successfully");
                onOpenChange(false);
                reset();
                if (onCompleted) await onCompleted();
            } else {
                toast.error(res.message || (isEdit ? "Failed to update configuration" : "Failed to create license configuration"));
            }
        } catch (e: any) {
            toast.error(e?.response?.data?.message || (isEdit ? "Failed to update configuration" : "Failed to create license configuration"));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(o) => {
            onOpenChange(o);
            if (o && (isEdit || isView)) {
                loadForEditOrView();
            }
        }}>
            <DialogContent className={isView ? "max-w-5xl max-h-[90vh] overflow-y-auto" : "max-w-6xl max-h-[95vh] overflow-y-auto"}>
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                        {isView ? <FileText className="h-6 w-6" /> : <Shield className="h-6 w-6 text-primary" />}
                        {isView ? "License Configuration Details" : isEdit ? "Edit License Configuration" : "Create License Configuration"}
                    </DialogTitle>
                </DialogHeader>

                {isView ? (
                    loading ? (
                        <div className="py-8 flex justify-center"><Loader size="sm" showText={false} /></div>
                    ) : viewData ? (
                        <div className="space-y-8">
                            <div className="rounded-xl border bg-gradient-to-r from-muted/40 to-transparent p-6">
                                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                    <div className="space-y-1">
                                        <div className="text-sm text-muted-foreground">Configuration</div>
                                        <div className="text-2xl font-semibold tracking-tight break-words leading-tight">{viewData.name}</div>
                                        {viewData.description && (
                                            <div className="text-sm text-muted-foreground line-clamp-3 max-w-3xl">{viewData.description}</div>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 md:justify-end">
                                        <Badge className={getLicenseTypeColor(viewData.licenseType)}>
                                            {viewData.licenseType.charAt(0).toUpperCase() + viewData.licenseType.slice(1)}
                                        </Badge>
                                        <Badge variant="outline" className="capitalize">{viewData.status}</Badge>
                                        <Badge variant="secondary">{viewData.currency} {viewData.price}</Badge>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                                <Card className="xl:col-span-2">
                                    <CardHeader>
                                        <CardTitle className="text-lg">Details</CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
                                        <div className="space-y-1"><div className="text-xs text-muted-foreground">License Type</div><div className="font-medium capitalize">{viewData.licenseType}</div></div>
                                        <div className="space-y-1"><div className="text-xs text-muted-foreground">Price</div><div className="font-medium">{viewData.currency} {viewData.price}</div></div>
                                        <div className="space-y-1"><div className="text-xs text-muted-foreground">Status</div><div className="font-medium capitalize">{viewData.status}</div></div>
                                        <div className="space-y-1"><div className="text-xs text-muted-foreground">Duration</div><div className="font-medium">{(viewData as any).durationYears ? `${(viewData as any).durationYears} year${(viewData as any).durationYears !== 1 ? 's' : ''}` : (viewData.isPerpetual ? "Perpetual" : "—")}</div></div>
                                        <div className="space-y-1"><div className="text-xs text-muted-foreground">Max Copies</div><div className="font-medium">{viewData.maxCopies ?? "—"}</div></div>
                                        {/* <div className="space-y-1"><div className="text-xs text-muted-foreground">Max Print Size</div><div className="font-medium">{viewData.maxPrintSize ?? "—"}</div></div> */}
                                        <div className="md:col-span-2 space-y-1"><div className="text-xs text-muted-foreground">Description</div><div className="font-medium whitespace-pre-wrap leading-relaxed">{viewData.description || "—"}</div></div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Flags</CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                        <div className="flex items-center justify-between"><span className="text-muted-foreground">Perpetual</span><span className="font-medium">{viewData.isPerpetual ? "Yes" : "No"}</span></div>
                                        <div className="flex items-center justify-between"><span className="text-muted-foreground">Auto Renew</span><span className="font-medium">{viewData.autoRenew ? "Yes" : "No"}</span></div>
                                        <div className="flex items-center justify-between"><span className="text-muted-foreground">Attribution Required</span><span className="font-medium">{viewData.attributionRequired ? "Yes" : "No"}</span></div>
                                        <div className="flex items-center justify-between"><span className="text-muted-foreground">Commercial Use</span><span className="font-medium">{viewData.commercialUseAllowed ? "Yes" : "No"}</span></div>
                                        <div className="flex items-center justify-between"><span className="text-muted-foreground">Resale Allowed</span><span className="font-medium">{viewData.resaleAllowed ? "Yes" : "No"}</span></div>
                                        <div className="flex items-center justify-between"><span className="text-muted-foreground">Modification Allowed</span><span className="font-medium">{viewData.modificationAllowed ? "Yes" : "No"}</span></div>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Usage Rights</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2 max-h-40 overflow-auto pr-1">
                                            {(viewData.usageRights || []).length ? (
                                                (viewData.usageRights || []).map((r) => (
                                                    <Badge key={r} variant="secondary">{r}</Badge>
                                                ))
                                            ) : (
                                                <span className="text-sm text-muted-foreground">None</span>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Restrictions</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2 max-h-40 overflow-auto pr-1">
                                            {(viewData.restrictions || []).length ? (
                                                (viewData.restrictions || []).map((r) => (
                                                    <Badge key={r} variant="outline">{r}</Badge>
                                                ))
                                            ) : (
                                                <span className="text-sm text-muted-foreground">None</span>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Territory</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2 max-h-40 overflow-auto pr-1">
                                            {(viewData.territory || []).length ? (
                                                (viewData.territory || []).map((r) => (
                                                    <Badge key={r}>{r}</Badge>
                                                ))
                                            ) : (
                                                <span className="text-sm text-muted-foreground">None</span>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Distribution Channels</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2 max-h-40 overflow-auto pr-1">
                                            {(viewData.distributionChannels || []).length ? (
                                                (viewData.distributionChannels || []).map((r) => (
                                                    <Badge key={r}>{r}</Badge>
                                                ))
                                            ) : (
                                                <span className="text-sm text-muted-foreground">None</span>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    ) : (
                        <div className="py-8 text-sm text-muted-foreground">No data found.</div>
                    )
                ) : (
                    <form onSubmit={handleSubmit(onSubmit, (errors) => {
                        // Show validation errors
                        console.log('Form validation errors:', errors);
                        if (Object.keys(errors).length > 0) {
                            const firstError = Object.values(errors)[0];
                            if (firstError && 'message' in firstError) {
                                toast.error(firstError.message as string || 'Please fix the form errors');
                            } else {
                                toast.error('Please fill in all required fields correctly');
                            }
                        }
                    })}>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <FileText className="h-5 w-5" />
                                            Basic Information
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <label htmlFor="name" className="text-sm font-medium">Configuration Name(License Name)</label>
                                            <Input id="name" {...register("name")} placeholder="e.g., Standard Commercial License" rounded="md" hasError={!!errors.name} required />
                                            {errors.name && (<p className="text-sm text-red-500 mt-1">{errors.name.message as string}</p>)}
                                        </div>
                                        <div>
                                            <label htmlFor="description" className="text-sm font-medium">Description</label>
                                            <TextArea id="description" {...register("description")} placeholder="Describe the license terms and usage..." rows={3} />
                                            {errors.description && (<p className="text-sm text-red-500 mt-1">{errors.description.message as string}</p>)}
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="licenseType" className="text-sm font-medium">License Type</label>
                                                <Select
                                                    value={w.licenseType || "personal"}
                                                    onValueChange={(value: string) => {
                                                        setValue("licenseType", value, { shouldValidate: true });
                                                    }}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select license type" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {getLicenseTypeOptions().map((opt) => (
                                                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {errors.licenseType && (<p className="text-sm text-red-500 mt-1">{errors.licenseType.message as string}</p>)}
                                            </div>
                                            <div>
                                                <label htmlFor="currency" className="text-sm font-medium">Currency</label>
                                                <Select value={w.currency} onValueChange={(value: 'USD' | 'EUR' | 'GBP' | 'CAD') => setValue("currency", value)}>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select currency" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {CURRENCIES.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <div>
                                            <label htmlFor="price" className="text-sm font-medium">Price</label>
                                            <div className="relative">
                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">{currencySymbol}</span>
                                                <Input id="price" type="number" step="0.01" min="0" {...register("price", { valueAsNumber: true })} rounded="md" className="pl-12" placeholder="0.00" hasError={!!errors.price} />
                                            </div>
                                            {errors.price && (<p className="text-sm text-red-500 mt-1">{errors.price.message as string}</p>)}
                                        </div>
                                        <div className="p-3 bg-muted rounded-lg">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Shield className="h-4 w-4" />
                                                <span className="font-medium text-sm">Selected License Type</span>
                                            </div>
                                            <Badge className={getLicenseTypeColor(w.licenseType)}>
                                                {w.licenseType.charAt(0).toUpperCase() + w.licenseType.slice(1)}
                                            </Badge>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <Settings className="h-5 w-5" />
                                            License Settings
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-3">
                                            <Checkbox id="isPerpetual" label="Perpetual License" checked={w.isPerpetual} onChange={(e) => { const checked = e.target.checked; setValue("isPerpetual", checked); if (checked) { setValue("durationYears", undefined as any); } }} />
                                            <Checkbox id="autoRenew" label="Auto Renewal" checked={w.autoRenew} onChange={(e) => setValue("autoRenew", e.target.checked)} />
                                        </div>
                                        {!w.isPerpetual && (
                                            <div>
                                                <label htmlFor="durationYears" className="text-sm font-medium">Duration (Years)</label>
                                                <Input
                                                    id="durationYears"
                                                    type="number"
                                                    min="1"
                                                    max="100"
                                                    {...register("durationYears", { valueAsNumber: true })}
                                                    rounded="md"
                                                    placeholder="e.g., 1, 2, 5"
                                                    hasError={!!errors.durationYears}
                                                />
                                                {errors.durationYears && (<p className="text-sm text-red-500 mt-1">{errors.durationYears.message as string}</p>)}
                                                <p className="text-xs text-muted-foreground mt-1">License will be valid for this many years from purchase date</p>
                                            </div>
                                        )}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="maxCopies" className="text-sm font-medium">Max Copies</label>
                                                <Input id="maxCopies" type="number" min="1" {...register("maxCopies", { valueAsNumber: true })} rounded="md" placeholder="Unlimited" />
                                            </div>
                                            {/* <div>
                                                <label htmlFor="maxPrintSize" className="text-sm font-medium">Max Print Size</label>
                                                <Select value={w.maxPrintSize || ""} onValueChange={(value) => setValue("maxPrintSize", value)}>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select size" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {MAX_PRINT_SIZES.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}
                                                    </SelectContent>
                                                </Select>
                                            </div> */}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                            <div className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <CheckCircle className="h-5 w-5" />
                                            Usage Rights
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {USAGE_RIGHTS_PRESET.map((option) => (
                                            <Checkbox key={option.value} id={`usage-${option.value}`} label={option.label} checked={((w.usageRights as string[]) || []).includes(option.value)} onChange={(e) => handleArrayChange("usageRights", option.value, e.target.checked)} />
                                        ))}
                                        {errors.usageRights && (<p className="text-sm text-red-500 mt-2">{(errors.usageRights as any).message}</p>)}
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <XCircle className="h-5 w-5" />
                                            Restrictions
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {RESTRICTIONS_PRESET.map((option) => (
                                            <Checkbox key={option.value} id={`restriction-${option.value}`} label={option.label} checked={((w.restrictions as string[]) || []).includes(option.value)} onChange={(e) => handleArrayChange("restrictions", option.value, e.target.checked)} />
                                        ))}
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <Globe className="h-5 w-5" />
                                            Territory & Distribution
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium mb-2 block">Allowed Territories</label>
                                            <div className="space-y-2">
                                                {TERRITORY_PRESET.map((option) => (
                                                    <Checkbox key={option.value} id={`territory-${option.value}`} label={option.label} checked={((w.territory as string[]) || []).includes(option.value)} onChange={(e) => handleArrayChange("territory", option.value, e.target.checked)} />
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium mb-2 block">Distribution Channels</label>
                                            <div className="space-y-2">
                                                {DISTRIBUTION_CHANNELS_PRESET.map((option) => (
                                                    <Checkbox key={option.value} id={`channel-${option.value}`} label={option.label} checked={((w.distributionChannels as string[]) || []).includes(option.value)} onChange={(e) => handleArrayChange("distributionChannels", option.value, e.target.checked)} />
                                                ))}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <AlertTriangle className="h-5 w-5" />
                                            Commercial Use Settings
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-3">
                                            <Checkbox id="attributionRequired" label="Attribution Required" checked={w.attributionRequired} onChange={(e) => setValue("attributionRequired", e.target.checked)} />
                                            <Checkbox id="commercialUseAllowed" label="Commercial Use Allowed" checked={w.commercialUseAllowed} onChange={(e) => setValue("commercialUseAllowed", e.target.checked)} />
                                            <Checkbox id="resaleAllowed" label="Resale Allowed" checked={w.resaleAllowed} onChange={(e) => setValue("resaleAllowed", e.target.checked)} />
                                            <Checkbox id="modificationAllowed" label="Modification Allowed" checked={w.modificationAllowed} onChange={(e) => setValue("modificationAllowed", e.target.checked)} />
                                        </div>
                                        {w.attributionRequired && (
                                            <div>
                                                <label htmlFor="attributionText" className="text-sm font-medium">Attribution Text</label>
                                                <Input id="attributionText" {...register("attributionText")} placeholder="e.g., Photo by Artist Name" rounded="md" />
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                        <Card className="mt-6">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Configuration Summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className="text-center p-4 bg-muted rounded-lg">
                                        <div className="text-2xl font-bold text-primary">{w.currency} {Number(w.price || 0).toFixed(2)}</div>
                                        <div className="text-sm text-muted-foreground">Configuration Price</div>
                                    </div>
                                    <div className="text-center p-4 bg-muted rounded-lg">
                                        <div className="text-2xl font-bold text-primary">{w.licenseType?.charAt(0).toUpperCase() + w.licenseType?.slice(1)}</div>
                                        <div className="text-sm text-muted-foreground">License Type</div>
                                    </div>
                                    <div className="text-center p-4 bg-muted rounded-lg">
                                        <div className="text-2xl font-bold text-primary">{((w.usageRights as string[]) || []).length}</div>
                                        <div className="text-sm text-muted-foreground">Usage Rights</div>
                                    </div>
                                    <div className="text-center p-4 bg-muted rounded-lg">
                                        <div className="text-2xl font-bold text-primary">{((w.restrictions as string[]) || []).length}</div>
                                        <div className="text-sm text-muted-foreground">Restrictions</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <CardFooter className="pt-6 border-t">
                            <div className="flex justify-end w-full gap-3">
                                <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>Cancel</Button>
                                <Button type="submit" disabled={submitting || !w.name || (Number(w.price) || 0) <= 0 || ((w.usageRights as string[]) || []).length === 0}>
                                    {submitting ? (<Loader size="sm" showText={false} />) : (isEdit ? <>Save Changes</> : (<><Plus className="mr-2 h-4 w-4" />Create Configuration</>))}
                                </Button>
                            </div>
                        </CardFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}

export default function LicenseConfigCreate({ onSuccess }: LicenseConfigCreateProps) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button variant={"primary"} size="md">Add</Button>
                </DialogTrigger>
                <LicenseConfigDialog mode="create" open={open} onOpenChange={setOpen} onCompleted={onSuccess} />
            </Dialog>
        </>
    );
}

interface LicenseConfigDeleteActionProps {
    configId?: string;
    onDeleted?: () => Promise<void> | void;
}

export function LicenseConfigDeleteAction({ configId, onDeleted }: LicenseConfigDeleteActionProps) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirmDelete = async () => {
        if (!configId) return;
        setIsDeleting(true);
        try {
            const res = await adminApi.deleteLicenseConfig(configId);
            if (res.success) {
                toast.success("License configuration deleted");
                setConfirmOpen(false);
                if (onDeleted) await onDeleted();
            } else {
                toast.error(res.message || "Failed to delete");
            }
        } catch (e: any) {
            toast.error(e?.response?.data?.message || "Failed to delete");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <>
            <Button
                variant="ghost"
                className="h-8 p-0 w-full justify-start"
                type="button"
                onClick={() => setConfirmOpen(true)}
            >
                <span className="flex items-center text-red-600">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                </span>
            </Button>
            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Delete license configuration?"
                description="This will permanently remove the configuration. You can’t undo this."
                confirmLabel={isDeleting ? "Deleting..." : "Delete"}
                onConfirm={handleConfirmDelete}
                loading={isDeleting}
                variant="danger"
                requireAcknowledge
                confirmHint="DELETE"
            />
        </>
    );
}

export function LicenseConfigTableActions({ configId, onChanged }: { configId?: string; onChanged?: () => Promise<void> | void }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [dialogOpen, setDialogOpen] = useState<null | 'view' | 'edit'>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleCloseDialog = async () => {
        if (onChanged) await onChanged();
        setDialogOpen(null);
        setMenuOpen(false);
    };

    const handleDelete = async () => {
        if (!configId) return;
        setIsDeleting(true);
        try {
            const res = await adminApi.deleteLicenseConfig(configId);
            if (res.success) {
                toast.success("License configuration deleted");
                setConfirmOpen(false);
                if (onChanged) await onChanged();
            } else {
                toast.error(res.message || "Failed to delete");
            }
        } catch (e: any) {
            toast.error(e?.response?.data?.message || "Failed to delete");
        } finally {
            setIsDeleting(false);
            setMenuOpen(false);
        }
    };

    return (
        <>
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                    <DropdownMenuItem onClick={() => setDialogOpen('view')}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setDialogOpen('edit')}>
                        <FilePenLine className="mr-2 h-4 w-4" />
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setConfirmOpen(true)} className="text-red-600 focus:text-red-600">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Delete license configuration?"
                description="This will permanently remove the configuration. You can’t undo this."
                confirmLabel={isDeleting ? "Deleting..." : "Delete"}
                onConfirm={handleDelete}
                loading={isDeleting}
                variant="danger"
                requireAcknowledge
                confirmHint="DELETE"
            />

            {dialogOpen === 'view' && (
                <LicenseConfigDialog mode="view" open={true} onOpenChange={(o) => setDialogOpen(o ? 'view' : null)} configId={configId} />
            )}
            {dialogOpen === 'edit' && (
                <LicenseConfigDialog mode="edit" open={true} onOpenChange={(o) => setDialogOpen(o ? 'edit' : null)} configId={configId} onCompleted={handleCloseDialog} />
            )}
        </>
    );
}

interface LicenseConfigViewActionProps {
    configId?: string;
}

export function LicenseConfigViewAction({ configId }: LicenseConfigViewActionProps) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button variant="ghost" className="h-8 p-0 w-full justify-start" type="button" onClick={() => setOpen(true)}>
                <span className="flex items-center"><FileText className="mr-2 h-4 w-4" />View Details</span>
            </Button>
            <LicenseConfigDialog mode="view" open={open} onOpenChange={setOpen} configId={configId} />
        </>
    );
}

interface LicenseConfigEditActionProps {
    configId?: string;
    onUpdated?: () => Promise<void> | void;
}

export function LicenseConfigEditAction({ configId, onUpdated }: LicenseConfigEditActionProps) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button variant="ghost" className="h-8 p-0 w-full justify-start" type="button" onClick={() => setOpen(true)}>
                <span className="flex items-center"><Settings className="mr-2 h-4 w-4" />Edit</span>
            </Button>
            <LicenseConfigDialog mode="edit" open={open} onOpenChange={setOpen} configId={configId} onCompleted={onUpdated} />
        </>
    );
}
