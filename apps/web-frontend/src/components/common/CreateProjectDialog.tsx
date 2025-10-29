import { useState } from 'react'
import { motion } from 'framer-motion'
import { Briefcase, Palette } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Button } from '../ui/button'
import { Label } from '../ui/label'
import { useContentStore } from '@/stores/contentStore'
import { generateId } from '@/utils/helpers'
import { Project } from '@/types/content'

interface CreateProjectDialogProps {
  open: boolean
  onClose: () => void
}

const COLORS = [
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // yellow
  '#EF4444', // red
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#F97316', // orange
]

export function CreateProjectDialog({ open, onClose }: CreateProjectDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedColor, setSelectedColor] = useState(COLORS[0])
  const { addProject } = useContentStore()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) return

    const newProject: Project = {
      id: generateId(),
      name: name.trim(),
      description: description.trim(),
      articleCount: 0,
      color: selectedColor,
    }

    addProject(newProject)
    setName('')
    setDescription('')
    setSelectedColor(COLORS[0])
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Tạo dự án mới
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <Label htmlFor="projectName">Tên dự án *</Label>
            <Input
              id="projectName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Chiến dịch Q1 2025..."
              className="mt-2"
              required
            />
          </div>

          <div>
            <Label htmlFor="projectDesc">Mô tả</Label>
            <Textarea
              id="projectDesc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả mục tiêu và phạm vi dự án..."
              rows={3}
              className="mt-2"
            />
          </div>

          <div>
            <Label className="mb-3 flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Chọn màu
            </Label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((color) => (
                <motion.button
                  key={color}
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedColor(color)}
                  className={`h-10 w-10 rounded-full transition-all ${
                    selectedColor === color ? 'ring-2 ring-gray-900 ring-offset-2' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button type="submit" className="bg-black hover:bg-gray-800">
                Tạo dự án
              </Button>
            </motion.div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
