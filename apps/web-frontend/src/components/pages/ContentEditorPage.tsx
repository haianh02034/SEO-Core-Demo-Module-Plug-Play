import { useState } from 'react'
import { motion } from 'framer-motion'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import {
  GripVertical,
  Plus,
  Trash2,
  Image as ImageIcon,
  Type,
  List,
  Quote,
  Code,
  Heading,
} from 'lucide-react'
import { ContentBlock } from '@/types/content'
import { generateId } from '@/utils/helpers'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Card } from '../ui/card'
import { Label } from '../ui/label'
import { CreativeTools } from '../common/CreativeTools'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

const BLOCK_TYPES = [
  { type: 'heading', label: 'Tiêu đề', icon: Heading },
  { type: 'paragraph', label: 'Đoạn văn', icon: Type },
  { type: 'image', label: 'Hình ảnh', icon: ImageIcon },
  { type: 'list', label: 'Danh sách', icon: List },
  { type: 'quote', label: 'Trích dẫn', icon: Quote },
  { type: 'code', label: 'Code', icon: Code },
] as const

interface DraggableBlockProps {
  block: ContentBlock
  index: number
  moveBlock: (dragIndex: number, hoverIndex: number) => void
  updateBlock: (id: string, content: string) => void
  deleteBlock: (id: string) => void
}

function DraggableBlock({
  block,
  index,
  moveBlock,
  updateBlock,
  deleteBlock,
}: DraggableBlockProps) {
  const [{ isDragging }, drag, preview] = useDrag({
    type: 'BLOCK',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  })

  const [, drop] = useDrop({
    accept: 'BLOCK',
    hover: (item: { index: number }) => {
      if (item.index !== index) {
        moveBlock(item.index, index)
        item.index = index
      }
    },
  })

  return (
    <div
      ref={(node) => preview(drop(node))}
      className={`rounded-lg border bg-white p-4 ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start gap-3">
        <button ref={drag} className="mt-2 cursor-move text-gray-400 hover:text-gray-600">
          <GripVertical className="h-5 w-5" />
        </button>
        <div className="flex-1">
          {block.type === 'heading' && (
            <div className="space-y-2">
              <Select
                value={block.metadata?.level?.toString() || '2'}
                onValueChange={(value) => {
                  updateBlock(block.id, block.content)
                }}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">H1</SelectItem>
                  <SelectItem value="2">H2</SelectItem>
                  <SelectItem value="3">H3</SelectItem>
                </SelectContent>
              </Select>
              <Input
                value={block.content}
                onChange={(e) => updateBlock(block.id, e.target.value)}
                placeholder="Nhập tiêu đề..."
                className="text-lg"
              />
            </div>
          )}
          {block.type === 'paragraph' && (
            <Textarea
              value={block.content}
              onChange={(e) => updateBlock(block.id, e.target.value)}
              placeholder="Nhập nội dung đoạn văn..."
              rows={4}
            />
          )}
          {block.type === 'image' && (
            <div className="space-y-2">
              <Input
                value={block.metadata?.imageUrl || ''}
                onChange={(e) => updateBlock(block.id, e.target.value)}
                placeholder="URL hình ảnh..."
              />
              <Input
                value={block.metadata?.altText || ''}
                placeholder="Mô tả hình ảnh (Alt text)..."
              />
            </div>
          )}
          {block.type === 'list' && (
            <div className="space-y-2">
              <Select defaultValue={block.metadata?.listType || 'unordered'}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unordered">Không đánh số</SelectItem>
                  <SelectItem value="ordered">Có đánh số</SelectItem>
                </SelectContent>
              </Select>
              <Textarea
                value={block.content}
                onChange={(e) => updateBlock(block.id, e.target.value)}
                placeholder="Nhập các mục (mỗi dòng một mục)..."
                rows={4}
              />
            </div>
          )}
          {block.type === 'quote' && (
            <Textarea
              value={block.content}
              onChange={(e) => updateBlock(block.id, e.target.value)}
              placeholder="Nhập trích dẫn..."
              rows={3}
            />
          )}
          {block.type === 'code' && (
            <Textarea
              value={block.content}
              onChange={(e) => updateBlock(block.id, e.target.value)}
              placeholder="Nhập code..."
              rows={6}
              className="font-mono text-sm"
            />
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => deleteBlock(block.id)}
          className="text-gray-400 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

interface ContentEditorPageProps {
  initialBlocks?: ContentBlock[]
  onSave?: (blocks: ContentBlock[], metadata: any) => void
}

export function ContentEditorPage({ initialBlocks = [], onSave }: ContentEditorPageProps) {
  const [blocks, setBlocks] = useState<ContentBlock[]>(initialBlocks)
  const [title, setTitle] = useState('')
  const [metaTitle, setMetaTitle] = useState('')
  const [metaDescription, setMetaDescription] = useState('')
  const [keywords, setKeywords] = useState('')

  const addBlock = (type: ContentBlock['type']) => {
    const newBlock: ContentBlock = {
      id: generateId(),
      type,
      content: '',
      order: blocks.length,
      metadata:
        type === 'heading' ? { level: 2 } : type === 'list' ? { listType: 'unordered' } : {},
    }
    setBlocks([...blocks, newBlock])
  }

  const moveBlock = (dragIndex: number, hoverIndex: number) => {
    const dragBlock = blocks[dragIndex]
    const newBlocks = [...blocks]
    newBlocks.splice(dragIndex, 1)
    newBlocks.splice(hoverIndex, 0, dragBlock)
    setBlocks(newBlocks.map((block, index) => ({ ...block, order: index })))
  }

  const updateBlock = (id: string, content: string) => {
    setBlocks(blocks.map((block) => (block.id === id ? { ...block, content } : block)))
  }

  const deleteBlock = (id: string) => {
    setBlocks(blocks.filter((block) => block.id !== id))
  }

  const handleSave = () => {
    if (onSave) {
      onSave(blocks, {
        title,
        seo: {
          metaTitle,
          metaDescription,
          keywords: keywords.split(',').map((k) => k.trim()),
        },
      })
    }
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Creative Tools */}
        <CreativeTools
          onInsertEmoji={(emoji) => {
            const lastBlock = blocks[blocks.length - 1]
            if (lastBlock && lastBlock.type === 'paragraph') {
              updateBlock(lastBlock.id, lastBlock.content + emoji)
            }
          }}
          onApplyTemplate={(template) => {
            addBlock('paragraph')
            const newBlock = blocks[blocks.length]
            setTimeout(() => {
              if (newBlock) {
                updateBlock(newBlock.id, template)
              }
            }, 100)
          }}
        />

        {/* Article Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="space-y-4 p-6">
            <div>
              <Label>Tiêu đề bài viết</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Nhập tiêu đề bài viết..."
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 border-t pt-4">
              <div>
                <Label>Meta Title (SEO)</Label>
                <Input
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="Tiêu đề hiển thị trên Google..."
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Meta Description (SEO)</Label>
                <Textarea
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Mô tả hiển thị trên Google..."
                  rows={3}
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Keywords (cách nhau bởi dấu phẩy)</Label>
                <Input
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="từ khóa 1, từ khóa 2, từ khóa 3..."
                  className="mt-2"
                />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Add Block Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="p-4">
            <p className="mb-3 text-sm text-gray-600">Thêm khối nội dung:</p>
            <div className="flex flex-wrap gap-2">
              {BLOCK_TYPES.map(({ type, label, icon: Icon }, index) => (
                <motion.div
                  key={type}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addBlock(type as ContentBlock['type'])}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    {label}
                  </Button>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Content Blocks */}
        <div className="space-y-4">
          {blocks.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className="p-12 text-center">
                <p className="text-gray-400">
                  Chưa có khối nội dung nào. Thêm khối để bắt đầu viết.
                </p>
              </Card>
            </motion.div>
          ) : (
            blocks.map((block, index) => (
              <motion.div
                key={block.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <DraggableBlock
                  block={block}
                  index={index}
                  moveBlock={moveBlock}
                  updateBlock={updateBlock}
                  deleteBlock={deleteBlock}
                />
              </motion.div>
            ))
          )}
        </div>

        {/* Save Button */}
        <div className="flex flex-col justify-end gap-3 pb-8 sm:flex-row">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full sm:w-auto"
          >
            <Button variant="outline" className="w-full sm:w-auto">
              Lưu nháp
            </Button>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full sm:w-auto"
          >
            <Button onClick={handleSave} className="w-full bg-black hover:bg-gray-800 sm:w-auto">
              Gửi duyệt
            </Button>
          </motion.div>
        </div>
      </div>
    </DndProvider>
  )
}
