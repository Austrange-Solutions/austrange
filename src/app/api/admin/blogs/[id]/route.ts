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

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET - Fetch a single blog post by ID for admin
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    await connectDB();

    const post = await BlogPost.findById(id);

    if (!post) {
      return NextResponse.json({ success: false, message: 'Blog post not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: post });
  } catch (error) {
    console.error('Error fetching blog post:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch blog post' }, { status: 500 });
  }
}

// PUT - Update a blog post (admin only)
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    if (!checkAuth(request)) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await context.params;
    if (!id || id === 'undefined') {
      return NextResponse.json({ success: false, message: 'Invalid id parameter' }, { status: 400 });
    }
    await connectDB();

    const body = await request.json();

    // If author comes as JSON string from the client, parse it
    if (body && typeof body.author === 'string') {
      try {
        body.author = JSON.parse(body.author);
      } catch {
        // ignore parse error; validation will surface issues
      }
    }

    // Minimal validation for author fields when present
    if (body.author) {
      const missing: string[] = [];
      if (!body.author.name) missing.push('author.name');
      if (!body.author.avatar) missing.push('author.avatar');
      if (!body.author.role) missing.push('author.role');
      if (missing.length) {
        return NextResponse.json({ success: false, message: `Missing fields: ${missing.join(', ')}` }, { status: 400 });
      }
    }

    if (body.content) {
      const wordsPerMinute = 200;
      const wordCount = body.content.split(' ').length;
      const readTimeMinutes = Math.max(1, Math.ceil(wordCount / wordsPerMinute));
      body.readTime = `${readTimeMinutes} min read`;
    }

    const post = await BlogPost.findByIdAndUpdate(id, { ...body, updatedAt: new Date() }, { new: true, runValidators: true });

    if (!post) {
      return NextResponse.json({ success: false, message: 'Blog post not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: post });
  } catch (error) {
    console.error('Error updating blog post:', error);
    return NextResponse.json({ success: false, message: 'Failed to update blog post' }, { status: 500 });
  }
}

// DELETE - Delete a blog post (admin only)
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    if (!checkAuth(request)) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    await connectDB();

    let post = null;
    // If id looks like a Mongo ObjectId, delete by _id. Otherwise try deleting by slug.
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    if (objectIdRegex.test(id)) {
      post = await BlogPost.findByIdAndDelete(id);
    } else {
      post = await BlogPost.findOneAndDelete({ slug: id });
    }

    if (!post) {
      return NextResponse.json({ success: false, message: 'Blog post not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Blog post deleted successfully' });
  } catch (error) {
    console.error('Error deleting blog post:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete blog post' }, { status: 500 });
  }
}
