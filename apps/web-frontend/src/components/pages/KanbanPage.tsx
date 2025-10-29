import { useState } from 'react'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { MoreVertical, Calendar, User } from 'lucide-react'
import { Article } from '@/types/content'
import { useContentStore } from '@/stores/contentStore'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import { formatDate } from '@/utils/helpers'

interface KanbanCardProps {
  article: Article
  onStatusChange: (id: string, status: Article['status']) => void
}

function KanbanCard({ article, onStatusChange }: KanbanCardProps) {
  const [{ isDragging }, drag] = useDrag({
    type: 'ARTICLE',
    item: { id: article.id, status: article.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  })

  return (
    <Card
      ref={drag}
      className={`cursor-move p-4 transition-shadow hover:shadow-md ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <div className="mb-3 flex items-start justify-between">
        <h3 className="flex-1 text-gray-900">{article.title}</h3>
        <button className="text-gray-400 hover:text-gray-600">
          <MoreVertical className="h-4 w-4" />
        </button>
      </div>

      {article.categoryId && (
        <Badge variant="secondary" className="mb-3">
          {article.categoryId}
        </Badge>
      )}

      <div className="space-y-2 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4" />
          <span>{article.author}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          <span>{formatDate(article.updatedAt)}</span>
        </div>
      </div>
    </Card>
  )
}

interface KanbanColumnProps {
  status: Article['status']
  title: string
  articles: Article[]
  onStatusChange: (id: string, status: Article['status']) => void
}

function KanbanColumn({ status, title, articles, onStatusChange }: KanbanColumnProps) {
  const [{ isOver }, drop] = useDrop({
    accept: 'ARTICLE',
    drop: (item: { id: string; status: Article['status'] }) => {
      if (item.status !== status) {
        onStatusChange(item.id, status)
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  })

  return (
    <div ref={drop} className="min-w-[300px] flex-1">
      <div className="rounded-lg bg-gray-50 p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-gray-900">{title}</h2>
          <Badge variant="secondary">{articles.length}</Badge>
        </div>
        <div className={`min-h-[400px] space-y-3 ${isOver ? 'rounded-lg bg-blue-50 p-2' : ''}`}>
          {articles.map((article) => (
            <KanbanCard key={article.id} article={article} onStatusChange={onStatusChange} />
          ))}
          {articles.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              <p>Kéo thả bài viết vào đây</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function KanbanPage() {
  const { articles, updateArticle } = useContentStore()

  const handleStatusChange = (id: string, status: Article['status']) => {
    updateArticle(id, { status })
  }

  const draftArticles = articles.filter((a) => a.status === 'draft')
  const pendingArticles = articles.filter((a) => a.status === 'pending')
  const publishedArticles = articles.filter((a) => a.status === 'published')

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        <KanbanColumn
          status="draft"
          title="Bản nhập"
          articles={draftArticles}
          onStatusChange={handleStatusChange}
        />
        <KanbanColumn
          status="pending"
          title="Chờ duyệt"
          articles={pendingArticles}
          onStatusChange={handleStatusChange}
        />
        <KanbanColumn
          status="published"
          title="Đã xuất bản"
          articles={publishedArticles}
          onStatusChange={handleStatusChange}
        />
      </div>
    </DndProvider>
  )
}
