import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import BlogPost from '@/models/BlogPost';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

// GET - Fetch a single blog post by slug
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    await connectDB();
    
    const post = await BlogPost.findOne({ 
      slug,
      isPublished: true 
    });
    
    if (!post) {
      return NextResponse.json(
        { success: false, message: 'Blog post not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error('Error fetching blog post:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch blog post' },
      { status: 500 }
    );
  }
}

// PUT/DELETE moved to admin namespace. Public update/delete not allowed here.
export async function PUT() {
  return NextResponse.json({ success: false, message: 'Method Not Allowed' }, { status: 405 });
}

export async function DELETE() {
  return NextResponse.json({ success: false, message: 'Method Not Allowed' }, { status: 405 });
}
