import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import BlogPost from '@/models/BlogPost';

// GET - Fetch all published blog posts
export async function GET() {
  try {
    await connectDB();

    const posts = await BlogPost.find({ isPublished: true })
      .sort({ publishedAt: -1 })
      .select('-content'); // Exclude full content for list view

    return NextResponse.json({ success: true, data: posts });
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch blog posts' }, { status: 500 });
  }
}

// POST moved to admin namespace. Public create is not allowed here.
export async function POST() {
  return NextResponse.json({ success: false, message: 'Method Not Allowed' }, { status: 405 });
}
