export type NavSection =
  | 'home'
  | 'explore'
  | 'library'
  | 'quiz'
  | 'results'
  | 'teacher';

export type ExploreTaskId =
  | 'author'
  | 'imagery'
  | 'emotions'
  | 'artistry'
  | 'message';

export type LibraryCategory =
  | 'images'
  | 'media'
  | 'worksheets'
  | 'mindmaps'
  | 'references';

export type VerificationStatus = 'verified' | 'pending';

export interface LessonMetadata {
  appName: string;
  englishSubtitle: string;
  subject: string;
  bookSeries: string;
  volume: string;
  unit: string;
  textTitle: string;
  authorName: string;
  targetGrade: string;
  poemFullText: string;
  poemSourceNote: string;
  poemStatus: VerificationStatus;
  sequentialMode: boolean;
}

export interface AuthorProfileData {
  name: string;
  overview: string;
  styleHighlights: string;
  roleInLesson: string;
  status: VerificationStatus;
}

export interface TextInfoData {
  title: string;
  author: string;
  positionInLesson: string;
  poeticForm: string;
  expressiveMode: string;
  compositionContext: string;
  generalContent: string;
  structureNotes: string;
  status: VerificationStatus;
}

export interface ImageryCardItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  svgMotif: 'leaf' | 'mother' | 'hearth' | 'field' | 'path' | 'memory';
  excerpt: string;
  contentNote: string;
  significance: string;
  guidingQuestion: string;
  status: VerificationStatus;
}

export interface EmotionNodeItem {
  id: string;
  order: number;
  label: string;
  toneDescription: string;
  excerpt: string;
  explanation: string;
  guidingQuestion: string;
  status: VerificationStatus;
}

export interface ArtistryCardItem {
  id: string;
  title: string;
  evidence: string;
  commentary: string;
  expressiveEffect: string;
  exampleText: string;
  quickCheckQuestion: string;
  quickCheckOptions: string[];
  quickCheckAnswerIndex: number;
  quickCheckStatus: VerificationStatus;
  status: VerificationStatus;
}

export interface MessageThemeItem {
  id: string;
  title: string;
  description: string;
  evidenceNote: string;
  status: VerificationStatus;
}

export interface DigitalResourceItem {
  id: string;
  category: LibraryCategory;
  title: string;
  description: string;
  sourceLabel: string;
  imageUrl?: string;
  externalUrl?: string;
  contentBody?: string;
  svgMotif?: 'leaf' | 'mother' | 'hearth' | 'field' | 'path' | 'mindmap' | 'audio' | 'sheet' | 'book';
  status: VerificationStatus;
}

export type QuestionKind = 'mcq' | 'truefalse' | 'open';

export interface QuestionItem {
  id: string;
  kind: QuestionKind;
  scope: 'general' | 'text';
  difficulty: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng';
  prompt: string;
  excerpt?: string;
  options?: string[];
  correctIndex?: number;
  correctBool?: boolean;
  explanation: string;
  rubricCriteria?: string[];
  status: VerificationStatus;
}

export interface AppContentData {
  lesson: LessonMetadata;
  author: AuthorProfileData;
  textInfo: TextInfoData;
  imageryCards: ImageryCardItem[];
  emotionNodes: EmotionNodeItem[];
  artistryCards: ArtistryCardItem[];
  messageThemes: MessageThemeItem[];
  resources: DigitalResourceItem[];
  questions: QuestionItem[];
}

export interface StudentProfile {
  fullName: string;
  className: string;
  schoolName: string;
  startedAt: string;
}

export interface RubricRating {
  [criterionIndex: number]: number; // 0 (not rated), 1, 2, 3
}

export interface TeacherOpenReview {
  score: number | null;
  comment: string;
  reviewedAt: string;
}

export interface StudentProgressState {
  profile: StudentProfile | null;
  completedStages: number[]; // 1..5
  visitedTasks: ExploreTaskId[];
  completedTasks: ExploreTaskId[];
  imageryNotes: Record<string, string>;
  emotionNotes: Record<string, string>;
  artistryChecks: Record<string, number>; // cardId -> selectedOptionIndex
  messageReflection: string;
  viewedResourceIds: string[];
  objectiveAnswers: Record<string, number | boolean>;
  objectiveSubmitted: boolean;
  openAnswers: Record<string, string>;
  openRubrics: Record<string, RubricRating>;
  teacherReviews: Record<string, TeacherOpenReview>;
  lastUpdatedAt: string;
}
