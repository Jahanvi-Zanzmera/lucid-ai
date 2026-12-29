import Image from "next/image";
import { motion } from "framer-motion";
import Checkbox from "@/components/ui/checkbox";
import TextArea from "@/components/ui/text-area";
import { ExpandableSection } from "./expandable-section";
import { modelOptions } from "@/modules/artist/schemas/upload-art-schema";
import { cn } from "@/utils/cn";

interface ModelSectionProps {
    isOpen: boolean;
    onToggle: () => void;
    selectedModels: string[];
    onToggleModel: (model: string) => void;
    realPersonTalent: string;
    onRealPersonTalentChange: (value: string) => void;
    onInfoClick: () => void;
    error?: string;
    realPersonTalentError?: string;
}

export function ModelSection({
    isOpen,
    onToggle,
    selectedModels,
    onToggleModel,
    realPersonTalent,
    onRealPersonTalentChange,
    onInfoClick,
    error,
    realPersonTalentError
}: ModelSectionProps) {
    return (
        <div>
            <ExpandableSection
                title="Model"
                isOpen={isOpen}
                onToggle={onToggle}
            >
                <div className="my-3 space-y-2">
                    {modelOptions.map((model) =>
                        model.id === "mixed" ? (
                            <div key={model.id} className="flex items-center justify-between group">
                                <div className="flex items-center gap-2">
                                    <label 
                                        htmlFor={model.id} 
                                        className={cn(
                                            "text-sm tracking-[0.02em] cursor-pointer transition-colors",
                                            selectedModels.includes(model.id) ? "text-tangerine" : "text-night-sky group-hover:text-tangerine"
                                        )}
                                    >
                                        {model.label}
                                    </label>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onInfoClick();
                                        }}
                                        className="flex items-center justify-center hover:opacity-100 transition-opacity"
                                        aria-label="Learn more about Mixed model"
                                    >
                                        <Image
                                            src="/icon/info_circle.svg"
                                            alt="Info"
                                            width={16}
                                            height={16}
                                            className="opacity-50"
                                        />
                                    </button>
                                </div>
                                <input
                                    type="checkbox"
                                    id={model.id}
                                    checked={selectedModels.includes(model.id)}
                                    onChange={() => onToggleModel(model.id)}
                                    className="h-4 w-4 rounded-[3px] border border-tangerine appearance-none bg-transparent cursor-pointer bg-no-repeat bg-center [background-size:14px_14px] checked:bg-tangerine checked:bg-[url('/icon/check_icon.svg')] group-hover:border-tangerine"
                                />
                            </div>
                        ) : (
                            <Checkbox
                                key={model.id}
                                id={model.id}
                                label={model.label}
                                checked={selectedModels.includes(model.id)}
                                onChange={() => onToggleModel(model.id)}
                                labelPosition="left"
                            />
                        )
                    )}
                </div>
                {/* Conditional field for Mixed model */}
                {selectedModels.includes("mixed") && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="mt-3 overflow-hidden"
                    >
                        <div>
                            <p className="text-sm mb-2 text-black">Identify Real Person / Talent</p>
                            <TextArea
                                placeholder="Enter the name or description of the real person/talent involved..."
                                rows={3}
                                hasError={!!realPersonTalentError}
                                value={realPersonTalent}
                                onChange={(e) => onRealPersonTalentChange(e.target.value)}
                            />
                            {realPersonTalentError && (
                                <p className="text-xs text-red-500 mt-1">{realPersonTalentError}</p>
                            )}
                            <p className="text-xs text-night-sky/60 mt-1">
                                Required when using Mixed model. Please identify any real people or talent featured in this artwork.
                            </p>
                        </div>
                    </motion.div>
                )}
            </ExpandableSection>
            {error && (
                <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
            <div className="h-px w-full bg-night-sky/10" />
        </div>
    );
}

