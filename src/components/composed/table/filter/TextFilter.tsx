import { Column } from "@tanstack/react-table";
import * as React from "react";

import { Input } from "@/components/ui/input";

interface TextFilterProps<TData, TValue> {
    column?: Column<TData, TValue>;
    title?: string;
    placeholder?: string;
}

export function TextFilter<TData, TValue>({
    column,
    placeholder,
}: TextFilterProps<TData, TValue>) {
    const [value, setValue] = React.useState<string>("");

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setValue(event.target.value);
        column?.setFilterValue(event.target.value);
    };

    return (
        <Input
            placeholder={placeholder}
            value={value}
            onChange={handleInputChange}
            className="h-8 w-full"
        />
    );
}
