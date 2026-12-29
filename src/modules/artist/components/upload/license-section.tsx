"use client";

import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import Checkbox from "@/components/ui/checkbox";
import { ExpandableSection } from "./expandable-section";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";

interface License {
    id: string;
    name: string;
    currency: string;
    price: number;
    licenseType: string;
    status: string;
    isPerpetual?: boolean;
    validUntil?: string;
    maxCopies?: number;
    maxPrintSize?: string
    usageRights?: string[];
    restrictions?: string[];
    description?: string;
}

interface LicenseSectionProps {
    isOpen: boolean;
    onToggle: () => void;
    licenses: License[];
    isLoading: boolean;
    selectedLicenses: string[];
    onToggleLicense: (licenseId: string) => void;
    error?: string;
}

function LicenseItem({
    license,
    selectedLicenses,
    onToggleLicense
}: {
    license: License;
    selectedLicenses: string[];
    onToggleLicense: (licenseId: string) => void;
}) {
    const [isHovered, setIsHovered] = useState(false);
    const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const showTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleMouseEnter = () => {
        // Clear any pending hide timeout
        if (hideTimeoutRef.current) {
            clearTimeout(hideTimeoutRef.current);
            hideTimeoutRef.current = null;
        }

        // Add small delay before showing to reduce flickering
        showTimeoutRef.current = setTimeout(() => {
            setIsHovered(true);
        }, 300);
    };

    const handleMouseLeave = () => {
        // Clear show timeout if we leave before it triggers
        if (showTimeoutRef.current) {
            clearTimeout(showTimeoutRef.current);
            showTimeoutRef.current = null;
        }

        // Hide with small delay
        hideTimeoutRef.current = setTimeout(() => {
            setIsHovered(false);
        }, 150);
    };

    useEffect(() => {
        return () => {
            if (hideTimeoutRef.current) {
                clearTimeout(hideTimeoutRef.current);
            }
            if (showTimeoutRef.current) {
                clearTimeout(showTimeoutRef.current);
            }
        };
    }, []);

    return (
        <div
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="group"
        >
            <div className="border border-night-sky/10 rounded-md p-3 group-hover:border-tangerine/40 transition-colors cursor-pointer bg-paper">
                <div className="flex items-start gap-3">
                    <Checkbox
                        id={`license-${license.id}`}
                        label={license.name}
                        checked={selectedLicenses.includes(license.id)}
                        onChange={() => onToggleLicense(license.id)}
                        labelPosition="right"
                    />
                    <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-mercury text-night-sky/70">
                        {license.currency} {license.price}
                    </span>
                </div>

                {/* Inline details that expand on hover - No overlapping */}
                {isHovered && (
                    <div
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                        className="mt-3 pt-3 border-t border-night-sky/10 animate-in fade-in slide-in-from-top-1 duration-200"
                    >
                        <div className="space-y-2.5">
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <div className="text-[10px] font-medium text-night-sky/50 uppercase tracking-wide mb-0.5">Type</div>
                                    <div className="text-xs font-semibold capitalize text-night-sky">{license.licenseType}</div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-medium text-night-sky/50 uppercase tracking-wide mb-0.5">Status</div>
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${license.status === 'Active'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-gray-100 text-gray-700'
                                        }`}>
                                        {license.status}
                                    </span>
                                </div>
                            </div>

                            {((license.usageRights && license.usageRights.length > 0) || (license.restrictions && license.restrictions.length > 0)) && (
                                <div className="space-y-2">
                                    {license.usageRights && license.usageRights.length > 0 && (
                                        <div>
                                            <div className="text-[10px] font-medium text-night-sky/50 uppercase tracking-wide mb-1">Usage Rights</div>
                                            <div className="flex flex-wrap gap-1">
                                                {license.usageRights.slice(0, 6).map((u: string) => (
                                                    <span
                                                        key={u}
                                                        className="inline-flex items-center px-1.5 py-0.5 rounded bg-tangerine/10 text-tangerine text-[10px] font-medium"
                                                    >
                                                        {u}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {license.restrictions && license.restrictions.length > 0 && (
                                        <div>
                                            <div className="text-[10px] font-medium text-night-sky/50 uppercase tracking-wide mb-1">Restrictions</div>
                                            <div className="flex flex-wrap gap-1">
                                                {license.restrictions.slice(0, 6).map((r: string) => {
                                                    const formatted = r.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                                                    return (
                                                        <span
                                                            key={r}
                                                            className="inline-flex items-center px-1.5 py-0.5 rounded border border-night-sky/20 bg-night-sky/5 text-night-sky/70 text-[10px] font-medium"
                                                        >
                                                            {formatted}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {license.description && (
                                <div>
                                    <div className="text-[10px] font-medium text-night-sky/50 uppercase tracking-wide mb-1">Description</div>
                                    <div className="text-night-sky/70 leading-relaxed text-[11px]">{license.description}</div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export function LicenseSection({
    isOpen,
    onToggle,
    licenses,
    isLoading,
    selectedLicenses,
    onToggleLicense,
    error
}: LicenseSectionProps) {
    const [infoDialogOpen, setInfoDialogOpen] = useState(false);

    return (
        <div>
            <ExpandableSection
                title="Choose license type"
                isOpen={isOpen}
                onToggle={onToggle}
                infoIconOnClick={() => setInfoDialogOpen(true)}
            >
                <div className="my-2">
                    <div className="mb-2">
                        <Link
                            href="/artist/license-requests"
                            className="text-xs text-tangerine hover:text-tangerine/80 underline"
                        >
                            Request custom license configuration
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                        {isLoading ? (
                            <div className="text-xs text-night-sky/60">Loading licenses...</div>
                        ) : (
                            licenses.map((lic) => (
                                <LicenseItem
                                    key={lic.id}
                                    license={lic}
                                    selectedLicenses={selectedLicenses}
                                    onToggleLicense={onToggleLicense}
                                />
                            ))
                        )}
                    </div>
                </div>
            </ExpandableSection>
            {error && (
                <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
            <div className="h-px w-full bg-night-sky/10" />

            <Dialog open={infoDialogOpen} onOpenChange={setInfoDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>About License Types</DialogTitle>
                        <DialogDescription>
                            Learn more about how licenses work for your artwork
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                        <div>
                            <h4 className="text-sm font-semibold text-night-sky mb-2">What are licenses?</h4>
                            <p className="text-sm text-night-sky/70 leading-relaxed">
                                Licenses define how buyers can use your artwork. Each license type specifies usage rights, restrictions, and pricing.
                                You can select multiple license types to offer buyers different options based on their needs.
                            </p>
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-night-sky mb-2">How to choose licenses</h4>
                            <p className="text-sm text-night-sky/70 leading-relaxed">
                                Select one or more license types that you want to offer for this artwork. Each license includes:
                            </p>
                            <ul className="text-sm text-night-sky/70 leading-relaxed mt-2 space-y-1 list-disc list-inside">
                                <li>Usage rights - what buyers can do with your artwork</li>
                                <li>Restrictions - limitations on how it can be used</li>
                                <li>Pricing - the cost for each license type</li>
                                <li>Validity period - how long the license is valid</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-night-sky mb-2">Need a custom license?</h4>
                            <p className="text-sm text-night-sky/70 leading-relaxed">
                                If you need a license configuration that isn&apos;t available, you can request a custom license.
                                Click the link below the license options to submit a request.
                            </p>
                        </div>
                        <div className="pt-2 border-t border-night-sky/10">
                            <p className="text-xs text-night-sky/60">
                                <strong>Tip:</strong> Hover over any license option to see detailed information about usage rights, restrictions, and other terms.
                            </p>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}