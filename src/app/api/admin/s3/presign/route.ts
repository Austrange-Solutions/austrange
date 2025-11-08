import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Support multiple possible env var names (use what's present in your .env)
const REGION = process.env.S3_REGION || process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION;
const BUCKET = process.env.S3_BUCKET_NAME || process.env.S3_BUCKET;
// Force uploads into the `austrange-blogs/` prefix to keep blog images organized.
// If you need a different prefix, change this constant or the bucket policy accordingly.
const PREFIX = 'austrange-blogs/';
const ADMIN_TOKEN = process.env.ADMIN_API_TOKEN;

function checkAuth(request: NextRequest) {
  const auth = request.headers.get('authorization') || request.headers.get('x-admin-token');
  if (!ADMIN_TOKEN) return false;
  if (!auth) return false;
  return auth.replace(/^Bearer\s+/i, '') === ADMIN_TOKEN;
}

export async function POST(request: NextRequest) {
  try {
    if (!checkAuth(request)) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!REGION || !BUCKET) {
      console.error('S3 config missing');
      return NextResponse.json({ success: false, message: 'S3 not configured on server' }, { status: 500 });
    }

    const body = await request.json();
    const { fileName, fileType } = body;
    if (!fileName || !fileType) {
      return NextResponse.json({ success: false, message: 'fileName and fileType are required' }, { status: 400 });
    }

  const safeName = fileName.replace(/[^a-zA-Z0-9_.-]/g, '_');
  const key = `${PREFIX}${Date.now()}_${safeName}`;

    const client = new S3Client({ region: REGION });
  // Note: do NOT set ACL when the bucket has Object Ownership "Bucket owner enforced"
  // (this disables ACLs and causes AccessControlListNotSupported). Rely on bucket
  // policy or CloudFront for public access instead.
  const command = new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: fileType });

    const signedUrl = await getSignedUrl(client, command, { expiresIn: 3600 });

    // If a CloudFront domain is provided, use that for the public URL so uploaded images
    // are served via the CDN. Otherwise fall back to the S3 virtual-hosted URL.
    const CLOUDFRONT = process.env.CLOUDFRONT_DOMAIN;
    const publicUrl = CLOUDFRONT
      ? `https://${CLOUDFRONT}/${key}`
      : `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;

    return NextResponse.json({ success: true, data: { url: signedUrl, key, publicUrl } });
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    return NextResponse.json({ success: false, message: 'Failed to generate presigned URL' }, { status: 500 });
  }
}
