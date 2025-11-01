import { BlogList } from "@/components/Blog/BlogList";
import { AnimatedGradientText } from "@/components/magicui/animated-gradient-text";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Austrange - Blog",
  description: "Latest articles, insights and announcements from Austrange Solutions",
};

async function getBlogPosts() {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/blogs`, {
      cache: 'no-store', // Ensure fresh data for SSR
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch blog posts');
    }
    
    const data = await response.json();
    return data.success ? data.data : [];
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return [];
  }
}

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <main className="pt-28 pb-20 px-4 md:px-8 lg:px-16 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <AnimatedGradientText className="text-4xl md:text-5xl font-bold mb-4">
            Our Blog
          </AnimatedGradientText>
          <p className="text-xl max-w-2xl mx-auto text-neutral-500 dark:text-neutral-400">
            Insights, updates, and stories about assistive technology and our journey
          </p>
        </div>
        
        <BlogList posts={posts} />
      </div>
    </main>
  );
}
