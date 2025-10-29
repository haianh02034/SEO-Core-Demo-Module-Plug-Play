import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Smile, Palette, Lightbulb, Wand2 } from 'lucide-react'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'

const EMOJIS = [
  '😊',
  '🎉',
  '💡',
  '⚡',
  '🚀',
  '❤️',
  '👍',
  '✨',
  '🌟',
  '🔥',
  '💪',
  '🎯',
  '📈',
  '💰',
  '🏆',
  '🎨',
  '📱',
  '💻',
  '🌈',
  '⭐',
]

const AI_SUGGESTIONS = [
  'Thêm số liệu thống kê để tăng độ tin cậy',
  'Sử dụng bullet points để dễ đọc hơn',
  'Thêm call-to-action ở cuối bài',
  'Chèn hình ảnh minh họa',
  'Thêm câu hỏi để tương tác với độc giả',
]

const TEMPLATES = [
  {
    name: 'Intro hấp dẫn',
    content: 'Bạn có bao giờ tự hỏi [vấn đề]? Trong bài viết này, chúng ta sẽ khám phá...',
  },
  {
    name: 'Số liệu thống kê',
    content: 'Theo nghiên cứu của [nguồn], [số liệu]% người dùng...',
  },
  {
    name: 'Call to Action',
    content: 'Hãy bắt đầu ngay hôm nay! Đừng bỏ lỡ cơ hội...',
  },
  {
    name: 'Câu hỏi thảo luận',
    content: 'Bạn nghĩ sao về [chủ đề]? Hãy chia sẻ ý kiến của bạn trong phần bình luận!',
  },
]

interface CreativeToolsProps {
  onInsertEmoji?: (emoji: string) => void
  onApplyTemplate?: (template: string) => void
}

export function CreativeTools({ onInsertEmoji, onApplyTemplate }: CreativeToolsProps) {
  const [showSuggestions, setShowSuggestions] = useState(false)

  return (
    <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-purple-600" />
        <h3 className="text-gray-900">Công cụ sáng tạo</h3>
      </div>

      <div className="flex flex-wrap gap-2">
        {/* Emoji Picker */}
        <Popover>
          <PopoverTrigger asChild>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button variant="outline" size="sm">
                <Smile className="mr-2 h-4 w-4" />
                Emoji
              </Button>
            </motion.div>
          </PopoverTrigger>
          <PopoverContent className="w-64">
            <div className="grid grid-cols-5 gap-2">
              {EMOJIS.map((emoji, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onInsertEmoji?.(emoji)}
                  className="rounded p-1 text-2xl hover:bg-gray-100"
                >
                  {emoji}
                </motion.button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Templates */}
        <Popover>
          <PopoverTrigger asChild>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button variant="outline" size="sm">
                <Palette className="mr-2 h-4 w-4" />
                Mẫu
              </Button>
            </motion.div>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-2">
              <p className="mb-3 text-sm text-gray-600">Chọn mẫu câu phổ biến:</p>
              {TEMPLATES.map((template, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.02, x: 4 }}
                  onClick={() => onApplyTemplate?.(template.content)}
                  className="w-full rounded-lg bg-gray-50 p-3 text-left transition-colors hover:bg-gray-100"
                >
                  <p className="text-sm text-gray-900">{template.name}</p>
                  <p className="mt-1 text-xs text-gray-500">{template.content.slice(0, 50)}...</p>
                </motion.button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* AI Suggestions */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button variant="outline" size="sm" onClick={() => setShowSuggestions(!showSuggestions)}>
            <Lightbulb className="mr-2 h-4 w-4" />
            Gợi ý AI
          </Button>
        </motion.div>

        {/* Creative Mode Toggle */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            variant="outline"
            size="sm"
            className="border-0 bg-gradient-to-r from-purple-500 to-blue-500 text-white"
          >
            <Wand2 className="mr-2 h-4 w-4" />
            Chế độ sáng tạo
          </Button>
        </motion.div>
      </div>

      {/* AI Suggestions Panel */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 space-y-2"
          >
            <p className="text-sm text-gray-600">💡 Gợi ý cho bài viết của bạn:</p>
            {AI_SUGGESTIONS.map((suggestion, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-2 rounded border border-purple-100 bg-white p-2"
              >
                <span className="text-purple-600">•</span>
                <p className="text-sm text-gray-700">{suggestion}</p>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  )
}
