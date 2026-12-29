"use client";
import Image from "next/image";
import { useState } from "react";

interface GroupProps {
    hoveredImage: string | null;
    onImageHover: (id: string | null) => void;
    groupIndex: number;
}


function Group({ hoveredImage, onImageHover, groupIndex }: GroupProps) {
    const images = [
        { id: 'image-2', src: '/img/landing-page/car-in-ocean.png', width: 327, height: 409 },
        { id: 'image-1', src: '/img/landing-page/raspberry.jpg', width: 308, height: 409 },
        { id: 'image-3', src: '/img/landing-page/desert.avif', width: 730, height: 410 },
        { id: 'image-4', src: '/img/landing-page/wine-glass.png', width: 288, height: 409 },
        { id: 'image-5', src: '/img/landing-page/fishes-in-glasses.png', width: 307, height: 410 },
        { id: 'image-6', src: '/img/landing-page/snow.png', width: 616, height: 410 },
    ];

    return (
        <div className="flex gap-[30px] shrink-0">
            {images.map((image) => {
                const imageId = `${image.id}-${groupIndex}`;
                const isHovered = hoveredImage === imageId;
                return (
                    <div
                        key={imageId}
                        className="shrink-0 cursor-pointer"
                        style={{ width: `${image.width}px`, height: `${image.height}px` }}
                        onMouseEnter={() => onImageHover(imageId)}
                        onMouseLeave={() => onImageHover(null)}
                    >
                        <Image
                            alt=""
                            className="size-full object-cover transition-all duration-300"
                            src={image.src}
                            width={image.width}
                            height={image.height}
                            sizes={`${image.width}px`}
                            style={{ filter: isHovered ? 'blur(0px)' : 'blur(20px)' }}
                            draggable={false}
                        />
                    </div>
                );
            })}
        </div>
    );
}

function CreationScroll() {
    const [hoveredImage, setHoveredImage] = useState<string | null>(null);

    // Calculate total width: sum of all image widths + gaps between them
    // Images: 327 + 308 + 730 + 288 + 307 + 616 = 2576px
    // Gaps: 5 gaps × 30px = 150px
    // Total: 2726px per group
    const groupWidth = 2726;

    return (
        <>
            <style dangerouslySetInnerHTML={{
                __html: `
                    @keyframes scroll {
                        0% {
                            transform: translateX(0);
                        }
                        100% {
                            transform: translateX(-${groupWidth + 30}px);
                        }
                    }
                    
                    .scroll-container {
                        animation: scroll 30s linear infinite;
                    }
                `
            }} />
            <div className="scroll-container flex gap-[30px] absolute left-0 top-0 h-full overflow-hidden">
                <Group hoveredImage={hoveredImage} onImageHover={setHoveredImage} groupIndex={0} />
                <Group hoveredImage={hoveredImage} onImageHover={setHoveredImage} groupIndex={1} />
                <Group hoveredImage={hoveredImage} onImageHover={setHoveredImage} groupIndex={2} />
            </div>
        </>
    );
}

export default function Block7ClarityInCreation() {
    return (
        <section className="relative w-full flex flex-col items-center justify-center pt-24 pb-14 overflow-x-hidden" data-name="Block 7_clarity in creation">
            <div className="w-full pb-12 mb-12 overflow-x-hidden">
                <div className="w-full">
                    <div className="font-montserrat font-medium leading-[1.1] sm:leading-[1.2] not-italic text-keylime text-[5.5vw] xs:text-[6vw] sm:text-[7vw] md:text-[8vw] lg:text-[100px] w-full flex justify-between px-5">
                        {"CLARITY TO CREATION".split('').map((char, index) => (
                            <span key={index}>{char === ' ' ? '\u00A0' : char}</span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Scroll Container - below heading */}
            {/* Mobile View: Scaled down to 50% */}
            <div className="block md:hidden relative h-[205px] w-full overflow-hidden">
                <div className="absolute top-0 left-0 origin-top-left scale-50 w-[200%] h-[410px]">
                    <CreationScroll />
                </div>
            </div>

            {/* Desktop View: Full size */}
            <div className="hidden md:block relative h-[410px] w-full overflow-hidden">
                <CreationScroll />
            </div>
        </section>
    );
}
