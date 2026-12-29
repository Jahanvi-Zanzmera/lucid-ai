import { NextResponse } from 'next/server';

export async function GET() {
    const stripePublicKey = process.env.STRIPE_PUBLIC_KEY;

    if (!stripePublicKey) {
        return NextResponse.json(
            { error: 'Stripe public key not configured' },
            { status: 500 }
        );
    }

    return NextResponse.json({ publicKey: stripePublicKey });
}

