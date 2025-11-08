'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  Bold, 
  Italic, 
  List, 
  ListOrdered, 
  Quote, 
  Heading1, 
  Heading2, 
  Eye, 
  Edit,
  Upload 
} from 'lucide-react';

interface PlateEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function PlateEditor({ 
  value = '', 
  onChange, 
  placeholder = "Start writing...",
  className
}: PlateEditorProps) {
  const [content, setContent] = useState(value);
  const [isPreview, setIsPreview] = useState(false);

  useEffect(() => {
    setContent(value);
  }, [value]);

  const handleChange = (newContent: string) => {
    setContent(newContent);
    onChange?.(newContent);
  };

  const insertMarkdown = (prefix: string, suffix: string = '') => {
    const textarea = document.getElementById('editor-textarea') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newText = content.substring(0, start) + prefix + selectedText + suffix + content.substring(end);
    
    handleChange(newText);
    
    // Reset cursor position after state update
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImageInsert = async (file: File | null) => {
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
        headers: { 'Content-Type': file.type },
        body: file,
      });

      if (!uploadRes.ok) {
        let text = '';
        try { text = await uploadRes.text(); } catch (e) { text = String(e); }
        console.error('S3 upload failed', uploadRes.status, text);
        alert(`Upload failed: ${uploadRes.status} ${text}`);
        return;
      }

      // Insert markdown image link at cursor
      insertMarkdown(`![Image](${publicUrl})\n`);
    } catch (err) {
      console.error('Image upload error', err);
      alert('Failed to upload image');
    }
  };

  const renderPreview = (markdown: string) => {
    // Simple markdown to HTML conversion for preview
    return markdown
      .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold mb-4">$1</h1>')
      .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold mb-3">$1</h2>')
      .replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold mb-2">$1</h3>')
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      .replace(/^> (.*$)/gim, '<blockquote class="border-l-4 border-gray-300 pl-4 italic my-4">$1</blockquote>')
      .replace(/^- (.*$)/gim, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/gim, '<ul class="list-disc pl-6 my-4">$1</ul>')
      .replace(/^\d+\. (.*$)/gim, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/gim, '<ol class="list-decimal pl-6 my-4">$1</ol>')
      .replace(/\n\n/gim, '</p><p class="mb-4">')
      .replace(/^(?!<[h|u|o|b])/gim, '<p class="mb-4">')
      .replace(/$/gim, '</p>');
  };

  return (
    <div className={cn("w-full border rounded-md", className)}>
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-3 border-b bg-gray-50 dark:bg-gray-800">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => insertMarkdown('**', '**')}
          title="Bold"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => insertMarkdown('*', '*')}
          title="Italic"
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => insertMarkdown('# ')}
          title="Heading 1"
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => insertMarkdown('## ')}
          title="Heading 2"
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => insertMarkdown('- ')}
          title="Bullet List"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => insertMarkdown('1. ')}
          title="Numbered List"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => insertMarkdown('> ')}
          title="Quote"
        >
          <Quote className="h-4 w-4" />
        </Button>
        <div className="ml-auto">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleImageInsert(e.target.files?.[0] ?? null)}
          />

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            title="Insert image"
          >
            <Upload className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsPreview(!isPreview)}
            title={isPreview ? "Edit" : "Preview"}
          >
            {isPreview ? <Edit className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Editor/Preview */}
      <div className="min-h-[400px]">
        {isPreview ? (
          <div 
            className="p-4 prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: renderPreview(content) }}
          />
        ) : (
          <Textarea
            id="editor-textarea"
            value={content}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={placeholder}
            className="min-h-[400px] border-0 rounded-none resize-none focus:ring-0 focus:border-0"
          />
        )}
      </div>
    </div>
  );
}
