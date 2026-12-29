import { useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  FileText,
  Headphones,
  Image as ImageIcon,
  Network,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { AppContentData, DigitalResourceItem, LibraryCategory } from '../types/app';
import { IllustrationFrame, PendingContentNotice } from './SharedUI';

interface LibraryViewProps {
  content: AppContentData;
  viewedIds: string[];
  onViewResource: (id: string) => void;
  onOpenTeacher: () => void;
}

const CATEGORIES: Array<{
  id: LibraryCategory;
  label: string;
  icon: typeof ImageIcon;
}> = [
  { id: 'images', label: 'Thư viện hình ảnh', icon: ImageIcon },
  { id: 'media', label: 'Âm thanh & Video', icon: Headphones },
  { id: 'worksheets', label: 'Phiếu học tập', icon: FileText },
  { id: 'mindmaps', label: 'Sơ đồ tư duy', icon: Network },
  { id: 'references', label: 'Tài liệu tham khảo', icon: BookOpen },
];

const MINDMAP_BRANCHES = [
  {
    id: 'subject',
    title: 'Nhân vật trữ tình',
    hint: 'Ai đang trực tiếp bộc lộ cảm xúc, tâm trạng trong bài thơ? Hoàn cảnh gợi cảm xúc là gì?',
    color: '#496B45',
  },
  {
    id: 'imagery',
    title: 'Hệ thống hình ảnh',
    hint: 'Liệt kê các hình ảnh thiên nhiên, sinh hoạt, con người xuất hiện trong văn bản SGK kèm dẫn chứng.',
    color: '#795B43',
  },
  {
    id: 'flow',
    title: 'Mạch cảm xúc',
    hint: 'Cảm xúc chuyển biến thế nào từ khoảnh khắc đầu tiên đến những dòng thơ cuối cùng?',
    color: '#9A6F22',
  },
  {
    id: 'message',
    title: 'Thông điệp',
    hint: 'Bài thơ nhắc nhở em điều gì về tình cảm gia đình, người mẹ và những kỷ niệm bình dị?',
    color: '#496B45',
  },
];

export function LibraryView({
  content,
  viewedIds,
  onViewResource,
  onOpenTeacher,
}: LibraryViewProps) {
  const [activeCategory, setActiveCategory] = useState<LibraryCategory>('images');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<DigitalResourceItem | null>(null);
  const [activeBranchId, setActiveBranchId] = useState<string>('subject');

  const filtered = content.resources.filter((item) => {
    if (item.category !== activeCategory) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  });

  const handleOpenItem = (item: DigitalResourceItem) => {
    setPreviewItem(item);
    onViewResource(item.id);
  };

  const activeBranch =
    MINDMAP_BRANCHES.find((b) => b.id === activeBranchId) ?? MINDMAP_BRANCHES[0];

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#795B43]">
            5 danh mục học liệu số · Đã xem {viewedIds.length}/{content.resources.length} mục
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#34352F]">
            Kho học liệu số
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5B53]">
            Hình ảnh minh họa, phiếu đọc hiểu, sơ đồ tư duy và nguồn học liệu phục vụ bài học.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenTeacher}
          className="self-start sm:self-auto shrink-0 whitespace-nowrap rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-4 py-2 text-xs font-semibold text-[#795B43] hover:bg-[#EFE9D8]"
        >
          Thêm / quản lý học liệu
        </button>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          className="flex overflow-x-auto gap-1.5 rounded-2xl border border-[#E3DAC3] bg-[#EFE9D8]/70 p-1.5 warm-scroll"
          role="tablist"
          aria-label="Danh mục học liệu số"
        >
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#FFFDF7] text-[#496B45] shadow-sm'
                    : 'text-[#5C5B53] hover:text-[#34352F]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#795B43]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm học liệu..."
            className="w-full rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] py-2 pl-9 pr-3 text-sm text-[#34352F] placeholder:text-[#9A9585] focus:border-[#496B45] focus:outline-none"
          />
        </div>
      </div>

      {/* Interactive Mind Map showcase when on mindmaps tab */}
      {activeCategory === 'mindmaps' && (
        <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#34352F]">
                Sơ đồ tương tác: 4 trục đọc hiểu thơ trữ tình
              </h2>
              <p className="text-sm text-[#5C5B53]">
                Nhấn vào từng nhánh để xem gợi ý tự học và ghi chép trên vở.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 flex flex-col items-center">
              <div className="rounded-2xl bg-[#496B45] px-6 py-3.5 text-center text-[#FFFDF7]">
                <div className="text-xs opacity-85">Bài 2 · Khúc nhạc tâm hồn</div>
                <div className="text-base font-bold mt-0.5">Gặp lá cơm nếp</div>
              </div>
              <div className="h-6 w-px bg-[#A8B98A]" aria-hidden="true" />
              <div className="grid grid-cols-2 gap-3 w-full">
                {MINDMAP_BRANCHES.map((branch) => {
                  const active = activeBranchId === branch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => setActiveBranchId(branch.id)}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        active
                          ? 'border-[#496B45] bg-[#EEF3E6] text-[#2F4A2C]'
                          : 'border-[#E3DAC3] bg-[#F7F3E8] text-[#34352F] hover:border-[#496B45]'
                      }`}
                    >
                      <div className="text-sm font-bold">{branch.title}</div>
                      <div className="mt-1 text-xs text-[#5C5B53]">Nhấn để xem gợi ý</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#F7F3E8] p-5 sm:p-6">
              <p className="text-xs font-semibold text-[#795B43]">Gợi ý khai thác nhánh</p>
              <h3 className="mt-1 text-lg font-bold text-[#34352F]">{activeBranch.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4B4A42]">{activeBranch.hint}</p>
            </div>
          </div>
        </section>
      )}

      {/* Card Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8CEB3] bg-[#FFFDF7] p-12 text-center">
          <p className="text-sm font-medium text-[#795B43]">
            Không tìm thấy học liệu phù hợp trong danh mục này.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const viewed = viewedIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] transition-all hover:border-[#496B45]"
              >
                <button
                  type="button"
                  onClick={() => handleOpenItem(item)}
                  className="text-left flex flex-col flex-1"
                >
                  <IllustrationFrame
                    src={item.imageUrl}
                    alt={item.title}
                    motif={item.svgMotif ?? 'leaf'}
                    aspectClass="aspect-[4/3]"
                    caption={item.title}
                    className="group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="text-base font-bold text-[#34352F] group-hover:text-[#496B45] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5C5B53] line-clamp-3">
                        {item.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E3DAC3] pt-3 text-xs text-[#795B43]">
                      <span className="truncate">{item.sourceLabel}</span>
                      <span className={`shrink-0 font-semibold ${viewed ? 'text-[#496B45]' : ''}`}>
                        {item.status === 'pending'
                          ? 'Chờ cập nhật'
                          : viewed
                          ? 'Đã xem'
                          : 'Xem'}
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Resource Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#34352F]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] shadow-2xl animate-fade-in">
            <div className="flex items-start justify-between gap-4 border-b border-[#E3DAC3] px-6 py-4">
              <div>
                <p className="text-xs font-medium text-[#795B43]">{previewItem.sourceLabel}</p>
                <h2 className="mt-0.5 text-lg font-bold text-[#34352F]">{previewItem.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Đóng"
                className="rounded-lg p-1.5 text-[#5C5B53] hover:bg-[#F7F3E8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto warm-scroll p-6 space-y-4">
              {previewItem.imageUrl && (
                <IllustrationFrame
                  src={previewItem.imageUrl}
                  alt={previewItem.title}
                  motif={previewItem.svgMotif}
                  aspectClass="aspect-[4/3]"
                  className="rounded-xl border border-[#E3DAC3]"
                />
              )}

              <p className="text-sm leading-relaxed text-[#4B4A42]">{previewItem.description}</p>

              {previewItem.contentBody && (
                <div className="rounded-xl bg-[#F7F3E8] p-5">
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#34352F]">
                    {previewItem.contentBody}
                  </pre>
                </div>
              )}

              {previewItem.status === 'pending' && !previewItem.externalUrl && (
                <PendingContentNotice
                  message="Học liệu đang được giáo viên cập nhật"
                  onOpenTeacher={() => {
                    setPreviewItem(null);
                    onOpenTeacher();
                  }}
                />
              )}

              {previewItem.externalUrl && (
                <a
                  href={previewItem.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#496B45] px-4 py-2.5 text-sm font-semibold text-[#FFFDF7] hover:bg-[#385435]"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Mở đường dẫn học liệu</span>
                </a>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#E3DAC3] px-6 py-3.5">
              {previewItem.contentBody && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8CEB3] px-4 py-2 text-xs font-semibold text-[#34352F] hover:bg-[#F7F3E8]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>In phiếu</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-xl bg-[#496B45] px-5 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#385435]"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
