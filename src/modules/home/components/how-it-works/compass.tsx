import { forwardRef } from "react";
import svgPaths from "../svg";

interface CompassProps {
    rotation: number;
    className?: string;
}

const Compass = forwardRef<HTMLDivElement, CompassProps>(({ rotation, className }, ref) => {
    return (
        <div ref={ref} className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none ${className || ''}`}>
            <div
                className="flex-none transition-transform duration-200 ease-out"
                style={{ transform: `rotate(${rotation}deg)` }}
            >
                <div className="relative w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20">
                    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 80 80">
                        <g>
                            <g>
                                <line stroke="var(--stroke-0, #FFFBF8)" strokeDasharray="4 4" strokeWidth="1.25" x1="63.2774" x2="53.5342" y1="64.1398" y2="54.3966" />
                                <line stroke="var(--stroke-1, #F2FFB3)" strokeDasharray="4 4" strokeWidth="1.25" x1="63.2774" x2="53.5342" y1="64.1398" y2="54.3966" />
                            </g>
                            <g>
                                <line stroke="var(--stroke-0, #FFFBF8)" strokeDasharray="4 4" strokeWidth="1.25" x1="24.6317" x2="14.8885" y1="24.4101" y2="14.6669" />
                                <line stroke="var(--stroke-1, #F2FFB3)" strokeDasharray="4 4" strokeWidth="1.25" x1="24.6317" x2="14.8885" y1="24.4101" y2="14.6669" />
                            </g>
                            <g>
                                <line stroke="var(--stroke-0, #FFFBF8)" strokeDasharray="4 4" strokeWidth="1.25" x1="25.5156" x2="15.7724" y1="54.397" y2="64.1402" />
                                <line stroke="var(--stroke-1, #F2FFB3)" strokeDasharray="4 4" strokeWidth="1.25" x1="25.5156" x2="15.7724" y1="54.397" y2="64.1402" />
                            </g>
                            <g>
                                <line stroke="var(--stroke-0, #FFFBF8)" strokeDasharray="4 4" strokeWidth="1.25" x1="64.1612" x2="54.418" y1="15.7491" y2="25.4923" />
                                <line stroke="var(--stroke-1, #F2FFB3)" strokeDasharray="4 4" strokeWidth="1.25" x1="64.1612" x2="54.418" y1="15.7491" y2="25.4923" />
                            </g>
                            <g>
                                <line stroke="var(--stroke-0, #FFFBF8)" strokeWidth="1.5" x1="79.0269" x2="59.7575" y1="40.2526" y2="40.2526" />
                                <line stroke="var(--stroke-1, #F2FFB3)" strokeWidth="1.5" x1="79.0269" x2="59.7575" y1="40.2526" y2="40.2526" />
                            </g>
                            <g>
                                <line stroke="var(--stroke-0, #FFFBF8)" strokeWidth="1.5" x1="19.2694" y1="40.2529" y2="40.2529" />
                                <line stroke="var(--stroke-1, #F2FFB3)" strokeWidth="1.5" x1="19.2694" y1="40.2529" y2="40.2529" />
                            </g>
                            <g>
                                <line stroke="var(--stroke-0, #FFFBF8)" strokeWidth="1.5" x1="40.2753" x2="40.2753" y1="1.63919e-08" y2="19.2694" />
                                <line stroke="var(--stroke-1, #F2FFB3)" strokeWidth="1.5" x1="40.2753" x2="40.2753" y1="1.63919e-08" y2="19.2694" />
                            </g>
                            <g>
                                <line stroke="var(--stroke-0, #FFFBF8)" strokeWidth="1.5" x1="40.2753" x2="40.2753" y1="59.7586" y2="79.028" />
                                <line stroke="var(--stroke-1, #F2FFB3)" strokeWidth="1.5" x1="40.2753" x2="40.2753" y1="59.7586" y2="79.028" />
                            </g>
                            <g>
                                <path d={svgPaths.p29f71200} fill="var(--fill-0, #F2FFB3)" />
                                <path d={svgPaths.p29f71200} stroke="var(--stroke-0, #FFFBF8)" />
                                <path d={svgPaths.p29f71200} stroke="var(--stroke-1, #F2FFB3)" />
                            </g>
                        </g>
                    </svg>
                </div>
            </div>
        </div>
    );
});

Compass.displayName = "Compass";

export default Compass;