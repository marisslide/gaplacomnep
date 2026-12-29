import React from 'react';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  FolderOpen,
  Home,
  Minimize2,
  Presentation,
  Settings,
} from 'lucide-react';
import { NavSection } from '../types/app';
import { RiceLeafLogo } from './SharedUI';

interface SidebarLayoutProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  overallProgress: number;
  studentName?: string;
  studentClass?: string;
  presentationMode: boolean;
  onTogglePresentation: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'Trang chủ', shortLabel: 'Trang chủ', icon: Home },
  { id: 'explore', label: 'Khám phá văn bản', shortLabel: 'Khám phá', icon: BookOpen },
  { id: 'library', label: 'Kho học liệu số', shortLabel: 'Học liệu', icon: FolderOpen },
  { id: 'quiz', label: 'Thử thách đọc hiểu', shortLabel: 'Thử thách', icon: ClipboardCheck },
  { id: 'results', label: 'Kết quả học tập', shortLabel: 'Kết quả', icon: Award },
];

export function SidebarLayout({
  activeSection,
  onSelectSection,
  overallProgress,
  studentName,
  studentClass,
  presentationMode,
  onTogglePresentation,
  children,
}: SidebarLayoutProps) {
  if (presentationMode) {
    return (
      <div className="min-h-screen bg-[#F7F3E8] text-[#34352F] flex flex-col">
        <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E3DAC3] bg-[#FFFDF7]/95 px-6 py-3 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => onSelectSection('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <RiceLeafLogo className="w-8 h-8" />
            <span className="text-base font-bold tracking-tight text-[#34352F]">
              Gặp lá cơm nếp
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1" aria-label="Điều hướng trình chiếu">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#496B45] text-[#FFFDF7]'
                      : 'text-[#5C5B53] hover:bg-[#EFE9D8] hover:text-[#34352F]'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onTogglePresentation}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#D8CEB3] bg-[#F7F3E8] px-3.5 py-2 text-sm font-semibold text-[#34352F] transition-colors hover:bg-[#EFE9D8]"
          >
            <Minimize2 className="h-4 w-4" />
            <span>Thoát trình chiếu</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-6 py-8 md:px-12 md:py-10 text-[1.06rem]">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F7F3E8] text-[#34352F]">
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-[272px] lg:shrink-0 lg:flex-col border-r border-[#E3DAC3] bg-[#FFFDF7] sticky top-0 h-screen">
        <div className="flex flex-col h-full p-5">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectSection('home')}
            className="flex items-center gap-3 text-left rounded-xl p-1.5 -mx-1.5 transition-colors hover:bg-[#F7F3E8]"
          >
            <RiceLeafLogo className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <div className="text-[15px] font-bold leading-snug text-[#34352F] truncate">
                Gặp lá cơm nếp
              </div>
              <div className="text-xs text-[#795B43] truncate">
                Hành trình đọc hiểu
              </div>
            </div>
          </button>

          {/* Progress summary */}
          <div className="mt-6 rounded-xl bg-[#F7F3E8] p-3.5">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-[#795B43]">Tiến độ hành trình</span>
              <span className="font-bold text-[#496B45] tabular-nums">{overallProgress}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E3DAC3]">
              <div
                className="h-full rounded-full bg-[#496B45] transition-all duration-500 ease-out"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
            {studentName && (
              <p className="mt-2.5 truncate text-xs text-[#5C5B53]">
                {studentName}
                {studentClass ? ` · Lớp ${studentClass}` : ''}
              </p>
            )}
          </div>

          {/* Primary Nav */}
          <nav className="mt-6 flex-1 space-y-1" aria-label="Khu vực học tập chính">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#496B45] text-[#FFFDF7]'
                      : 'text-[#5C5B53] hover:bg-[#F7F3E8] hover:text-[#34352F]'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={isActive ? 2 : 1.75} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Bottom utilities */}
          <div className="mt-4 space-y-1.5 border-t border-[#E3DAC3] pt-4">
            <button
              type="button"
              onClick={onTogglePresentation}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#5C5B53] transition-colors hover:bg-[#F7F3E8] hover:text-[#34352F] whitespace-nowrap"
            >
              <Presentation className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
              <span>Chế độ trình chiếu</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('teacher')}
              aria-current={activeSection === 'teacher' ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                activeSection === 'teacher'
                  ? 'bg-[#795B43] text-[#FFFDF7]'
                  : 'text-[#795B43] hover:bg-[#F7F3E8]'
              }`}
            >
              <Settings className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
              <span>Chế độ giáo viên</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Tablet / Mobile Compact Top Bar */}
        <header className="no-print lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#E3DAC3] bg-[#FFFDF7]/95 px-4 py-2.5 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => onSelectSection('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <RiceLeafLogo className="w-8 h-8" />
            <span className="text-sm font-bold text-[#34352F]">Gặp lá cơm nếp</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline text-xs font-semibold text-[#496B45] tabular-nums mr-1">
              {overallProgress}%
            </span>
            <button
              type="button"
              onClick={onTogglePresentation}
              title="Chế độ trình chiếu"
              aria-label="Chế độ trình chiếu"
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5C5B53] hover:bg-[#F7F3E8]"
            >
              <Presentation className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('teacher')}
              title="Chế độ giáo viên"
              aria-label="Chế độ giáo viên"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                activeSection === 'teacher'
                  ? 'bg-[#795B43] text-[#FFFDF7]'
                  : 'text-[#795B43] hover:bg-[#F7F3E8]'
              }`}
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="print-full mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 pb-24 sm:px-6 md:px-8 lg:px-10 lg:py-8 lg:pb-12">
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Điều hướng di động"
          className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#E3DAC3] bg-[#FFFDF7]/98 backdrop-blur-sm"
        >
          <div className="grid grid-cols-5 h-16">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`flex flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors ${
                    isActive ? 'text-[#496B45]' : 'text-[#5C5B53]'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.2 : 1.6} />
                  <span className="truncate max-w-full">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
