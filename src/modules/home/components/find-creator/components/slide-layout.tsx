import { CreatorItem } from "../types";
import { CreatorCard } from "./creator-card";

interface SlideLayoutProps {
    slide: CreatorItem[];
    index: number;
    onCreatorClick: (creator: CreatorItem) => void;
}

export function SlideLayout({ slide, index, onCreatorClick }: SlideLayoutProps) {
    const layoutType = index % 3;

    const baseClasses = "grid min-w-[calc(100vw-1.5rem)] sm:min-w-full w-[calc(100vw-1.5rem)] sm:w-full h-full grid-cols-2 [grid-template-rows:minmax(300px,1fr)_minmax(300px,1fr)] sm:[grid-template-rows:1fr_1fr] gap-2 sm:gap-2.5 md:gap-3 lg:gap-4 xl:gap-5 bg-transparent shrink-0";

    if (layoutType === 0) {
        // Slide 1: Top two side by side, bottom full width
        return (
            <div key={index} className={baseClasses}>
                {slide[0] && <CreatorCard creator={slide[0]} onClick={() => onCreatorClick(slide[0])} sizes="(max-width: 640px) 50vw, 33vw" />}
                {slide[1] && <CreatorCard creator={slide[1]} onClick={() => onCreatorClick(slide[1])} sizes="(max-width: 640px) 50vw, 33vw" />}
                {slide[2] && <CreatorCard creator={slide[2]} onClick={() => onCreatorClick(slide[2])} sizes="(max-width: 640px) 100vw, 66vw" className="col-span-2" />}
            </div>
        );
    } else if (layoutType === 1) {
        // Slide 2: Top full width, bottom two side by side
        return (
            <div key={index} className={baseClasses}>
                {slide[0] && <CreatorCard creator={slide[0]} onClick={() => onCreatorClick(slide[0])} sizes="(max-width: 640px) 100vw, 66vw" className="col-span-2" />}
                {slide[1] && <CreatorCard creator={slide[1]} onClick={() => onCreatorClick(slide[1])} sizes="(max-width: 640px) 50vw, 33vw" />}
                {slide[2] && <CreatorCard creator={slide[2]} onClick={() => onCreatorClick(slide[2])} sizes="(max-width: 640px) 50vw, 33vw" />}
            </div>
        );
    } else {
        // Slide 3: Top two side by side, bottom full width
        return (
            <div key={index} className={baseClasses}>
                {slide[0] && <CreatorCard creator={slide[0]} onClick={() => onCreatorClick(slide[0])} sizes="(max-width: 640px) 50vw, 33vw" />}
                {slide[1] && <CreatorCard creator={slide[1]} onClick={() => onCreatorClick(slide[1])} sizes="(max-width: 640px) 50vw, 33vw" />}
                {slide[2] && <CreatorCard creator={slide[2]} onClick={() => onCreatorClick(slide[2])} sizes="(max-width: 640px) 100vw, 66vw" className="col-span-2" />}
            </div>
        );
    }
}

