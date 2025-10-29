import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, FolderOpen, Plus } from 'lucide-react'
import { useContentStore } from '@/stores/contentStore'
import { Button } from '../ui/button'
import { ScrollArea } from '../ui/scroll-area'
import { CreateCategoryDialog } from '../common/CreateCategoryDialog'
import { CreateProjectDialog } from '../common/CreateProjectDialog'

interface SidebarProps {
  onCreateArticle: () => void
}

export function Sidebar({ onCreateArticle }: SidebarProps) {
  const { categories, projects } = useContentStore();
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);

  return (
    <>
      <div className="w-64 border-r bg-white h-screen flex flex-col">
        <div className="p-6 border-b">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-gray-900"
          >
            SEO Content Hub
          </motion.h1>
          <p className="text-gray-500 text-sm mt-1">Quản lý nội dung chuyên nghiệp</p>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-6">
            {/* Categories Section */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-gray-700">
                  <FolderOpen className="w-4 h-4" />
                  <span>Chủ đề</span>
                </div>
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 w-7 p-0"
                    onClick={() => setCategoryDialogOpen(true)}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </motion.div>
              </div>
              {categories.length === 0 ? (
                <p className="text-sm text-gray-400 pl-6">Chưa có chủ đề nào</p>
              ) : (
                <div className="space-y-1 pl-6">
                  {categories.map((category, index) => (
                    <motion.button
                      key={category.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ x: 4 }}
                      className="w-full text-left text-sm text-gray-600 hover:text-gray-900 py-1"
                    >
                      {category.name} ({category.articleCount})
                    </motion.button>
                  ))}
                </div>
              )}
            </div>

            {/* Projects Section */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-gray-700">
                  <FileText className="w-4 h-4" />
                  <span>Dự án</span>
                </div>
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 w-7 p-0"
                    onClick={() => setProjectDialogOpen(true)}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </motion.div>
              </div>
              {projects.length === 0 ? (
                <p className="text-sm text-gray-400 pl-6">Chưa có dự án nào</p>
              ) : (
                <div className="space-y-1 pl-6">
                  {projects.map((project, index) => (
                    <motion.button
                      key={project.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ x: 4 }}
                      className="w-full text-left text-sm text-gray-600 hover:text-gray-900 py-1"
                    >
                      <span
                        className="inline-block w-2 h-2 rounded-full mr-2"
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

        <div className="p-4 border-t">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button onClick={onCreateArticle} className="w-full bg-black hover:bg-gray-800">
              <Plus className="w-4 h-4 mr-2" />
              Tạo bài viết mới
            </Button>
          </motion.div>
        </div>
      </div>

      <CreateCategoryDialog 
        open={categoryDialogOpen} 
        onClose={() => setCategoryDialogOpen(false)} 
      />
      <CreateProjectDialog 
        open={projectDialogOpen} 
        onClose={() => setProjectDialogOpen(false)} 
      />
    </>
  );
}
