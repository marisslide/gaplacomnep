import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AppContentData,
  DigitalResourceItem,
  LibraryCategory,
  QuestionItem,
  StudentProgressState,
} from '../types/app';
import { downloadJsonFile } from '../utils/storage';

interface TeacherViewProps {
  content: AppContentData;
  student: StudentProgressState;
  onUpdateContent: (next: AppContentData) => void;
  onSaveTeacherReview: (questionId: string, score: number | null, comment: string) => void;
  onResetAllContent: () => void;
}

type TeacherTab = 'settings' | 'text' | 'imagery' | 'library' | 'questions' | 'grading';

export function TeacherView({
  content,
  student,
  onUpdateContent,
  onSaveTeacherReview,
  onResetAllContent,
}: TeacherViewProps) {
  const [tab, setTab] = useState<TeacherTab>('text');
  const [toast, setToast] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New resource draft
  const [newResTitle, setNewResTitle] = useState('');
  const [newResCategory, setNewResCategory] = useState<LibraryCategory>('references');
  const [newResDesc, setNewResDesc] = useState('');
  const [newResUrl, setNewResUrl] = useState('');

  // New question draft
  const [newQKind, setNewQKind] = useState<'mcq' | 'truefalse' | 'open'>('mcq');
  const [newQPrompt, setNewQPrompt] = useState('');
  const [newQExcerpt, setNewQExcerpt] = useState('');
  const [newQOpts, setNewQOpts] = useState(['', '', '', '']);
  const [newQCorrectIdx, setNewQCorrectIdx] = useState(0);
  const [newQCorrectBool, setNewQCorrectBool] = useState(true);
  const [newQExplain, setNewQExplain] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppContentData;
        if (parsed.lesson && parsed.questions && parsed.resources) {
          onUpdateContent(parsed);
          notify('Đã nhập dữ liệu học liệu thành công.');
        } else {
          notify('Tệp JSON không đúng định dạng cấu trúc bài học.');
        }
      } catch {
        notify('Không thể đọc tệp JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResTitle.trim()) return;
    const item: DigitalResourceItem = {
      id: `res-${Date.now()}`,
      category: newResCategory,
      title: newResTitle.trim(),
      description: newResDesc.trim() || 'Học liệu do giáo viên bổ sung.',
      sourceLabel: 'Học liệu giáo viên bổ sung',
      externalUrl: newResUrl.trim() || undefined,
      svgMotif:
        newResCategory === 'images'
          ? 'leaf'
          : newResCategory === 'media'
          ? 'audio'
          : newResCategory === 'worksheets'
          ? 'sheet'
          : newResCategory === 'mindmaps'
          ? 'mindmap'
          : 'book',
      status: 'verified',
    };
    onUpdateContent({ ...content, resources: [item, ...content.resources] });
    setNewResTitle('');
    setNewResDesc('');
    setNewResUrl('');
    notify('Đã thêm học liệu mới vào kho.');
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQPrompt.trim()) return;
    const item: QuestionItem = {
      id: `q-custom-${Date.now()}`,
      kind: newQKind,
      scope: 'text',
      difficulty: 'Thông hiểu',
      prompt: newQPrompt.trim(),
      excerpt: newQExcerpt.trim() || undefined,
      options: newQKind === 'mcq' ? newQOpts.map((o, i) => o.trim() || `Phương án ${i + 1}`) : undefined,
      correctIndex: newQKind === 'mcq' ? newQCorrectIdx : undefined,
      correctBool: newQKind === 'truefalse' ? newQCorrectBool : undefined,
      rubricCriteria:
        newQKind === 'open'
          ? [
              'Hiểu đúng yêu cầu câu hỏi',
              'Có dẫn chứng xác thực từ văn bản',
              'Diễn đạt mạch lạc, cảm xúc chân thật',
            ]
          : undefined,
      explanation: newQExplain.trim() || 'Câu hỏi do giáo viên biên soạn và xác nhận.',
      status: 'verified',
    };
    onUpdateContent({ ...content, questions: [...content.questions, item] });
    setNewQPrompt('');
    setNewQExcerpt('');
    setNewQOpts(['', '', '', '']);
    setNewQExplain('');
    notify('Đã thêm câu hỏi mới vào ngân hàng đề.');
  };

  const openQuestions = content.questions.filter((q) => q.kind === 'open');

  return (
    <div className="space-y-7 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#795B43]">
            Quản lý ngữ liệu, học liệu số và đánh giá
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#34352F]">
            Chế độ giáo viên
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5B53]">
            Bổ sung văn bản gốc, dẫn chứng xác thực, câu hỏi đọc hiểu và nhận xét bài làm học sinh. Mọi thay đổi được lưu tự động trên thiết bị.
          </p>
        </div>

        {toast && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#496B45] px-4 py-2 text-xs font-semibold text-[#FFFDF7]">
            <CheckCircle2 className="h-4 w-4" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-1.5 rounded-2xl border border-[#E3DAC3] bg-[#EFE9D8]/70 p-1.5 warm-scroll">
        {(
          [
            { id: 'text', label: 'Văn bản & Tác giả' },
            { id: 'imagery', label: 'Hình ảnh & Cảm xúc' },
            { id: 'library', label: 'Kho học liệu' },
            { id: 'questions', label: 'Ngân hàng câu hỏi' },
            { id: 'grading', label: 'Chấm câu hỏi mở' },
            { id: 'settings', label: 'Cài đặt & Sao lưu' },
          ] as Array<{ id: TeacherTab; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
              tab === t.id
                ? 'bg-[#FFFDF7] text-[#496B45] shadow-sm'
                : 'text-[#5C5B53] hover:text-[#34352F]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: Text & Author */}
      {tab === 'text' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#34352F]">Toàn văn tác phẩm (từ SGK xác thực)</h2>
            <div>
              <label className="block text-xs font-semibold text-[#795B43]">
                Nguồn trích dẫn
              </label>
              <input
                type="text"
                value={content.lesson.poemSourceNote}
                onChange={(e) =>
                  onUpdateContent({
                    ...content,
                    lesson: { ...content.lesson, poemSourceNote: e.target.value },
                  })
                }
                placeholder="Ví dụ: SGK Ngữ văn 7, Tập 1, Kết nối tri thức với cuộc sống..."
                className="mt-1 w-full rounded-xl border border-[#D8CEB3] px-3.5 py-2 text-sm focus:border-[#496B45] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#795B43]">
                Nội dung bài thơ
              </label>
              <textarea
                rows={8}
                value={content.lesson.poemFullText}
                onChange={(e) =>
                  onUpdateContent({
                    ...content,
                    lesson: {
                      ...content.lesson,
                      poemFullText: e.target.value,
                      poemStatus: e.target.value.trim() ? 'verified' : 'pending',
                    },
                  })
                }
                placeholder="Dán nguyên văn bài thơ đã được xác nhận từ sách giáo khoa..."
                className="mt-1 w-full rounded-xl border border-[#D8CEB3] p-3.5 font-literary text-sm leading-relaxed focus:border-[#496B45] focus:outline-none"
              />
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#34352F]">Thông tin tác giả {content.author.name}</h2>
              <div>
                <label className="block text-xs font-semibold text-[#795B43]">Thông tin khái quát</label>
                <textarea
                  rows={3}
                  value={content.author.overview}
                  onChange={(e) =>
                    onUpdateContent({
                      ...content,
                      author: { ...content.author, overview: e.target.value, status: 'verified' },
                    })
                  }
                  placeholder="Nhập thông tin tác giả đã kiểm chứng..."
                  className="mt-1 w-full rounded-xl border border-[#D8CEB3] p-3 text-sm focus:border-[#496B45] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#795B43]">Phong cách sáng tác</label>
                <textarea
                  rows={3}
                  value={content.author.styleHighlights}
                  onChange={(e) =>
                    onUpdateContent({
                      ...content,
                      author: {
                        ...content.author,
                        styleHighlights: e.target.value,
                        status: 'verified',
                      },
                    })
                  }
                  placeholder="Nhập nét nổi bật trong phong cách sáng tác..."
                  className="mt-1 w-full rounded-xl border border-[#D8CEB3] p-3 text-sm focus:border-[#496B45] focus:outline-none"
                />
              </div>
            </section>

            <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#34352F]">Tri thức văn bản</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#795B43]">Thể thơ</label>
                  <input
                    type="text"
                    value={content.textInfo.poeticForm}
                    onChange={(e) =>
                      onUpdateContent({
                        ...content,
                        textInfo: { ...content.textInfo, poeticForm: e.target.value },
                      })
                    }
                    placeholder="Chưa cập nhật"
                    className="mt-1 w-full rounded-xl border border-[#D8CEB3] px-3 py-2 text-sm focus:border-[#496B45] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#795B43]">Phương thức biểu đạt</label>
                  <input
                    type="text"
                    value={content.textInfo.expressiveMode}
                    onChange={(e) =>
                      onUpdateContent({
                        ...content,
                        textInfo: { ...content.textInfo, expressiveMode: e.target.value },
                      })
                    }
                    placeholder="Chưa cập nhật"
                    className="mt-1 w-full rounded-xl border border-[#D8CEB3] px-3 py-2 text-sm focus:border-[#496B45] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#795B43]">Hoàn cảnh sáng tác</label>
                <input
                  type="text"
                  value={content.textInfo.compositionContext}
                  onChange={(e) =>
                    onUpdateContent({
                      ...content,
                      textInfo: { ...content.textInfo, compositionContext: e.target.value },
                    })
                  }
                  placeholder="Nhập hoàn cảnh sáng tác đã xác nhận..."
                  className="mt-1 w-full rounded-xl border border-[#D8CEB3] px-3 py-2 text-sm focus:border-[#496B45] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#795B43]">Nội dung khái quát</label>
                <textarea
                  rows={2}
                  value={content.textInfo.generalContent}
                  onChange={(e) =>
                    onUpdateContent({
                      ...content,
                      textInfo: { ...content.textInfo, generalContent: e.target.value },
                    })
                  }
                  placeholder="Tóm tắt nội dung chính..."
                  className="mt-1 w-full rounded-xl border border-[#D8CEB3] p-3 text-sm focus:border-[#496B45] focus:outline-none"
                />
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB: Imagery & Emotions */}
      {tab === 'imagery' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#34352F]">Ngữ liệu các thẻ hình ảnh</h2>
            {content.imageryCards.map((card, i) => (
              <div
                key={card.id}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-[#E3DAC3] pt-4 first:border-t-0 first:pt-0"
              >
                <div className="font-bold text-sm text-[#34352F] md:pt-2">{card.title}</div>
                <textarea
                  rows={2}
                  value={card.excerpt}
                  onChange={(e) => {
                    const next = [...content.imageryCards];
                    next[i] = { ...card, excerpt: e.target.value };
                    onUpdateContent({ ...content, imageryCards: next });
                  }}
                  placeholder="Câu thơ/chi tiết minh họa từ SGK..."
                  className="rounded-xl border border-[#D8CEB3] p-2.5 text-xs focus:border-[#496B45] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={card.significance}
                  onChange={(e) => {
                    const next = [...content.imageryCards];
                    next[i] = { ...card, significance: e.target.value };
                    onUpdateContent({ ...content, imageryCards: next });
                  }}
                  placeholder="Ý nghĩa gợi ra..."
                  className="rounded-xl border border-[#D8CEB3] p-2.5 text-xs focus:border-[#496B45] focus:outline-none"
                />
              </div>
            ))}
          </section>

          <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#34352F]">Ngữ liệu sơ đồ cảm xúc</h2>
            {content.emotionNodes.map((node, i) => (
              <div
                key={node.id}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-[#E3DAC3] pt-4 first:border-t-0 first:pt-0"
              >
                <div className="font-bold text-sm text-[#34352F] md:pt-2">
                  0{node.order}. {node.label}
                </div>
                <textarea
                  rows={2}
                  value={node.excerpt}
                  onChange={(e) => {
                    const next = [...content.emotionNodes];
                    next[i] = { ...node, excerpt: e.target.value };
                    onUpdateContent({ ...content, emotionNodes: next });
                  }}
                  placeholder="Trích dẫn văn bản..."
                  className="rounded-xl border border-[#D8CEB3] p-2.5 text-xs focus:border-[#496B45] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={node.explanation}
                  onChange={(e) => {
                    const next = [...content.emotionNodes];
                    next[i] = { ...node, explanation: e.target.value };
                    onUpdateContent({ ...content, emotionNodes: next });
                  }}
                  placeholder="Giải thích ngắn..."
                  className="rounded-xl border border-[#D8CEB3] p-2.5 text-xs focus:border-[#496B45] focus:outline-none"
                />
              </div>
            ))}
          </section>
        </div>
      )}

      {/* TAB: Digital Library */}
      {tab === 'library' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddResource}
            className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-[#34352F]">Thêm học liệu số mới</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={newResTitle}
                onChange={(e) => setNewResTitle(e.target.value)}
                placeholder="Tiêu đề học liệu *"
                className="rounded-xl border border-[#D8CEB3] px-3.5 py-2 text-sm focus:border-[#496B45] focus:outline-none"
              />
              <select
                value={newResCategory}
                onChange={(e) => setNewResCategory(e.target.value as LibraryCategory)}
                className="rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-3.5 py-2 text-sm focus:border-[#496B45] focus:outline-none"
              >
                <option value="images">Thư viện hình ảnh</option>
                <option value="media">Âm thanh & Video</option>
                <option value="worksheets">Phiếu học tập</option>
                <option value="mindmaps">Sơ đồ tư duy</option>
                <option value="references">Tài liệu tham khảo</option>
              </select>
            </div>
            <input
              type="text"
              value={newResUrl}
              onChange={(e) => setNewResUrl(e.target.value)}
              placeholder="Đường dẫn liên kết (nếu có)"
              className="w-full rounded-xl border border-[#D8CEB3] px-3.5 py-2 text-sm focus:border-[#496B45] focus:outline-none"
            />
            <textarea
              rows={2}
              value={newResDesc}
              onChange={(e) => setNewResDesc(e.target.value)}
              placeholder="Mô tả ngắn gọn và nguồn trích dẫn..."
              className="w-full rounded-xl border border-[#D8CEB3] p-3 text-sm focus:border-[#496B45] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#496B45] px-5 py-2.5 text-sm font-semibold text-[#FFFDF7] hover:bg-[#385435]"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm học liệu</span>
            </button>
          </form>

          <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6">
            <h2 className="text-lg font-bold text-[#34352F] mb-4">
              Danh sách học liệu ({content.resources.length})
            </h2>
            <div className="divide-y divide-[#E3DAC3]">
              {content.resources.map((res) => (
                <div key={res.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#34352F] truncate">
                      {res.title}
                    </div>
                    <div className="text-xs text-[#795B43]">
                      {res.sourceLabel} · {res.status === 'verified' ? 'Đã xác nhận' : 'Chờ cập nhật'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateContent({
                        ...content,
                        resources: content.resources.filter((r) => r.id !== res.id),
                      });
                      notify('Đã xóa học liệu.');
                    }}
                    aria-label="Xóa học liệu"
                    className="rounded-lg p-2 text-[#8C3B2A] hover:bg-[#FBECE7]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB: Question Bank */}
      {tab === 'questions' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddQuestion}
            className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-[#34352F]">Thêm câu hỏi mới</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={newQKind}
                onChange={(e) => setNewQKind(e.target.value as 'mcq' | 'truefalse' | 'open')}
                className="rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-3 py-2 text-sm"
              >
                <option value="mcq">Trắc nghiệm 4 lựa chọn</option>
                <option value="truefalse">Đúng / Sai</option>
                <option value="open">Câu hỏi mở</option>
              </select>
              <input
                type="text"
                value={newQExcerpt}
                onChange={(e) => setNewQExcerpt(e.target.value)}
                placeholder="Trích dẫn văn bản (nếu có)"
                className="sm:col-span-2 rounded-xl border border-[#D8CEB3] px-3.5 py-2 text-sm"
              />
            </div>

            <textarea
              rows={2}
              value={newQPrompt}
              onChange={(e) => setNewQPrompt(e.target.value)}
              placeholder="Nội dung câu hỏi *"
              className="w-full rounded-xl border border-[#D8CEB3] p-3 text-sm"
            />

            {newQKind === 'mcq' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {newQOpts.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="new-q-correct"
                      checked={newQCorrectIdx === idx}
                      onChange={() => setNewQCorrectIdx(idx)}
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const copy = [...newQOpts];
                        copy[idx] = e.target.value;
                        setNewQOpts(copy);
                      }}
                      placeholder={`Phương án ${String.fromCharCode(65 + idx)}`}
                      className="flex-1 rounded-xl border border-[#D8CEB3] px-3 py-2 text-xs"
                    />
                  </div>
                ))}
              </div>
            )}

            {newQKind === 'truefalse' && (
              <div className="flex items-center gap-4 text-sm">
                <span className="font-medium text-[#795B43]">Đáp án đúng:</span>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="radio"
                    checked={newQCorrectBool === true}
                    onChange={() => setNewQCorrectBool(true)}
                  />
                  Đúng
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="radio"
                    checked={newQCorrectBool === false}
                    onChange={() => setNewQCorrectBool(false)}
                  />
                  Sai
                </label>
              </div>
            )}

            <input
              type="text"
              value={newQExplain}
              onChange={(e) => setNewQExplain(e.target.value)}
              placeholder="Giải thích ngắn sau khi học sinh trả lời"
              className="w-full rounded-xl border border-[#D8CEB3] px-3.5 py-2 text-sm"
            />

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#496B45] px-5 py-2.5 text-sm font-semibold text-[#FFFDF7] hover:bg-[#385435]"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm câu hỏi</span>
            </button>
          </form>

          <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#34352F]">
              Danh sách câu hỏi ({content.questions.length})
            </h2>
            {content.questions.map((q, idx) => (
              <div
                key={q.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#E3DAC3] pt-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-[#795B43]">
                    Câu {idx + 1} · {q.kind === 'mcq' ? 'Trắc nghiệm' : q.kind === 'truefalse' ? 'Đúng/Sai' : 'Câu hỏi mở'} ·{' '}
                    <span className={q.status === 'verified' ? 'text-[#496B45] font-semibold' : 'text-[#9A6F22] font-semibold'}>
                      {q.status === 'verified' ? 'Đang kích hoạt' : 'Chờ xác nhận'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-[#34352F]">{q.prompt}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const next = content.questions.map((item) =>
                        item.id === q.id
                          ? { ...item, status: item.status === 'verified' ? ('pending' as const) : ('verified' as const) }
                          : item
                      );
                      onUpdateContent({ ...content, questions: next });
                    }}
                    className="rounded-lg border border-[#D8CEB3] px-3 py-1.5 text-xs font-medium text-[#34352F] hover:bg-[#F7F3E8]"
                  >
                    {q.status === 'verified' ? 'Tạm ẩn' : 'Kích hoạt'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateContent({
                        ...content,
                        questions: content.questions.filter((item) => item.id !== q.id),
                      });
                    }}
                    aria-label="Xóa câu hỏi"
                    className="rounded-lg p-1.5 text-[#8C3B2A] hover:bg-[#FBECE7]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* TAB: Open-Ended Grading */}
      {tab === 'grading' && (
        <div className="space-y-5">
          {openQuestions.map((q, idx) => {
            const ans = (student.openAnswers[q.id] ?? '').trim();
            const existing = student.teacherReviews[q.id] ?? {
              score: null,
              comment: '',
              reviewedAt: '',
            };
            return (
              <article
                key={q.id}
                className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-4"
              >
                <div>
                  <div className="text-xs font-semibold text-[#795B43]">Câu mở {idx + 1}</div>
                  <h3 className="mt-1 text-base font-bold text-[#34352F]">{q.prompt}</h3>
                </div>
                <div className="rounded-xl bg-[#F7F3E8] p-4 text-sm text-[#34352F]">
                  {ans || <span className="text-[#795B43]">Học sinh chưa trả lời câu này.</span>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#795B43]">Điểm (0–10)</label>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      step={0.5}
                      value={existing.score ?? ''}
                      onChange={(e) =>
                        onSaveTeacherReview(
                          q.id,
                          e.target.value === '' ? null : Number(e.target.value),
                          existing.comment
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-[#D8CEB3] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-[#795B43]">Nhận xét riêng</label>
                    <input
                      type="text"
                      value={existing.comment}
                      onChange={(e) =>
                        onSaveTeacherReview(q.id, existing.score, e.target.value)
                      }
                      placeholder="Ghi lời khen, góp ý về dẫn chứng hoặc cách diễn đạt..."
                      className="mt-1 w-full rounded-xl border border-[#D8CEB3] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB: Settings & Backup */}
      {tab === 'settings' && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#34352F]">Chế độ học tuần tự</h2>
              <p className="mt-1 text-sm text-[#5C5B53]">
                Khi bật, học sinh cần hoàn thành chặng trước mới mở được chặng tiếp theo trên Bản đồ hành trình.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateContent({
                  ...content,
                  lesson: {
                    ...content.lesson,
                    sequentialMode: !content.lesson.sequentialMode,
                  },
                })
              }
              className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                content.lesson.sequentialMode
                  ? 'bg-[#496B45] text-[#FFFDF7]'
                  : 'bg-[#EFE9D8] text-[#34352F]'
              }`}
            >
              {content.lesson.sequentialMode ? 'Đang bật' : 'Đang tắt'}
            </button>
          </section>

          <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#34352F]">Sao lưu & đồng bộ tệp JSON</h2>
            <p className="text-sm text-[#5C5B53]">
              Giáo viên có thể xuất toàn bộ ngữ liệu, học liệu số và câu hỏi đã chỉnh sửa ra tệp JSON để dùng lại trên máy tính hoặc lớp học khác.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  downloadJsonFile('hoc-lieu-gap-la-com-nep.json', content);
                  notify('Đã xuất tệp sao lưu JSON.');
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#496B45] px-4 py-2.5 text-sm font-semibold text-[#FFFDF7] hover:bg-[#385435]"
              >
                <Download className="h-4 w-4" />
                <span>Xuất JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D8CEB3] bg-[#F7F3E8] px-4 py-2.5 text-sm font-semibold text-[#34352F] hover:bg-[#EFE9D8]"
              >
                <Upload className="h-4 w-4" />
                <span>Nhập JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => {
                  onResetAllContent();
                  notify('Đã khôi phục cấu trúc bài học mặc định.');
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E3C9C2] px-4 py-2.5 text-sm font-semibold text-[#8C3B2A] hover:bg-[#FBECE7]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Khôi phục mặc định</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
