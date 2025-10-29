import { create } from 'zustand'
import { Article, Category, Project, DashboardStats, Activity } from '@/types/content'
import api from '@/lib/api'

interface ContentStore {
  articles: Article[]
  categories: Category[]
  projects: Project[]
  activities: Activity[]
  currentArticle: Article | null

  // Actions
  init: () => Promise<void>
  setArticles: (articles: Article[]) => void
  addArticle: (article: Article) => void
  updateArticle: (id: string, article: Partial<Article>) => void
  deleteArticle: (id: string) => void
  setCurrentArticle: (article: Article | null) => void

  setCategories: (categories: Category[]) => void
  addCategory: (category: Category) => void

  setProjects: (projects: Project[]) => void
  addProject: (project: Project) => void

  getDashboardStats: () => DashboardStats
}

const contentApi = {
  async getArticles() {
    const response = await api.get('/content/articles')
    return response.data
  },

  async getCategories() {
    const response = await api.get('/content/categories')
    return response.data
  },

  async getProjects() {
    const response = await api.get('/content/projects')
    return response.data
  },

  async getActivities() {
    const response = await api.get('/content/activities')
    return response.data
  },

  async getStats() {
    const response = await api.get('/content/stats')
    return response.data
  }
}

export const useContentStore = create<ContentStore>((set, get) => ({
  articles: [],
  categories: [],
  projects: [],
  activities: [],
  currentArticle: null,

  setArticles: (articles) => set({ articles }),

  // Fetch all data on store initialization
  init: async () => {
    try {
      const promises = [
        contentApi.getArticles().catch(err => { console.warn('Failed to fetch articles:', err); return []; }),
        contentApi.getCategories().catch(err => { console.warn('Failed to fetch categories:', err); return []; }),
        contentApi.getProjects().catch(err => { console.warn('Failed to fetch projects:', err); return []; }),
        contentApi.getActivities().catch(err => { console.warn('Failed to fetch activities:', err); return []; })
      ];

      const [articles, categories, projects, activities] = await Promise.all(promises);

      set({
        articles,
        categories,
        projects,
        activities
      })
    } catch (error) {
      console.error('Failed to initialize content store:', error)
    }
  },

  addArticle: (article) =>
    set((state) => ({
      articles: [...state.articles, article],
      activities: [
        {
          id: Date.now().toString(),
          type: 'created',
          articleTitle: article.title,
          author: article.author,
          timestamp: new Date(),
        },
        ...state.activities,
      ],
    })),

  updateArticle: (id, updatedArticle) =>
    set((state) => ({
      articles: state.articles.map((article) =>
        article.id === id ? { ...article, ...updatedArticle, updatedAt: new Date() } : article
      ),
      activities: [
        {
          id: Date.now().toString(),
          type: 'updated',
          articleTitle: state.articles.find((a) => a.id === id)?.title || '',
          author: updatedArticle.author || '',
          timestamp: new Date(),
        },
        ...state.activities,
      ],
    })),

  deleteArticle: (id) =>
    set((state) => ({
      articles: state.articles.filter((article) => article.id !== id),
    })),

  setCurrentArticle: (article) => set({ currentArticle: article }),

  setCategories: (categories) => set({ categories }),
  addCategory: (category) => set((state) => ({ categories: [...state.categories, category] })),

  setProjects: (projects) => set({ projects }),
  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),

  getDashboardStats: () => {
    const state = get()
    return {
      totalArticles: state.articles.length,
      drafts: state.articles.filter((a) => a.status === 'draft').length,
      published: state.articles.filter((a) => a.status === 'published').length,
      pending: state.articles.filter((a) => a.status === 'pending').length,
      categories: state.categories.length,
      projects: state.projects.length,
    }
  },
}))
