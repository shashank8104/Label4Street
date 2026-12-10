import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { uploadImageBuffer } from '@/lib/storage';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB per image
const MAX_FILES_PER_UPLOAD = 8;

function matchesImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const formData = await req.formData();
    const entries = formData.getAll('files');
    const files = entries.filter((entry): entry is File => entry instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'Please select at least one image file to upload.' },
        { status: 400 }
      );
    }

    if (files.length > MAX_FILES_PER_UPLOAD) {
      return NextResponse.json(
        { error: `Maximum ${MAX_FILES_PER_UPLOAD} reference images allowed per upload.` },
        { status: 400 }
      );
    }

    const buffers: Buffer[] = [];
    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        return NextResponse.json(
          {
            error: `Unsupported file type "${file.type}" for "${file.name}". Allowed: JPEG, PNG, WebP.`,
          },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          {
            error: `File "${file.name}" exceeds the 10 MB size limit.`,
          },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      if (!matchesImageMagicBytes(buffer, file.type)) {
        return NextResponse.json(
          {
            error: `File "${file.name}" content does not match declared image type.`,
          },
          { status: 400 }
        );
      }
      buffers.push(buffer);
    }

    const uploaded = await Promise.all(
      files.map(async (file, idx) => {
        const url = await uploadImageBuffer({
          buffer: buffers[idx]!,
          filename: file.name,
          mimeType: file.type,
          folder: 'references',
        });
        return {
          url,
          name: file.name,
          size: file.size,
          mimeType: file.type,
        };
      })
    );

    return NextResponse.json({ success: true, files: uploaded }, { status: 201 });
  } catch (error) {
    console.error('[AI Studio Upload] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to upload reference images.' },
      { status: 500 }
    );
  }
}
