import Checkbox from "@/components/ui/checkbox";
import { ExpandableSection } from "./expandable-section";
import { fileSizeOptions } from "@/modules/artist/schemas/upload-art-schema";

interface FileSizeSectionProps {
    isOpen: boolean;
    onToggle: () => void;
    selectedFileSize: string | null;
    onToggleFileSize: (fileSize: string) => void;
    error?: string;
    shouldShow?: boolean;
}

export function FileSizeSection({
    isOpen,
    onToggle,
    selectedFileSize,
    onToggleFileSize,
    error,
    shouldShow = true
}: FileSizeSectionProps) {
    // Don't render if shouldShow is false
    if (!shouldShow) {
        return null;
    }

    return (
        <div>
            <ExpandableSection
                title="Available file size"
                isOpen={isOpen}
                onToggle={onToggle}
            >
                <div className="my-3 space-y-2">
                    {fileSizeOptions.map((fileSize) => (
                        <Checkbox
                            key={fileSize.id}
                            id={`fileSize-${fileSize.id}`}
                            label={fileSize.label}
                            checked={selectedFileSize === fileSize.label}
                            onChange={() => onToggleFileSize(fileSize.label)}
                            labelPosition="left"
                        />
                    ))}
                    {isOpen && (
                        <p className="text-xs text-night-sky/60 mt-3 italic">
                            If unsure, export your artwork at the chosen PPI setting from your design software.
                        </p>
                    )}
                </div>
            </ExpandableSection>
            {error && (
                <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
            <div className="h-px w-full bg-night-sky/10" />
        </div>
    );
}

