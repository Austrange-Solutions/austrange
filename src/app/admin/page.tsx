'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';
import { IBlogPost } from '@/models/BlogPost';

export default function AdminDashboard() {
  const [blogs, setBlogs] = useState<IBlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await fetch('/api/admin/blogs');
      const data = await response.json();
      if (data.success) {
        setBlogs(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteBlog = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blog post?')) return;

    try {
      const response = await fetch(`/api/admin/blogs/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_API_TOKEN ?? ''}`,
        },
      });
      
      if (response.ok) {
        await fetchBlogs();
      } else {
        const err = await response.json().catch(() => ({}));
        console.error('Failed to delete blog post', err);
        alert(err.message || 'Failed to delete blog post');
      }
    } catch (error) {
      console.error('Error deleting blog:', error);
      alert('Failed to delete blog post');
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

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold">Blog Management</h1>
          <p className="text-gray-600 mt-2">Create, edit and publish blogs</p>
        </div>
        <Link href="/admin/blogs/new">
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Blog
          </Button>
        </Link>
      </div>
      {blogs.length === 0 ? (
        <div className="grid place-items-center">
          <Card className="w-full max-w-2xl">
            <CardContent className="p-10 text-center">
              <Plus className="mx-auto mb-4 h-10 w-10 text-gray-400" />
              <h3 className="text-xl font-medium mb-2">No blog posts yet</h3>
              <p className="text-gray-500 mb-6">Create your first blog post to get started</p>
              <Link href="/admin/blogs/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Blog Post
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog) => (
            <Card key={blog.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex gap-4 items-start">
                  {blog.coverImage ? (
                    <img
                      src={blog.coverImage}
                      alt={blog.title}
                      className="w-36 h-24 object-cover rounded-md flex-shrink-0"
                    />
                  ) : (
                    <div className="w-36 h-24 bg-gray-100 rounded-md flex items-center justify-center text-gray-400">No image</div>
                  )}

                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg font-semibold mb-1 truncate">{blog.title}</CardTitle>
                    <p className="text-gray-600 text-sm mb-3 truncate">{blog.excerpt}</p>
                    <div className="flex flex-wrap gap-2">
                      {blog.tags.map((tag) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={blog.isPublished ? 'default' : 'secondary'}>
                      {blog.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                    <div className="text-xs text-gray-500 text-right">
                      <div>By {blog.author?.name || '—'}</div>
                      <div>{blog.readTime} • {new Date(blog.publishedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="flex justify-between items-center">
                  <div />
                  <div className="flex gap-2">
                    <Link href={`/blog/${blog.slug}`} target="_blank">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </Link>
                    <Link href={`/admin/blogs/edit/${blog.id}`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteBlog(blog.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
