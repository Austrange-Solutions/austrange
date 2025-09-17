import 'dotenv/config';
import connectDB from '@/lib/mongodb';
import BlogPost from '@/models/BlogPost';
import { blogPosts } from '@/data/blogData';

async function migrateBlogData() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');
    
    // Clear existing blog posts
    await BlogPost.deleteMany({});
    console.log('Cleared existing blog posts');
    
    // Transform the data to match schema
    const transformedPosts = blogPosts.map(post => ({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: post.coverImage,
      author: post.author,
      publishedAt: new Date(post.publishedAt),
      readTime: post.readTime,
      tags: post.tags,
      slug: post.id,
      isPublished: true
    }));
    
    // Insert all blog posts
    const insertedPosts = await BlogPost.insertMany(transformedPosts);
    console.log(`Successfully migrated ${insertedPosts.length} blog posts`);
    
    // Display the migrated posts
    insertedPosts.forEach(post => {
      console.log(`- ${post.title} (slug: ${post.slug})`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrateBlogData();
