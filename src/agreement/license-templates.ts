/**
 * License Agreement Templates
 * 
 * This file contains all license agreement templates as TypeScript constants.
 * Templates use placeholders that will be replaced with actual data during PDF generation.
 * 
 * Placeholders:
 * - {{ArtistName}} - Artist's name
 * - {{ArtistUsername}} - Artist's username
 * - {{BuyerName}} - Buyer's name
 * - {{WorkTitle}} - Artwork title
 * - {{WorkID}} - Artwork ID
 * - {{PurchaseDate}} - Purchase date (formatted)
 * - {{PurchaseYear}} - Purchase year
 * - {{LicenseTier}} - License type name
 * - {{TermYears}} - License term in years (for exclusive licenses)
 */

/**
 * Shared footer template (used by all license types)
 */
export const LICENSE_FOOTER = `License Summary
 This document certifies that the Licensee has obtained the rights to use the above Work under the Lucid AI {{LicenseTier}} License Agreement, accepted digitally at the time of purchase.
 The license is non-transferable and subject to all terms and conditions outlined in the Lucid AI License Agreement and the Lucid AI Terms of Service available at www.lucidartintelligence.com/legal.
Notice of Rights Retained:
 All rights, title, and ownership of the Work remain with the Artist. This license grants specific usage rights only. Any unauthorized reproduction, resale, or distribution constitutes copyright infringement and may result in legal action.
Verification:
 This license was issued and recorded by Lucid AI, LLC on {{PurchaseDate}} through its digital licensing system. No signature is required; acceptance occurred via verified click-wrap consent.
© {{PurchaseYear}} Lucid AI, LLC — All Rights Reserved.`;

/**
 * Exclusive Commercial License content
 */
export const EXCLUSIVE_COMMERCIAL_CONTENT = `Effective Upon Purchase
This Exclusive Commercial License Agreement ("Agreement") is made between {{ArtistName}}, Lucid AI, LLC, and {{BuyerName}}, for "{{WorkTitle}}" (Work ID: {{WorkID}}).
1. Grant of Rights
Artist grants Licensee exclusive worldwide commercial rights to the Work for a period of {{TermYears}} years from {{PurchaseDate}} ("Term").
 During this Term, the Work shall not be licensed or sold to any other party for commercial or editorial use.
2. Permitted Uses
All advertising, marketing, packaging, digital, and print applications.
3. Artist's Retained Rights
Artist retains copyright and may use the Work only for self-promotion, portfolio, or exhibition display.
4. Restrictions
Licensee shall not:
Claim authorship or ownership of the Work.
Register the Work as a trademark or logo.
Resell or sublicense the Work as a standalone file.


5. Warranties & Representations
Artist represents and warrants that the Work is original, owned by Artist, and free of third-party claims.
6. Indemnification
Each party agrees to defend, indemnify, and hold harmless the others and Lucid AI from any claims arising from breach or misuse.
7. Termination
Lucid AI may terminate upon breach. Upon termination or expiration, all exclusive rights revert to Artist.
8. Governing Law
This Agreement is governed by the laws of Michigan, USA.


`;

/**
 * Commercial Non-Exclusive License content
 */
export const COMMERCIAL_NONEXCLUSIVE_CONTENT = `Effective Upon Purchase
This Commercial Use License Agreement ("Agreement") is made between {{ArtistName}}, Lucid AI, LLC, and {{BuyerName}}, for "{{WorkTitle}}" (Work ID: {{WorkID}}).
1. Grant of Rights
Artist grants Licensee a perpetual, worldwide, non-exclusive license to use the Work for commercial purposes, including:
Advertising, social-media campaigns, and brand marketing.
Product packaging and corporate communications.
Digital, print, or broadcast media.


2. Restrictions
Licensee shall not:
Use the Work as part of a trademark, logo, or service mark.
Resell, sublicense, or distribute the Work as a standalone file or template.
Use the Work in AI training systems, NFTs, or generative AI applications.


3. Modifications
Licensee may crop, resize, or adjust colors for integration, provided the Work's integrity and attribution remain intact.
4. Ownership
Artist retains full copyright and intellectual property. Licensee receives defined usage rights only.
5. Warranties & Indemnification
The Work is provided "as-is." Artist warrants ownership and authority to grant rights.
 Licensee indemnifies Artist and Lucid AI from claims arising from misuse.
6. Termination
Lucid AI may revoke this license for breach. Upon revocation, rights revert to Artist.
7. Governing Law
Governed by the laws of Michigan, USA.

`;

/**
 * Editorial License content
 */
export const EDITORIAL_CONTENT = `Effective Upon Purchase
This Editorial Use License Agreement ("Agreement") is made between {{ArtistName}}, Lucid AI, LLC, and {{BuyerName}}, for "{{WorkTitle}}" (Work ID: {{WorkID}}).
 By participating in the Lucid AI platform, Artist and Licensee agree to the following:
1. Grant of Rights
Artist grants Licensee a worldwide, perpetual, non-exclusive right to use the Work for editorial, journalistic, or educational purposes only.
 Permitted uses include:
Publication in newspapers, magazines, blogs, or educational materials.
Inclusion in documentaries or journalistic features.


2. Attribution
Licensee shall credit the Artist as follows:
 "© {{ArtistName}} / Lucid AI"
3. Restrictions
Licensee shall not:
Use the Work for commercial advertising or product endorsement.


Alter the Work beyond minimal cropping or resizing.


Use the Work in NFTs, AI models, or blockchain products.


Display the Work in defamatory or misleading contexts.


4. Ownership
Artist retains all copyrights and moral rights.
5. Indemnification
Licensee agrees to indemnify and hold harmless Artist and Lucid AI from any claims resulting from misuse.
6. Governing Law
Governed by the laws of Michigan, USA.


`;

/**
 * Personal License content
 */
export const PERSONAL_CONTENT = `Lucid AI usage licensing contract language

Below are initial  platform-ready versions of all four Lucid AI license tiers, written for automated autofill (dynamic field tokens). These can be programmatically populated by our marketplace (e.g., Shopify, Webflow, or custom backend) when an artist uploads or a buyer purchases.
Each includes metadata placeholders for dynamic insertion:
 {{ArtistName}}, {{ArtistUsername}}, {{BuyerName}}, {{WorkTitle}}, {{WorkID}}, {{PurchaseDate}}, {{LicenseTier}}, and {{TermYears}} (for exclusives).
 They are legally binding as click-wrap agreements (no signature required).

Lucid AI License Agreement — Digital Acceptance Notice
By clicking "Purchase," "Download," or "Agree," you acknowledge that you:
Are the authorized representative of [Licensee Name] (the entity or individual named in the license form);


Have read, understood, and agree to be bound by the applicable Lucid AI License Agreement (Personal, Editorial, Commercial, or Exclusive Commercial, as displayed at checkout); and


Agree that this acceptance constitutes a legally binding contract between you (as Licensee), the Artist ({{ArtistName}}), and Lucid AI, LLC, under the laws of the State of Michigan, USA.


Your use of the Work titled "{{WorkTitle}}" (Work ID: {{WorkID}}) will be governed by the corresponding license tier selected at the time of purchase, and all additional terms outlined in the Lucid AI Terms of Service and Privacy Policy.
If you do not agree, do not proceed with the transaction or access the Work.

License Type: {{LicenseTier}}
Work Title: "{{WorkTitle}}"
Work ID: {{WorkID}}
Artist: {{ArtistName}}
Licensee: [Licensee Name]
Purchase Date: {{PurchaseDate}}
License Term (if applicable): {{TermYears}} years
Governing Law: State of Michigan, USA

`;

/**
 * License template type
 */
export type LicenseType = 'exclusive' | 'exclusivity' | 'commercial' | 'non-exclusive commercial' | 'editorial' | 'personal';

/**
 * Get license content template by license type
 */
export function getLicenseContent(licenseType: string): string {
    const normalizedType = licenseType.toLowerCase().trim() as LicenseType;
    
    switch (normalizedType) {
        case 'exclusive':
        case 'exclusivity':
            return EXCLUSIVE_COMMERCIAL_CONTENT;
        case 'commercial':
        case 'non-exclusive commercial':
            return COMMERCIAL_NONEXCLUSIVE_CONTENT;
        case 'editorial':
            return EDITORIAL_CONTENT;
        case 'personal':
        default:
            return PERSONAL_CONTENT;
    }
}

/**
 * License template data interface
 */
export interface LicenseTemplateData {
    artistName: string;
    artistUsername?: string;
    buyerName: string;
    workTitle: string;
    workId: string;
    purchaseDate: string;
    purchaseYear: string;
    licenseTier: string;
    termYears?: number;
}

/**
 * Replace placeholders in template text with actual data
 */
export function replacePlaceholders(template: string, data: LicenseTemplateData): string {
    return template
        .replace(/\{\{ArtistName\}\}/g, data.artistName)
        .replace(/\{\{ArtistUsername\}\}/g, data.artistUsername || data.artistName)
        .replace(/\{\{BuyerName\}\}/g, data.buyerName)
        .replace(/\{\{WorkTitle\}\}/g, data.workTitle)
        .replace(/\{\{WorkID\}\}/g, data.workId)
        .replace(/\{\{PurchaseDate\}\}/g, data.purchaseDate)
        .replace(/\{\{PurchaseYear\}\}/g, data.purchaseYear)
        .replace(/\{\{LicenseTier\}\}/g, data.licenseTier)
        .replace(/\{\{TermYears\}\}/g, data.termYears?.toString() || '');
}

