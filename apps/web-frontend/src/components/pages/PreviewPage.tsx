import { ContentBlock } from '@/types/content'
import { Card } from '../ui/card'

interface PreviewPageProps {
  title?: string
  blocks?: ContentBlock[]
}

export function PreviewPage({ title = 'Tiêu đề bài viết', blocks = [] }: PreviewPageProps) {
  const renderBlock = (block: ContentBlock) => {
    switch (block.type) {
      case 'heading': {
        const level = block.metadata?.level || 2
        const HeadingTag = `h${level}` as keyof JSX.IntrinsicElements
        return (
          <HeadingTag key={block.id} className="mb-3 mt-6 text-gray-900">
            {block.content || 'Tiêu đề'}
          </HeadingTag>
        )
      }
      case 'paragraph':
        return (
          <p key={block.id} className="mb-4 leading-relaxed text-gray-700">
            {block.content || 'Đoạn văn bản...'}
          </p>
        )
      case 'image':
        return (
          <div key={block.id} className="my-6">
            {block.metadata?.imageUrl ? (
              <img
                src={block.metadata.imageUrl}
                alt={block.metadata.altText || 'Image'}
                className="w-full rounded-lg"
              />
            ) : (
              <div className="flex h-64 w-full items-center justify-center rounded-lg bg-gray-100">
                <p className="text-gray-400">Hình ảnh</p>
              </div>
            )}
            {block.metadata?.altText && (
              <p className="mt-2 text-center text-sm text-gray-500">{block.metadata.altText}</p>
            )}
          </div>
        )
      case 'list': {
        const items = block.content.split('\n').filter((item) => item.trim())
        const ListTag = block.metadata?.listType === 'ordered' ? 'ol' : 'ul'
        return (
          <ListTag key={block.id} className="mb-4 ml-6 space-y-2">
            {items.map((item, index) => (
              <li key={index} className="text-gray-700">
                {item}
              </li>
            ))}
          </ListTag>
        )
      }
      case 'quote':
        return (
          <blockquote
            key={block.id}
            className="my-6 border-l-4 border-gray-300 py-2 pl-4 italic text-gray-600"
          >
            {block.content || 'Trích dẫn...'}
          </blockquote>
        )
      case 'code':
        return (
          <pre
            key={block.id}
            className="my-6 overflow-x-auto rounded-lg bg-gray-900 p-4 text-gray-100"
          >
            <code className="text-sm">{block.content || '// Code...'}</code>
          </pre>
        )
      default:
        return null
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Card className="p-8 md:p-12">
        {/* Article Header */}
        <div className="mb-8 border-b pb-8">
          <h1 className="mb-4 text-gray-900">{title}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>Tác giả: Nhân viên SEO</span>
            <span>•</span>
            <span>{new Date().toLocaleDateString('vi-VN')}</span>
          </div>
        </div>

        {/* Article Content */}
        <div className="prose prose-lg max-w-none">
          {blocks.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-400">Chưa có nội dung để xem trước</p>
            </div>
          ) : (
            blocks.map((block) => renderBlock(block))
          )}
        </div>
      </Card>
    </div>
  )
}
