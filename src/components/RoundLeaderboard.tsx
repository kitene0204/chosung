import React, { useEffect } from 'react';
import { Player, QuizCustomTheme, QuizQuestion } from '../types';
import { THEME_CONFIGS } from '../data/presets';
import { DynamicTitleBanner } from './DynamicTitleBanner';
import {
  Trophy,
  ArrowUp,
  ArrowDown,
  Minus,
  Flame,
  Zap,
  CheckCircle2,
  XCircle,
  Play,
  Award,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { sounds } from '../utils/audio';

interface RoundLeaderboardProps {
  theme: QuizCustomTheme;
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  players: Player[];
  onNextQuestion: () => void;
  isFinalQuestion: boolean;
}

export const RoundLeaderboard: React.FC<RoundLeaderboardProps> = ({
  theme,
  question,
  questionIndex,
  totalQuestions,
  players,
  onNextQuestion,
  isFinalQuestion,
}) => {
  const themeConfig = THEME_CONFIGS[theme.themeColorId] || THEME_CONFIGS.indigo;

  // Play transition sound on mount
  useEffect(() => {
    sounds.playRoundTransition();
  }, []);

  // Sort players by score
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div id="round-leaderboard-container" className="max-w-4xl mx-auto space-y-6 px-4 sm:px-6 pb-16">
      {/* 1. Custom Title Banner */}
      <DynamicTitleBanner
        theme={theme}
        compact={true}
        extraBadge={
          <span className="text-xs px-2.5 py-1 rounded-full bg-white/20 text-white font-bold">
            Q{questionIndex + 1} 라운드 결과
          </span>
        }
      />

      {/* 2. Revealed Answer & Explanation Card */}
      <div
        id="round-answer-reveal-card"
        className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-4 text-center"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Q{questionIndex + 1} 정답 공개</span>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-center gap-3">
            <span className="font-mono text-xl sm:text-2xl text-slate-400 font-bold">
              [{question.chosung}]
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-indigo-950 tracking-tight">
              {question.word}
            </h2>
            {question.emoji && <span className="text-3xl sm:text-4xl">{question.emoji}</span>}
          </div>

          <p className="text-xs sm:text-sm font-semibold text-slate-600 max-w-xl mx-auto pt-2">
            💡 {question.hintText}
          </p>
        </div>
      </div>

      {/* 3. Live Animated Leaderboard Ranking Shifts */}
      <div
        id="round-leaderboard-list-card"
        className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-5"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                실시간 순위 변동 리더보드
              </h3>
              <p className="text-xs text-slate-500">
                정답 속도와 콤보 점수가 반영된 현재 종합 랭킹입니다.
              </p>
            </div>
          </div>

          <span className="text-xs font-bold text-slate-500">
            총 {players.length}명 참여 중
          </span>
        </div>

        {/* Animated Leaderboard List using motion */}
        <div className="space-y-2.5">
          <AnimatePresence>
            {sortedPlayers.map((player, rankIdx) => {
              const currentRank = rankIdx + 1;
              const prevRank = player.previousRank || currentRank;
              const rankDiff = prevRank - currentRank; // positive = went up

              const isTop3 = currentRank <= 3;
              const lastEarned = player.lastPointsEarned || 0;
              const isCorrectLast = player.lastAnswerCorrect;

              return (
                <motion.div
                  key={player.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, type: 'spring', stiffness: 350, damping: 25 }}
                  className={`p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                    isTop3
                      ? currentRank === 1
                        ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-400/20 shadow-xs'
                        : currentRank === 2
                        ? 'bg-slate-50 border-slate-300 shadow-xs'
                        : 'bg-orange-50/50 border-orange-200'
                      : 'bg-white border-slate-200/80 hover:bg-slate-50'
                  }`}
                >
                  {/* Rank & Rank Change Indicator */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 flex flex-col items-center justify-center">
                      <span
                        className={`font-black text-sm sm:text-base ${
                          currentRank === 1
                            ? 'text-amber-600'
                            : currentRank === 2
                            ? 'text-slate-600'
                            : currentRank === 3
                            ? 'text-amber-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {currentRank === 1 ? '🥇' : currentRank === 2 ? '🥈' : currentRank === 3 ? '🥉' : `${currentRank}위`}
                      </span>

                      {/* Rank Shift Indicator */}
                      {rankDiff > 0 ? (
                        <span className="text-[10px] font-black text-emerald-600 flex items-center">
                          <ArrowUp className="w-2.5 h-2.5 stroke-[3]" />
                          {rankDiff}
                        </span>
                      ) : rankDiff < 0 ? (
                        <span className="text-[10px] font-black text-rose-500 flex items-center">
                          <ArrowDown className="w-2.5 h-2.5 stroke-[3]" />
                          {Math.abs(rankDiff)}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-300">
                          <Minus className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>

                    {/* Avatar & Nickname */}
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shadow-2xs">
                      {player.avatar}
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-xs sm:text-sm text-slate-900">
                          {player.nickname}
                        </span>
                        {player.streak >= 2 && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.2 rounded-md bg-amber-100 text-amber-900">
                            <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
                            {player.streak}콤보
                          </span>
                        )}
                        {player.isBot && (
                          <span className="text-[10px] px-1 rounded-sm bg-slate-100 text-slate-500">
                            AI
                          </span>
                        )}
                      </div>

                      {/* Last Question Result Badge */}
                      <span className="text-xs font-semibold flex items-center gap-1 mt-0.5">
                        {isCorrectLast ? (
                          <span className="text-emerald-600 flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            +{lastEarned.toLocaleString()}점 획득
                          </span>
                        ) : (
                          <span className="text-slate-400 flex items-center gap-0.5">
                            <XCircle className="w-3 h-3 text-slate-300" />
                            오답/미제출
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Total Score */}
                  <div className="text-right">
                    <span className="block font-mono font-black text-sm sm:text-lg text-slate-900">
                      {player.score.toLocaleString()} P
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Action Button: Next Question or Final Podium */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            id="btn-next-question"
            type="button"
            onClick={onNextQuestion}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transform hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
          >
            {isFinalQuestion ? (
              <>
                <Award className="w-5 h-5 text-amber-300" />
                <span>최종 시상대(Podium)로 이동하기 🏆</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>다음 문제로 넘어가기 (Q{questionIndex + 2})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
