import { z } from "zod";

export const createProjectSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    categories: z.array(z.string()).min(1, "At least one category is required"),
    tags: z.array(z.string()).optional(),
    status: z.enum(['draft', 'published', 'archived']),
});

export type CreateProjectFormValues = z.infer<typeof createProjectSchema>;

// Available options for the form
export const statusOptions = [
    { id: "draft", label: "Draft" },
    { id: "published", label: "Published" },
    { id: "archived", label: "Archived" },
];

export const categoryOptions = [
    { id: "photography", label: "Photography" },
    { id: "digital-art", label: "Digital Art" },
    { id: "illustration", label: "Illustration" },
    { id: "painting", label: "Painting" },
    { id: "sculpture", label: "Sculpture" },
    { id: "mixed-media", label: "Mixed Media" },
    { id: "graphic-design", label: "Graphic Design" },
    { id: "fashion", label: "Fashion" },
    { id: "architecture", label: "Architecture" },
    { id: "nature", label: "Nature" },
];
