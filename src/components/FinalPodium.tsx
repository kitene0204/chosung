import React, { useEffect, useState } from 'react';
import { Player, QuizCustomTheme, QuizQuestion } from '../types';
import { THEME_CONFIGS } from '../data/presets';
import { DynamicTitleBanner } from './DynamicTitleBanner';
import {
  Trophy,
  Crown,
  Sparkles,
  Flame,
  Award,
  RotateCcw,
  BookOpen,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  Share2,
  Copy,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';

interface FinalPodiumProps {
  theme: QuizCustomTheme;
  players: Player[];
  questions: QuizQuestion[];
  onRestartQuiz: () => void;
  onBackToSettings: () => void;
}

export const FinalPodium: React.FC<FinalPodiumProps> = ({
  theme,
  players,
  questions,
  onRestartQuiz,
  onBackToSettings,
}) => {
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  const themeConfig = THEME_CONFIGS[theme.themeColorId] || THEME_CONFIGS.indigo;

  // Sort players by total score
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const firstPlace = sortedPlayers[0];
  const secondPlace = sortedPlayers[1];
  const thirdPlace = sortedPlayers[2];
  const restPlayers = sortedPlayers.slice(3);

  // Trigger fanfare and fireworks on mount
  useEffect(() => {
    sounds.playFanfare();
    sounds.playCheer();

    // Multi-stage fireworks explosion
    const count = 200;
    const defaults = { origin: { y: 0.7 } };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });
    fire(0.2, {
      spread: 60,
    });
    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });

    const interval = setInterval(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Copy class score report
  const handleCopyReport = () => {
    let text = `[초성 팡팡 퀴즈 결과 리포트]\n`;
    text += `퀴즈 제목: ${theme.title}\n`;
    text += `교사: ${theme.teacherName || '선생님'} | 학급: ${theme.schoolGrade || '전체'}\n`;
    text += `총 문제 수: ${questions.length}문제\n\n`;
    text += `🏆 [최종 순위]\n`;
    sortedPlayers.forEach((p, idx) => {
      text += `${idx + 1}위: ${p.nickname} - ${p.score.toLocaleString()}점 (최대 ${p.maxStreak}연속 콤보)\n`;
    });

    navigator.clipboard.writeText(text);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  return (
    <div id="final-podium-container" className="max-w-5xl mx-auto space-y-8 px-4 sm:px-6 pb-20">
      {/* 1. Branded Title Banner with Finish Message */}
      <DynamicTitleBanner
        theme={theme}
        extraBadge={
          <span className="text-xs sm:text-sm px-3 py-1.5 rounded-full bg-amber-400 text-slate-950 font-black shadow-md flex items-center gap-1.5 animate-pulse">
            <Trophy className="w-4 h-4 text-amber-900" />
            영광의 시상대
          </span>
        }
      />

      {/* 2. Olympic 3-Tier Podium Ceremony Arena */}
      <div
        id="podium-ceremony-arena"
        className="bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 text-white rounded-3xl p-6 sm:p-12 border border-indigo-900 shadow-2xl space-y-8 relative overflow-hidden"
      >
        {/* Celebration Title */}
        <div className="text-center space-y-1 relative z-10">
          <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-white/10 text-amber-300 uppercase tracking-widest backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5" />
            FINAL PODIUM CHAMPIONS
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white drop-shadow-md">
            모두 정말 멋지게 잘했어요! 🎉
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            {theme.teacherName ? `${theme.teacherName} 선생님의 ` : ''}초성 퀴즈 배틀 우승자를 발표합니다!
          </p>
        </div>

        {/* 3-Tier Podium Platform */}
        <div className="pt-10 pb-4 flex items-end justify-center gap-3 sm:gap-6 max-w-2xl mx-auto relative z-10">
          {/* 2nd Place (Silver) */}
          {secondPlace && (
            <div className="flex-1 flex flex-col items-center text-center space-y-2 animate-fade-in-up">
              <div className="relative">
                <span className="absolute -top-3 -right-2 text-xl">🥈</span>
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-800 border-2 border-slate-400 flex items-center justify-center text-3xl sm:text-4xl shadow-lg">
                  {secondPlace.avatar}
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="font-extrabold text-xs sm:text-sm text-slate-200 block truncate max-w-[100px]">
                  {secondPlace.nickname}
                </span>
                <span className="font-mono font-bold text-xs text-slate-400">
                  {secondPlace.score.toLocaleString()} P
                </span>
              </div>

              {/* 2nd Riser */}
              <div className="w-full h-28 sm:h-36 rounded-t-2xl bg-gradient-to-b from-slate-600 to-slate-800 border-t-4 border-slate-300 flex flex-col items-center justify-center text-white shadow-xl">
                <span className="font-black text-2xl sm:text-3xl text-slate-200">2</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  은메달
                </span>
              </div>
            </div>
          )}

          {/* 1st Place (Gold Champion) */}
          {firstPlace && (
            <div className="flex-1 flex flex-col items-center text-center space-y-2 relative -top-4 animate-bounce-gentle">
              <div className="relative">
                <Crown className="w-8 h-8 sm:w-10 sm:h-10 text-amber-400 absolute -top-9 left-1/2 -translate-x-1/2 animate-pulse filter drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                <span className="absolute -top-2 -right-2 text-2xl">🥇</span>
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-amber-500 to-yellow-300 border-4 border-amber-200 flex items-center justify-center text-4xl sm:text-5xl shadow-2xl shadow-amber-500/40">
                  {firstPlace.avatar}
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1">
                  <span className="font-black text-sm sm:text-base text-amber-300 block truncate max-w-[120px]">
                    {firstPlace.nickname}
                  </span>
                </div>
                <span className="font-mono font-black text-sm sm:text-base text-amber-400 block">
                  {firstPlace.score.toLocaleString()} P
                </span>
                {firstPlace.maxStreak >= 2 && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-amber-400/20 text-amber-300">
                    <Flame className="w-3 h-3 text-amber-400" />
                    최대 {firstPlace.maxStreak}연속
                  </span>
                )}
              </div>

              {/* 1st Riser */}
              <div className="w-full h-36 sm:h-48 rounded-t-2xl bg-gradient-to-b from-amber-500 via-amber-600 to-amber-800 border-t-4 border-yellow-200 flex flex-col items-center justify-center text-slate-950 shadow-2xl">
                <span className="font-black text-3xl sm:text-5xl text-yellow-100 drop-shadow-md">
                  1
                </span>
                <span className="text-xs font-black uppercase tracking-wider text-amber-100">
                  CHAMPION
                </span>
              </div>
            </div>
          )}

          {/* 3rd Place (Bronze) */}
          {thirdPlace && (
            <div className="flex-1 flex flex-col items-center text-center space-y-2 animate-fade-in-up">
              <div className="relative">
                <span className="absolute -top-3 -right-2 text-xl">🥉</span>
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-800 border-2 border-amber-700 flex items-center justify-center text-3xl sm:text-4xl shadow-lg">
                  {thirdPlace.avatar}
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="font-extrabold text-xs sm:text-sm text-slate-200 block truncate max-w-[100px]">
                  {thirdPlace.nickname}
                </span>
                <span className="font-mono font-bold text-xs text-slate-400">
                  {thirdPlace.score.toLocaleString()} P
                </span>
              </div>

              {/* 3rd Riser */}
              <div className="w-full h-24 sm:h-28 rounded-t-2xl bg-gradient-to-b from-amber-800 to-slate-900 border-t-4 border-amber-600 flex flex-col items-center justify-center text-white shadow-xl">
                <span className="font-black text-2xl sm:text-3xl text-amber-200">3</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  동메달
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Full Classroom Leaderboard Table */}
      <div
        id="podium-full-rankings-card"
        className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                전체 참가 학생 최종 순위표
              </h3>
              <p className="text-xs text-slate-500">
                모든 학생의 종합 점수와 정답 기록입니다.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyReport}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedReport ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copiedReport ? '리포트 복사됨!' : '결과 리포트 복사'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowReviewModal(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>정답 & 해설 다시보기</span>
            </button>
          </div>
        </div>

        {/* Scrollable Ranking List */}
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {sortedPlayers.map((p, idx) => (
            <div
              key={p.id}
              className={`p-3 sm:p-4 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                idx === 0
                  ? 'bg-amber-50/70 border-amber-300'
                  : idx === 1
                  ? 'bg-slate-50 border-slate-300'
                  : idx === 2
                  ? 'bg-orange-50/40 border-orange-200'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-7 font-black text-center text-xs sm:text-sm text-slate-600">
                  {idx + 1}위
                </span>

                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-lg shadow-2xs">
                  {p.avatar}
                </div>

                <div>
                  <span className="font-extrabold text-xs sm:text-sm text-slate-900">
                    {p.nickname}
                  </span>
                  {p.maxStreak >= 2 && (
                    <span className="ml-2 text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded-md">
                      최대 {p.maxStreak}콤보
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <span className="font-mono font-black text-sm sm:text-base text-slate-900">
                  {p.score.toLocaleString()} P
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Bottom Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
        <button
          type="button"
          onClick={onBackToSettings}
          className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>새로운 퀴즈 만들기 (교사 설정)</span>
        </button>

        <button
          type="button"
          onClick={onRestartQuiz}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transform hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>현재 문제로 다시 플레이하기</span>
        </button>
      </div>

      {/* 5. Question & Explanation Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                  문제 및 정답 해설 모음
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3">
              {questions.map((q, qIdx) => (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-600">Q{qIdx + 1}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-semibold">
                      {q.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-500">[{q.chosung}]</span>
                    <strong className="text-base text-slate-900">{q.word}</strong>
                    {q.emoji && <span>{q.emoji}</span>}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    💡 {q.hintText}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 text-right">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
