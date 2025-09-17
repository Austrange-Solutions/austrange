import mongoose, { Document, Schema } from 'mongoose';

export interface IBlogPost extends Document {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  publishedAt: Date;
  readTime: string;
  tags: string[];
  slug: string;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BlogPostSchema = new Schema<IBlogPost>({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxLength: [200, 'Title cannot exceed 200 characters']
  },
  excerpt: {
    type: String,
    required: [true, 'Excerpt is required'],
    trim: true,
    maxLength: [500, 'Excerpt cannot exceed 500 characters']
  },
  content: {
    type: String,
    required: [true, 'Content is required']
  },
  coverImage: {
    type: String,
    required: [true, 'Cover image is required']
  },
  author: {
    name: {
      type: String,
      required: [true, 'Author name is required']
    },
    avatar: {
      type: String,
      required: [true, 'Author avatar is required']
    },
    role: {
      type: String,
      required: [true, 'Author role is required']
    }
  },
  publishedAt: {
    type: Date,
    default: Date.now
  },
  readTime: {
    type: String,
    required: [true, 'Read time is required']
  },
  tags: [{
    type: String,
    trim: true
  }],
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  isPublished: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: function(doc, ret) {
      ret.id = (ret._id as { toString: () => string }).toString();
      delete (ret as Record<string, unknown>)._id;
      delete (ret as Record<string, unknown>).__v;
      return ret;
    }
  }
});

// Create slug from title before saving
BlogPostSchema.pre('save', function(next) {
  if (this.isModified('title') || this.isNew) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
  next();
});

// Ensure slug is unique
BlogPostSchema.pre('save', async function(next) {
  if (this.isModified('slug') || this.isNew) {
    const existingPost = await BlogPost.findOne({ slug: this.slug, _id: { $ne: this._id } });
    if (existingPost) {
      this.slug = `${this.slug}-${Date.now()}`;
    }
  }
  next();
});

const BlogPost = mongoose.models.BlogPost || mongoose.model<IBlogPost>('BlogPost', BlogPostSchema);

export default BlogPost;
