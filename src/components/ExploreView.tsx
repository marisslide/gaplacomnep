import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Eye,
  Heart,
  HelpCircle,
  Image as ImageIcon,
  MessageSquareHeart,
  PenTool,
  UserRound,
  X,
} from 'lucide-react';
import {
  AppContentData,
  ArtistryCardItem,
  ExploreTaskId,
  ImageryCardItem,
  StudentProgressState,
} from '../types/app';
import { IllustrationFrame, PendingContentNotice } from './SharedUI';

interface ExploreViewProps {
  content: AppContentData;
  student: StudentProgressState;
  initialTask?: ExploreTaskId;
  onTaskVisit: (taskId: ExploreTaskId) => void;
  onTaskComplete: (taskId: ExploreTaskId) => void;
  onSaveImageryNote: (cardId: string, note: string) => void;
  onSaveEmotionNote: (nodeId: string, note: string) => void;
  onSaveArtistryCheck: (cardId: string, optionIndex: number) => void;
  onSaveMessageReflection: (text: string) => void;
  onOpenTeacher: () => void;
  onGoToQuiz: () => void;
}

const TASKS: Array<{
  id: ExploreTaskId;
  label: string;
  shortLabel: string;
  icon: typeof UserRound;
}> = [
  { id: 'author', label: '1. Tác giả & Văn bản', shortLabel: 'Tác giả', icon: UserRound },
  { id: 'imagery', label: '2. Thế giới hình ảnh', shortLabel: 'Hình ảnh', icon: ImageIcon },
  { id: 'emotions', label: '3. Giải mã cảm xúc', shortLabel: 'Cảm xúc', icon: Heart },
  { id: 'artistry', label: '4. Nghệ thuật thơ', shortLabel: 'Nghệ thuật', icon: PenTool },
  { id: 'message', label: '5. Thông điệp', shortLabel: 'Thông điệp', icon: MessageSquareHeart },
];

export function ExploreView({
  content,
  student,
  initialTask = 'author',
  onTaskVisit,
  onTaskComplete,
  onSaveImageryNote,
  onSaveEmotionNote,
  onSaveArtistryCheck,
  onSaveMessageReflection,
  onOpenTeacher,
  onGoToQuiz,
}: ExploreViewProps) {
  const [activeTask, setActiveTask] = useState<ExploreTaskId>(initialTask);
  const [selectedImagery, setSelectedImagery] = useState<ImageryCardItem | null>(null);
  const [selectedEmotionId, setSelectedEmotionId] = useState<string>(
    content.emotionNodes[0]?.id ?? 'emo-1'
  );
  const [expandedExampleId, setExpandedExampleId] = useState<string | null>(null);
  const [quickCheckCard, setQuickCheckCard] = useState<ArtistryCardItem | null>(null);

  useEffect(() => {
    setActiveTask(initialTask);
  }, [initialTask]);

  useEffect(() => {
    onTaskVisit(activeTask);
  }, [activeTask, onTaskVisit]);

  const activeEmotion =
    content.emotionNodes.find((n) => n.id === selectedEmotionId) ?? content.emotionNodes[0];

  const isTaskDone = (taskId: ExploreTaskId) => student.completedTasks.includes(taskId);

  const countSentences = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed
      .split(/[.!?…]+/)
      .map((s) => s.trim())
      .filter(Boolean).length;
  };

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#795B43]">
            {content.lesson.subject} · {content.lesson.unit}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#34352F]">
            Khám phá văn bản
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5B53]">
            Hoàn thành 5 nhiệm vụ khám phá để hiểu sâu hình ảnh, mạch cảm xúc và thông điệp bài thơ.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenTeacher}
          className="self-start sm:self-auto shrink-0 whitespace-nowrap rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-4 py-2 text-xs font-semibold text-[#795B43] transition-colors hover:bg-[#EFE9D8]"
        >
          Chỉnh sửa ngữ liệu
        </button>
      </div>

      {/* 5 Task Tabs */}
      <div
        className="flex overflow-x-auto gap-1.5 rounded-2xl border border-[#E3DAC3] bg-[#EFE9D8]/70 p-1.5 warm-scroll"
        role="tablist"
        aria-label="5 nhiệm vụ khám phá văn bản"
      >
        {TASKS.map((task) => {
          const Icon = task.icon;
          const active = activeTask === task.id;
          const done = isTaskDone(task.id);
          return (
            <button
              key={task.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTask(task.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#FFFDF7] text-[#496B45] shadow-sm'
                  : 'text-[#5C5B53] hover:text-[#34352F] hover:bg-[#FFFDF7]/50'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2 : 1.75} />
              <span className="hidden md:inline">{task.label}</span>
              <span className="md:hidden">{task.shortLabel}</span>
              {done && <CheckCircle2 className="h-3.5 w-3.5 text-[#496B45] shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Task 1: Author & Text */}
      {activeTask === 'author' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* A. Author Card */}
            <article className="flex flex-col rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 sm:p-7">
              <p className="text-xs font-semibold text-[#795B43]">Nhiệm vụ 1A</p>
              <h2 className="mt-1.5 text-xl font-bold text-[#34352F]">
                Tác giả {content.author.name}
              </h2>

              <dl className="mt-5 space-y-4 flex-1 text-sm">
                <div>
                  <dt className="font-semibold text-[#795B43]">Thông tin khái quát</dt>
                  <dd className="mt-1.5 leading-relaxed text-[#34352F]">
                    {content.author.overview.trim() ? (
                      content.author.overview
                    ) : (
                      <PendingContentNotice compact onOpenTeacher={onOpenTeacher} />
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="font-semibold text-[#795B43]">Phong cách sáng tác</dt>
                  <dd className="mt-1.5 leading-relaxed text-[#34352F]">
                    {content.author.styleHighlights.trim() ? (
                      content.author.styleHighlights
                    ) : (
                      <PendingContentNotice compact onOpenTeacher={onOpenTeacher} />
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="font-semibold text-[#795B43]">Vai trò của văn bản trong bài học</dt>
                  <dd className="mt-1.5 leading-relaxed text-[#4B4A42]">
                    {content.author.roleInLesson}
                  </dd>
                </div>
              </dl>
            </article>

            {/* B. Text Info Card */}
            <article className="flex flex-col rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 sm:p-7">
              <p className="text-xs font-semibold text-[#795B43]">Nhiệm vụ 1B</p>
              <h2 className="mt-1.5 text-xl font-bold text-[#34352F]">
                Văn bản “{content.textInfo.title}”
              </h2>

              <dl className="mt-5 space-y-4 flex-1 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-[#E3DAC3] pb-4">
                  <div>
                    <dt className="font-semibold text-[#795B43]">Tác giả</dt>
                    <dd className="mt-1 text-[#34352F]">{content.textInfo.author}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#795B43]">Vị trí bài học</dt>
                    <dd className="mt-1 text-[#34352F]">{content.textInfo.positionInLesson}</dd>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <dt className="font-semibold text-[#795B43]">Thể thơ</dt>
                    <dd className="mt-1.5">
                      {content.textInfo.poeticForm.trim() ? (
                        <span className="text-[#34352F]">{content.textInfo.poeticForm}</span>
                      ) : (
                        <PendingContentNotice compact />
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#795B43]">Phương thức biểu đạt chính</dt>
                    <dd className="mt-1.5">
                      {content.textInfo.expressiveMode.trim() ? (
                        <span className="text-[#34352F]">{content.textInfo.expressiveMode}</span>
                      ) : (
                        <PendingContentNotice compact />
                      )}
                    </dd>
                  </div>
                </div>

                <div>
                  <dt className="font-semibold text-[#795B43]">Hoàn cảnh sáng tác & nội dung khái quát</dt>
                  <dd className="mt-1.5 space-y-2">
                    {content.textInfo.compositionContext.trim() ||
                    content.textInfo.generalContent.trim() ? (
                      <>
                        {content.textInfo.compositionContext.trim() && (
                          <p className="text-[#34352F] leading-relaxed">
                            {content.textInfo.compositionContext}
                          </p>
                        )}
                        {content.textInfo.generalContent.trim() && (
                          <p className="text-[#34352F] leading-relaxed">
                            {content.textInfo.generalContent}
                          </p>
                        )}
                      </>
                    ) : (
                      <PendingContentNotice compact onOpenTeacher={onOpenTeacher} />
                    )}
                  </dd>
                </div>
              </dl>
            </article>
          </div>

          {/* Full Poem Reader Slot */}
          <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-5 w-5 text-[#496B45]" strokeWidth={1.75} />
                <h3 className="text-lg font-bold text-[#34352F]">Ngữ liệu văn bản gốc</h3>
              </div>
              {content.lesson.poemSourceNote.trim() && (
                <span className="text-xs text-[#795B43]">{content.lesson.poemSourceNote}</span>
              )}
            </div>

            {content.lesson.poemFullText.trim() ? (
              <div className="rounded-xl bg-[#F7F3E8] p-6 sm:p-8">
                <pre className="whitespace-pre-wrap font-literary text-base sm:text-lg leading-[1.9] text-[#34352F]">
                  {content.lesson.poemFullText}
                </pre>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-[#5C5B53]">
                  Để đảm bảo tính chính xác tuyệt đối của tác phẩm văn học, ứng dụng không tự động tạo hay phỏng đoán câu thơ. Em hãy đọc văn bản trong sách giáo khoa Ngữ văn 7 (Tập 1, Bài 2) hoặc chờ giáo viên cập nhật ngữ liệu xác thực tại đây.
                </p>
                <PendingContentNotice
                  message="Nội dung toàn văn đang được giáo viên cập nhật"
                  onOpenTeacher={onOpenTeacher}
                />
              </div>
            )}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => onTaskComplete('author')}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                isTaskDone('author')
                  ? 'bg-[#DCE4CC] text-[#385435]'
                  : 'bg-[#496B45] text-[#FFFDF7] hover:bg-[#385435]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isTaskDone('author') ? 'Đã hoàn thành nhiệm vụ 1' : 'Đánh dấu hoàn thành'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTask('imagery')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-5 py-2.5 text-sm font-medium text-[#34352F] hover:bg-[#EFE9D8]"
            >
              <span>Sang nhiệm vụ 2</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Task 2: World of Imagery */}
      {activeTask === 'imagery' && (
        <div className="space-y-6 animate-fade-in">
          <div className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-5 sm:p-6">
            <h2 className="text-lg font-bold text-[#34352F]">Khám phá thế giới hình ảnh</h2>
            <p className="mt-1 text-sm text-[#5C5B53]">
              Nhấn vào từng thẻ hình ảnh để xem câu hỏi gợi mở, đối chiếu chi tiết trong sách giáo khoa và ghi lại liên tưởng của riêng em.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {content.imageryCards.map((card) => {
              const hasNote = Boolean((student.imageryNotes[card.id] ?? '').trim());
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setSelectedImagery(card)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] text-left transition-all hover:border-[#496B45] hover:-translate-y-0.5"
                >
                  <div className="overflow-hidden">
                    <IllustrationFrame
                      src={card.imageUrl}
                      alt={card.title}
                      motif={card.svgMotif}
                      aspectClass="aspect-[4/3]"
                      caption={card.title}
                      className="group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="text-base font-bold text-[#34352F] group-hover:text-[#496B45] transition-colors">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#5C5B53]">{card.subtitle}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#E3DAC3] pt-3 text-xs font-medium">
                      <span className={hasNote ? 'text-[#496B45]' : 'text-[#795B43]'}>
                        {hasNote ? 'Đã ghi cảm nhận' : 'Nhấn để khám phá'}
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#795B43] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => onTaskComplete('imagery')}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                isTaskDone('imagery')
                  ? 'bg-[#DCE4CC] text-[#385435]'
                  : 'bg-[#496B45] text-[#FFFDF7] hover:bg-[#385435]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isTaskDone('imagery') ? 'Đã hoàn thành nhiệm vụ 2' : 'Đánh dấu hoàn thành'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTask('emotions')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-5 py-2.5 text-sm font-medium text-[#34352F] hover:bg-[#EFE9D8]"
            >
              <span>Sang nhiệm vụ 3</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Task 3: Emotional Flow Diagram */}
      {activeTask === 'emotions' && (
        <div className="space-y-6 animate-fade-in">
          <div className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 sm:p-7">
            <h2 className="text-lg font-bold text-[#34352F]">Sơ đồ giải mã cảm xúc</h2>
            <p className="mt-1 text-sm text-[#5C5B53]">
              Chọn từng chặng trên trục cảm xúc để khám phá sự chuyển biến tâm trạng của nhân vật trữ tình khi đọc bài thơ.
            </p>

            {/* Interactive horizontal flow nodes */}
            <div className="mt-7 grid grid-cols-1 md:grid-cols-5 gap-3 relative">
              {content.emotionNodes.map((node, index) => {
                const isSelected = activeEmotion?.id === node.id;
                const hasNote = Boolean((student.emotionNotes[node.id] ?? '').trim());
                return (
                  <div key={node.id} className="relative flex items-center">
                    <button
                      type="button"
                      onClick={() => setSelectedEmotionId(node.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition-all ${
                        isSelected
                          ? 'border-[#496B45] bg-[#496B45] text-[#FFFDF7]'
                          : 'border-[#E3DAC3] bg-[#F7F3E8] text-[#34352F] hover:border-[#496B45]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-bold tabular-nums ${
                            isSelected ? 'text-[#E5BD6A]' : 'text-[#795B43]'
                          }`}
                        >
                          0{node.order}
                        </span>
                        {hasNote && (
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${
                              isSelected ? 'text-[#E5BD6A]' : 'text-[#496B45]'
                            }`}
                          />
                        )}
                      </div>
                      <div className="mt-2.5 text-sm font-bold leading-snug">{node.label}</div>
                      <div
                        className={`mt-1 text-xs leading-snug ${
                          isSelected ? 'text-[#FFFDF7]/85' : 'text-[#5C5B53]'
                        }`}
                      >
                        {node.toneDescription}
                      </div>
                    </button>
                    {index < content.emotionNodes.length - 1 && (
                      <ChevronRight
                        aria-hidden="true"
                        className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A8B98A] z-10 pointer-events-none"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Active Node Detail Panel */}
            {activeEmotion && (
              <div className="mt-7 grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-[#E3DAC3] pt-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-[#795B43]">
                      Điểm chạm 0{activeEmotion.order}
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-[#34352F]">
                      {activeEmotion.label}
                    </h3>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-[#795B43] mb-1.5">
                      Chi tiết / trích dẫn văn bản
                    </h4>
                    {activeEmotion.excerpt.trim() ? (
                      <blockquote className="rounded-xl bg-[#F7F3E8] p-4 font-literary italic text-[15px] leading-relaxed text-[#34352F]">
                        {activeEmotion.excerpt}
                      </blockquote>
                    ) : (
                      <PendingContentNotice compact onOpenTeacher={onOpenTeacher} />
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-[#795B43] mb-1.5">
                      Giải thích ngắn
                    </h4>
                    {activeEmotion.explanation.trim() ? (
                      <p className="text-sm leading-relaxed text-[#34352F]">
                        {activeEmotion.explanation}
                      </p>
                    ) : (
                      <PendingContentNotice compact />
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-[#F7F3E8] p-5 flex flex-col">
                  <h4 className="text-sm font-bold text-[#34352F]">Câu hỏi khám phá</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B4A42]">
                    {activeEmotion.guidingQuestion}
                  </p>
                  <label
                    htmlFor={`emotion-note-${activeEmotion.id}`}
                    className="mt-4 block text-xs font-semibold text-[#795B43]"
                  >
                    Ghi chú của em (tự động lưu)
                  </label>
                  <textarea
                    id={`emotion-note-${activeEmotion.id}`}
                    rows={4}
                    value={student.emotionNotes[activeEmotion.id] ?? ''}
                    onChange={(e) => onSaveEmotionNote(activeEmotion.id, e.target.value)}
                    placeholder="Ghi lại từ ngữ, câu thơ em tìm thấy trong SGK và cảm nhận của mình..."
                    className="mt-1.5 w-full flex-1 resize-none rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] p-3 text-sm text-[#34352F] placeholder:text-[#9A9585] focus:border-[#496B45] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => onTaskComplete('emotions')}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                isTaskDone('emotions')
                  ? 'bg-[#DCE4CC] text-[#385435]'
                  : 'bg-[#496B45] text-[#FFFDF7] hover:bg-[#385435]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isTaskDone('emotions') ? 'Đã hoàn thành nhiệm vụ 3' : 'Đánh dấu hoàn thành'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTask('artistry')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-5 py-2.5 text-sm font-medium text-[#34352F] hover:bg-[#EFE9D8]"
            >
              <span>Sang nhiệm vụ 4</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Task 4: Poetic Artistry */}
      {activeTask === 'artistry' && (
        <div className="space-y-6 animate-fade-in">
          <div className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-5 sm:p-6">
            <h2 className="text-lg font-bold text-[#34352F]">Khám phá nghệ thuật thơ</h2>
            <p className="mt-1 text-sm text-[#5C5B53]">
              Mỗi thẻ hệ thống một phương diện nghệ thuật. Sử dụng nút “Xem ví dụ” để đối chiếu dẫn chứng và “Kiểm tra nhanh” để luyện kỹ năng đọc hiểu.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {content.artistryCards.map((card) => {
              const showExample = expandedExampleId === card.id;
              const checkChoice = student.artistryChecks[card.id];
              const isCheckCorrect = checkChoice === card.quickCheckAnswerIndex;

              return (
                <article
                  key={card.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#34352F]">{card.title}</h3>
                      {checkChoice !== undefined && (
                        <span
                          className={`text-xs font-semibold shrink-0 ${
                            isCheckCorrect ? 'text-[#496B45]' : 'text-[#9A6F22]'
                          }`}
                        >
                          {isCheckCorrect ? 'Đạt' : 'Thử lại'}
                        </span>
                      )}
                    </div>

                    <dl className="mt-4 space-y-3 text-sm">
                      <div>
                        <dt className="text-xs font-semibold text-[#795B43]">Dẫn chứng</dt>
                        <dd className="mt-1">
                          {card.evidence.trim() ? (
                            <span className="font-literary italic text-[#34352F]">
                              {card.evidence}
                            </span>
                          ) : (
                            <span className="text-xs text-[#795B43]">
                              Nội dung đang được giáo viên cập nhật
                            </span>
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold text-[#795B43]">Nhận xét & Tác dụng</dt>
                        <dd className="mt-1 text-[#4B4A42] leading-relaxed">
                          {card.commentary.trim() || card.expressiveEffect.trim() ? (
                            <>
                              {card.commentary}
                              {card.commentary && card.expressiveEffect ? ' ' : ''}
                              {card.expressiveEffect}
                            </>
                          ) : (
                            <span className="text-xs text-[#795B43]">
                              Giáo viên sẽ bổ sung nhận định sau khi xác nhận ngữ liệu.
                            </span>
                          )}
                        </dd>
                      </div>
                    </dl>

                    {showExample && (
                      <div className="mt-4 rounded-xl bg-[#F7F3E8] p-3.5 text-xs leading-relaxed text-[#34352F]">
                        {card.exampleText.trim()
                          ? card.exampleText
                          : 'Ví dụ minh họa từ văn bản đang được giáo viên cập nhật.'}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-[#E3DAC3] pt-4">
                    <button
                      type="button"
                      onClick={() => setExpandedExampleId(showExample ? null : card.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#D8CEB3] px-3 py-2 text-xs font-medium text-[#34352F] hover:bg-[#F7F3E8] whitespace-nowrap"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{showExample ? 'Ẩn ví dụ' : 'Xem ví dụ'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickCheckCard(card)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#496B45] px-3 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#385435] whitespace-nowrap"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>Kiểm tra nhanh</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => onTaskComplete('artistry')}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                isTaskDone('artistry')
                  ? 'bg-[#DCE4CC] text-[#385435]'
                  : 'bg-[#496B45] text-[#FFFDF7] hover:bg-[#385435]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isTaskDone('artistry') ? 'Đã hoàn thành nhiệm vụ 4' : 'Đánh dấu hoàn thành'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTask('message')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-5 py-2.5 text-sm font-medium text-[#34352F] hover:bg-[#EFE9D8]"
            >
              <span>Sang nhiệm vụ 5</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Task 5: Message & Personal Reflection */}
      {activeTask === 'message' && (
        <div className="space-y-6 animate-fade-in">
          <div className="rounded-3xl border border-[#E3DAC3] bg-gradient-to-br from-[#FFFDF7] via-[#FBF7EC] to-[#EEF1E5] p-7 sm:p-9">
            <p className="text-xs font-semibold text-[#795B43]">Nhiệm vụ 5 · Tổng kết ý nghĩa</p>
            <h2 className="mt-1.5 text-2xl font-bold text-[#34352F]">
              Thông điệp của tác phẩm
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5C5B53]">
              Mỗi bài thơ viết về gia đình và quê hương đều lắng đọng những giá trị bền lâu. Dưới đây là 5 mạch ý nghĩa trọng tâm để giáo viên hoàn thiện cùng lớp dựa trên ngữ liệu văn bản.
            </p>

            <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {content.messageThemes.map((item, idx) => (
                <div
                  key={item.id}
                  className={`rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7]/90 p-5 ${
                    idx === content.messageThemes.length - 1 ? 'md:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <span className="text-xs font-bold text-[#795B43] tabular-nums">0{idx + 1}</span>
                  <h3 className="mt-2 text-base font-bold text-[#34352F]">{item.title}</h3>
                  <div className="mt-2.5 text-sm leading-relaxed text-[#4B4A42]">
                    {item.description.trim() ? (
                      <>
                        <p>{item.description}</p>
                        {item.evidenceNote.trim() && (
                          <p className="mt-2 font-literary italic text-[#795B43]">
                            {item.evidenceNote}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-xs text-[#795B43]">
                        Nội dung đang được giáo viên cập nhật dựa trên ngữ liệu xác thực.
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Student Personal Reflection */}
          <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-[#34352F]">Điều em cảm nhận được</h3>
                <p className="mt-1 text-sm text-[#5C5B53]">
                  Hãy viết 2–3 câu bày tỏ suy nghĩ hoặc kỷ niệm cá nhân được khơi gợi sau khi khám phá bài thơ.
                </p>
              </div>
              <span className="text-xs font-medium text-[#795B43] tabular-nums">
                {countSentences(student.messageReflection)} câu ·{' '}
                {student.messageReflection.trim()
                  ? student.messageReflection.trim().split(/\s+/).length
                  : 0}{' '}
                từ
              </span>
            </div>

            <textarea
              rows={4}
              value={student.messageReflection}
              onChange={(e) => onSaveMessageReflection(e.target.value)}
              placeholder="Ví dụ: Sau khi tìm hiểu bài thơ, em cảm thấy trân trọng hơn những bữa cơm gia đình bình dị..."
              className="mt-4 w-full rounded-xl border border-[#D8CEB3] bg-[#F7F3E8]/50 p-4 text-sm leading-relaxed text-[#34352F] placeholder:text-[#9A9585] focus:border-[#496B45] focus:bg-[#FFFDF7] focus:outline-none"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#795B43]">
                {student.messageReflection.trim()
                  ? 'Cảm nhận của em đã được lưu cục bộ trên thiết bị.'
                  : 'Chia sẻ của em sẽ hiển thị trong trang Kết quả học tập.'}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onTaskComplete('message')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isTaskDone('message')
                      ? 'bg-[#DCE4CC] text-[#385435]'
                      : 'bg-[#496B45] text-[#FFFDF7] hover:bg-[#385435]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{isTaskDone('message') ? 'Đã hoàn thành' : 'Lưu & hoàn thành'}</span>
                </button>
                <button
                  type="button"
                  onClick={onGoToQuiz}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#E5BD6A] px-5 py-2.5 text-sm font-semibold text-[#34352F] transition-colors hover:bg-[#D9AE56]"
                >
                  <span>Vào thử thách đọc hiểu</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Imagery Detail Modal */}
      {selectedImagery && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#34352F]/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="imagery-modal-title"
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between gap-4 border-b border-[#E3DAC3] px-6 py-4">
              <div>
                <p className="text-xs font-medium text-[#795B43]">Khám phá hình ảnh</p>
                <h2 id="imagery-modal-title" className="text-lg font-bold text-[#34352F]">
                  {selectedImagery.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImagery(null)}
                aria-label="Đóng"
                className="rounded-lg p-1.5 text-[#5C5B53] hover:bg-[#F7F3E8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto warm-scroll p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <IllustrationFrame
                  src={selectedImagery.imageUrl}
                  alt={selectedImagery.title}
                  motif={selectedImagery.svgMotif}
                  aspectClass="aspect-[4/3]"
                  className="rounded-xl border border-[#E3DAC3]"
                />
                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <h3 className="text-xs font-semibold text-[#795B43]">Chi tiết / câu thơ liên quan</h3>
                    <div className="mt-1">
                      {selectedImagery.excerpt.trim() ? (
                        <blockquote className="rounded-xl bg-[#F7F3E8] p-3 font-literary italic text-[#34352F]">
                          {selectedImagery.excerpt}
                        </blockquote>
                      ) : (
                        <PendingContentNotice compact onOpenTeacher={onOpenTeacher} />
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-[#795B43]">Nội dung & ý nghĩa gợi ra</h3>
                    <div className="mt-1">
                      {selectedImagery.contentNote.trim() || selectedImagery.significance.trim() ? (
                        <p className="text-[#4B4A42] leading-relaxed">
                          {selectedImagery.contentNote} {selectedImagery.significance}
                        </p>
                      ) : (
                        <PendingContentNotice compact />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col rounded-xl bg-[#F7F3E8] p-5">
                <h3 className="text-sm font-bold text-[#34352F]">Câu hỏi gợi mở</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B4A42]">
                  {selectedImagery.guidingQuestion}
                </p>

                <label
                  htmlFor="imagery-student-note"
                  className="mt-5 block text-xs font-semibold text-[#795B43]"
                >
                  Câu trả lời của em
                </label>
                <textarea
                  id="imagery-student-note"
                  rows={7}
                  value={student.imageryNotes[selectedImagery.id] ?? ''}
                  onChange={(e) => onSaveImageryNote(selectedImagery.id, e.target.value)}
                  placeholder="Viết suy nghĩ, cảm nhận hoặc trích dẫn em tìm được từ SGK..."
                  className="mt-1.5 w-full flex-1 resize-none rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] p-3.5 text-sm text-[#34352F] placeholder:text-[#9A9585] focus:border-[#496B45] focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => setSelectedImagery(null)}
                  className="mt-4 w-full rounded-xl bg-[#496B45] py-2.5 text-sm font-semibold text-[#FFFDF7] hover:bg-[#385435]"
                >
                  Lưu và đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Artistry Quick Check Modal */}
      {quickCheckCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#34352F]/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 shadow-2xl animate-fade-in">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#795B43]">Kiểm tra nhanh · {quickCheckCard.title}</p>
                <h2 className="mt-1 text-base font-bold text-[#34352F] leading-snug">
                  {quickCheckCard.quickCheckQuestion}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setQuickCheckCard(null)}
                aria-label="Đóng"
                className="rounded-lg p-1.5 text-[#5C5B53] hover:bg-[#F7F3E8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5">
              {quickCheckCard.quickCheckOptions.map((opt, idx) => {
                const selected = student.artistryChecks[quickCheckCard.id] === idx;
                const answered = student.artistryChecks[quickCheckCard.id] !== undefined;
                const isCorrectOpt = idx === quickCheckCard.quickCheckAnswerIndex;

                let cls = 'border-[#E3DAC3] bg-[#FFFDF7] text-[#34352F] hover:border-[#496B45]';
                if (answered && isCorrectOpt) {
                  cls = 'border-[#496B45] bg-[#EEF3E6] text-[#2F4A2C] font-medium';
                } else if (selected && !isCorrectOpt) {
                  cls = 'border-[#B45339] bg-[#FBECE7] text-[#7D2E1A]';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSaveArtistryCheck(quickCheckCard.id, idx)}
                    className={`w-full rounded-xl border p-3.5 text-left text-sm transition-colors ${cls}`}
                  >
                    <span className="font-semibold mr-2">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {student.artistryChecks[quickCheckCard.id] !== undefined && (
              <p className="mt-4 rounded-xl bg-[#F7F3E8] p-3 text-xs leading-relaxed text-[#34352F]">
                {student.artistryChecks[quickCheckCard.id] === quickCheckCard.quickCheckAnswerIndex
                  ? 'Chính xác! Em đã nắm vững phương pháp nhận diện yếu tố nghệ thuật này.'
                  : 'Chưa chính xác. Hãy đọc lại phương án đúng được tô xanh lá để ghi nhớ nhé.'}
              </p>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setQuickCheckCard(null)}
                className="rounded-xl bg-[#496B45] px-5 py-2 text-sm font-semibold text-[#FFFDF7] hover:bg-[#385435]"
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
