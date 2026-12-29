
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { getLicenseContent, getLicenseTitle } from "../utils/license-content";

interface LicenseReviewProps {
    items: Array<{
        licenseType?: string;
        licenseName?: string;
        artworkTitle?: string;
    }>;
    onAccept: () => void;
}

export function LicenseReview({ items, onAccept }: LicenseReviewProps) {
    const [accepted, setAccepted] = useState(false);

    // Get unique license types from cart items
    const licensesToShow = useMemo(() => {
        if (!items || items.length === 0) return [];

        const uniqueTypes = new Set<string>();
        const result: Array<{ type: string; title: string; content: string }> = [];

        items.forEach(item => {
            console.log("item ==", item)
            const type:any = item.licenseType;
            if (!uniqueTypes.has(type)) {
                uniqueTypes.add(type);
                result.push({
                    type,
                    title: getLicenseTitle(type),
                    content: getLicenseContent(type)
                });
            }
        });

        // If no items have licenses (e.g. legacy), show personal
        if (result.length === 0) {
            result.push({
                type: 'personal',
                title: getLicenseTitle('personal'),
                content: getLicenseContent('personal')
            });
        }

        return result;
    }, [items]);

    return (
        <div className="space-y-6">
            <div className="bg-paper border border-gray-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-gray-100 ">
                    <h3 className="text-lg font-semibold text-night-sky">
                        License Agreement Review
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                        Please review the license terms for the items in your cart. You must accept these terms to proceed.
                    </p>
                </div>

                <div className="p-6 space-y-8">
                    {licensesToShow.map((license, index) => (
                        <div key={`${license.type}-${index}`} className="space-y-3">
                            <h4 className="font-semibold text-tangerine text-lg border-b border-gray-100 pb-2">
                                {license.title}
                            </h4>
                            <div className="h-[300px] w-full rounded-md border p-4  overflow-y-auto">
                                <div className="text-sm text-night-sky/80 whitespace-pre-wrap leading-relaxed font-normal">
                                    {license.content}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-6  border-t border-gray-100">
                    <div className="mb-6">
                        <Checkbox
                            id="license-terms"
                            checked={accepted}
                            onChange={(e) => setAccepted(e.target.checked)}
                            label="I have read and agree to the License Agreements above"
                            labelPosition="right"
                            className="mt-1"
                        />
                        <p className="text-sm text-muted-foreground ml-6 mt-1.5 pl-0.5">
                            By clicking &quot;Accept & Continue&quot;, you agree to be bound by the terms of these licenses for your purchase.
                        </p>
                    </div>

                    <Button
                        onClick={onAccept}
                        disabled={!accepted}
                        className="w-full py-6 text-lg font-semibold"
                        variant="tangerine"
                    >
                        Accept & Continue
                    </Button>
                </div>
            </div>
        </div>
    );
}
