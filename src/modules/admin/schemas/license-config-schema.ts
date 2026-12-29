import { z } from "zod";

const usageRightsSchema = z.enum([
    'print',
    'digital',
    'web',
    'social_media',
    'advertising',
    'merchandise',
    'broadcast',
    'unlimited'
]);

const restrictionsSchema = z.enum([
    'no_resale',
    'attribution_required',
    'no_modification',
    'no_commercial',
    'territory_restricted',
    'time_limited'
]);

export const createLicenseConfigSchema = z.object({
    licenseType: z.string().min(1, 'License type is required').max(50, 'License type must be 50 characters or less'),
    price: z.number().positive('Price must be greater than 0'),
    currency: z.enum(['USD', 'EUR', 'GBP', 'CAD']),
    name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
    description: z.string().optional(),
    durationYears: z.number().int().min(1).max(100).optional(),
    isPerpetual: z.boolean().optional().default(false),
    autoRenew: z.boolean().optional().default(false),
    usageRights: z.array(usageRightsSchema).min(1, 'At least one usage right is required'),
    restrictions: z.array(restrictionsSchema).optional(),
    maxCopies: z.number().optional(),
    maxPrintSize: z.string().optional(),
    territory: z.array(z.string()).optional(),
    distributionChannels: z.array(z.string()).optional(),
    attributionRequired: z.boolean().optional().default(false),
    attributionText: z.string().optional(),
    commercialUseAllowed: z.boolean().optional().default(false),
    resaleAllowed: z.boolean().optional().default(false),
    modificationAllowed: z.boolean().optional().default(false),
});

export type CreateLicenseConfigFormData = z.infer<typeof createLicenseConfigSchema>;

