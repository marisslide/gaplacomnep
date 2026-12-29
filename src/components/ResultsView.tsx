import {
  CheckCircle2,
  Circle,
  Download,
  PlayCircle,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { AppContentData, NavSection, StudentProgressState } from '../types/app';
import {
  computeObjectiveScore,
  computeOverallProgress,
  computeStageStatuses,
  downloadJsonFile,
} from '../utils/storage';

interface ResultsViewProps {
  content: AppContentData;
  student: StudentProgressState;
  onNavigate: (section: NavSection) => void;
  onResetStudentProgress: () => void;
}

export function ResultsView({
  content,
  student,
  onNavigate,
  onResetStudentProgress,
}: ResultsViewProps) {
  const overall = computeOverallProgress(content, student);
  const stages = computeStageStatuses(content, student);
  const objScore = computeObjectiveScore(content, student);

  const imageryNoteEntries = content.imageryCards
    .map((c) => ({ title: c.title, note: (student.imageryNotes[c.id] ?? '').trim() }))
    .filter((x) => x.note.length > 0);

  const emotionNoteEntries = content.emotionNodes
    .map((n) => ({ title: n.label, note: (student.emotionNotes[n.id] ?? '').trim() }))
    .filter((x) => x.note.length > 0);

  const openQuestions = content.questions.filter((q) => q.kind === 'open');
  const answeredOpenCount = openQuestions.filter(
    (q) => (student.openAnswers[q.id] ?? '').trim().length > 0
  ).length;

  const handleExport = () => {
    downloadJsonFile(
      `ket-qua-hoc-tap-${(student.profile?.fullName || 'hoc-sinh').replace(/\s+/g, '-').toLowerCase()}.json`,
      {
        exportedAt: new Date().toISOString(),
        lesson: `${content.lesson.textTitle} – ${content.lesson.authorName}`,
        profile: student.profile,
        overallProgress: overall,
        objectiveScore: objScore,
        student,
      }
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#795B43]">
            Chặng 5 · Tổng kết hành trình đọc hiểu
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#34352F]">
            Kết quả học tập
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5B53]">
            {student.profile
              ? `${student.profile.fullName} · Lớp ${student.profile.className}${
                  student.profile.schoolName ? ` · ${student.profile.schoolName}` : ''
                }`
              : 'Học sinh chưa cập nhật hồ sơ cá nhân.'}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-3.5 py-2 text-xs font-semibold text-[#34352F] hover:bg-[#EFE9D8]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>In báo cáo</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-3.5 py-2 text-xs font-semibold text-[#34352F] hover:bg-[#EFE9D8]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Tải JSON</span>
          </button>
          <button
            type="button"
            onClick={onResetStudentProgress}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E3C9C2] bg-[#FFFDF7] px-3.5 py-2 text-xs font-semibold text-[#8C3B2A] hover:bg-[#FBECE7]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Làm mới tiến độ</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-5">
          <p className="text-xs font-medium text-[#795B43]">Tiến độ chung</p>
          <p className="mt-2 text-3xl font-bold text-[#496B45] tabular-nums">{overall}%</p>
          <p className="mt-1 text-xs text-[#5C5B53]">
            {stages.filter((s) => s.status === 'completed').length}/5 chặng hoàn thành
          </p>
        </div>

        <div className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-5">
          <p className="text-xs font-medium text-[#795B43]">Điểm khách quan</p>
          <p className="mt-2 text-3xl font-bold text-[#34352F] tabular-nums">
            {student.objectiveSubmitted ? `${objScore.correctCount}/${objScore.totalActive}` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#5C5B53]">
            {student.objectiveSubmitted
              ? `Đạt ${objScore.percentage}% số câu đã xác nhận`
              : 'Chưa nộp bài thử thách'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-5">
          <p className="text-xs font-medium text-[#795B43]">Ghi chép cảm nhận</p>
          <p className="mt-2 text-3xl font-bold text-[#34352F] tabular-nums">
            {imageryNoteEntries.length + emotionNoteEntries.length + (student.messageReflection.trim() ? 1 : 0)}
          </p>
          <p className="mt-1 text-xs text-[#5C5B53]">
            {answeredOpenCount}/{openQuestions.length} câu hỏi mở đã trả lời
          </p>
        </div>

        <div className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-5">
          <p className="text-xs font-medium text-[#795B43]">Học liệu đã xem</p>
          <p className="mt-2 text-3xl font-bold text-[#34352F] tabular-nums">
            {student.viewedResourceIds.length}/{content.resources.length}
          </p>
          <p className="mt-1 text-xs text-[#5C5B53]">Trong kho học liệu số</p>
        </div>
      </section>

      {/* 5-Stage Journey Breakdown */}
      <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6">
        <h2 className="text-lg font-bold text-[#34352F]">Trạng thái 5 chặng học tập</h2>
        <div className="mt-4 divide-y divide-[#E3DAC3]">
          {stages.map((s) => {
            const Icon =
              s.status === 'completed'
                ? CheckCircle2
                : s.status === 'in_progress'
                ? PlayCircle
                : Circle;
            const color =
              s.status === 'completed'
                ? 'text-[#496B45]'
                : s.status === 'in_progress'
                ? 'text-[#9A6F22]'
                : 'text-[#795B43]';
            const label =
              s.status === 'completed'
                ? 'Đã hoàn thành'
                : s.status === 'in_progress'
                ? 'Đang thực hiện'
                : 'Chưa bắt đầu';

            return (
              <div
                key={s.stage}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3.5"
              >
                <div>
                  <div className="text-sm font-semibold text-[#34352F]">{s.title}</div>
                  <div className="text-xs text-[#5C5B53]">{s.subtitle}</div>
                </div>
                <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${color}`}>
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reflections & Open Answers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#34352F]">Cảm nhận cá nhân</h2>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="no-print text-xs font-semibold text-[#496B45] hover:underline"
            >
              Chỉnh sửa
            </button>
          </div>

          {student.messageReflection.trim() ? (
            <div className="rounded-xl bg-[#F7F3E8] p-4">
              <p className="text-xs font-semibold text-[#795B43] mb-1.5">
                Điều em cảm nhận được
              </p>
              <p className="font-literary italic text-sm leading-relaxed text-[#34352F]">
                {student.messageReflection}
              </p>
            </div>
          ) : (
            <p className="text-sm text-[#795B43]">
              Em chưa viết cảm nhận cuối bài tại Nhiệm vụ 5.
            </p>
          )}

          {imageryNoteEntries.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <h3 className="text-xs font-semibold text-[#795B43]">Ghi chú thế giới hình ảnh</h3>
              {imageryNoteEntries.map((item) => (
                <div key={item.title} className="rounded-xl border border-[#E3DAC3] p-3.5 text-sm">
                  <div className="font-semibold text-[#34352F]">{item.title}</div>
                  <p className="mt-1 text-[#4B4A42] leading-relaxed">{item.note}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#34352F]">Bài làm câu hỏi mở</h2>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="no-print text-xs font-semibold text-[#496B45] hover:underline"
            >
              Xem thử thách
            </button>
          </div>

          {openQuestions.map((q, idx) => {
            const ans = (student.openAnswers[q.id] ?? '').trim();
            const review = student.teacherReviews[q.id];
            return (
              <div key={q.id} className="rounded-xl bg-[#F7F3E8] p-4 space-y-2 text-sm">
                <div className="text-xs font-semibold text-[#795B43]">Câu mở {idx + 1}</div>
                <p className="font-medium text-[#34352F] leading-snug">{q.prompt}</p>
                {ans ? (
                  <p className="rounded-lg bg-[#FFFDF7] p-3 text-[#4B4A42] leading-relaxed">
                    {ans}
                  </p>
                ) : (
                  <p className="text-xs text-[#795B43]">Chưa trả lời</p>
                )}
                {review && (review.comment.trim() || review.score !== null) && (
                  <div className="rounded-lg bg-[#EEF3E6] p-3 text-xs text-[#2F4A2C]">
                    <span className="font-bold">
                      Nhận xét giáo viên
                      {review.score !== null ? ` (${review.score}/10)` : ''}:{' '}
                    </span>
                    {review.comment}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
