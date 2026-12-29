// Centralized dropdown presets aligned with backend license types

// Common license types - admins can also enter custom types
export const LICENSE_TYPES = [
    { value: 'personal', label: 'Personal' },
    { value: 'editorial', label: 'Editorial' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'non-exclusive commercial', label: 'Non-Exclusive Commercial' },
    { value: 'exclusive', label: 'Exclusive' },
    { value: 'exclusivity', label: 'Exclusivity' },
    { value: 'licensing', label: 'Licensing' },
    { value: 'assignment', label: 'Assignment' },
];

export const CURRENCIES = [
    { value: 'USD', label: 'USD' },
    { value: 'EUR', label: 'EUR' },
    { value: 'GBP', label: 'GBP' },
    { value: 'CAD', label: 'CAD' },
];

export const USAGE_RIGHTS_PRESET = [
    { value: 'print', label: 'Print' },
    { value: 'digital', label: 'Digital' },
    { value: 'web', label: 'Web' },
    { value: 'social_media', label: 'Social Media' },
    { value: 'advertising', label: 'Advertising' },
    { value: 'merchandise', label: 'Merchandise' },
    { value: 'broadcast', label: 'Broadcast' },
    { value: 'unlimited', label: 'Unlimited' },
];

export const RESTRICTIONS_PRESET = [
    { value: 'no_resale', label: 'No Resale' },
    { value: 'attribution_required', label: 'Attribution Required' },
    { value: 'no_modification', label: 'No Modification' },
    { value: 'no_commercial', label: 'No Commercial Use' },
    { value: 'territory_restricted', label: 'Territory Restricted' },
    { value: 'time_limited', label: 'Time Limited' },
];

export const TERRITORY_PRESET = [
    { value: 'US', label: 'United States' },
    { value: 'EU', label: 'European Union' },
    { value: 'CA', label: 'Canada' },
    { value: 'AU', label: 'Australia' },
    { value: 'UK', label: 'United Kingdom' },
    { value: 'Global', label: 'Global' },
];

export const DISTRIBUTION_CHANNELS_PRESET = [
    { value: 'print_media', label: 'Print Media' },
    { value: 'digital_media', label: 'Digital Media' },
    { value: 'social_media', label: 'Social Media' },
    { value: 'advertising', label: 'Advertising' },
    { value: 'merchandise', label: 'Merchandise' },
    { value: 'broadcast', label: 'Broadcast' },
    { value: 'web', label: 'Web' },
];

export const MAX_PRINT_SIZES = [
    { value: 'A4', label: 'A4' },
    { value: 'A3', label: 'A3' },
    { value: 'A2', label: 'A2' },
    { value: 'A1', label: 'A1' },
    { value: 'unlimited', label: 'Unlimited' },
];


