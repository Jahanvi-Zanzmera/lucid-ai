/* eslint-disable @typescript-eslint/no-unused-vars */
import Image from "next/image";
import type { OrderItem } from '../types/checkout.types';

interface OrderSummaryProps {
    items?: OrderItem[];
    subtotal: number;
    platformFee?: number;
    total: number;
    currency: string;
    isDirectCheckout?: boolean;
    formatCurrency: (value: number) => string;
}

export function OrderSummary({
    items,
    subtotal,
    platformFee,
    total,
    currency,
    isDirectCheckout,
    formatCurrency,
}: OrderSummaryProps) {
    return (
        <div className="bg-paper border border-gray-200 p-6 rounded-lg shadow-sm h-fit">
            <h2 className="text-xl font-semibold text-tangerine mb-4">Order Summary</h2>

            {/* Cart Items */}
            <div className="space-y-4 mb-6">
                {isDirectCheckout ? (
                    <div className="text-sm text-gray-600">
                        Direct purchase - artwork and license details will be shown after payment
                    </div>
                ) : (
                    items?.map((item) => (
                        <div key={item.id} className="flex gap-4">
                            <div className="w-20 h-20 relative flex-shrink-0 bg-gray-100 rounded overflow-hidden">
                                {item.thumbnailUrl ? (
                                    <Image
                                        src={item.thumbnailUrl}
                                        alt={item.artworkTitle}
                                        fill
                                        className="object-cover"
                                        unoptimized={item.thumbnailUrl?.startsWith('http')}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                                        No image
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-night-sky truncate">{item.artworkTitle}</p>
                                {item.licenseName && (
                                    <p className="text-sm text-gray-500">{item.licenseName}</p>
                                )}
                                <p className="text-sm font-semibold text-night-sky mt-1">
                                    {formatCurrency(item.unitPrice * item.quantity)}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Totals */}
            <div className="space-y-3  pt-4">
                <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-night-sky">
                        {formatCurrency(subtotal)}
                    </span>
                </div>
                {/* {platformFee && platformFee > 0 && (
                    <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>Platform Fee</span>
                        <span className="font-medium text-night-sky">
                            {formatCurrency(platformFee)}
                        </span>
                    </div>
                )} */}
                <div className="border-t  border-gray-200 pt-3 flex items-center justify-between text-base font-semibold text-night-sky">
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                </div>
            </div>
        </div>
    );
}

