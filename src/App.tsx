/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  AppContentData,
  ExploreTaskId,
  NavSection,
  StudentProfile,
  StudentProgressState,
} from './types/app';
import { INITIAL_CONTENT_DATA, INITIAL_STUDENT_STATE } from './data/defaultData';
import {
  computeOverallProgress,
  loadContentData,
  loadStudentState,
  saveContentData,
  saveStudentState,
} from './utils/storage';
import { SidebarLayout } from './components/SidebarLayout';
import { HomeView } from './components/HomeView';
import { ExploreView } from './components/ExploreView';
import { LibraryView } from './components/LibraryView';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import { TeacherView } from './components/TeacherView';

export default function App() {
  const [content, setContent] = useState<AppContentData>(() => loadContentData());
  const [student, setStudent] = useState<StudentProgressState>(() => loadStudentState());
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [exploreInitialTask, setExploreInitialTask] = useState<ExploreTaskId>('author');
  const [presentationMode, setPresentationMode] = useState(false);
  const [confirmResetProgress, setConfirmResetProgress] = useState(false);

  useEffect(() => {
    saveContentData(content);
  }, [content]);

  useEffect(() => {
    saveStudentState(student);
  }, [student]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeSection]);

  const handleNavigate = useCallback((section: NavSection, task?: ExploreTaskId) => {
    if (task) setExploreInitialTask(task);
    setActiveSection(section);
  }, []);

  const handleSaveProfile = useCallback((profile: StudentProfile) => {
    setStudent((prev) => ({
      ...prev,
      profile,
      completedStages: prev.completedStages.includes(1)
        ? prev.completedStages
        : [...prev.completedStages],
    }));
  }, []);

  const handleTaskVisit = useCallback((taskId: ExploreTaskId) => {
    setStudent((prev) =>
      prev.visitedTasks.includes(taskId)
        ? prev
        : { ...prev, visitedTasks: [...prev.visitedTasks, taskId] }
    );
  }, []);

  const handleTaskComplete = useCallback((taskId: ExploreTaskId) => {
    setStudent((prev) =>
      prev.completedTasks.includes(taskId)
        ? prev
        : { ...prev, completedTasks: [...prev.completedTasks, taskId] }
    );
  }, []);

  const handleSaveImageryNote = useCallback((cardId: string, note: string) => {
    setStudent((prev) => ({
      ...prev,
      imageryNotes: { ...prev.imageryNotes, [cardId]: note },
    }));
  }, []);

  const handleSaveEmotionNote = useCallback((nodeId: string, note: string) => {
    setStudent((prev) => ({
      ...prev,
      emotionNotes: { ...prev.emotionNotes, [nodeId]: note },
    }));
  }, []);

  const handleSaveArtistryCheck = useCallback((cardId: string, optionIndex: number) => {
    setStudent((prev) => ({
      ...prev,
      artistryChecks: { ...prev.artistryChecks, [cardId]: optionIndex },
    }));
  }, []);

  const handleSaveMessageReflection = useCallback((text: string) => {
    setStudent((prev) => ({
      ...prev,
      messageReflection: text,
    }));
  }, []);

  const handleViewResource = useCallback((id: string) => {
    setStudent((prev) =>
      prev.viewedResourceIds.includes(id)
        ? prev
        : { ...prev, viewedResourceIds: [...prev.viewedResourceIds, id] }
    );
  }, []);

  const handleSelectObjectiveAnswer = useCallback(
    (questionId: string, value: number | boolean) => {
      setStudent((prev) => ({
        ...prev,
        objectiveAnswers: { ...prev.objectiveAnswers, [questionId]: value },
      }));
    },
    []
  );

  const handleSubmitObjective = useCallback(() => {
    setStudent((prev) => ({
      ...prev,
      objectiveSubmitted: true,
    }));
  }, []);

  const handleResetObjective = useCallback(() => {
    setStudent((prev) => ({
      ...prev,
      objectiveAnswers: {},
      objectiveSubmitted: false,
    }));
  }, []);

  const handleSaveOpenAnswer = useCallback((questionId: string, text: string) => {
    setStudent((prev) => ({
      ...prev,
      openAnswers: { ...prev.openAnswers, [questionId]: text },
    }));
  }, []);

  const handleRateRubric = useCallback(
    (questionId: string, criterionIndex: number, rating: number) => {
      setStudent((prev) => ({
        ...prev,
        openRubrics: {
          ...prev.openRubrics,
          [questionId]: {
            ...(prev.openRubrics[questionId] ?? {}),
            [criterionIndex]: rating,
          },
        },
      }));
    },
    []
  );

  const handleSaveTeacherReview = useCallback(
    (questionId: string, score: number | null, comment: string) => {
      setStudent((prev) => ({
        ...prev,
        teacherReviews: {
          ...prev.teacherReviews,
          [questionId]: {
            score,
            comment,
            reviewedAt: new Date().toISOString(),
          },
        },
      }));
    },
    []
  );

  const overallProgress = computeOverallProgress(content, student);

  return (
    <>
      <SidebarLayout
        activeSection={activeSection}
        onSelectSection={(sec) => handleNavigate(sec)}
        overallProgress={overallProgress}
        studentName={student.profile?.fullName}
        studentClass={student.profile?.className}
        presentationMode={presentationMode}
        onTogglePresentation={() => setPresentationMode((p) => !p)}
      >
        {activeSection === 'home' && (
          <HomeView
            content={content}
            student={student}
            onSaveProfile={handleSaveProfile}
            onNavigate={handleNavigate}
          />
        )}

        {activeSection === 'explore' && (
          <ExploreView
            content={content}
            student={student}
            initialTask={exploreInitialTask}
            onTaskVisit={handleTaskVisit}
            onTaskComplete={handleTaskComplete}
            onSaveImageryNote={handleSaveImageryNote}
            onSaveEmotionNote={handleSaveEmotionNote}
            onSaveArtistryCheck={handleSaveArtistryCheck}
            onSaveMessageReflection={handleSaveMessageReflection}
            onOpenTeacher={() => handleNavigate('teacher')}
            onGoToQuiz={() => handleNavigate('quiz')}
          />
        )}

        {activeSection === 'library' && (
          <LibraryView
            content={content}
            viewedIds={student.viewedResourceIds}
            onViewResource={handleViewResource}
            onOpenTeacher={() => handleNavigate('teacher')}
          />
        )}

        {activeSection === 'quiz' && (
          <QuizView
            content={content}
            student={student}
            onSelectObjectiveAnswer={handleSelectObjectiveAnswer}
            onSubmitObjective={handleSubmitObjective}
            onResetObjective={handleResetObjective}
            onSaveOpenAnswer={handleSaveOpenAnswer}
            onRateRubric={handleRateRubric}
            onOpenTeacher={() => handleNavigate('teacher')}
            onGoToResults={() => handleNavigate('results')}
          />
        )}

        {activeSection === 'results' && (
          <ResultsView
            content={content}
            student={student}
            onNavigate={(sec) => handleNavigate(sec)}
            onResetStudentProgress={() => setConfirmResetProgress(true)}
          />
        )}

        {activeSection === 'teacher' && (
          <TeacherView
            content={content}
            student={student}
            onUpdateContent={setContent}
            onSaveTeacherReview={handleSaveTeacherReview}
            onResetAllContent={() => setContent(INITIAL_CONTENT_DATA)}
          />
        )}
      </SidebarLayout>

      {/* In-app Reset Progress Confirmation Modal (no window.confirm) */}
      {confirmResetProgress && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#34352F]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E3DAC3] bg-[#FFFDF7] p-6 shadow-xl animate-fade-in">
            <h2 className="text-lg font-bold text-[#34352F]">Làm mới tiến độ học tập?</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5B53]">
              Hành động này sẽ xóa các ghi chú cảm nhận và kết quả bài làm của học sinh trên thiết bị này. Ngữ liệu do giáo viên cập nhật vẫn được giữ nguyên.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetProgress(false)}
                className="rounded-xl px-4 py-2 text-sm font-medium text-[#5C5B53] hover:bg-[#F7F3E8]"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudent(INITIAL_STUDENT_STATE);
                  setConfirmResetProgress(false);
                }}
                className="rounded-xl bg-[#8C3B2A] px-4 py-2 text-sm font-semibold text-[#FFFDF7] hover:bg-[#732E20]"
              >
                Xác nhận làm mới
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
