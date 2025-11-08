import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import BlogPost from '@/models/BlogPost';

const ADMIN_TOKEN = process.env.ADMIN_API_TOKEN;

function checkAuth(request: NextRequest) {
  const auth = request.headers.get('authorization') || request.headers.get('x-admin-token');
  if (!ADMIN_TOKEN) return false;
  if (!auth) return false;
  return auth.replace(/^Bearer\s+/i, '') === ADMIN_TOKEN;
}

// GET - Fetch all blog posts (including unpublished) for admin
export async function GET() {
  try {
    await connectDB();

    const posts = await BlogPost.find({}).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: posts });
  } catch (error) {
    console.error('Error fetching admin blog posts:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch blog posts' }, { status: 500 });
  }
}

// POST - Create a new blog post (admin only)
export async function POST(request: NextRequest) {
  try {
    if (!checkAuth(request)) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const body = await request.json();

    // If the client submitted author as a JSON string (the select uses JSON.stringify), try to parse it
    if (body && typeof body.author === 'string') {
      try {
        body.author = JSON.parse(body.author);
      } catch {
        // leave as-is; validation will catch missing fields
      }
    }

    // Validate minimal author fields to return friendly errors
    const missingAuthorFields: string[] = [];
    if (!body.author || typeof body.author !== 'object') {
      missingAuthorFields.push('author');
    } else {
      if (!body.author.name) missingAuthorFields.push('author.name');
      if (!body.author.avatar) missingAuthorFields.push('author.avatar');
      if (!body.author.role) missingAuthorFields.push('author.role');
    }

    if (missingAuthorFields.length) {
      return NextResponse.json({ success: false, message: `Missing required fields: ${missingAuthorFields.join(', ')}` }, { status: 400 });
    }

    // Generate a slug from the title
    const slugBase = (body.title || 'post').toString().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const slug = `${slugBase}-${Date.now().toString().slice(-5)}`;

    // Calculate read time based on content length
    const wordsPerMinute = 200;
    const wordCount = (body.content || '').split(' ').length;
    const readTimeMinutes = Math.max(1, Math.ceil(wordCount / wordsPerMinute));

    const blogPost = new BlogPost({
      ...body,
      slug,
      readTime: `${readTimeMinutes} min read`,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    try {
      await blogPost.save();
      return NextResponse.json({ success: true, data: blogPost }, { status: 201 });
    } catch (err: unknown) {
      // If Mongoose validation error, return a friendly message to the client
      console.error('Error creating admin blog post:', err);
      if (typeof err === 'object' && err !== null && 'name' in err && (err as { name?: unknown }).name === 'ValidationError') {
        return NextResponse.json({ success: false, message: 'Validation failed' }, { status: 400 });
      }
      return NextResponse.json({ success: false, message: 'Failed to create blog post' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error creating admin blog post:', error);
    return NextResponse.json({ success: false, message: 'Failed to create blog post' }, { status: 500 });
  }
}
