import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, FileText, FolderOpen, Plus } from 'lucide-react'
import { Button } from '../ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet'
import { ScrollArea } from '../ui/scroll-area'
import { useContentStore } from '@/stores/contentStore'
import { CreateCategoryDialog } from './CreateCategoryDialog'
import { CreateProjectDialog } from './CreateProjectDialog'

interface MobileNavProps {
  onCreateArticle: () => void
}

export function MobileNav({ onCreateArticle }: MobileNavProps) {
  const [open, setOpen] = useState(false)
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false)
  const [projectDialogOpen, setProjectDialogOpen] = useState(false)
  const { categories, projects } = useContentStore()

  const handleCreateArticle = () => {
    setOpen(false)
    onCreateArticle()
  }

  return (
    <>
      {/* Mobile Menu Button */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-50 rounded-lg border bg-white p-2 shadow-md lg:hidden"
      >
        <Menu className="h-6 w-6" />
      </motion.button>

      {/* Mobile Drawer */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <SheetHeader className="border-b p-6">
            <SheetTitle>SEO Content Hub</SheetTitle>
            <p className="text-sm text-gray-500">Quản lý nội dung chuyên nghiệp</p>
          </SheetHeader>

          <ScrollArea className="h-[calc(100vh-180px)] p-4">
            <div className="space-y-6">
              {/* Categories Section */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-700">
                    <FolderOpen className="h-4 w-4" />
                    <span>Chủ đề</span>
                  </div>
                  <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={() => {
                        setOpen(false)
                        setCategoryDialogOpen(true)
                      }}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </motion.div>
                </div>
                {categories.length === 0 ? (
                  <p className="pl-6 text-sm text-gray-400">Chưa có chủ đề nào</p>
                ) : (
                  <div className="space-y-1 pl-6">
                    {categories.map((category) => (
                      <motion.button
                        key={category.id}
                        whileTap={{ scale: 0.98 }}
                        className="w-full py-2 text-left text-sm text-gray-600 hover:text-gray-900"
                      >
                        {category.name} ({category.articleCount})
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>

              {/* Projects Section */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-700">
                    <FileText className="h-4 w-4" />
                    <span>Dự án</span>
                  </div>
                  <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={() => {
                        setOpen(false)
                        setProjectDialogOpen(true)
                      }}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </motion.div>
                </div>
                {projects.length === 0 ? (
                  <p className="pl-6 text-sm text-gray-400">Chưa có dự án nào</p>
                ) : (
                  <div className="space-y-1 pl-6">
                    {projects.map((project) => (
                      <motion.button
                        key={project.id}
                        whileTap={{ scale: 0.98 }}
                        className="w-full py-2 text-left text-sm text-gray-600 hover:text-gray-900"
                      >
                        <span
                          className="mr-2 inline-block h-2 w-2 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        {project.name} ({project.articleCount})
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>

          <div className="absolute bottom-0 left-0 right-0 border-t bg-white p-4">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button onClick={handleCreateArticle} className="w-full bg-black hover:bg-gray-800">
                <Plus className="mr-2 h-4 w-4" />
                Tạo bài viết mới
              </Button>
            </motion.div>
          </div>
        </SheetContent>
      </Sheet>

      <CreateCategoryDialog
        open={categoryDialogOpen}
        onClose={() => setCategoryDialogOpen(false)}
      />
      <CreateProjectDialog open={projectDialogOpen} onClose={() => setProjectDialogOpen(false)} />
    </>
  )
}
