import Link from "next/link";

interface CheckoutHeaderProps {
    isDirectCheckout: boolean;
    dashboardPath: string;
}

export function CheckoutHeader({ isDirectCheckout, dashboardPath }: CheckoutHeaderProps) {
    return (
        <div className="mb-8">
            <Link
                href={isDirectCheckout ? dashboardPath : "/cart"}
                className="text-sm text-gray-600 hover:text-tangerine"
            >
                ← {isDirectCheckout ? "Back to browse" : "Back to cart"}
            </Link>
            <h1 className="text-3xl font-semibold text-night-sky mt-4">Checkout</h1>
        </div>
    );
}

