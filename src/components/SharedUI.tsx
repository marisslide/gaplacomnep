import { useState } from 'react';
import { BookOpen, Clock, Compass, Flame, Headphones, Leaf, MapPin, PenLine, UserRound, Wheat } from 'lucide-react';

export function RiceLeafLogo({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="14" fill="#496B45" />
      <path
        d="M14 34C14.5 22 22.5 14 34.5 13C34 25.5 26 33.5 14 34Z"
        fill="#A8B98A"
        stroke="#FFFDF7"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M13 35.5C18.5 29.5 24 23.5 33.5 14"
        stroke="#FFFDF7"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M21.5 26.5L26.5 27.5M24.5 23L29.5 23.5M20 27.5L19.5 22.5M23.5 23.5L23.5 19"
        stroke="#FFFDF7"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx="35.5" cy="12" r="2.2" fill="#E5BD6A" />
    </svg>
  );
}

export type MotifType =
  | 'leaf'
  | 'mother'
  | 'hearth'
  | 'field'
  | 'path'
  | 'memory'
  | 'mindmap'
  | 'audio'
  | 'sheet'
  | 'book';

interface IllustrationFrameProps {
  src?: string;
  alt: string;
  motif?: MotifType;
  className?: string;
  aspectClass?: string;
  caption?: string;
}

const MOTIF_CONFIG: Record<
  MotifType,
  { icon: typeof Leaf; bg: string; iconColor: string; label: string }
> = {
  leaf: {
    icon: Leaf,
    bg: 'bg-gradient-to-br from-[#E2EAD5] via-[#F2EFE3] to-[#F4E6C5]',
    iconColor: 'text-[#496B45]',
    label: 'Lá cơm nếp',
  },
  mother: {
    icon: UserRound,
    bg: 'bg-gradient-to-br from-[#EFE2CF] via-[#F7F3E8] to-[#E5D4B8]',
    iconColor: 'text-[#795B43]',
    label: 'Hình ảnh người mẹ',
  },
  hearth: {
    icon: Flame,
    bg: 'bg-gradient-to-br from-[#F3E1C1] via-[#F7F3E8] to-[#E7CCB0]',
    iconColor: 'text-[#9B5E2E]',
    label: 'Bếp lửa quê nhà',
  },
  field: {
    icon: Wheat,
    bg: 'bg-gradient-to-br from-[#F5E7C1] via-[#ECEAD6] to-[#DCE4CC]',
    iconColor: 'text-[#7D662A]',
    label: 'Cánh đồng lúa',
  },
  path: {
    icon: MapPin,
    bg: 'bg-gradient-to-br from-[#E2E7D2] via-[#F5EFE0] to-[#E8DBC0]',
    iconColor: 'text-[#496B45]',
    label: 'Con đường làng',
  },
  memory: {
    icon: Compass,
    bg: 'bg-gradient-to-br from-[#E8E4D5] via-[#F7F3E8] to-[#DFE6CE]',
    iconColor: 'text-[#795B43]',
    label: 'Miền ký ức',
  },
  mindmap: {
    icon: Compass,
    bg: 'bg-gradient-to-br from-[#DFE7D0] via-[#F7F3E8] to-[#F4E8C9]',
    iconColor: 'text-[#496B45]',
    label: 'Sơ đồ tư duy',
  },
  audio: {
    icon: Headphones,
    bg: 'bg-gradient-to-br from-[#E7E2D2] via-[#F7F3E8] to-[#E9DFC5]',
    iconColor: 'text-[#795B43]',
    label: 'Học liệu nghe – nhìn',
  },
  sheet: {
    icon: PenLine,
    bg: 'bg-gradient-to-br from-[#E7EBDD] via-[#FFFDF7] to-[#F4ECD6]',
    iconColor: 'text-[#496B45]',
    label: 'Phiếu học tập',
  },
  book: {
    icon: BookOpen,
    bg: 'bg-gradient-to-br from-[#EBE3D2] via-[#F7F3E8] to-[#DFE4D1]',
    iconColor: 'text-[#795B43]',
    label: 'Tài liệu tham khảo',
  },
};

export function IllustrationFrame({
  src,
  alt,
  motif = 'leaf',
  className = '',
  aspectClass = 'aspect-[4/3]',
  caption,
}: IllustrationFrameProps) {
  const [failed, setFailed] = useState(false);
  const cfg = MOTIF_CONFIG[motif] ?? MOTIF_CONFIG.leaf;
  const Icon = cfg.icon;

  return (
    <div className={`relative overflow-hidden ${aspectClass} ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out"
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center p-6 text-center ${cfg.bg}`}
          role="img"
          aria-label={alt}
        >
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFFDF7]/80 shadow-sm">
            <Icon className={`h-7 w-7 ${cfg.iconColor}`} strokeWidth={1.6} />
          </div>
          <p className="text-sm font-medium text-[#34352F]">{caption || cfg.label}</p>
        </div>
      )}
    </div>
  );
}

interface PendingContentNoticeProps {
  message?: string;
  onOpenTeacher?: () => void;
  compact?: boolean;
}

export function PendingContentNotice({
  message = 'Nội dung đang được giáo viên cập nhật',
  onOpenTeacher,
  compact = false,
}: PendingContentNoticeProps) {
  return (
    <div
      className={`rounded-xl border border-dashed border-[#D8CEB3] bg-[#F7F3E8]/80 ${
        compact ? 'px-3.5 py-2.5' : 'px-4 py-3.5'
      } flex flex-wrap items-center justify-between gap-3`}
    >
      <div className="flex items-center gap-2.5 text-[#795B43]">
        <Clock className="h-4 w-4 shrink-0 text-[#9B7A52]" strokeWidth={1.75} />
        <span className={`${compact ? 'text-xs' : 'text-sm'} font-medium`}>{message}</span>
      </div>
      {onOpenTeacher && (
        <button
          type="button"
          onClick={onOpenTeacher}
          className="shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold text-[#496B45] transition-colors hover:bg-[#496B45]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#496B45]"
        >
          Bổ sung ngay
        </button>
      )}
    </div>
  );
}
