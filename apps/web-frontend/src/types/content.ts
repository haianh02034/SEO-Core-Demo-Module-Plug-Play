// Content types
export interface ContentBlock {
  id: string
  type: 'heading' | 'paragraph' | 'image' | 'list' | 'quote' | 'code'
  content: string
  order: number
  metadata?: {
    level?: number // For headings (h1, h2, h3)
    imageUrl?: string
    altText?: string
    listType?: 'ordered' | 'unordered'
  }
}

export interface Article {
  id: string
  title: string
  slug: string
  status: 'draft' | 'pending' | 'published'
  categoryId?: string
  projectId?: string
  blocks: ContentBlock[]
  seo: {
    metaTitle: string
    metaDescription: string
    keywords: string[]
  }
  author: string
  createdAt: Date
  updatedAt: Date
  publishedAt?: Date
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  articleCount: number
}

export interface Project {
  id: string
  name: string
  description: string
  articleCount: number
  color: string
}

export interface DashboardStats {
  totalArticles: number
  drafts: number
  published: number
  pending: number
  categories: number
  projects: number
}

export interface Activity {
  id: string
  type: 'created' | 'updated' | 'published'
  articleTitle: string
  author: string
  timestamp: Date
}
