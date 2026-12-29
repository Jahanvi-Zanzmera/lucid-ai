import Image from "next/image";
import { CreatorItem } from "../types";

interface CreatorCardProps {
    creator: CreatorItem;
    onClick: () => void;
    sizes?: string;
    className?: string;
}

export function CreatorCard({ creator, onClick, sizes, className = "" }: CreatorCardProps) {
    return (
        <div 
            className={`relative w-full h-full group cursor-pointer active:scale-95 transition-transform overflow-hidden ${className}`}
            onClick={onClick}
        >
            <Image 
                src={creator.src} 
                alt={creator.artist} 
                fill 
                className="object-cover" 
                sizes={sizes || "(max-width: 640px) 50vw, 33vw"} 
            />
            <div className="absolute inset-0 bg-tangerine/60 opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300" />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300 text-keylime px-2">
                <div className="flex flex-col items-center justify-center text-center gap-0.5 sm:gap-1">
                    <span className="font-subheader font-medium text-keylime tracking-[0.02em] uppercase text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl">
                        {creator.artist}
                    </span>
                    <span className="font-subheader text-keylime font-medium text-xs sm:text-sm md:text-base uppercase whitespace-nowrap opacity-90">
                        {creator.location}°
                    </span>
                </div>
            </div>
        </div>
    );
}

