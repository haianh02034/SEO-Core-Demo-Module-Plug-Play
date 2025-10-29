import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { MobileNav } from '../common/MobileNav';
import { MainLayout } from './MainLayout';
import { DashboardPage } from '../pages/DashboardPage';
import { KanbanPage } from '../pages/KanbanPage';
import { ContentEditorPage } from '../pages/ContentEditorPage';
import { PreviewPage } from '../pages/PreviewPage';
import { useContentStore } from '@/stores/contentStore';
import { generateId, slugify } from '@/utils/helpers';
import { Article, ContentBlock } from '@/types/content';

export function DashboardLayout() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [editorBlocks, setEditorBlocks] = useState<ContentBlock[]>([]);
  const [previewData, setPreviewData] = useState<{ title: string; blocks: ContentBlock[] }>({
    title: '',
    blocks: [],
  });

  const { addArticle } = useContentStore();

  const handleCreateArticle = () => {
    setActiveTab('editor');
    setEditorBlocks([]);
  };

  const handleSaveArticle = (blocks: ContentBlock[], metadata: any) => {
    const newArticle: Article = {
      id: generateId(),
      title: metadata.title || 'Bài viết chưa có tiêu đề',
      slug: slugify(metadata.title || 'untitled'),
      status: 'pending',
      blocks,
      seo: metadata.seo,
      author: 'Nhân viên SEO',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    addArticle(newArticle);
    setPreviewData({ title: metadata.title, blocks });
    setActiveTab('preview');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'kanban':
        return <KanbanPage />;
      case 'editor':
        return <ContentEditorPage initialBlocks={editorBlocks} onSave={handleSaveArticle} />;
      case 'preview':
        return <PreviewPage title={previewData.title} blocks={previewData.blocks} />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar onCreateArticle={handleCreateArticle} />
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden">
        <MobileNav onCreateArticle={handleCreateArticle} />
      </div>

      <MainLayout activeTab={activeTab} onTabChange={setActiveTab}>
        {renderContent()}
      </MainLayout>
    </div>
  );
}