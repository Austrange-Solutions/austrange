'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BlogForm } from '@/components/admin/BlogForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { IBlogPost } from '@/models/BlogPost';

interface BlogFormData {
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  publishedAt?: string;
  tags: string[];
  isPublished: boolean;
}

interface EditBlogPageProps {
  params: Promise<{ id: string }>;
}

export default function EditBlogPage({ params }: EditBlogPageProps) {
  const [blog, setBlog] = useState<IBlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const loadBlog = async () => {
      const { id } = await params;
      try {
        const response = await fetch(`/api/admin/blogs/${id}`);
        const data = await response.json();
        
        if (data.success) {
          setBlog(data.data);
        } else {
          alert('Blog post not found');
          router.push('/admin');
        }
      } catch (error) {
        console.error('Failed to fetch blog:', error);
        alert('Failed to load blog post');
        router.push('/admin');
      } finally {
        setLoading(false);
      }
    };

    loadBlog();
  }, [params, router]);

  const handleSubmit = async (data: BlogFormData) => {
    if (!blog) return;
    
    setIsSubmitting(true);
    
    try {
  const response = await fetch(`/api/admin/blogs/${blog.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_API_TOKEN ?? ''}`,
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        router.push('/admin');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to update blog post');
      }
    } catch (error) {
      console.error('Error updating blog:', error);
      alert('Failed to update blog post');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Blog Post Not Found</h1>
          <Link href="/admin">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="mb-8">
        <Link href="/admin">
          <Button variant="outline" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Edit Blog Post</h1>
        <p className="text-gray-600 mt-2">Update your blog post</p>
      </div>

      <BlogForm
        initialData={{
          ...blog,
          // ensure publishedAt is a string for the form (datetime-local uses string)
          publishedAt: blog.publishedAt ? new Date(blog.publishedAt).toISOString() : undefined,
        }}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      />
    </div>
  );
}
