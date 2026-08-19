import React, { useState, useEffect, useRef } from 'react';
import { Player, QuizCustomTheme, QuizQuestion } from '../types';
import { THEME_CONFIGS } from '../data/presets';
import { DynamicTitleBanner } from './DynamicTitleBanner';
import { isAnswerCorrect } from '../utils/chosung';
import {
  Clock,
  Send,
  Sparkles,
  HelpCircle,
  Flame,
  CheckCircle2,
  XCircle,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { sounds } from '../utils/audio';

interface StudentPlayProps {
  theme: QuizCustomTheme;
  player: Player;
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  timeRemaining: number;
  totalTime: number;
  hintRevealed: boolean;
  onRevealHint: () => void;
  onSubmitAnswer: (answer: string) => void;
  hasSubmitted: boolean;
  isCorrect: boolean | null;
  lastPointsEarned: number;
}

export const StudentPlay: React.FC<StudentPlayProps> = ({
  theme,
  player,
  question,
  questionIndex,
  totalQuestions,
  timeRemaining,
  totalTime,
  hintRevealed,
  onRevealHint,
  onSubmitAnswer,
  hasSubmitted,
  isCorrect,
  lastPointsEarned,
}) => {
  const [inputAnswer, setInputAnswer] = useState('');
  const [localFeedback, setLocalFeedback] = useState<string | null>(null);
  const [showHintModal, setShowHintModal] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const themeConfig = THEME_CONFIGS[theme.themeColorId] || THEME_CONFIGS.indigo;

  // Auto-focus input when a new question starts
  useEffect(() => {
    setInputAnswer('');
    setLocalFeedback(null);
    if (!hasSubmitted && inputRef.current) {
      inputRef.current.focus();
    }
  }, [question.id, hasSubmitted]);

  // Handle Form Submit
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputAnswer.trim() || hasSubmitted) return;

    const trimmed = inputAnswer.trim();
    onSubmitAnswer(trimmed);
  };

  const timeRatio = Math.max(0, timeRemaining / (totalTime || 1));
  const isUrgent = timeRemaining <= 5;
  const chosungChars = question.chosung.split('');

  return (
    <div id="student-play-container" className="max-w-xl mx-auto space-y-4 px-3 sm:px-4 pb-12">
      {/* 1. Top Branded Title Banner */}
      <DynamicTitleBanner
        theme={theme}
        compact={true}
        extraBadge={
          <span className="text-xs px-2 py-0.5 rounded-full bg-white/20 text-white font-bold">
            Q{questionIndex + 1}/{totalQuestions}
          </span>
        }
      />

      {/* 2. Player HUD (Score, Rank, Streak) */}
      <div
        id="student-hud-bar"
        className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200 shadow-xs flex items-center justify-between"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-2xl shadow-2xs">
            {player.avatar}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xs sm:text-sm text-slate-900 truncate max-w-[120px]">
                {player.nickname}
              </span>
              {player.streak >= 2 && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.2 rounded-md bg-amber-100 text-amber-900 animate-pulse">
                  <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
                  {player.streak}연속!
                </span>
              )}
            </div>
            <span className="text-xs text-slate-500 font-semibold">
              현재 {player.currentRank || 1}위
            </span>
          </div>
        </div>

        <div className="text-right">
          <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            내 점수
          </span>
          <span className="font-mono font-black text-base sm:text-lg text-indigo-600">
            {player.score.toLocaleString()} P
          </span>
        </div>
      </div>

      {/* 3. Main Question & Input Card */}
      <div
        id="student-question-card"
        className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-md space-y-6 text-center relative overflow-hidden"
      >
        {/* Timer Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>남은 시간</span>
            <span
              className={`font-mono font-black text-sm ${
                isUrgent ? 'text-rose-600 animate-ping' : 'text-slate-700'
              }`}
            >
              {Math.ceil(timeRemaining)}초
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-300 ease-linear ${
                isUrgent
                  ? 'bg-rose-500'
                  : timeRatio < 0.4
                  ? 'bg-amber-400'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${timeRatio * 100}%` }}
            />
          </div>
        </div>

        {/* Giant Chosung Cards Display */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            [{question.category || '단어'}] {question.word.length}글자 초성
          </span>

          <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 my-2">
            {chosungChars.map((char, cIdx) => (
              <div
                key={cIdx}
                className="w-14 h-18 sm:w-18 sm:h-24 rounded-2xl bg-slate-900 text-amber-400 border-2 border-slate-800 shadow-lg flex items-center justify-center"
              >
                <span className="font-mono text-3xl sm:text-4xl font-black">{char}</span>
              </div>
            ))}
          </div>

          <p className="text-xs font-semibold text-slate-500">
            총 {question.word.length}글자
          </p>
        </div>

        {/* Hint Accordion / Button */}
        <div className="pt-1">
          {hintRevealed ? (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left space-y-2 animate-fade-in">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                <span>선생님의 힌트</span>
              </div>
              {question.hintType === 'text' ? (
                <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                  💡 {question.hintText}
                </p>
              ) : (
                <div className="space-y-2">
                  {question.hintImageUrl && (
                    <img
                      src={question.hintImageUrl}
                      alt="힌트 이미지"
                      className="h-28 w-auto mx-auto object-cover rounded-xl border border-amber-200"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  {question.hintText && (
                    <p className="text-xs sm:text-sm font-semibold text-slate-800">
                      {question.hintText}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onRevealHint}
              className="text-xs font-bold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 rounded-xl border border-amber-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>힌트 열기</span>
            </button>
          )}
        </div>

        {/* Input Form or Solved Feedback Banner */}
        {hasSubmitted ? (
          <div
            className={`p-5 rounded-2xl border text-center space-y-2 animate-bounce-short ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            {isCorrect ? (
              <>
                <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto text-2xl shadow-sm">
                  ✓
                </div>
                <h4 className="font-black text-lg text-emerald-700">
                  🎉 정답입니다!
                </h4>
                <p className="text-xs sm:text-sm font-extrabold text-emerald-800">
                  +{lastPointsEarned.toLocaleString()}점 획득!
                  {player.streak >= 2 && ` (🔥 ${player.streak}연속 콤보 보너스)`}
                </p>
                <span className="text-[11px] text-emerald-600 font-medium block">
                  다른 친구들이 문제를 풀고 있습니다. 잠시만 기다려주세요!
                </span>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-rose-500 text-white flex items-center justify-center mx-auto text-2xl shadow-sm">
                  ✕
                </div>
                <h4 className="font-black text-lg text-rose-700">
                  아쉽지만 오답입니다!
                </h4>
                <p className="text-xs text-rose-600 font-medium">
                  라운드 종료 후 정답과 랭킹이 공개됩니다.
                </p>
              </>
            )}
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-3 pt-2">
            <div className="relative">
              <input
                id="input-student-answer"
                ref={inputRef}
                type="text"
                value={inputAnswer}
                onChange={(e) => setInputAnswer(e.target.value)}
                placeholder={`${question.word.length}글자 정답 입력 (Enter로 제출)`}
                autoComplete="off"
                autoFocus
                className="w-full px-4 py-3.5 pr-12 rounded-2xl border-2 border-indigo-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 text-center font-bold text-lg sm:text-xl text-slate-900 shadow-sm transition-all"
              />
              {inputAnswer && (
                <button
                  type="button"
                  onClick={() => setInputAnswer('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-200 text-slate-600 font-bold text-xs flex items-center justify-center cursor-pointer hover:bg-slate-300"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              id="btn-submit-answer"
              type="submit"
              disabled={!inputAnswer.trim()}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 hover:from-indigo-700 hover:to-blue-700 disabled:opacity-40 text-white font-black text-base flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transform active:scale-98 transition-all cursor-pointer"
            >
              <Send className="w-5 h-5" />
              <span>정답 제출하기</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
