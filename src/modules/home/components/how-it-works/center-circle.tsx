export default function CenterCircle() {
    return (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 61 61">
                <circle cx="30.5" cy="30.5" fill="var(--fill-0, #FC4015)" r="30.5" />
            </svg>
        </div>
    );
}

