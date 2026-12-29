// Centralized options for artwork filters, refinement, and upload forms
// Used across RefineSidebar, UploadArt, and other components

export interface OptionItem {
    id: string;
    label: string;
}

// Sort By Options
export const sortByOptions = [
    { id: "relevance", label: "Relevance" },
    { id: "newest", label: "Newest" },
    { id: "popular", label: "Popular" },
    { id: "trending", label: "Trending" }
];

// Orientation Options
export const orientationOptions = [
    { id: "landscape", label: "Landscape - 16:9" },
    { id: "portrait", label: "Portrait - 9:16" },
    { id: "square", label: "Square - 1:1" },
];


export const licenseTypeOptions = [
    { id: "personal", label: "Personal" },
    { id: "editorial", label: "Editorial" },
    { id: "non-exclusive commercial", label: "Non-Exclusive Commercial" },

];

// Category Options
export const categoryOptions = [
    { id: "people", label: "People" },
    { id: "animals", label: "Animals" },
    { id: "nature", label: "Nature" },
    { id: "landscape", label: "Landscape" },
    { id: "architecture", label: "Architecture" },
    { id: "environment", label: "Environments" },
    { id: "still-life", label: "Still Life" },
    { id: "food", label: "Food & Drink" },
    { id: "automotive", label: "Automotive" },
    { id: "fashion", label: "Fashion" },
    { id: "lifestyle", label: "Lifestyle" },
    { id: "fantasy-sci-fi", label: "Fantasy / Sci-Fi" },
    { id: "families-children-babies", label: "Families / Children / Babies" },
    { id: "sports-fitness", label: "Sports & Fitness" },
    { id: "holidays", label: "Holidays" },
    { id: "abstract-experimental-conceptual", label: "Abstract / Experimental / Conceptual" },
];

// Style Options
export const styleOptions = [
    { id: "realistic-photorealistic", label: "Realistic / Photorealistic" },
    { id: "illustration-digital-painting", label: "Illustration / Digital Painting" },
    { id: "3d-render-cgi", label: "3D Render / CGI" },
    { id: "pixel-art", label: "Pixel Art" },
    { id: "surreal-abstract", label: "Surreal / Abstract" },
    { id: "retro", label: "Retro" },
    { id: "cinematic", label: "Cinematic" },
    { id: "anime", label: "Anime" },
    { id: "pop-art", label: "Pop Art" },
    { id: "futuristic", label: "Futuristic" },
    { id: "whimsical", label: "Whimsical" }
];


// model Options
export const modelOptions = [
    { id: "real-human-animal", label: "Real human / animal" },
    { id: "ai-generated-human-animal", label: "AI generated human / animal" },
    { id: "based-on-real-people", label: "Based on real people" },
    { id: "mixed", label: "Mixed " },
    { id: "none", label: "N/A" },
];

// File Size Options
export const fileSizeOptions = [
    { id: "high-resolution-300ppi", label: "High resolution 300ppi (uncompressed)" },
    { id: "low-resolution-72ppi", label: "Low resolution 72ppi (uncompressed)" },
];

// Export arrays of just labels for simple use cases
export const sortByLabels = sortByOptions.map(opt => opt.label);
export const orientationLabels = orientationOptions.map(opt => opt.label);
export const licenseTypeLabels = licenseTypeOptions.map(opt => opt.label);
export const categoryLabels = categoryOptions.map(opt => opt.label);
export const styleLabels = styleOptions.map(opt => opt.label);
export const modelLabels = modelOptions.map(opt => opt.label);
export const fileSizeLabels = fileSizeOptions.map(opt => opt.label);

// Helper function to get option by id
export function getOptionById(options: OptionItem[], id: string): OptionItem | undefined {
    return options.find(opt => opt.id === id);
}

// Helper function to get label by id
export function getLabelById(options: OptionItem[], id: string): string {
    return getOptionById(options, id)?.label || id;
}

// Helper function to get id by label (reverse lookup)
export function getIdByLabel(options: OptionItem[], label: string): string {
    return options.find(opt => opt.label === label)?.id || label;
}

