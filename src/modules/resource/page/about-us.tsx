import Image from "next/image";
import Header from "@/components/navigation/header/header";

export default function AboutUs() {
    return (
        <div className="min-h-screen">
            <Header transparent />
            {/* Hero Section - Responsive height */}
            <section className="relative overflow-hidden h-[300px] sm:h-[400px] md:h-[500px] lg:h-[578px]">
                <Image
                    src="/landingPage/image 22.svg"
                    alt="Pool Background"
                    fill
                    className="object-cover"
                    priority
                    quality={100}
                    sizes="100vw"
                    unoptimized
                />
                {/* Artist Name Overlay */}
                <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 md:left-8 lg:bottom-6 lg:left-12 text-keylime text-xs sm:text-sm md:text-md font-subheader">
                    Artist Name | Edinburgh°
                </div>
            </section>

            {/* Contact Section */}
            <section className="bg-paper py-12 sm:py-16 md:py-20 relative">
                <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12">
                    {/* Contact Heading - Static on mobile, absolute on desktop */}
                    <div className="mb-8 sm:mb-12 lg:mb-0 lg:absolute lg:top-[4.5rem] lg:right-12 leading-none">
                        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[112px] font-medium text-night-sky leading-none text-left lg:text-right">
                            CONTACT
                        </h1>
                    </div>

                    {/* Contact Info - Responsive spacing */}
                    <div className="space-y-6 sm:space-y-8 max-w-xl">
                        <div>
                            <h3 className="text-sm sm:text-base md:text-lg lg:text-xl font-semibold uppercase tracking-wider text-black mb-2">
                                For assignment collaborations
                            </h3>
                            <a href="mailto:work@lucidartintelligence.com" className="text-sm sm:text-base text-night-sky hover:text-tangerine transition-colors break-all">
                                work@lucidartintelligence.com
                            </a>
                        </div>

                        <div>
                            <h3 className="text-sm sm:text-base md:text-lg lg:text-xl font-semibold uppercase tracking-wider text-black mb-2">
                                FOR GENERAL INQUIRIES
                            </h3>
                            <a href="mailto:hello@lucidartintelligence.com" className="text-sm sm:text-base text-night-sky hover:text-tangerine transition-colors break-all">
                                hello@lucidartintelligence.com
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section className="relative bg-tangerine py-12 sm:py-16 md:py-20 overflow-hidden">
                <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12">
                    {/* About Heading - Responsive sizing */}
                    <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[112px] font-medium text-keylime tracking-tight mb-6 sm:mb-8">
                        ABOUT
                    </h1>

                    <div className="flex items-start gap-4 sm:gap-6 md:gap-8 mb-8 sm:mb-12 lg:mb-8">
                        <div className="max-w-4xl">
                            <p className="text-keylime text-sm sm:text-base">
                                Lucid Art Intelligence is human creativity, amplified. AI enhances human artistic expression—never replacing it—which is why our marketplace puts artists front and center, preserving authenticity, storytelling, and emotional depth. At Lucid, AI is the collaborator and we are art intelligence.
                            </p>
                            <p className="text-keylime text-sm sm:text-base my-3 sm:my-4">
                                All artwork is ethically sourced with full licensing transparency. Our rights-verified content gives artists control over their creations, earning fair compensation so they can deliver innovative, rights-cleared art that can be scaled across multiple territories and platforms. This prioritization of legal safety and compliance not only puts buyers at ease, but makes the purchasing process clear, easy, and efficient.
                            </p>
                            <p className="text-keylime text-sm sm:text-base my-3 sm:my-4">
                                Our goal at Lucid is to shape industry standards for AI-driven art rooted in human values and emotions. Ready to dive deeper into the Lucid world? Simply tell Lucy it&apos;s &quot;tour time&quot; and she&apos;ll take you for a spin.
                            </p>
                        </div>
                    </div>

                    {/* Decorative icon - Hidden on small screens, original size on desktop */}
                    <div className="hidden sm:block absolute bottom-6 right-4 sm:bottom-8 sm:right-6 md:right-8 lg:bottom-8 lg:right-12 lg:mb-8" style={{ width: '154px', height: '154px' }}>
                        <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28">
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[calc(50%-15px)] sm:w-[calc(50%-18px)] md:w-[calc(50%-20px)] h-[2px] bg-paper z-20" />
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[calc(50%-15px)] sm:w-[calc(50%-18px)] md:w-[calc(50%-20px)] h-[2px] bg-paper z-20" />
                            <div className="absolute left-1/2 -translate-x-1/2 top-0 w-[2px] h-[calc(50%-15px)] sm:h-[calc(50%-18px)] md:h-[calc(50%-20px)] bg-paper z-20" />
                            <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[2px] h-[calc(50%-15px)] sm:h-[calc(50%-18px)] md:h-[calc(50%-20px)] bg-paper z-20" />

                            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full bg-tangerine z-10" />

                            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
                                <Image src="/icon/up_icon.svg" alt="up" width={15} height={19} className="w-3 h-4 sm:w-4 sm:h-5 md:w-[15px] md:h-[19px]" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

