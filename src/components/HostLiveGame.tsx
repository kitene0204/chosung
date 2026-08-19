import React from 'react';
import { Player, QuizCustomTheme, QuizQuestion } from '../types';
import { THEME_CONFIGS } from '../data/presets';
import { DynamicTitleBanner } from './DynamicTitleBanner';
import {
  Clock,
  Sparkles,
  HelpCircle,
  Users,
  SkipForward,
  Eye,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface HostLiveGameProps {
  theme: QuizCustomTheme;
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  timeRemaining: number;
  totalTime: number;
  hintRevealed: boolean;
  onRevealHint: () => void;
  onSkipQuestion: () => void;
  players: Player[];
}

export const HostLiveGame: React.FC<HostLiveGameProps> = ({
  theme,
  question,
  questionIndex,
  totalQuestions,
  timeRemaining,
  totalTime,
  hintRevealed,
  onRevealHint,
  onSkipQuestion,
  players,
}) => {
  const themeConfig = THEME_CONFIGS[theme.themeColorId] || THEME_CONFIGS.indigo;

  // Compute submissions stats
  const totalStudents = players.length;
  const submittedPlayers = players.filter((p) => p.hasSubmittedCurrentQuestion);
  const correctPlayers = players.filter((p) => p.lastAnswerCorrect === true);

  // Time progress ratio
  const timeRatio = Math.max(0, timeRemaining / (totalTime || 1));
  const isUrgent = timeRemaining <= 5;

  // Split Chosung into individual character cards
  const chosungChars = question.chosung.split('');

  return (
    <div id="host-live-game-container" className="max-w-6xl mx-auto space-y-6 px-4 sm:px-6 pb-16">
      {/* 1. Custom Title Banner */}
      <DynamicTitleBanner
        theme={theme}
        compact={true}
        extraBadge={
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full bg-white/20 text-white font-black">
              문제 {questionIndex + 1} / {totalQuestions}
            </span>
          </div>
        }
      />

      {/* 2. Main Game Arena Card */}
      <div
        id="game-arena-card"
        className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xl space-y-8 relative overflow-hidden"
      >
        {/* Progress Bar & Tension Timer Header */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-slate-900 text-white">
                Q{questionIndex + 1}
              </span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                카테고리: {question.category || '일반'} • {question.word.length}글자
              </span>
            </div>

            {/* Tension Countdown Badge */}
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-mono font-black text-lg sm:text-2xl transition-all ${
                isUrgent
                  ? 'bg-rose-500 text-white animate-bounce shadow-lg shadow-rose-500/30'
                  : timeRatio < 0.4
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-indigo-50 text-indigo-900 border border-indigo-200'
              }`}
            >
              <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
              <span>{Math.ceil(timeRemaining)}초</span>
            </div>
          </div>

          {/* Smooth Timer Gauge Bar */}
          <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/80">
            <div
              className={`h-full rounded-full transition-all duration-300 ease-linear ${
                isUrgent
                  ? 'bg-gradient-to-r from-rose-500 to-red-600'
                  : timeRatio < 0.4
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                  : 'bg-gradient-to-r from-emerald-400 to-indigo-500'
              }`}
              style={{ width: `${timeRatio * 100}%` }}
            />
          </div>
        </div>

        {/* 3. Giant Korean Chosung Letter Slots */}
        <div className="py-6 text-center space-y-4">
          <span className="text-xs font-bold text-slate-400 tracking-widest uppercase">
            초성을 보고 정답 단어를 맞춰보세요!
          </span>

          <div className="flex items-center justify-center gap-3 sm:gap-5 flex-wrap">
            {chosungChars.map((char, cIdx) => (
              <div
                key={cIdx}
                className="w-16 h-20 sm:w-24 sm:h-32 md:w-28 md:h-36 rounded-3xl bg-slate-900 text-amber-400 border-4 border-slate-800 shadow-2xl flex flex-col items-center justify-center transform hover:scale-105 transition-transform"
              >
                <span className="font-mono text-3xl sm:text-5xl md:text-6xl font-black drop-shadow-md">
                  {char}
                </span>
                <span className="text-[10px] sm:text-xs font-bold text-slate-500 mt-1">
                  {cIdx + 1}번째
                </span>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm font-semibold text-slate-500">
            {question.emoji && <span className="mr-1">{question.emoji}</span>}
            글자 수: <strong className="text-slate-900">{question.word.length}글자 단어</strong>
          </p>
        </div>

        {/* 4. Dynamic Hint Section */}
        <div
          id="host-hint-box"
          className="rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-amber-50/80 via-orange-50/60 to-yellow-50/80 border border-amber-200/90 shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500 text-white shadow-2xs">
                <HelpCircle className="w-4 h-4" />
              </div>
              <span className="font-bold text-sm sm:text-base text-amber-950">
                힌트 (Hint)
              </span>
            </div>

            {!hintRevealed && (
              <button
                type="button"
                onClick={onRevealHint}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>힌트 바로 공개</span>
              </button>
            )}
          </div>

          {hintRevealed ? (
            <div className="space-y-3 animate-fade-in">
              {question.hintType === 'text' ? (
                <p className="text-sm sm:text-base font-bold text-slate-800 leading-relaxed bg-white/80 p-4 rounded-xl border border-amber-200/60">
                  💡 {question.hintText || '설명이 없습니다.'}
                </p>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/80 p-4 rounded-xl border border-amber-200/60">
                  {question.hintImageUrl && (
                    <img
                      src={question.hintImageUrl}
                      alt="힌트 이미지"
                      className="h-32 w-auto max-w-xs object-cover rounded-lg border border-slate-200"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  {question.hintText && (
                    <p className="text-sm sm:text-base font-bold text-slate-800">
                      {question.hintText}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-amber-800/80 font-medium">
              힌트가 곧 공개됩니다... (시간이 절반 지나거나 교사가 공개 버튼을 누를 수 있습니다)
            </p>
          )}
        </div>

        {/* 5. Live Submission Counter & Solved Badges */}
        <div
          id="host-submission-status"
          className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700">
              <Users className="w-4 h-4 text-indigo-600" />
              <span>실시간 정답 제출:</span>
              <strong className="text-indigo-600 font-extrabold text-base">
                {correctPlayers.length}
              </strong>
              <span className="text-slate-400">/ {totalStudents}명</span>
            </div>

            {/* Mini avatar circles of who got it right */}
            <div className="flex items-center -space-x-2 overflow-hidden max-w-xs">
              {correctPlayers.slice(0, 8).map((p) => (
                <span
                  key={p.id}
                  title={`${p.nickname} (정답!)`}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 border-2 border-white text-xs shadow-xs"
                >
                  {p.avatar}
                </span>
              ))}
              {correctPlayers.length > 8 && (
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-900 text-white text-[10px] font-bold border-2 border-white">
                  +{correctPlayers.length - 8}
                </span>
              )}
            </div>
          </div>

          {/* Skip / Next Action */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSkipQuestion}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
              <span>문제 종료 및 결과 확인</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
