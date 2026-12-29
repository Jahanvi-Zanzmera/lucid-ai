"use client";

import Image from "next/image";

export default function Support() {
    return (
        <div className="min-h-screen bg-paper text-night-sky">
            <div className="max-w-7xl mx-auto px-8 py-20">
                {/* Main Title */}
                <div className="mb-12">
                    <h1 className="text-5xl md:text-6xl font-medium uppercase tracking-[0.5em] text-night-sky leading-tight">
                        FREQUENTLY<br />ASKED QUESTIONS
                    </h1>
                </div>

                {/* First Dotted Line */}
                <div className="relative h-[2px] w-full mb-12">
                    <Image
                        src="/icon/long_dashed_line_nightsky.svg"
                        alt="divider"
                        fill
                        className="object-cover"
                        priority
                    />
                </div>

                {/* Question Categories - Three Columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
                    {/* OVERVIEW Column */}
                    <div>
                        <h2 className="text-lg font-semibold uppercase tracking-wider text-night-sky mb-6">
                            OVERVIEW
                        </h2>
                        <ul className="space-y-4">
                            <li className="text-base text-night-sky">
                                How does Lucid work?
                            </li>
                            <li className="text-base text-night-sky">
                                How do I sign up for Lucid?
                            </li>
                            <li className="text-base text-night-sky">
                                Is Lucid Free?
                            </li>
                        </ul>
                    </div>

                    {/* PURCHASING Column */}
                    <div>
                        <h2 className="text-lg font-semibold uppercase tracking-wider text-night-sky mb-6">
                            PURCHASING
                        </h2>
                        <ul className="space-y-4">
                            <li className="text-base text-night-sky">
                                How do I refund my Lucid purchase?
                            </li>
                            <li className="text-base text-night-sky">
                                Can I buy licenses to multiple files at once?
                            </li>
                        </ul>
                    </div>

                    {/* USAGE & LICENSING Column */}
                    <div>
                        <h2 className="text-lg font-semibold uppercase tracking-wider text-night-sky mb-6">
                            USAGE & LICENSING
                        </h2>
                        <ul className="space-y-4">
                            <li className="text-base text-night-sky">
                                For how long can I use the purchased work?
                            </li>
                            <li className="text-base text-night-sky">
                                Can I renew my license?
                            </li>
                        </ul>
                    </div>
                </div>

                {/* YOUR ACCOUNT Section */}
                <div className="mb-16">
                    <h2 className="text-lg font-semibold uppercase tracking-wider text-night-sky mb-6">
                        YOUR ACCOUNT
                    </h2>
                    <ul className="space-y-4">
                        <li className="text-base text-night-sky">
                            Account History
                        </li>
                        <li className="text-base text-night-sky">
                            Updating payment information
                        </li>
                        <li className="text-base text-night-sky">
                            Deactivating your account
                        </li>
                    </ul>
                </div>

                {/* Second Dotted Line */}
                <div className="relative h-[2px] w-full mb-16">
                    <Image
                        src="/icon/long_dashed_line_nightsky.svg"
                        alt="divider"
                        fill
                        className="object-cover"
                        priority
                    />
                </div>

                {/* Detailed Answers Section */}
                <div className="space-y-16">
                    {/* OVERVIEW Section */}
                    <div>
                        <h2 className="text-lg font-semibold uppercase tracking-wider text-night-sky mb-8">
                            OVERVIEW
                        </h2>
                        <div className="space-y-8">
                            <div>
                                <h3 className="text-base font-semibold text-night-sky mb-3">
                                    How does Lucid work?
                                </h3>
                                <p className="text-base text-night-sky leading-relaxed">
                                    Lucid Art Intelligence is a marketplace that connects artists and buyers for AI-enhanced artwork. Artists can upload their creations, set licensing terms, and earn fair compensation. Buyers can browse, purchase, and license artwork with full transparency. Our platform ensures all artwork is ethically sourced with complete licensing transparency, giving artists control over their creations while providing buyers with rights-verified content that can be safely used across multiple territories and platforms.
                                </p>
                            </div>

                            <div>
                                <h3 className="text-base font-semibold text-night-sky mb-3">
                                    How do I sign up for Lucid?
                                </h3>
                                <p className="text-base text-night-sky leading-relaxed">
                                    Signing up for Lucid is simple. Click the &quot;LOG IN&quot; button in the header, then select &quot;Sign Up&quot; to create your account. You can register as either an artist or a buyer. Artists will need to complete an application process to ensure quality and authenticity. Once approved, artists can start uploading their artwork and setting up their profiles. Buyers can immediately start browsing and purchasing artwork after creating an account.
                                </p>
                            </div>

                            <div>
                                <h3 className="text-base font-semibold text-night-sky mb-3">
                                    Is Lucid Free?
                                </h3>
                                <p className="text-base text-night-sky leading-relaxed">
                                    Creating an account on Lucid is free for both artists and buyers. Artists can upload and showcase their work at no cost. However, purchasing artwork licenses requires payment based on the artist&apos;s pricing and the type of license selected. We offer various licensing options to suit different needs, from single-use to extended commercial licenses. All pricing is transparent and set by the artists themselves.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* PURCHASING Section */}
                    <div>
                        <h2 className="text-lg font-semibold uppercase tracking-wider text-night-sky mb-8">
                            PURCHASING
                        </h2>
                        <div className="space-y-8">
                            <div>
                                <h3 className="text-base font-semibold text-night-sky mb-3">
                                    How do I refund my Lucid purchase?
                                </h3>
                                <p className="text-base text-night-sky leading-relaxed">
                                    Refund requests are handled on a case-by-case basis. If you need to request a refund, please contact our support team at hello@lucidartintelligence.com with your order details and reason for the refund request. Refunds are typically processed within 5-7 business days after approval. Please note that refunds may not be available for digital downloads that have already been accessed, depending on the circumstances and our refund policy.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
