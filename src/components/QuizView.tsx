import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  PenLine,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { AppContentData, StudentProgressState } from '../types/app';
import { computeObjectiveScore } from '../utils/storage';
import { PendingContentNotice } from './SharedUI';

interface QuizViewProps {
  content: AppContentData;
  student: StudentProgressState;
  onSelectObjectiveAnswer: (questionId: string, value: number | boolean) => void;
  onSubmitObjective: () => void;
  onResetObjective: () => void;
  onSaveOpenAnswer: (questionId: string, text: string) => void;
  onRateRubric: (questionId: string, criterionIndex: number, rating: number) => void;
  onOpenTeacher: () => void;
  onGoToResults: () => void;
}

const RUBRIC_LEVELS = [
  { value: 1, label: 'Cần bổ sung' },
  { value: 2, label: 'Đạt' },
  { value: 3, label: 'Tốt' },
];

export function QuizView({
  content,
  student,
  onSelectObjectiveAnswer,
  onSubmitObjective,
  onResetObjective,
  onSaveOpenAnswer,
  onRateRubric,
  onOpenTeacher,
  onGoToResults,
}: QuizViewProps) {
  const [tab, setTab] = useState<'objective' | 'open'>('objective');

  const activeObjective = content.questions.filter(
    (q) => q.kind !== 'open' && q.status === 'verified'
  );
  const pendingObjective = content.questions.filter(
    (q) => q.kind !== 'open' && q.status === 'pending'
  );
  const openQuestions = content.questions.filter((q) => q.kind === 'open');
  const score = computeObjectiveScore(content, student);

  const countWords = (text: string) =>
    text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#795B43]">
            Chặng 4 · Luyện tập & Đánh giá thường xuyên
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#34352F]">
            Thử thách đọc hiểu
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5B53]">
            Câu hỏi khách quan được chấm điểm tự động; câu hỏi mở có bảng tiêu chí tự đánh giá và nhận xét riêng của giáo viên.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToResults}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-4 py-2 text-xs font-semibold text-[#496B45] hover:bg-[#EFE9D8] whitespace-nowrap"
        >
          <span>Xem kết quả</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Tabs */}
      <div
        className="inline-flex rounded-2xl border border-[#E3DAC3] bg-[#EFE9D8]/70 p-1.5"
        role="tablist"
        aria-label="Phân loại câu hỏi"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'objective'}
          onClick={() => setTab('objective')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
            tab === 'objective'
              ? 'bg-[#FFFDF7] text-[#496B45] shadow-sm'
              : 'text-[#5C5B53] hover:text-[#34352F]'
          }`}
        >
          <ClipboardCheck className="h-4 w-4" />
          <span>Khách quan ({activeObjective.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'open'}
          onClick={() => setTab('open')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
            tab === 'open'
              ? 'bg-[#FFFDF7] text-[#496B45] shadow-sm'
              : 'text-[#5C5B53] hover:text-[#34352F]'
          }`}
        >
          <PenLine className="h-4 w-4" />
          <span>Câu hỏi mở ({openQuestions.length})</span>
        </button>
      </div>

      {/* Objective Section */}
      {tab === 'objective' && (
        <div className="space-y-6 animate-fade-in">
          {/* Score summary banner after submit */}
          {student.objectiveSubmitted && (
            <section className="rounded-2xl border border-[#A8B98A] bg-[#F2F5EC] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#496B45]">Kết quả tự động chấm</p>
                <h2 className="mt-1 text-2xl font-bold text-[#2F4A2C] tabular-nums">
                  {score.correctCount}/{score.totalActive} câu đúng ({score.percentage}%)
                </h2>
                <p className="mt-1 text-sm text-[#4B4A42]">
                  {score.percentage >= 80
                    ? 'Em nắm rất vững thông tin bài học và phương pháp đọc hiểu thơ trữ tình.'
                    : score.percentage >= 50
                    ? 'Em đã đạt nền tảng tốt. Hãy đọc kỹ phần giải thích ở các câu chưa đúng nhé.'
                    : 'Em hãy xem lại gợi ý giải thích và ôn tập lại khu vực Khám phá văn bản.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onResetObjective}
                className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl border border-[#496B45]/30 bg-[#FFFDF7] px-4 py-2.5 text-sm font-semibold text-[#496B45] hover:bg-[#F7F3E8] whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Làm lại</span>
              </button>
            </section>
          )}

          {/* Active Verified Questions */}
          <div className="space-y-4">
            {activeObjective.map((q, index) => {
              const userAns = student.objectiveAnswers[q.id];
              const isCorrect =
                q.kind === 'mcq'
                  ? userAns === q.correctIndex
                  : userAns === q.correctBool;

              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#795B43]">
                    <span className="font-bold tabular-nums">Câu {index + 1}</span>
                    <span>
                      {q.kind === 'mcq' ? 'Trắc nghiệm' : 'Đúng / Sai'} · {q.difficulty}
                    </span>
                  </div>

                  {q.excerpt && q.excerpt.trim() && (
                    <blockquote className="mt-3 rounded-xl bg-[#F7F3E8] p-3.5 font-literary italic text-sm text-[#34352F]">
                      {q.excerpt}
                    </blockquote>
                  )}

                  <h3 className="mt-2.5 text-base font-semibold leading-snug text-[#34352F]">
                    {q.prompt}
                  </h3>

                  {q.kind === 'mcq' && q.options && (
                    <div className="mt-4 grid grid-cols-1 gap-2.5">
                      {q.options.map((opt, optIdx) => {
                        const selected = userAns === optIdx;
                        const isRight = optIdx === q.correctIndex;
                        let style =
                          'border-[#E3DAC3] bg-[#FFFDF7] text-[#34352F] hover:border-[#496B45]';

                        if (student.objectiveSubmitted) {
                          if (isRight) {
                            style = 'border-[#496B45] bg-[#EEF3E6] text-[#2F4A2C] font-medium';
                          } else if (selected && !isRight) {
                            style = 'border-[#B45339] bg-[#FBECE7] text-[#7D2E1A]';
                          } else {
                            style = 'border-[#E3DAC3] bg-[#F7F3E8]/50 text-[#5C5B53]';
                          }
                        } else if (selected) {
                          style = 'border-[#496B45] bg-[#EEF3E6] text-[#2F4A2C] font-medium';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={student.objectiveSubmitted}
                            onClick={() => onSelectObjectiveAnswer(q.id, optIdx)}
                            className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-left text-sm transition-colors ${style} disabled:cursor-default`}
                          >
                            <span className="font-bold shrink-0">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                            {student.objectiveSubmitted && isRight && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#496B45] mt-0.5" />
                            )}
                            {student.objectiveSubmitted && selected && !isRight && (
                              <XCircle className="h-4 w-4 shrink-0 text-[#B45339] mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.kind === 'truefalse' && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {[
                        { val: true, label: 'Đúng' },
                        { val: false, label: 'Sai' },
                      ].map((choice) => {
                        const selected = userAns === choice.val;
                        const isRight = choice.val === q.correctBool;
                        let style =
                          'border-[#E3DAC3] bg-[#FFFDF7] text-[#34352F] hover:border-[#496B45]';

                        if (student.objectiveSubmitted) {
                          if (isRight) {
                            style = 'border-[#496B45] bg-[#EEF3E6] text-[#2F4A2C] font-semibold';
                          } else if (selected && !isRight) {
                            style = 'border-[#B45339] bg-[#FBECE7] text-[#7D2E1A] font-semibold';
                          }
                        } else if (selected) {
                          style = 'border-[#496B45] bg-[#EEF3E6] text-[#2F4A2C] font-semibold';
                        }

                        return (
                          <button
                            key={String(choice.val)}
                            type="button"
                            disabled={student.objectiveSubmitted}
                            onClick={() => onSelectObjectiveAnswer(q.id, choice.val)}
                            className={`inline-flex min-w-[120px] items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm transition-colors ${style}`}
                          >
                            <span>{choice.label}</span>
                            {student.objectiveSubmitted && isRight && (
                              <CheckCircle2 className="h-4 w-4 text-[#496B45]" />
                            )}
                            {student.objectiveSubmitted && selected && !isRight && (
                              <XCircle className="h-4 w-4 text-[#B45339]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {student.objectiveSubmitted && (
                    <div
                      className={`mt-4 rounded-xl p-3.5 text-xs leading-relaxed ${
                        isCorrect
                          ? 'bg-[#EEF3E6] text-[#2F4A2C]'
                          : 'bg-[#FBF3E0] text-[#6B4E16]'
                      }`}
                    >
                      <span className="font-bold">
                        {isCorrect ? 'Chính xác. ' : 'Cần lưu ý. '}
                      </span>
                      {q.explanation}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {!student.objectiveSubmitted && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-5">
              <p className="text-sm text-[#5C5B53]">
                Đã trả lời{' '}
                <strong className="text-[#34352F] tabular-nums">
                  {score.answeredCount}/{score.totalActive}
                </strong>{' '}
                câu hỏi đang hoạt động.
              </p>
              <button
                type="button"
                onClick={onSubmitObjective}
                className="inline-flex items-center gap-2 rounded-xl bg-[#496B45] px-6 py-3 text-sm font-semibold text-[#FFFDF7] hover:bg-[#385435]"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Nộp bài và chấm điểm</span>
              </button>
            </div>
          )}

          {/* Pending teacher-verified text-specific slots */}
          {pendingObjective.length > 0 && (
            <section className="space-y-3 pt-4 border-t border-[#E3DAC3]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-[#34352F]">
                  Câu hỏi gắn với văn bản ({pendingObjective.length})
                </h2>
                <span className="text-xs text-[#795B43]">Không tính vào điểm tự động khi chưa xác nhận</span>
              </div>
              {pendingObjective.map((q) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-dashed border-[#D8CEB3] bg-[#FFFDF7]/70 p-5 space-y-2.5"
                >
                  <div className="flex items-center gap-2 text-xs text-[#795B43]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{q.difficulty} · Chờ giáo viên cập nhật đáp án</span>
                  </div>
                  <p className="text-sm font-medium text-[#5C5B53]">{q.prompt}</p>
                  <PendingContentNotice
                    compact
                    message="Nội dung câu hỏi và đáp án chính thức đang được giáo viên cập nhật"
                    onOpenTeacher={onOpenTeacher}
                  />
                </div>
              ))}
            </section>
          )}
        </div>
      )}

      {/* Open-Ended Section */}
      {tab === 'open' && (
        <div className="space-y-6 animate-fade-in">
          <div className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-5">
            <p className="text-sm leading-relaxed text-[#4B4A42]">
              Câu hỏi mở được đánh giá riêng theo <strong>bảng tiêu chí tự đánh giá</strong> của học sinh và <strong>nhận xét trực tiếp của giáo viên</strong> (không cộng lẫn vào điểm trắc nghiệm tự động).
            </p>
          </div>

          {openQuestions.map((q, idx) => {
            const answer = student.openAnswers[q.id] ?? '';
            const rubric = student.openRubrics[q.id] ?? {};
            const teacherReview = student.teacherReviews[q.id];
            const criteria = q.rubricCriteria ?? [];
            const selfTotal = criteria.reduce((sum, _, cIdx) => sum + (rubric[cIdx] ?? 0), 0);
            const maxSelf = criteria.length * 3;

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 space-y-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#795B43]">
                    <span className="font-bold">Câu hỏi mở {idx + 1} · {q.difficulty}</span>
                    <span className="tabular-nums">{countWords(answer)} từ</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold leading-snug text-[#34352F]">
                    {q.prompt}
                  </h3>
                </div>

                <textarea
                  rows={5}
                  value={answer}
                  onChange={(e) => onSaveOpenAnswer(q.id, e.target.value)}
                  placeholder="Viết câu trả lời của em tại đây..."
                  className="w-full rounded-xl border border-[#D8CEB3] bg-[#F7F3E8]/45 p-4 text-sm leading-relaxed text-[#34352F] placeholder:text-[#9A9585] focus:border-[#496B45] focus:bg-[#FFFDF7] focus:outline-none"
                />

                {/* Self-Assessment Rubric */}
                {criteria.length > 0 && (
                  <div className="rounded-xl bg-[#F7F3E8] p-5 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#34352F]">
                        Tự đánh giá theo tiêu chí
                      </h4>
                      <span className="text-xs font-semibold text-[#496B45] tabular-nums">
                        {selfTotal}/{maxSelf} điểm tự đánh giá
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {criteria.map((criterion, cIdx) => (
                        <div
                          key={cIdx}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#E3DAC3] pt-2.5"
                        >
                          <span className="text-xs sm:text-sm text-[#4B4A42]">{criterion}</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {RUBRIC_LEVELS.map((lvl) => {
                              const active = rubric[cIdx] === lvl.value;
                              return (
                                <button
                                  key={lvl.value}
                                  type="button"
                                  onClick={() => onRateRubric(q.id, cIdx, lvl.value)}
                                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                                    active
                                      ? 'bg-[#496B45] text-[#FFFDF7]'
                                      : 'bg-[#FFFDF7] text-[#5C5B53] hover:bg-[#EFE9D8]'
                                  }`}
                                >
                                  {lvl.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Teacher feedback if provided */}
                {teacherReview && (teacherReview.comment.trim() || teacherReview.score !== null) && (
                  <div className="rounded-xl border border-[#A8B98A] bg-[#F2F5EC] p-4 text-sm">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-bold text-[#2F4A2C]">Nhận xét của giáo viên</span>
                      {teacherReview.score !== null && (
                        <span className="font-bold text-[#496B45] tabular-nums">
                          {teacherReview.score}/10 điểm
                        </span>
                      )}
                    </div>
                    {teacherReview.comment.trim() && (
                      <p className="mt-1.5 text-[#34352F] leading-relaxed">
                        {teacherReview.comment}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onGoToResults}
              className="inline-flex items-center gap-2 rounded-xl bg-[#496B45] px-6 py-3 text-sm font-semibold text-[#FFFDF7] hover:bg-[#385435]"
            >
              <span>Xem tổng kết kết quả</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
