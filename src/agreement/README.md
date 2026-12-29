# License Agreement Templates

This directory contains license agreement templates as **TypeScript modules** instead of text files.

## Why TypeScript Instead of .txt Files?

✅ **Type Safety** - TypeScript ensures type correctness at compile time  
✅ **Direct Imports** - No file system reading needed, just import  
✅ **Better IDE Support** - Autocomplete, syntax highlighting, refactoring  
✅ **Version Control** - Better diff tracking in Git  
✅ **Shared Code** - Can be used in both frontend and backend  
✅ **No Path Issues** - No need to resolve file paths at runtime  

## Structure

```
agreement/
├── license-templates.ts    # All license templates as TypeScript constants
└── README.md              # This file
```

## Usage

### In Backend (PDF Generation)

```typescript
import { getLicenseContent, LICENSE_FOOTER, replacePlaceholders } from './license-templates';

const content = getLicenseContent('exclusive');
const footer = LICENSE_FOOTER;
const filledContent = replacePlaceholders(content, licenseData);
```

### In Frontend (if needed)

```typescript
import { getLicenseContent, LICENSE_FOOTER } from '@/agreement/license-templates';
```

## Available Templates

### Content Templates
- `EXCLUSIVE_COMMERCIAL_CONTENT` - For exclusive commercial licenses
- `COMMERCIAL_NONEXCLUSIVE_CONTENT` - For non-exclusive commercial licenses
- `EDITORIAL_CONTENT` - For editorial licenses
- `PERSONAL_CONTENT` - For personal licenses

### Shared Templates
- `LICENSE_FOOTER` - Footer used by all license types

## Helper Functions

### `getLicenseContent(licenseType: string): string`
Returns the appropriate content template based on license type.

**Supported types:**
- `'exclusive'` or `'exclusivity'` → `EXCLUSIVE_COMMERCIAL_CONTENT`
- `'commercial'` or `'non-exclusive commercial'` → `COMMERCIAL_NONEXCLUSIVE_CONTENT`
- `'editorial'` → `EDITORIAL_CONTENT`
- `'personal'` (default) → `PERSONAL_CONTENT`

### `replacePlaceholders(template: string, data: LicenseTemplateData): string`
Replaces all placeholders in the template with actual data.

**Placeholders:**
- `{{ArtistName}}` - Artist's name
- `{{ArtistUsername}}` - Artist's username
- `{{BuyerName}}` - Buyer's name
- `{{WorkTitle}}` - Artwork title
- `{{WorkID}}` - Artwork ID
- `{{PurchaseDate}}` - Purchase date (formatted)
- `{{PurchaseYear}}` - Purchase year
- `{{LicenseTier}}` - License type name
- `{{TermYears}}` - License term in years

## Editing Templates

1. Open `license-templates.ts`
2. Edit the template constant you need
3. **IMPORTANT**: Do NOT change any legal text or meaning
4. Preserve all placeholders (they are required)
5. Save and the changes will be available immediately

## Type Safety

All templates use the `LicenseTemplateData` interface:

```typescript
interface LicenseTemplateData {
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
```

This ensures type safety when passing data to `replacePlaceholders()`.

## Migration from .txt Files

The old `.txt` files in `templates/` directory are no longer used. The PDF service now imports directly from TypeScript modules. You can safely remove the old template files if desired.

## Benefits Over .txt Files

1. **No File System Access** - Templates are compiled into the code
2. **Faster** - No I/O operations needed
3. **Type Safe** - TypeScript catches errors at compile time
4. **Easier Refactoring** - IDE can track usage across codebase
5. **Better Testing** - Can import and test templates directly
6. **No Path Issues** - Works regardless of where code runs

