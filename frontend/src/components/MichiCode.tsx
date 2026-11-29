import React from 'react';

export type MichiMood = 'greeting' | 'hint' | 'celebrating' | 'encouraging';

interface MichiCodeProps {
  mood?: MichiMood;
  size?: number;
  className?: string;
}

export const MichiCode: React.FC<MichiCodeProps> = ({
  mood = 'greeting',
  size = 88,
  className = '',
}) => {
  const badgeBg =
    mood === 'celebrating'
      ? '#ECFDF5'
      : mood === 'hint'
        ? '#F3F0FF'
        : mood === 'encouraging'
          ? '#FEF2F2'
          : '#EDF2FF';

  const ringColor =
    mood === 'celebrating'
      ? '#A7F3D0'
      : mood === 'hint'
        ? '#D0BFFF'
        : mood === 'encouraging'
          ? '#FECACA'
          : '#BAC8FF';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`MichiCode en modo ${mood}`}
    >
      {/* Soft circular backdrop */}
      <circle cx="60" cy="60" r="56" fill={badgeBg} stroke={ringColor} strokeWidth="2.5" />

      {/* Decorative context accents */}
      {mood === 'celebrating' && (
        <g>
          <path d="M22 30L25 23L28 30L35 33L28 36L25 43L22 36L15 33L22 30Z" fill="#10B981" />
          <path d="M96 24L98 19L100 24L105 26L100 28L98 33L96 28L91 26L96 24Z" fill="#3B5BDB" />
          <circle cx="102" cy="48" r="3" fill="#F59E0B" />
          <circle cx="18" cy="52" r="2.5" fill="#7048E8" />
        </g>
      )}

      {mood === 'hint' && (
        <g>
          <circle cx="97" cy="28" r="10" fill="#7048E8" fillOpacity="0.16" />
          <path
            d="M97 22C94.8 22 93 23.8 93 26C93 27.5 93.8 28.8 95 29.4V31.5H99V29.4C100.2 28.8 101 27.5 101 26C101 23.8 99.2 22 97 22Z"
            fill="#7048E8"
          />
          <rect x="95.3" y="32.5" width="3.4" height="1.8" rx="0.9" fill="#7048E8" />
        </g>
      )}

      {/* Cat Body / Shoulders */}
      <path
        d="M32 104C32 87 44 78 60 78C76 78 88 87 88 104"
        fill="#3B5BDB"
      />
      {/* Little collar / scarf */}
      <path
        d="M44 82C49 87 71 87 76 82L72 91C65 94 55 94 48 91L44 82Z"
        fill="#FFFFFF"
      />
      <circle cx="60" cy="89" r="3.5" fill="#7048E8" />

      {/* Left & Right Ears */}
      <path d="M31 48L28 24L49 35Z" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M89 48L92 24L71 35Z" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M34 44L32 30L45 37Z" fill="#FCA5A5" />
      <path d="M86 44L88 30L75 37Z" fill="#FCA5A5" />

      {/* Cat Head */}
      <rect
        x="28"
        y="34"
        width="64"
        height="50"
        rx="25"
        fill="#FEF3C7"
        stroke="#1E293B"
        strokeWidth="2.5"
      />

      {/* Forehead stripes */}
      <path d="M55 35V41" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 34V42" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      <path d="M65 35V41" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />

      {/* Cheek blushes */}
      <ellipse cx="38" cy="64" rx="4.5" ry="2.8" fill="#FCA5A5" fillOpacity="0.7" />
      <ellipse cx="82" cy="64" rx="4.5" ry="2.8" fill="#FCA5A5" fillOpacity="0.7" />

      {/* Eyes depending on mood */}
      {mood === 'celebrating' ? (
        <g>
          <path d="M41 56C43 52 47 52 49 56" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M71 56C73 52 77 52 79 56" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ) : mood === 'hint' ? (
        <g>
          <circle cx="45" cy="55" r="3.4" fill="#1E293B" />
          <circle cx="46.2" cy="53.8" r="1.1" fill="#FFFFFF" />
          <circle cx="75" cy="54" r="3.4" fill="#1E293B" />
          <circle cx="76.2" cy="52.8" r="1.1" fill="#FFFFFF" />
          <path d="M71 48L79 49.5" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx="45" cy="55.5" r="3.5" fill="#1E293B" />
          <circle cx="46.2" cy="54.2" r="1.2" fill="#FFFFFF" />
          <circle cx="75" cy="55.5" r="3.5" fill="#1E293B" />
          <circle cx="76.2" cy="54.2" r="1.2" fill="#FFFFFF" />
        </g>
      )}

      {/* Mentor Glasses (Lentes) */}
      <g>
        <circle
          cx="45"
          cy="55.5"
          r="10.5"
          fill="#FFFFFF"
          fillOpacity="0.22"
          stroke="#3B5BDB"
          strokeWidth="2.6"
        />
        <circle
          cx="75"
          cy="55.5"
          r="10.5"
          fill="#FFFFFF"
          fillOpacity="0.22"
          stroke="#3B5BDB"
          strokeWidth="2.6"
        />
        <path d="M55.5 55.5H64.5" stroke="#3B5BDB" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M29 53L34.5 54.5" stroke="#3B5BDB" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M91 53L85.5 54.5" stroke="#3B5BDB" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* Nose & Mouth */}
      <polygon points="57.5,62 62.5,62 60,65" fill="#FB7185" />
      {mood === 'celebrating' ? (
        <path
          d="M54 67.5C56 71.5 64 71.5 66 67.5"
          stroke="#1E293B"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="#FCA5A5"
        />
      ) : mood === 'encouraging' ? (
        <path
          d="M55.5 68.5C57.5 67 62.5 67 64.5 68.5"
          stroke="#1E293B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M54.5 66.5C56.5 69.5 59.5 68 60 66.5C60.5 68 63.5 69.5 65.5 66.5"
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Whiskers */}
      <path d="M24 59L33 60" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M23 64L33 64" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M96 59L87 60" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M97 64L87 64" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />

      {/* Context Paws */}
      {mood === 'greeting' && (
        <g>
          <ellipse cx="26" cy="84" rx="7" ry="6" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2.2" />
          <path d="M23 82V85M26 81.5V85M29 82V85" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {mood === 'celebrating' && (
        <g>
          <ellipse cx="25" cy="79" rx="6.5" ry="5.5" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2.2" />
          <ellipse cx="95" cy="79" rx="6.5" ry="5.5" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2.2" />
        </g>
      )}
      {mood === 'hint' && (
        <g>
          <ellipse cx="76" cy="80" rx="6.5" ry="5.5" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2.2" />
        </g>
      )}
    </svg>
  );
};

interface MichiBubbleProps {
  mood: MichiMood;
  title?: string;
  message: string;
  variant?: 'default' | 'hint' | 'success' | 'error';
  action?: React.ReactNode;
}

export const MichiBubble: React.FC<MichiBubbleProps> = ({
  mood,
  title,
  message,
  variant = 'default',
  action,
}) => {
  const containerStyles =
    variant === 'success'
      ? 'bg-[#ECFDF5] border-[#10B981]/40'
      : variant === 'hint'
        ? 'bg-[#F3F0FF] border-[#7048E8]/35'
        : variant === 'error'
          ? 'bg-[#FEF2F2] border-[#EF4444]/35'
          : 'bg-white border-[#E2E8F0]';

  const titleColor =
    variant === 'success'
      ? 'text-[#065F46]'
      : variant === 'hint'
        ? 'text-[#5B21B6]'
        : variant === 'error'
          ? 'text-[#991B1B]'
          : 'text-[#0F172A]';

  return (
    <div className={`rounded-2xl border p-4 sm:p-5 transition-all ${containerStyles}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="shrink-0 self-center sm:self-start">
          <MichiCode mood={mood} size={76} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="bg-white/90 rounded-xl border border-[#E2E8F0]/90 px-4 py-3 shadow-xs">
            {title && (
              <p className={`text-sm font-semibold mb-1 ${titleColor}`}>{title}</p>
            )}
            <p className="text-sm text-[#334155] leading-relaxed">{message}</p>
            {action && <div className="mt-3">{action}</div>}
          </div>
        </div>
      </div>
    </div>
  );
};
