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

// PUT - Update a blog post
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    await connectDB();
    
    const body = await request.json();
    
    // Calculate read time if content is being updated
    if (body.content) {
      const wordsPerMinute = 200;
      const wordCount = body.content.split(' ').length;
      const readTimeMinutes = Math.ceil(wordCount / wordsPerMinute);
      body.readTime = `${readTimeMinutes} min read`;
    }
    
    const post = await BlogPost.findOneAndUpdate(
      { slug },
      { ...body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    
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
    console.error('Error updating blog post:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update blog post' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a blog post
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    await connectDB();
    
    const post = await BlogPost.findOneAndDelete({ slug });
    
    if (!post) {
      return NextResponse.json(
        { success: false, message: 'Blog post not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Blog post deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting blog post:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete blog post' },
      { status: 500 }
    );
  }
}
