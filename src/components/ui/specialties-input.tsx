"use client";

import { useState } from "react";
import { Input } from "./input";

interface SpecialtiesInputProps {
    specialties: string[];
    onChange: (specialties: string[]) => void;
    maxSpecialties?: number;
}

export default function SpecialtiesInput({
    specialties,
    onChange,
    maxSpecialties = 10
}: SpecialtiesInputProps) {
    const [newSpecialty, setNewSpecialty] = useState("");

    const addSpecialty = () => {
        if (newSpecialty.trim() &&
            specialties.length < maxSpecialties &&
            !specialties.includes(newSpecialty.trim())) {
            onChange([...specialties, newSpecialty.trim()]);
            setNewSpecialty("");
        }
    };

    const removeSpecialty = (index: number) => {
        onChange(specialties.filter((_, i) => i !== index));
    };

    return (
        <div className="space-y-3">
            <label className="text-sm font-medium text-night-sky">Specialties</label>

            {/* Current specialties */}
            {specialties.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {specialties.map((specialty, index) => (
                        <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-night-sky/10 text-night-sky text-sm rounded-full"
                        >
                            {specialty}
                            <button
                                type="button"
                                onClick={() => removeSpecialty(index)}
                                className="ml-1 text-night-sky/60 hover:text-red-500 transition-colors"
                            >
                                ×
                            </button>
                        </span>
                    ))}
                </div>
            )}

            {/* Add new specialty */}
            {specialties.length < maxSpecialties && (
                <div className="flex gap-2">
                    <Input
                        value={newSpecialty}
                        onChange={(e) => setNewSpecialty(e.target.value)}
                        placeholder="Enter a specialty..."
                        onKeyPress={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                addSpecialty();
                            }
                        }}
                    />
                    {/* <Button
                        type="button"
                        onClick={addSpecialty}
                        disabled={!newSpecialty.trim()}
                        variant="primary" size="sm"
                    >
                        Add
                    </Button> */}
                </div>
            )}

            {specialties.length >= maxSpecialties && (
                <p className="text-sm text-night-sky/60">Maximum {maxSpecialties} specialties allowed</p>
            )}

            <p className="text-xs text-night-sky/60">
                {specialties.length}/{maxSpecialties} specialties
            </p>
        </div>
    );
}