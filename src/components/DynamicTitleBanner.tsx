import React from 'react';
import { QuizCustomTheme } from '../types';
import { THEME_CONFIGS } from '../data/presets';
import { Sparkles, GraduationCap, User } from 'lucide-react';

interface DynamicTitleBannerProps {
  theme: QuizCustomTheme;
  compact?: boolean;
  showDetails?: boolean;
  extraBadge?: React.ReactNode;
}

export const DynamicTitleBanner: React.FC<DynamicTitleBannerProps> = ({
  theme,
  compact = false,
  showDetails = true,
  extraBadge,
}) => {
  const themeConfig = THEME_CONFIGS[theme.themeColorId] || THEME_CONFIGS.indigo;

  const fontClass =
    theme.titleFontSize === 'huge'
      ? 'text-2xl sm:text-4xl md:text-5xl font-black'
      : theme.titleFontSize === 'large'
      ? 'text-xl sm:text-3xl md:text-4xl font-extrabold'
      : 'text-lg sm:text-2xl md:text-3xl font-bold';

  if (compact) {
    return (
      <div
        id="dynamic-title-banner-compact"
        className={`w-full py-2.5 px-4 bg-gradient-to-r ${themeConfig.gradient} text-white shadow-md flex items-center justify-between transition-all`}
      >
        <div className="flex items-center gap-2.5 truncate">
          <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/20 backdrop-blur-xs text-sm">
            🎯
          </span>
          <div className="truncate">
            <h1 className="font-bold text-sm sm:text-base truncate tracking-tight">
              {theme.title || '초성 팡팡 퀴즈'}
            </h1>
            {theme.subtitle && (
              <p className="text-xs text-white/80 truncate hidden sm:block">
                {theme.subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {theme.teacherName && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/20 text-white font-medium flex items-center gap-1 hidden md:flex">
              <User className="w-3 h-3" />
              {theme.teacherName}
            </span>
          )}
          {extraBadge}
        </div>
      </div>
    );
  }

  return (
    <div
      id="dynamic-title-banner-full"
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${themeConfig.gradient} text-white p-5 sm:p-7 shadow-lg border border-white/10`}
    >
      {/* Subtle decorative background circles */}
      <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-xs text-white uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              맞춤형 실시간 초성 퀴즈
            </span>
            {theme.schoolGrade && (
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-black/20 text-white/90">
                <GraduationCap className="w-3.5 h-3.5" />
                {theme.schoolGrade}
              </span>
            )}
          </div>

          <h1 className={`${fontClass} tracking-tight drop-shadow-sm text-balance`}>
            {theme.title || '초성 팡팡(Chosung PangPang)'}
          </h1>

          {theme.subtitle && (
            <p className="text-sm sm:text-base text-white/90 font-medium leading-relaxed">
              {theme.subtitle}
            </p>
          )}
        </div>

        {showDetails && (
          <div className="flex sm:flex-col items-start sm:items-end justify-between gap-2 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/20">
            {theme.teacherName && (
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-white/20 px-3 py-1.5 rounded-xl backdrop-blur-xs">
                <User className="w-4 h-4 text-white" />
                <span>{theme.teacherName} 선생님</span>
              </div>
            )}
            {extraBadge && <div>{extraBadge}</div>}
          </div>
        )}
      </div>
    </div>
  );
};
