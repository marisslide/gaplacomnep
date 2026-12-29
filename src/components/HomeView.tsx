import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Lock,
  PlayCircle,
  UserCheck,
  X,
} from 'lucide-react';
import {
  AppContentData,
  ExploreTaskId,
  NavSection,
  StudentProfile,
  StudentProgressState,
} from '../types/app';
import { ASSET_IMAGES } from '../data/defaultData';
import { computeStageStatuses, StageStatus } from '../utils/storage';
import { IllustrationFrame, PendingContentNotice, RiceLeafLogo } from './SharedUI';

interface HomeViewProps {
  content: AppContentData;
  student: StudentProgressState;
  onSaveProfile: (profile: StudentProfile) => void;
  onNavigate: (section: NavSection, task?: ExploreTaskId) => void;
}

const STATUS_LABEL: Record<StageStatus, { text: string; colorClass: string; Icon: typeof Circle }> = {
  not_started: {
    text: 'Chưa bắt đầu',
    colorClass: 'text-[#795B43]',
    Icon: Circle,
  },
  in_progress: {
    text: 'Đang thực hiện',
    colorClass: 'text-[#9A6F22]',
    Icon: PlayCircle,
  },
  completed: {
    text: 'Đã hoàn thành',
    colorClass: 'text-[#496B45]',
    Icon: CheckCircle2,
  },
};

export function HomeView({ content, student, onSaveProfile, onNavigate }: HomeViewProps) {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [fullName, setFullName] = useState(student.profile?.fullName ?? '');
  const [className, setClassName] = useState(student.profile?.className ?? '7A1');
  const [schoolName, setSchoolName] = useState(student.profile?.schoolName ?? '');
  const [formError, setFormError] = useState('');

  const stages = computeStageStatuses(content, student);
  const sequentialMode = content.lesson.sequentialMode;

  const handleStartClick = () => {
    if (!student.profile) {
      setShowProfileModal(true);
    } else {
      onNavigate('explore', 'author');
    }
  };

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setFormError('Em hãy nhập họ và tên để bắt đầu lưu tiến độ nhé.');
      return;
    }
    if (!className.trim()) {
      setFormError('Em hãy nhập lớp của mình.');
      return;
    }
    setFormError('');
    onSaveProfile({
      fullName: fullName.trim(),
      className: className.trim(),
      schoolName: schoolName.trim(),
      startedAt: student.profile?.startedAt ?? new Date().toISOString(),
    });
    setShowProfileModal(false);
  };

  const isStageLocked = (stageNumber: number): boolean => {
    if (!sequentialMode || stageNumber === 1) return false;
    const prev = stages.find((s) => s.stage === stageNumber - 1);
    return prev?.status !== 'completed';
  };

  const handleStageClick = (stageNumber: number) => {
    if (isStageLocked(stageNumber)) return;
    if (!student.profile && stageNumber === 1) {
      setShowProfileModal(true);
      return;
    }
    switch (stageNumber) {
      case 1:
        onNavigate('explore', 'author');
        break;
      case 2:
        onNavigate('explore', 'artistry');
        break;
      case 3:
        onNavigate('explore', 'imagery');
        break;
      case 4:
        onNavigate('quiz');
        break;
      case 5:
        onNavigate('results');
        break;
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-stretch overflow-hidden rounded-3xl border border-[#E3DAC3] bg-[#FFFDF7]">
        {/* Left Copy */}
        <div className="lg:col-span-6 flex flex-col justify-between p-7 sm:p-10 lg:p-11">
          <div>
            <div className="flex items-center gap-3">
              <RiceLeafLogo className="h-11 w-11 shrink-0" />
              <div className="text-xs font-medium text-[#795B43]">
                <span>{content.lesson.subject}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>{content.lesson.unit}</span>
              </div>
            </div>

            <h1 className="mt-7 text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.12] tracking-tight text-[#34352F] text-balance">
              Gặp lá cơm nếp
              <span className="block mt-1 text-[#496B45]">Hành trình đọc hiểu</span>
            </h1>

            <p className="mt-3 text-sm font-medium text-[#795B43]">
              {content.lesson.englishSubtitle}
              <span aria-hidden="true" className="mx-2">·</span>
              <span>Tác giả: {content.lesson.authorName}</span>
            </p>

            <p className="mt-6 text-[15px] leading-[1.7] text-[#4B4A42] font-literary italic max-w-[48ch]">
              “Đôi khi, một chiếc lá nhỏ bé cũng có thể đánh thức cả miền ký ức. Hãy cùng bước vào hành trình khám phá những hình ảnh, cảm xúc và thông điệp sâu sắc trong bài thơ Gặp lá cơm nếp.”
            </p>
            <p className="mt-2 text-xs text-[#795B43]">
              Lời giới thiệu do ứng dụng biên soạn · {content.lesson.bookSeries}, {content.lesson.volume}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleStartClick}
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#496B45] px-6 py-3.5 text-sm font-semibold text-[#FFFDF7] transition-all hover:bg-[#385435] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#496B45] whitespace-nowrap"
            >
              <span>{student.profile ? 'Tiếp tục hành trình' : 'Bắt đầu hành trình'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D8CEB3] bg-[#F7F3E8] px-5 py-3.5 text-sm font-medium text-[#34352F] transition-colors hover:bg-[#EFE9D8] whitespace-nowrap"
            >
              <UserCheck className="h-4 w-4 text-[#496B45]" />
              <span>{student.profile ? `${student.profile.fullName}` : 'Hồ sơ học sinh'}</span>
            </button>
          </div>
        </div>

        {/* Right Cinematic Illustration */}
        <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[340px] lg:min-h-full overflow-hidden bg-[#EFE9D8]">
          <IllustrationFrame
            src={ASSET_IMAGES.hero}
            alt="Minh họa 3D lá cơm nếp trong nắng sớm bên gian bếp lửa và cánh đồng lúa quê hương"
            motif="leaf"
            aspectClass="h-full w-full"
            className="h-full w-full"
          />
          {/* Subtle atmospheric warm veil */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#34352F]/25 via-transparent to-[#E5BD6A]/15"
            aria-hidden="true"
          />
          {/* Subtle drifting smoke highlight */}
          <div
            className="animate-smoke-rise pointer-events-none absolute left-[24%] top-[18%] h-32 w-24 rounded-full bg-[#FFFDF7]/20 blur-2xl"
            aria-hidden="true"
          />
          {/* Subtle floating light accent */}
          <div
            className="animate-float-leaf pointer-events-none absolute bottom-5 right-5 rounded-xl bg-[#34352F]/58 px-4 py-2.5 text-xs text-[#FFFDF7] backdrop-blur-sm max-w-[260px]"
          >
            Minh họa không gian làng quê và lá cơm nếp · Gợi cảm hứng đọc hiểu văn bản
          </div>
        </div>
      </section>

      {/* Poem Access Strip */}
      <section className="rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFE9D8] text-[#496B45]">
              <BookOpen className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#34352F]">
                Văn bản: {content.lesson.textTitle} — {content.lesson.authorName}
              </h2>
              <p className="mt-0.5 text-sm text-[#5C5B53]">
                {content.lesson.poemFullText.trim()
                  ? 'Ngữ liệu văn bản đã được giáo viên cập nhật để em đối chiếu khi làm nhiệm vụ.'
                  : 'Hãy mở sách giáo khoa Ngữ văn 7 (Tập 1, Bài 2) khi thực hiện các nhiệm vụ đọc hiểu.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore', 'author')}
            className="shrink-0 whitespace-nowrap rounded-xl border border-[#D8CEB3] px-4 py-2.5 text-sm font-medium text-[#496B45] transition-colors hover:bg-[#F7F3E8]"
          >
            Xem thông tin văn bản
          </button>
        </div>

        {!content.lesson.poemFullText.trim() && (
          <div className="mt-4">
            <PendingContentNotice
              compact
              message="Toàn văn tác phẩm chưa được nhập — Nội dung đang được giáo viên cập nhật"
              onOpenTeacher={() => onNavigate('teacher')}
            />
          </div>
        )}
      </section>

      {/* Journey Map — 5 Stages */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#34352F]">
              Bản đồ hành trình
            </h2>
            <p className="mt-1 text-sm text-[#5C5B53]">
              {sequentialMode
                ? 'Chế độ học tuần tự đang bật: hãy hoàn thành lần lượt từng chặng.'
                : 'Chọn bất kỳ chặng nào để khám phá, cảm nhận và luyện tập đọc hiểu.'}
            </p>
          </div>
          <div className="text-xs font-medium text-[#795B43]">
            <span>{stages.filter((s) => s.status === 'completed').length}/5 chặng hoàn thành</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {stages.map((stage) => {
            const locked = isStageLocked(stage.stage);
            const meta = STATUS_LABEL[stage.status];
            const StatusIcon = locked ? Lock : meta.Icon;
            return (
              <button
                key={stage.stage}
                type="button"
                onClick={() => handleStageClick(stage.stage)}
                disabled={locked}
                className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                  locked
                    ? 'cursor-not-allowed border-[#E3DAC3] bg-[#EFE9D8]/60 opacity-75'
                    : stage.status === 'completed'
                    ? 'border-[#A8B98A] bg-[#F2F5EC] hover:border-[#496B45]'
                    : 'border-[#E3DAC3] bg-[#FFFDF7] hover:border-[#496B45] hover:-translate-y-0.5'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#795B43] tabular-nums">
                      0{stage.stage}
                    </span>
                    <Compass
                      className={`h-4 w-4 ${
                        stage.status === 'completed' ? 'text-[#496B45]' : 'text-[#A8B98A]'
                      }`}
                      strokeWidth={1.75}
                    />
                  </div>
                  <h3 className="mt-4 text-[15px] font-bold leading-snug text-[#34352F] group-hover:text-[#496B45] transition-colors">
                    {stage.title.replace(/^Chặng \d+ – /, '')}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C5B53]">
                    {stage.subtitle}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-1.5 border-t border-[#E3DAC3]/80 pt-3 text-xs font-medium">
                  <StatusIcon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      locked ? 'text-[#795B43]' : meta.colorClass
                    }`}
                  />
                  <span className={locked ? 'text-[#795B43]' : meta.colorClass}>
                    {locked ? 'Chờ hoàn thành chặng trước' : meta.text}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quiet pedagogical guidance row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-[#E3DAC3] pt-8">
        <div>
          <h3 className="text-sm font-bold text-[#34352F]">Đọc dựa trên ngữ liệu xác thực</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5C5B53]">
            Mọi câu thơ, dẫn chứng và nhận định phân tích chỉ hiển thị khi được giáo viên xác nhận từ sách giáo khoa hoặc tài liệu chính thức.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#34352F]">Tự học và lưu tiến độ</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5C5B53]">
            Ghi chép cảm nhận, bài làm thử thách và kết quả tự đánh giá đều được lưu cục bộ trên thiết bị để em quay lại bất cứ lúc nào.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#34352F]">Sẵn sàng cho lớp học</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5C5B53]">
            Giáo viên có thể bật Chế độ trình chiếu 16:9 khi dạy trên máy chiếu và tùy chỉnh nội dung bài học ngay trong Chế độ giáo viên.
          </p>
        </div>
      </section>

      {/* Student Profile Modal */}
      {showProfileModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#34352F]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 sm:p-7 shadow-xl animate-fade-in">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="profile-modal-title" className="text-lg font-bold text-[#34352F]">
                  Hồ sơ học sinh
                </h2>
                <p className="mt-1 text-sm text-[#5C5B53]">
                  Thông tin chỉ được lưu cục bộ trên thiết bị này để ghi nhận tiến độ học tập.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                aria-label="Đóng"
                className="rounded-lg p-1.5 text-[#5C5B53] hover:bg-[#F7F3E8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitProfile} className="mt-6 space-y-4">
              <div>
                <label htmlFor="student-name" className="block text-sm font-medium text-[#34352F]">
                  Họ và tên <span className="text-[#9B3B2B]">*</span>
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Minh Anh"
                  className="mt-1.5 w-full rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-3.5 py-2.5 text-sm text-[#34352F] placeholder:text-[#9A9585] focus:border-[#496B45] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="student-class" className="block text-sm font-medium text-[#34352F]">
                  Lớp <span className="text-[#9B3B2B]">*</span>
                </label>
                <input
                  id="student-class"
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="Ví dụ: 7A1"
                  className="mt-1.5 w-full rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-3.5 py-2.5 text-sm text-[#34352F] placeholder:text-[#9A9585] focus:border-[#496B45] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="student-school" className="block text-sm font-medium text-[#34352F]">
                  Trường <span className="text-xs font-normal text-[#795B43]">(không bắt buộc)</span>
                </label>
                <input
                  id="student-school"
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Có thể bỏ qua nếu không yêu cầu"
                  className="mt-1.5 w-full rounded-xl border border-[#D8CEB3] bg-[#FFFDF7] px-3.5 py-2.5 text-sm text-[#34352F] placeholder:text-[#9A9585] focus:border-[#496B45] focus:outline-none"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#9B3B2B]" role="alert">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#5C5B53] hover:bg-[#F7F3E8]"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#496B45] px-5 py-2.5 text-sm font-semibold text-[#FFFDF7] transition-colors hover:bg-[#385435]"
                >
                  Vào học
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
