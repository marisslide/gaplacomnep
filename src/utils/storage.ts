import { AppContentData, StudentProgressState } from '../types/app';
import { INITIAL_CONTENT_DATA, INITIAL_STUDENT_STATE } from '../data/defaultData';

const CONTENT_KEY = 'glcn_teacher_content_v1';
const STUDENT_KEY = 'glcn_student_progress_v1';

export function loadContentData(): AppContentData {
  try {
    const raw = localStorage.getItem(CONTENT_KEY);
    if (!raw) return INITIAL_CONTENT_DATA;
    const parsed = JSON.parse(raw) as Partial<AppContentData>;
    return {
      ...INITIAL_CONTENT_DATA,
      ...parsed,
      lesson: { ...INITIAL_CONTENT_DATA.lesson, ...(parsed.lesson ?? {}) },
      author: { ...INITIAL_CONTENT_DATA.author, ...(parsed.author ?? {}) },
      textInfo: { ...INITIAL_CONTENT_DATA.textInfo, ...(parsed.textInfo ?? {}) },
      imageryCards: Array.isArray(parsed.imageryCards) ? parsed.imageryCards : INITIAL_CONTENT_DATA.imageryCards,
      emotionNodes: Array.isArray(parsed.emotionNodes) ? parsed.emotionNodes : INITIAL_CONTENT_DATA.emotionNodes,
      artistryCards: Array.isArray(parsed.artistryCards) ? parsed.artistryCards : INITIAL_CONTENT_DATA.artistryCards,
      messageThemes: Array.isArray(parsed.messageThemes) ? parsed.messageThemes : INITIAL_CONTENT_DATA.messageThemes,
      resources: Array.isArray(parsed.resources) ? parsed.resources : INITIAL_CONTENT_DATA.resources,
      questions: Array.isArray(parsed.questions) ? parsed.questions : INITIAL_CONTENT_DATA.questions,
    };
  } catch {
    return INITIAL_CONTENT_DATA;
  }
}

export function saveContentData(data: AppContentData): void {
  try {
    localStorage.setItem(CONTENT_KEY, JSON.stringify(data));
  } catch {
    // Storage quota or private mode fallback
  }
}

export function loadStudentState(): StudentProgressState {
  try {
    const raw = localStorage.getItem(STUDENT_KEY);
    if (!raw) return INITIAL_STUDENT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
    return {
      ...INITIAL_STUDENT_STATE,
      ...parsed,
      completedStages: Array.isArray(parsed.completedStages) ? parsed.completedStages : [],
      visitedTasks: Array.isArray(parsed.visitedTasks) ? parsed.visitedTasks : [],
      completedTasks: Array.isArray(parsed.completedTasks) ? parsed.completedTasks : [],
      imageryNotes: parsed.imageryNotes ?? {},
      emotionNotes: parsed.emotionNotes ?? {},
      artistryChecks: parsed.artistryChecks ?? {},
      viewedResourceIds: Array.isArray(parsed.viewedResourceIds) ? parsed.viewedResourceIds : [],
      objectiveAnswers: parsed.objectiveAnswers ?? {},
      openAnswers: parsed.openAnswers ?? {},
      openRubrics: parsed.openRubrics ?? {},
      teacherReviews: parsed.teacherReviews ?? {},
    };
  } catch {
    return INITIAL_STUDENT_STATE;
  }
}

export function saveStudentState(state: StudentProgressState): void {
  try {
    localStorage.setItem(
      STUDENT_KEY,
      JSON.stringify({ ...state, lastUpdatedAt: new Date().toISOString() })
    );
  } catch {
    // Storage quota or private mode fallback
  }
}

export type StageStatus = 'not_started' | 'in_progress' | 'completed';

export interface StageStatusSummary {
  stage: number;
  title: string;
  subtitle: string;
  status: StageStatus;
}

export function computeStageStatuses(
  content: AppContentData,
  student: StudentProgressState
): StageStatusSummary[] {
  const hasProfile = Boolean(student.profile?.fullName?.trim());
  const visitedAuthor = student.visitedTasks.includes('author');
  const visitedImagery = student.visitedTasks.includes('imagery');
  const visitedEmotions = student.visitedTasks.includes('emotions');
  const visitedArtistry = student.visitedTasks.includes('artistry');
  const visitedMessage = student.visitedTasks.includes('message');

  const stage1: StageStatus = hasProfile
    ? visitedAuthor || student.completedStages.includes(1)
      ? 'completed'
      : 'in_progress'
    : 'not_started';

  const explorationDoneCount = [
    student.completedTasks.includes('author'),
    student.completedTasks.includes('artistry'),
  ].filter(Boolean).length;
  const stage2: StageStatus =
    explorationDoneCount === 2 || student.completedStages.includes(2)
      ? 'completed'
      : visitedAuthor || visitedArtistry || Object.keys(student.artistryChecks).length > 0
      ? 'in_progress'
      : 'not_started';

  const imageryNoteCount = Object.values(student.imageryNotes).filter((v) => v.trim().length > 0).length;
  const emotionNoteCount = Object.values(student.emotionNotes).filter((v) => v.trim().length > 0).length;
  const stage3: StageStatus =
    (imageryNoteCount >= 1 && emotionNoteCount >= 1 && student.messageReflection.trim().length >= 10) ||
    student.completedStages.includes(3)
      ? 'completed'
      : visitedImagery || visitedEmotions || visitedMessage || imageryNoteCount > 0 || emotionNoteCount > 0
      ? 'in_progress'
      : 'not_started';

  const activeObjQuestions = content.questions.filter(
    (q) => q.kind !== 'open' && q.status === 'verified'
  );
  const answeredObjCount = activeObjQuestions.filter(
    (q) => student.objectiveAnswers[q.id] !== undefined
  ).length;
  const openQuestions = content.questions.filter((q) => q.kind === 'open');
  const answeredOpenCount = openQuestions.filter(
    (q) => (student.openAnswers[q.id] ?? '').trim().length > 0
  ).length;

  const stage4: StageStatus =
    (student.objectiveSubmitted && answeredOpenCount >= 1) || student.completedStages.includes(4)
      ? 'completed'
      : answeredObjCount > 0 || answeredOpenCount > 0
      ? 'in_progress'
      : 'not_started';

  const stage5: StageStatus =
    stage1 === 'completed' && stage2 === 'completed' && stage3 === 'completed' && stage4 === 'completed'
      ? 'completed'
      : student.completedStages.includes(5)
      ? 'completed'
      : student.viewedResourceIds.length > 0 || student.messageReflection.trim().length > 0
      ? 'in_progress'
      : 'not_started';

  return [
    {
      stage: 1,
      title: 'Chặng 1 – Khởi động',
      subtitle: 'Làm quen với văn bản và tác giả',
      status: stage1,
    },
    {
      stage: 2,
      title: 'Chặng 2 – Khám phá',
      subtitle: 'Tìm hiểu tri thức và nghệ thuật thơ',
      status: stage2,
    },
    {
      stage: 3,
      title: 'Chặng 3 – Cảm nhận',
      subtitle: 'Giải mã hình ảnh, cảm xúc và thông điệp',
      status: stage3,
    },
    {
      stage: 4,
      title: 'Chặng 4 – Thử thách',
      subtitle: 'Chinh phục câu hỏi đọc hiểu',
      status: stage4,
    },
    {
      stage: 5,
      title: 'Chặng 5 – Tổng kết',
      subtitle: 'Hệ thống hóa kiến thức và xem kết quả',
      status: stage5,
    },
  ];
}

export function computeOverallProgress(
  content: AppContentData,
  student: StudentProgressState
): number {
  const stages = computeStageStatuses(content, student);
  const weight = stages.reduce((acc, s) => {
    if (s.status === 'completed') return acc + 20;
    if (s.status === 'in_progress') return acc + 10;
    return acc;
  }, 0);
  return Math.min(100, Math.round(weight));
}

export interface ObjectiveScoreResult {
  totalActive: number;
  answeredCount: number;
  correctCount: number;
  percentage: number;
  pendingCount: number;
}

export function computeObjectiveScore(
  content: AppContentData,
  student: StudentProgressState
): ObjectiveScoreResult {
  const active = content.questions.filter((q) => q.kind !== 'open' && q.status === 'verified');
  const pendingCount = content.questions.filter((q) => q.kind !== 'open' && q.status === 'pending').length;

  let answeredCount = 0;
  let correctCount = 0;

  for (const q of active) {
    const ans = student.objectiveAnswers[q.id];
    if (ans !== undefined) {
      answeredCount++;
      if (q.kind === 'mcq' && ans === q.correctIndex) correctCount++;
      if (q.kind === 'truefalse' && ans === q.correctBool) correctCount++;
    }
  }

  return {
    totalActive: active.length,
    answeredCount,
    correctCount,
    percentage: active.length > 0 ? Math.round((correctCount / active.length) * 100) : 0,
    pendingCount,
  };
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
