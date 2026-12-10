import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

interface CloudinaryConfig {
  apiKey: string;
  apiSecret: string;
  cloudName: string;
}

function parseCloudinaryUrl(): CloudinaryConfig | null {
  const raw = process.env.CLOUDINARY_URL?.trim();
  if (!raw || raw.includes('<API_KEY>') || raw.includes('placeholder')) {
    return null;
  }

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'cloudinary:' || !parsed.username || !parsed.password || !parsed.hostname) {
      return null;
    }
    return {
      apiKey: decodeURIComponent(parsed.username),
      apiSecret: decodeURIComponent(parsed.password),
      cloudName: parsed.hostname,
    };
  } catch {
    return null;
  }
}

export function isCloudinaryConfigured(): boolean {
  return parseCloudinaryUrl() !== null;
}

/**
 * Uploads an image buffer to Cloudinary (if configured) or falls back to local `public/uploads/ai-studio`.
 */
export async function uploadImageBuffer(params: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  folder: 'references' | 'generated';
}): Promise<string> {
  const cloudinary = parseCloudinaryUrl();
  const safeBase = params.filename
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 48);
  const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeBase || 'image'}`;

  if (cloudinary) {
    const timestamp = Math.floor(Date.now() / 1000);
    const folderPath = `label4street/ai-studio/${params.folder}`;
    const publicId = uniqueName;

    // Cloudinary signed upload signature: sorted params + apiSecret
    const toSign = `folder=${folderPath}&public_id=${publicId}&timestamp=${timestamp}${cloudinary.apiSecret}`;
    const signature = crypto.createHash('sha1').update(toSign).digest('hex');

    const dataUri = `data:${params.mimeType};base64,${params.buffer.toString('base64')}`;
    const form = new FormData();
    form.append('file', dataUri);
    form.append('api_key', cloudinary.apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', folderPath);
    form.append('public_id', publicId);
    form.append('signature', signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudinary.cloudName}/image/upload`, {
      method: 'POST',
      body: form,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Cloudinary upload failed (${res.status}): ${errText}`);
    }

    const data = (await res.json()) as { secure_url?: string };
    if (!data.secure_url) {
      throw new Error('Cloudinary upload succeeded without secure_url');
    }
    return data.secure_url;
  }

  // Local filesystem fallback for development when Cloudinary is not configured
  const ext =
    params.mimeType === 'image/png'
      ? '.png'
      : params.mimeType === 'image/webp'
        ? '.webp'
        : '.jpg';
  const relativeDir = path.join('uploads', 'ai-studio', params.folder);
  const targetDir = path.join(process.cwd(), 'public', relativeDir);
  await fs.mkdir(targetDir, { recursive: true });

  const filePath = path.join(targetDir, `${uniqueName}${ext}`);
  await fs.writeFile(filePath, params.buffer);

  return `/${relativeDir.replace(/\\/g, '/')}/${uniqueName}${ext}`;
}

function isSafeRemoteImageUrl(rawUrl: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') {
    return false;
  }

  const host = parsed.hostname.toLowerCase();
  // Block localhost, loopback, link-local metadata, and private RFC1918 IP ranges
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  ) {
    return false;
  }

  return host === 'res.cloudinary.com' || host === 'images.unsplash.com';
}

/**
 * Resolves a stored image URL (local `/uploads/...` or allowlisted `https://...`) into a Buffer + MIME type.
 */
export async function fetchImageAsBuffer(url: string): Promise<{ buffer: Buffer; mimeType: string; filename: string }> {
  if (url.startsWith('/')) {
    const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
    const localPath = path.resolve(process.cwd(), 'public', url.replace(/^\/+/, ''));
    if (!localPath.startsWith(uploadsRoot + path.sep)) {
      throw new Error('Invalid local image path.');
    }
    const buffer = await fs.readFile(localPath);
    const ext = path.extname(localPath).toLowerCase();
    const mimeType =
      ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    return { buffer, mimeType, filename: path.basename(localPath) };
  }

  if (!isSafeRemoteImageUrl(url)) {
    throw new Error('Unsupported or untrusted remote image URL.');
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch reference image (${res.status}) from ${url}`);
  }
  const arrayBuffer = await res.arrayBuffer();
  const contentType = res.headers.get('content-type') || 'image/jpeg';
  const mimeType = contentType.split(';')[0].trim();
  const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  return {
    buffer: Buffer.from(arrayBuffer),
    mimeType,
    filename: `reference.${ext}`,
  };
}
