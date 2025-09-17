import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import BlogPost from '@/models/BlogPost';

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
