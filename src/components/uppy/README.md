# Uppy S3 Multipart Uploader

Production-ready large file uploader using Uppy + AWS S3 Multipart Upload.

## Features

- ✅ Max 9 files at a time (batch upload)
- ✅ No compression, no resizing - exact original file binary
- ✅ Support for large files (100MB - 2GB+)
- ✅ Multipart upload with 20MB chunks
- ✅ 4 concurrent part uploads
- ✅ Progress tracking per file and total
- ✅ Retry logic enabled
- ✅ Error handling and display
- ✅ Automatic watermarking (via Lambda function)

## Usage

```tsx
import { UppyUploader, UploadedFile } from "@/components/uppy/UppyUploader";

function MyComponent() {
  const handleUploadSuccess = (uploadedFiles: UploadedFile[]) => {
    console.log("Uploaded files:", uploadedFiles);
    // uploadedFiles contains: key, url, name, size, type
  };

  const handleUploadError = (error: Error) => {
    console.error("Upload error:", error);
  };

  return (
    <UppyUploader
      onSuccess={handleUploadSuccess}
      onError={handleUploadError}
      maxFiles={9}
      folder="artworks"
      note="Upload up to 9 files. Large files will be uploaded in parts."
    />
  );
}
```

## Props

| Prop               | Type                              | Default                  | Description                                       |
| ------------------ | --------------------------------- | ------------------------ | ------------------------------------------------- |
| `onSuccess`        | `(files: UploadedFile[]) => void` | -                        | Callback when all files are uploaded successfully |
| `onError`          | `(error: Error) => void`          | -                        | Callback when upload fails                        |
| `maxFiles`         | `number`                          | `9`                      | Maximum number of files                           |
| `allowedFileTypes` | `string[]`                        | `['image/*', 'video/*']` | Allowed MIME types                                |
| `folder`           | `string`                          | `'artworks'`             | S3 folder path                                    |
| `disabled`         | `boolean`                         | `false`                  | Disable the uploader                              |
| `note`             | `string`                          | -                        | Custom note text displayed in the dashboard       |

## UploadedFile Interface

```typescript
interface UploadedFile {
  key: string; // S3 object key
  url: string; // S3 object URL
  name: string; // Original filename
  size: number; // File size in bytes
  type: string; // MIME type
}
```

## Configuration

### Backend Endpoints

The component uses these backend endpoints:

- `POST /api/common/upload/multipart/init` - Initialize multipart upload
- `POST /api/common/upload/multipart/part-urls-batch` - Get presigned URLs for parts
- `POST /api/common/upload/multipart/complete` - Complete multipart upload
- `POST /api/common/upload/multipart/abort` - Abort multipart upload

### Environment Variables

Make sure these are set in your `.env`:

```env
NEXT_PUBLIC_API_URL=/api  # or your API base URL
```

### Authentication

The component automatically reads the auth token from:

1. `localStorage.getItem('token')`
2. Cookie named `token`

Make sure your authentication system stores the token in one of these locations.

## Technical Details

### Multipart Upload Configuration

- **Chunk Size**: 20MB (20 _ 1024 _ 1024 bytes)
- **Concurrency**: 4 parallel part uploads
- **Retry Delays**: [1000ms, 3000ms, 5000ms]

### Watermarking

After upload, images are automatically watermarked by the Lambda function:

- Original file: `artworks/{uuid}.{ext}`
- Watermarked file: `watermarked/artworks/{uuid}.{ext}`

The watermarking happens asynchronously and doesn't block the upload.

## Example: Integration with Artwork Upload

```tsx
import { UppyUploader, UploadedFile } from "@/components/uppy/UppyUploader";
import { useState } from "react";

function ArtworkUploadForm() {
  const [uploadedKeys, setUploadedKeys] = useState<string[]>([]);

  const handleUploadSuccess = (files: UploadedFile[]) => {
    const keys = files.map((f) => f.key);
    setUploadedKeys(keys);
    // Use these keys when creating the artwork
  };

  const handleSubmit = async () => {
    // Create artwork with uploaded S3 keys
    await createArtwork({
      // ... other fields
      s3Keys: uploadedKeys,
    });
  };

  return (
    <div>
      <UppyUploader
        onSuccess={handleUploadSuccess}
        maxFiles={9}
        folder="artworks"
      />
      <button onClick={handleSubmit} disabled={uploadedKeys.length === 0}>
        Create Artwork
      </button>
    </div>
  );
}
```

## Troubleshooting

### Upload fails with 401 Unauthorized

- Check that the auth token is stored in `localStorage` or cookies
- Verify the token format matches your backend expectations

### Upload fails with 400 Bad Request

- Check that file types are allowed (image/_, video/_)
- Verify the filename and contentType are provided

### Parts fail to upload

- Check network connectivity
- Verify S3 bucket permissions
- Check CORS configuration on S3 bucket

### Watermarking not working

- Verify Lambda function is deployed and configured
- Check S3 bucket event triggers
- Check Lambda function logs
