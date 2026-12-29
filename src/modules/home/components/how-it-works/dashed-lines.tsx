import Image from "next/image";

export default function DashedLines() {
    return (
        <>
            <div
                className="absolute top-1/2 -translate-y-1/2 h-[2px] origin-left z-0"
                style={{
                    left: "calc(50% + clamp(40px, 8vw, 64px))",
                    width: "clamp(20%, 30vw, 40%)"
                }}
            >
                <Image
                    src="/lines/right.svg"
                    alt="Right dashed line"
                    width={333}
                    height={2}
                    className="w-full h-full object-cover"
                    style={{
                        objectFit: "cover",
                        display: "block"
                    }}
                    unoptimized
                />
            </div>

            {/* Horizontal Dashed Line - Left side from center */}
            <div
                className="absolute top-1/2 -translate-y-1/2 h-[2px] origin-right z-0"
                style={{
                    right: "calc(50% + clamp(40px, 8vw, 64px))",
                    width: "clamp(20%, 30vw, 40%)"
                }}
            >
                <Image
                    src="/lines/left.svg"
                    alt="Left dashed line"
                    width={331}
                    height={2}
                    className="w-full h-full object-cover"
                    style={{
                        objectFit: "cover",
                        display: "block"
                    }}
                    unoptimized
                />
            </div>

            {/* Vertical Dashed Line - Top from center */}
            <div
                className="absolute left-1/2 -translate-x-1/2 w-[2px] origin-top z-0"
                style={{
                    top: "calc(50% + clamp(40px, 8vw, 60px))",
                    height: "clamp(20%, 30vw, 40%)"
                }}
            >
                <Image
                    src="/lines/top.svg"
                    alt="Top dashed line"
                    width={2}
                    height={256}
                    className="w-full h-full object-cover"
                    style={{
                        objectFit: "cover",
                        display: "block"
                    }}
                    unoptimized
                />
            </div>

            {/* Vertical Dashed Line - Bottom from center */}
            <div
                className="absolute left-1/2 -translate-x-1/2 w-[2px] origin-bottom z-0"
                style={{
                    bottom: "calc(50% + clamp(40px, 8vw, 60px))",
                    height: "clamp(20%, 30vw, 40%)"
                }}
            >
                <Image
                    src="/lines/bottom.svg"
                    alt="Bottom dashed line"
                    width={2}
                    height={257}
                    className="w-full h-full object-cover"
                    style={{
                        objectFit: "cover",
                        display: "block"
                    }}
                    unoptimized
                />
            </div>
        </>
    );
}
