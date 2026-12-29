import Checkbox from "@/components/ui/checkbox";
import { ExpandableSection } from "./expandable-section";
import { styleOptions } from "@/modules/artist/schemas/upload-art-schema";

interface StyleSectionProps {
    isOpen: boolean;
    onToggle: () => void;
    selectedStyles: string[];
    onToggleStyle: (style: string) => void;
    error?: string;
}

export function StyleSection({
    isOpen,
    onToggle,
    selectedStyles,
    onToggleStyle,
    error
}: StyleSectionProps) {
    return (
        <div>
            <ExpandableSection
                title="Style"
                isOpen={isOpen}
                onToggle={onToggle}
            >
                <div className="my-3 space-y-2">
                    {styleOptions.map((style) => (
                        <Checkbox
                            key={style.id}
                            id={style.id}
                            label={style.label}
                            checked={selectedStyles.includes(style.id)}
                            onChange={() => onToggleStyle(style.id)}
                            labelPosition="left"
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

