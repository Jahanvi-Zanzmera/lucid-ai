"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type StatsGridItem = {
    id: string;
    label: string;
    value: number | string;
    sublabel?: string;
    icon?: React.ReactNode;
    className?: string;
};

interface StatsGridProps {
    items: StatsGridItem[];
    className?: string;
    columns?: 1 | 2 | 3 | 4;
}

export const StatsGrid: React.FC<StatsGridProps> = ({ items, className, columns = 4 }) => {
    const gridCols = {
        1: "grid-cols-1",
        2: "grid-cols-1 md:grid-cols-2",
        3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
        4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
    }[columns];

    return (
        <div className={cn("w-full", className)}>
            <div className={cn("grid gap-6", gridCols)}>
                {items.map((item) => (
                    <Card key={item.id} className={cn(item.className)}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{item.label}</CardTitle>
                            {item.icon && (
                                <div className="text-muted-foreground">
                                    {item.icon}
                                </div>
                            )}
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{item.value}</div>
                            {item.sublabel && (
                                <p className="text-xs text-muted-foreground mt-1">
                                    {item.sublabel}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default StatsGrid;


