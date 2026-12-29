import Checkbox from "@/components/ui/checkbox";
import { ExpandableSection } from "./expandable-section";
import { orientationOptions } from "@/modules/artist/schemas/upload-art-schema";

interface OrientationSectionProps {
    isOpen: boolean;
    onToggle: () => void;
    selectedOrientation: string | null;
    onToggleOrientation: (orientation: string) => void;
    error?: string;
}

export function OrientationSection({
    isOpen,
    onToggle,
    selectedOrientation,
    onToggleOrientation,
    error
}: OrientationSectionProps) {
    return (
        <div>
            <ExpandableSection
                title="Orientation"
                isOpen={isOpen}
                onToggle={onToggle}
            >
                <div className="mt-3 flex items-center gap-4">
                    {orientationOptions.map((orientation) => (
                        <Checkbox
                            key={orientation.id}
                            id={`orientation-${orientation.id}`}
                            label={orientation.label}
                            checked={selectedOrientation === orientation.label}
                            onChange={() => onToggleOrientation(orientation.label)}
                        />
                    ))}
                </div>
            </ExpandableSection>
            {error && (
                <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
            <div className="h-px w-full bg-night-sky/10" />
        </div>
    );
}

