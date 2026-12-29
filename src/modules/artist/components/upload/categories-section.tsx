import Checkbox from "@/components/ui/checkbox";
import { ExpandableSection } from "./expandable-section";
import { categoryOptions } from "@/modules/artist/schemas/upload-art-schema";

interface CategoriesSectionProps {
    isOpen: boolean;
    onToggle: () => void;
    selectedCategories: string[];
    onToggleCategory: (category: string) => void;
    error?: string;
}

export function CategoriesSection({
    isOpen,
    onToggle,
    selectedCategories,
    onToggleCategory,
    error
}: CategoriesSectionProps) {
    return (
        <div>
            <ExpandableSection
                title="Categories"
                isOpen={isOpen}
                onToggle={onToggle}
            >
                <div className="my-3 space-y-2">
                    {categoryOptions.map((cat) => (
                        <Checkbox
                            key={cat.id}
                            id={cat.id}
                            label={cat.label}
                            checked={selectedCategories.includes(cat.id)}
                            onChange={() => onToggleCategory(cat.id)}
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

