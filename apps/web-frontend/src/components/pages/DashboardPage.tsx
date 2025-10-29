// components/pages/DashboardPage.tsx
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from 'framer-motion'

import { BadgePlus, ClipboardEdit, KanbanSquare, MonitorPlay, LayoutGrid } from "lucide-react";

import { KanbanPage } from "./KanbanPage";
import { ContentEditorPage } from "./ContentEditorPage";
import { PreviewPage } from "./PreviewPage";

import { useContentStore } from "../../stores/contentStore";
import { generateId, slugify } from "../../utils/helpers";
import type { Article, ContentBlock } from "../../types/content";

type TabKey = "dashboard" | "kanban" | "editor" | "preview";

type DashboardPageProps = {
  /** Cho phép Sidebar/MobileNav “nhảy” thẳng vào Editor */
  startOnEditor?: boolean;
};

export function DashboardPage({ startOnEditor = false }: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState<TabKey>(startOnEditor ? "editor" : "dashboard");
  const [editorBlocks, setEditorBlocks] = useState<ContentBlock[]>([]);
  const [previewData, setPreviewData] = useState<{ title: string; blocks: ContentBlock[] }>({
    title: "",
    blocks: [],
  });

  const { addArticle } = useContentStore();

  const tabs: { key: TabKey; label: string; icon: React.ElementType }[] = useMemo(
    () => [
      { key: "dashboard", label: "Tổng quan", icon: LayoutGrid },
      { key: "kanban", label: "Kanban", icon: KanbanSquare },
      { key: "editor", label: "Biên tập", icon: ClipboardEdit },
      { key: "preview", label: "Xem trước", icon: MonitorPlay },
    ],
    []
  );

  const handleCreateArticle = () => {
    setActiveTab("editor");
    setEditorBlocks([]);
  };

  const handleSaveArticle = (blocks: ContentBlock[], metadata: any) => {
    const newArticle: Article = {
      id: generateId(),
      title: metadata?.title || "Bài viết chưa có tiêu đề",
      slug: slugify(metadata?.title || "untitled"),
      status: "pending",
      blocks,
      seo: metadata?.seo,
      author: "Nhân viên SEO",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    addArticle(newArticle);
    setPreviewData({ title: metadata?.title || "", blocks });
    setActiveTab("preview");
  };

  // Variants animation dùng chung
  const pageVariants = {
    initial: { opacity: 0, y: 24, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -16, filter: "blur(4px)" },
    transition: { duration: 0.28, ease: "easeOut" },
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header nhỏ + Tabs */}
      <div className="border-b bg-white/60 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-500">SEO Workspace</span>
            <span className="text-gray-300">/</span>
            <span className="font-semibold">Dashboard</span>
          </div>

          <button
            onClick={handleCreateArticle}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md"
          >
            <BadgePlus className="size-4" />
            Tạo bài viết
          </button>
        </div>

        {/* Tabs */}
        <div className="mx-auto max-w-7xl px-4 pb-3">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={[
                    "group inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-all",
                    active
                      ? "bg-gray-900 text-white shadow"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                  ].join(" ")}
                >
                  <Icon className="size-4" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Nội dung có animation giữa các tab */}
      <div className="mx-auto w-full max-w-7xl flex-1 overflow-y-auto px-4 py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={pageVariants.transition}
            variants={{
              initial: pageVariants.initial,
              animate: pageVariants.animate,
              exit: pageVariants.exit,
            }}
            className="min-h-[60vh]"
          >
            {activeTab === "dashboard" && (
              <DashboardOverview onCreateArticle={handleCreateArticle} />
            )}

            {activeTab === "kanban" && <KanbanPage />}

            {activeTab === "editor" && (
              <ContentEditorPage
                initialBlocks={editorBlocks}
                onSave={handleSaveArticle}
              />
            )}

            {activeTab === "preview" && (
              <PreviewPage title={previewData.title} blocks={previewData.blocks} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Section Tổng quan gọn nhẹ + hiệu ứng */
function DashboardOverview({ onCreateArticle }: { onCreateArticle: () => void }) {
  const { articles } = useContentStore();

  const stats = useMemo(() => {
    const total = articles.length;
    const pending = articles.filter((a) => a.status === "pending").length;
    const published = articles.filter((a) => a.status === "published").length;
    const drafts = articles.filter((a) => a.status === "draft").length;
    return [
      { label: "Tổng bài", value: total },
      { label: "Chờ duyệt", value: pending },
      { label: "Đã xuất bản", value: published },
      { label: "Bản nháp", value: drafts },
    ];
  }, [articles]);

  const card = {
    initial: { opacity: 0, y: 16, scale: 0.98 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, margin: "-10% 0px -10% 0px" },
    transition: { duration: 0.35, ease: "easeOut" },
  };

  return (
    <div className="space-y-6">
      {/* Cards thống kê */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            {...card}
            transition={{ ...card.transition, delay: i * 0.04 }}
            className="rounded-2xl border bg-white p-5 shadow-sm"
          >
            <div className="text-sm text-gray-500">{s.label}</div>
            <div className="mt-2 text-3xl font-bold">{s.value}</div>
            <div className="mt-3 h-1.5 w-full rounded bg-gray-100">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${Math.min(100, (Number(s.value) || 0) * 10)}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="h-1.5 rounded bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600"
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Danh sách nhanh + CTA */}
      <motion.div
        {...card}
        className="rounded-2xl border bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Hoạt động gần đây</h3>
            <p className="text-sm text-gray-500">Theo dõi bài viết mới tạo/cập nhật</p>
          </div>
          <button
            onClick={onCreateArticle}
            className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-3 py-2 text-sm font-semibold text-white hover:bg-black"
          >
            <ClipboardEdit className="size-4" />
            Viết bài mới
          </button>
        </div>

        <div className="mt-4 divide-y">
          {articles.slice(0, 8).map((a) => (
            <div key={a.id} className="flex items-center justify-between py-3">
              <div className="min-w-0">
                <div className="truncate font-medium">{a.title}</div>
                <div className="text-xs text-gray-500">
                  {a.slug} • {a.status} • {new Date(a.updatedAt).toLocaleString()}
                </div>
              </div>
              <span
                className={[
                  "rounded-full px-2 py-1 text-xs font-medium",
                  a.status === "published"
                    ? "bg-emerald-100 text-emerald-700"
                    : a.status === "pending"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-gray-100 text-gray-700",
                ].join(" ")}
              >
                {a.status}
              </span>
            </div>
          ))}
          {articles.length === 0 && (
            <div className="py-6 text-center text-sm text-gray-500">
              Chưa có bài nào. Hãy bắt đầu bằng nút <span className="font-medium">“Viết bài mới”</span>.
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
