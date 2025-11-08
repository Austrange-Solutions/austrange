'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PlateEditor } from './PlateEditor';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X, Plus, Upload } from 'lucide-react';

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

interface BlogFormProps {
  initialData?: Partial<BlogFormData>;
  onSubmit: (data: BlogFormData) => Promise<void>;
  isLoading?: boolean;
}

const authorOptions = [
  { name: "Sahil Mane", avatar: "/assets/images/cto.jpg", role: "Chief Technology Officer" },
  { name: "Abdus Samad Qureshi", avatar: "/assets/images/ceo.jpg", role: "Chief Executive Officer" },
  { name: "Vishnuraj Vishwakarma", avatar: "/assets/images/coo.jpg", role: "Chief Operating Officer" },
  { name: "Harsh Gupta", avatar: "/assets/images/cio.jpg", role: "Chief Information Officer" },
];

export function BlogForm({ initialData, onSubmit, isLoading = false }: BlogFormProps) {
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [newTag, setNewTag] = useState('');
  const [content, setContent] = useState<string>('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BlogFormData>({
    defaultValues: {
      title: initialData?.title || '',
      excerpt: initialData?.excerpt || '',
      content: initialData?.content || '',
      coverImage: initialData?.coverImage || '',
      author: initialData?.author || authorOptions[0],
      isPublished: initialData?.isPublished || false,
      publishedAt: initialData?.publishedAt ? toDateTimeLocal(initialData.publishedAt as string | Date) : undefined,
    },
  });

  // Convert ISO/date to datetime-local input string (YYYY-MM-DDTHH:MM)
  function toDateTimeLocal(value?: string | Date) {
    if (!value) return undefined;
    const d = new Date(value);
    const tzOffset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - tzOffset * 60000);
    return local.toISOString().slice(0, 16);
  }

  useEffect(() => {
    if (initialData?.content) {
      setContent(initialData.content);
    }
  }, [initialData]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      const updatedTags = [...tags, newTag.trim()];
      setTags(updatedTags);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    setValue('content', newContent);
  };

  const onFormSubmit = async (data: BlogFormData) => {
    // Normalize publishedAt (datetime-local) to an ISO string so server stores correct UTC time
    const payload: Partial<BlogFormData> & { tags: string[] } = {
      ...data,
      content,
      tags,
    };

    if (data.publishedAt) {
      // data.publishedAt comes from <input type="datetime-local" /> in local time
      const dt = new Date(data.publishedAt);
      if (!isNaN(dt.getTime())) {
        payload.publishedAt = dt.toISOString();
      }
    }

  await onSubmit(payload as BlogFormData);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Title */}
          <div className="md:col-span-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              {...register('title', { required: 'Title is required' })}
              placeholder="Enter blog post title"
              className="mt-1"
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
            )}
          </div>

          {/* Excerpt */}
          <div className="md:col-span-2">
            <Label htmlFor="excerpt">Excerpt *</Label>
            <Textarea
              id="excerpt"
              {...register('excerpt', { required: 'Excerpt is required' })}
              placeholder="Enter a brief description of the blog post"
              className="mt-1 min-h-[100px]"
            />
            {errors.excerpt && (
              <p className="text-red-500 text-sm mt-1">{errors.excerpt.message}</p>
            )}
          </div>

          {/* Cover Image */}
          <div className="md:col-span-2">
            <Label htmlFor="coverImage">Cover Image URL *</Label>
            <div className="flex gap-2 mt-1">
              <Input
                id="coverImage"
                {...register('coverImage', { required: 'Cover image is required' })}
                placeholder="https://example.com/image.jpg"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  try {
                    console.debug('Requesting presigned URL for', file.name, file.type);
                    const presignRes = await fetch('/api/admin/s3/presign', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_API_TOKEN ?? ''}`,
                      },
                      body: JSON.stringify({ fileName: file.name, fileType: file.type }),
                    });

                    const presignText = await presignRes.text();
                    let presignData: unknown = {};
                    try { presignData = JSON.parse(presignText); } catch { presignData = { raw: presignText }; }
                    console.debug('Presign response', presignRes.status, presignData);

                    const pd = presignData as { success?: boolean; data?: { url?: string; publicUrl?: string }; message?: string } | undefined;

                    if (!presignRes.ok || !pd?.success) {
                      const msg = pd?.message ?? (typeof presignData === 'string' ? presignData : JSON.stringify(presignData));
                      alert(`Presign failed: ${msg}`);
                      return;
                    }

                    const { url, publicUrl } = pd.data ?? {};
                    if (!url || !publicUrl) {
                      alert('Invalid presign response');
                      return;
                    }

                    console.debug('Uploading file to S3 presigned URL', url);
                    const uploadRes = await fetch(url, {
                      method: 'PUT',
                      headers: {
                        'Content-Type': file.type,
                      },
                      body: file,
                    });

                    if (!uploadRes.ok) {
                      let text = '';
                      try { text = await uploadRes.text(); } catch (e) { text = String(e); }
                      console.error('S3 upload failed', uploadRes.status, text);
                      alert(`Upload failed: ${uploadRes.status} ${text}`);
                      return;
                    }

                    // Success
                    console.debug('Upload successful, publicUrl=', publicUrl);
                    setValue('coverImage', publicUrl);
                  } catch (err) {
                    console.error('Upload error', err);
                    alert('Failed to upload image. See console for details.');
                  }
                }}
              />

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                title="Upload cover image"
              >
                <Upload className="h-4 w-4" />
              </Button>
            </div>
            {errors.coverImage && (
              <p className="text-red-500 text-sm mt-1">{errors.coverImage.message}</p>
            )}
            {watch('coverImage') && (
              <div className="mt-2">
                <Image
                  src={watch('coverImage')}
                  alt="Cover preview"
                  width={200}
                  height={128}
                  className="object-cover rounded"
                  onError={() => setValue('coverImage', '')}
                />
              </div>
            )}
          </div>

          {/* Author */}
          <div>
            <Label htmlFor="author">Author *</Label>
            <select
              {...register('author', { required: 'Author is required' })}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            >
              {authorOptions.map((author) => (
                <option key={author.name} value={JSON.stringify(author)}>
                  {author.name} - {author.role}
                </option>
              ))}
            </select>
            {errors.author && (
              <p className="text-red-500 text-sm mt-1">{errors.author.message}</p>
            )}
          </div>

          {/* Publication Status */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isPublished"
              {...register('isPublished')}
              className="rounded"
            />
            <Label htmlFor="isPublished">Publish immediately</Label>
          </div>

          {/* Publish Date */}
          <div className="md:col-span-2">
            <Label htmlFor="publishedAt">Publish Date</Label>
            <Input
              id="publishedAt"
              type="datetime-local"
              {...register('publishedAt')}
              className="mt-1"
            />
            <p className="text-sm text-gray-500 mt-1">Set a specific publish date/time (optional). If left empty, the server will use the current time when publishing.</p>
          </div>
        </div>

        {/* Tags */}
        <div className="mt-6">
          <Label>Tags</Label>
          <div className="flex flex-wrap gap-2 mt-2 mb-2">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                {tag}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => removeTag(tag)}
                />
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Add a tag"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
            />
            <Button type="button" onClick={addTag} size="icon" variant="outline">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Content Editor */}
      <Card className="p-6">
        <Label className="block mb-4">Content *</Label>
        <PlateEditor
          value={content}
          onChange={handleContentChange}
          placeholder="Start writing your blog post content..."
        />
      </Card>

      {/* Submit Button */}
      <div className="flex justify-end gap-4">
        <Link href="/admin">
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </Link>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : initialData ? 'Update Post' : 'Create Post'}
        </Button>
      </div>
    </form>
  );
}
