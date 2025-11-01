import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import BlogPost from '@/models/BlogPost';

// GET - Fetch all published blog posts
export async function GET() {
  try {
    await connectDB();
    
    const posts = await BlogPost.find({ isPublished: true })
      .sort({ publishedAt: -1 })
      .select('-content'); // Exclude full content for list view
    
    return NextResponse.json({
      success: true,
      data: posts
    });
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch blog posts' },
      { status: 500 }
    );
  }
}

// POST - Create a new blog post
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    
    // Calculate read time based on content length
    const wordsPerMinute = 200;
    const wordCount = body.content.split(' ').length;
    const readTimeMinutes = Math.ceil(wordCount / wordsPerMinute);
    
    const blogPost = new BlogPost({
      ...body,
      readTime: `${readTimeMinutes} min read`
    });
    
    await blogPost.save();
    
    return NextResponse.json({
      success: true,
      data: blogPost
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating blog post:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create blog post' },
      { status: 500 }
    );
  }
}
