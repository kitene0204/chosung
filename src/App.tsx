import React, { useState, useEffect, useRef } from 'react';
import {
  GameStatus,
  Player,
  QuizCustomTheme,
  QuizQuestion,
  RoomSettings,
} from './types';
import { PRESET_QUIZZES, THEME_CONFIGS } from './data/presets';
import {
  BOT_CLASSMATES,
  calculateSpeedScore,
  generateRoomPin,
  isAnswerCorrect,
} from './utils/chosung';
import { sounds } from './utils/audio';
import { TeacherSettings } from './components/TeacherSettings';
import { HostLobby } from './components/HostLobby';
import { HostLiveGame } from './components/HostLiveGame';
import { StudentPlay } from './components/StudentPlay';
import { StudentJoin } from './components/StudentJoin';
import { RoundLeaderboard } from './components/RoundLeaderboard';
import { FinalPodium } from './components/FinalPodium';
import {
  Gamepad2,
  Tv,
  Smartphone,
  Columns,
  Volume2,
  VolumeX,
  Sparkles,
  Maximize2,
} from 'lucide-react';

export default function App() {
  // App View Modes: 'host' (Big Screen/Teacher), 'student' (Mobile player), 'dual' (Side-by-side)
  const [viewMode, setViewMode] = useState<'host' | 'student' | 'dual'>('host');

  // Game Room State
  const [gameStatus, setGameStatus] = useState<GameStatus>('settings');
  const [roomPin, setRoomPin] = useState<string>(generateRoomPin());

  // Default theme & branding
  const defaultPreset = PRESET_QUIZZES[0];
  const [theme, setTheme] = useState<QuizCustomTheme>({
    title: defaultPreset.title,
    subtitle: defaultPreset.subtitle,
    teacherName: '김선생님',
    schoolGrade: '3학년 2반',
    themeColorId: defaultPreset.themeColor,
    titleFontSize: 'large',
  });

  // Questions Bank
  const [questions, setQuestions] = useState<QuizQuestion[]>(defaultPreset.questions);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);

  // Settings
  const [roomSettings, setRoomSettings] = useState<RoomSettings>({
    timePerQuestion: 20,
    hintDelayRatio: 0.5,
    allowRetries: false,
    streakBonusEnabled: true,
    soundEnabled: true,
    botClassmatesCount: 6,
  });

  // Players State
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentStudentId, setCurrentStudentId] = useState<string>('');
  const [hasStudentJoined, setHasStudentJoined] = useState<boolean>(false);

  // Active Question Clock & State
  const [timeRemaining, setTimeRemaining] = useState<number>(20);
  const [hintRevealed, setHintRevealed] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(sounds.getMuted());

  const timerRef = useRef<any>(null);
  const botTimersRef = useRef<any[]>([]);

  const currentQuestion = questions[currentQuestionIndex] || questions[0];
  const currentStudent = players.find((p) => p.id === currentStudentId) || players[0];

  // Auto-detect PIN parameter from URL (e.g. from QR code scan or invitation link)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const pinParam = urlParams.get('pin');
      if (pinParam && pinParam.trim()) {
        setRoomPin(pinParam.trim());
        setViewMode('student');
        setGameStatus('student-join');
      }
    }
  }, []);

  // Initialize bot players on lobby launch or settings change
  const initializePlayers = (botCount: number, studentNick?: string, studentAvatar?: string) => {
    const newPlayers: Player[] = [];

    // Add main user player
    const userPlayerId = 'user_player_1';
    newPlayers.push({
      id: userPlayerId,
      nickname: studentNick || '나(학생)',
      avatar: studentAvatar || '🦁',
      isHost: false,
      isBot: false,
      score: 0,
      previousScore: 0,
      streak: 0,
      maxStreak: 0,
      correctCount: 0,
      totalSubmissions: 0,
      lastAnswerCorrect: null,
      lastPointsEarned: 0,
      currentRank: 1,
      previousRank: 1,
      hasSubmittedCurrentQuestion: false,
      submissions: {},
    });
    setCurrentStudentId(userPlayerId);

    // Add simulated AI bot classmates
    const count = Math.min(botCount, BOT_CLASSMATES.length);
    for (let i = 0; i < count; i++) {
      const bot = BOT_CLASSMATES[i];
      newPlayers.push({
        id: `bot_${i + 1}`,
        nickname: bot.nickname,
        avatar: bot.avatar,
        isHost: false,
        isBot: true,
        botSpeedFactor: bot.speed,
        score: 0,
        previousScore: 0,
        streak: 0,
        maxStreak: 0,
        correctCount: 0,
        totalSubmissions: 0,
        lastAnswerCorrect: null,
        lastPointsEarned: 0,
        currentRank: i + 2,
        previousRank: i + 2,
        hasSubmittedCurrentQuestion: false,
        submissions: {},
      });
    }

    setPlayers(newPlayers);
  };

  // Launch Room to Lobby
  const handleLaunchRoom = () => {
    const newPin = generateRoomPin();
    setRoomPin(newPin);
    initializePlayers(roomSettings.botClassmatesCount);
    setHasStudentJoined(false);
    setGameStatus('lobby');
  };

  // Add individual bot player
  const handleAddBotPlayer = () => {
    const existingBotCount = players.filter((p) => p.isBot).length;
    if (existingBotCount >= BOT_CLASSMATES.length) {
      alert('더 이상 추가할 수 있는 가상 급우가 없습니다.');
      return;
    }
    const bot = BOT_CLASSMATES[existingBotCount];
    const newBot: Player = {
      id: `bot_${Date.now()}`,
      nickname: bot.nickname,
      avatar: bot.avatar,
      isHost: false,
      isBot: true,
      botSpeedFactor: bot.speed,
      score: 0,
      previousScore: 0,
      streak: 0,
      maxStreak: 0,
      correctCount: 0,
      totalSubmissions: 0,
      lastAnswerCorrect: null,
      lastPointsEarned: 0,
      currentRank: players.length + 1,
      previousRank: players.length + 1,
      hasSubmittedCurrentQuestion: false,
      submissions: {},
    };
    setPlayers((prev) => [...prev, newBot]);
  };

  // Student Join Handler
  const handleStudentJoin = (nickname: string, avatar: string) => {
    setHasStudentJoined(true);
    const existing = players.find((p) => !p.isBot && p.id === currentStudentId);
    if (existing) {
      setPlayers((prev) =>
        prev.map((p) => (p.id === currentStudentId ? { ...p, nickname, avatar } : p))
      );
    } else {
      const newPlayerId = `student_${Date.now()}`;
      const newPlayer: Player = {
        id: newPlayerId,
        nickname,
        avatar,
        isHost: false,
        isBot: false,
        score: 0,
        previousScore: 0,
        streak: 0,
        maxStreak: 0,
        correctCount: 0,
        totalSubmissions: 0,
        lastAnswerCorrect: null,
        lastPointsEarned: 0,
        currentRank: players.length + 1,
        previousRank: players.length + 1,
        hasSubmittedCurrentQuestion: false,
        submissions: {},
      };
      setPlayers((prev) => [...prev, newPlayer]);
      setCurrentStudentId(newPlayerId);
    }
    setViewMode('student');
  };

  // Start the entire quiz game
  const handleStartGame = () => {
    setCurrentQuestionIndex(0);
    // Reset all players scores
    setPlayers((prev) =>
      prev.map((p, idx) => ({
        ...p,
        score: 0,
        previousScore: 0,
        streak: 0,
        maxStreak: 0,
        correctCount: 0,
        totalSubmissions: 0,
        lastAnswerCorrect: null,
        lastPointsEarned: 0,
        currentRank: idx + 1,
        previousRank: idx + 1,
        hasSubmittedCurrentQuestion: false,
        submissions: {},
      }))
    );
    startQuestionRound(0);
  };

  // Start a specific question round
  const startQuestionRound = (qIndex: number) => {
    const targetQ = questions[qIndex];
    if (!targetQ) return;

    setCurrentQuestionIndex(qIndex);
    const qTime = targetQ.timeLimit || roomSettings.timePerQuestion || 20;
    setTimeRemaining(qTime);
    setHintRevealed(false);
    setGameStatus('question_active');

    // Save previous ranks before starting round
    setPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        previousScore: p.score,
        previousRank: p.currentRank,
        hasSubmittedCurrentQuestion: false,
        lastAnswerCorrect: null,
        lastPointsEarned: 0,
      }))
    );

    // Clear old bot timers
    botTimersRef.current.forEach((t) => clearTimeout(t));
    botTimersRef.current = [];

    // Schedule AI Bot Classmates responses with realistic delays!
    players.forEach((player) => {
      if (player.isBot) {
        const botConfig = BOT_CLASSMATES.find((b) => b.nickname === player.nickname);
        const accuracy = botConfig?.accuracy || 0.85;
        const willGetCorrect = Math.random() < accuracy;
        // Delay between 2.5s and 80% of round time
        const delaySeconds =
          2.5 + Math.random() * (qTime * 0.6) * (1.1 - (player.botSpeedFactor || 0.7));

        const t = setTimeout(() => {
          submitAnswerForPlayer(
            player.id,
            willGetCorrect ? targetQ.word : '오답단어',
            qTime - delaySeconds,
            qTime,
            targetQ
          );
        }, delaySeconds * 1000);

        botTimersRef.current.push(t);
      }
    });
  };

  // Main countdown timer loop
  useEffect(() => {
    if (gameStatus !== 'question_active') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const totalTime = currentQuestion?.timeLimit || roomSettings.timePerQuestion || 20;

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        const next = Math.max(0, prev - 0.2);

        // Sound cues
        if (Math.ceil(next) !== Math.ceil(prev)) {
          if (next <= 5 && next > 0) {
            sounds.playUrgentTick();
          } else if (next > 5) {
            sounds.playTick();
          }
        }

        // Auto-reveal hint at 50% time elapsed
        if (next <= totalTime * 0.5 && !hintRevealed) {
          setHintRevealed(true);
        }

        // Round ends when time is up
        if (next <= 0) {
          clearInterval(timerRef.current);
          handleRoundEnd();
          return 0;
        }

        return next;
      });
    }, 200);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus, currentQuestionIndex, hintRevealed]);

  // Submit Answer handler
  const submitAnswerForPlayer = (
    playerId: string,
    answerText: string,
    timeLeftSec: number,
    totalTimeSec: number,
    question: QuizQuestion
  ) => {
    const isCorrect = isAnswerCorrect(answerText, question.word);

    setPlayers((prev) => {
      const updated = prev.map((p) => {
        if (p.id !== playerId) return p;
        if (p.hasSubmittedCurrentQuestion) return p;

        let newStreak = isCorrect ? p.streak + 1 : 0;
        let maxStreak = Math.max(p.maxStreak, newStreak);
        let points = 0;

        if (isCorrect) {
          const scoreResult = calculateSpeedScore(
            question.points || 1000,
            timeLeftSec,
            totalTimeSec,
            p.streak
          );
          points = scoreResult.points;
        }

        const newScore = p.score + points;

        // If this is the active user player, trigger sound feedback!
        if (p.id === currentStudentId) {
          if (isCorrect) {
            sounds.playCorrect(newStreak);
          } else {
            sounds.playWrong();
          }
        }

        return {
          ...p,
          score: newScore,
          streak: newStreak,
          maxStreak,
          correctCount: isCorrect ? p.correctCount + 1 : p.correctCount,
          totalSubmissions: p.totalSubmissions + 1,
          lastAnswerCorrect: isCorrect,
          lastPointsEarned: points,
          hasSubmittedCurrentQuestion: true,
          submissions: {
            ...p.submissions,
            [question.id]: {
              playerId: p.id,
              questionId: question.id,
              answer: answerText,
              isCorrect,
              timeSpentMs: (totalTimeSec - timeLeftSec) * 1000,
              timeRemainingMs: timeLeftSec * 1000,
              pointsEarned: points,
              streakBonus: newStreak * 150,
              submittedAt: Date.now(),
            },
          },
        };
      });

      // Recalculate ranks based on total score
      const sorted = [...updated].sort((a, b) => b.score - a.score);
      return updated.map((p) => ({
        ...p,
        currentRank: sorted.findIndex((s) => s.id === p.id) + 1,
      }));
    });
  };

  // Active student submit
  const handleStudentSubmit = (answer: string) => {
    const totalTime = currentQuestion?.timeLimit || roomSettings.timePerQuestion || 20;
    submitAnswerForPlayer(
      currentStudentId,
      answer,
      timeRemaining,
      totalTime,
      currentQuestion
    );
  };

  // Round finished -> show Leaderboard
  const handleRoundEnd = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    botTimersRef.current.forEach((t) => clearTimeout(t));

    // Update rank positions
    setPlayers((prev) => {
      const sorted = [...prev].sort((a, b) => b.score - a.score);
      return prev.map((p) => ({
        ...p,
        currentRank: sorted.findIndex((s) => s.id === p.id) + 1,
      }));
    });

    setGameStatus('round_result');
  };

  // Advance to Next Question or Final Podium
  const handleNextQuestion = () => {
    if (currentQuestionIndex + 1 < questions.length) {
      startQuestionRound(currentQuestionIndex + 1);
    } else {
      setGameStatus('podium');
    }
  };

  // Restart Quiz with same questions
  const handleRestartQuiz = () => {
    handleStartGame();
  };

  // Back to Teacher Configuration
  const handleBackToSettings = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    botTimersRef.current.forEach((t) => clearTimeout(t));
    setGameStatus('settings');
  };

  // Return to Home Screen (Teacher Settings / Host View)
  const handleGoHome = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    botTimersRef.current.forEach((t) => clearTimeout(t));
    if (typeof window !== 'undefined' && window.history) {
      window.history.pushState({}, '', window.location.pathname);
    }
    setGameStatus('settings');
    setViewMode('host');
    setHasStudentJoined(false);
  };

  // Sound Mute Toggle
  const toggleMute = () => {
    const next = !isMuted;
    sounds.setMuted(next);
    setIsMuted(next);
  };

  const totalTime = currentQuestion?.timeLimit || roomSettings.timePerQuestion || 20;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col selection:bg-indigo-500 selection:text-white font-sans">
      {/* Top Main Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo & Custom App Branding (Clickable Home Button) */}
          <button
            type="button"
            onClick={handleGoHome}
            title="홈 화면(문제 설정)으로 이동"
            className="flex items-center gap-2.5 text-left group hover:opacity-90 transition-all cursor-pointer bg-transparent border-0 p-0"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 group-hover:shadow-indigo-500/40 transition-all">
              팡!
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-black text-base sm:text-lg text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
                  초성 팡팡
                </h1>
                <span className="text-[10px] font-black px-1.5 py-0.2 rounded-md bg-indigo-100 text-indigo-700">
                  v2.1
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                실시간 맞춤형 AI 초성 퀴즈 배틀
              </p>
            </div>
          </button>

          {/* View Mode Switcher (Host / Student / Dual Simulator) */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('host')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'host'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">교사/대형 스크린</span>
              <span className="sm:hidden">교사</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('student')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'student'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">학생 모바일</span>
              <span className="sm:hidden">학생</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('dual')}
              title="교사 스크린과 학생 폰을 한 화면에서 실시간으로 함께 시뮬레이션합니다"
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'dual'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span className="hidden md:inline">분할 시뮬레이터</span>
              <span className="md:hidden">분할</span>
            </button>
          </div>

          {/* Sound & Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? '소리 켜기' : '음소거'}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
            </button>

            {gameStatus !== 'settings' && (
              <button
                type="button"
                onClick={handleBackToSettings}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer hidden md:flex"
              >
                설정창
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 py-6">
        {/* DUAL SCREEN SIMULATOR MODE */}
        {viewMode === 'dual' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
            <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-between text-xs text-indigo-900 font-semibold">
              <span className="flex items-center gap-1.5">
                <Columns className="w-4 h-4 text-indigo-600" />
                <strong>분할 시뮬레이터 모드:</strong> 왼쪽은 교실 대형 스크린(프로젝터), 오른쪽은 학생 스마트폰 화면입니다.
              </span>
              <span className="font-mono font-bold bg-white px-2 py-0.5 rounded-md text-indigo-600 border border-indigo-200">
                PIN: {roomPin}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Host Big Screen */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-md">
                <div className="pb-3 mb-4 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-black text-slate-500 uppercase flex items-center gap-1.5">
                    <Tv className="w-4 h-4 text-indigo-600" />
                    교실 대형 스크린 (호스트 프로젝터)
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold">
                    상태: {gameStatus}
                  </span>
                </div>

                {gameStatus === 'settings' && (
                  <TeacherSettings
                    theme={theme}
                    setTheme={setTheme}
                    questions={questions}
                    setQuestions={setQuestions}
                    roomSettings={roomSettings}
                    setRoomSettings={setRoomSettings}
                    onLaunchRoom={handleLaunchRoom}
                  />
                )}

                {gameStatus === 'lobby' && (
                  <HostLobby
                    theme={theme}
                    roomPin={roomPin}
                    players={players}
                    questions={questions}
                    onStartGame={handleStartGame}
                    onAddBotPlayer={handleAddBotPlayer}
                    onBackToSettings={handleBackToSettings}
                    onJoinAsStudentDemo={() => setViewMode('student')}
                  />
                )}

                {gameStatus === 'question_active' && (
                  <HostLiveGame
                    theme={theme}
                    question={currentQuestion}
                    questionIndex={currentQuestionIndex}
                    totalQuestions={questions.length}
                    timeRemaining={timeRemaining}
                    totalTime={totalTime}
                    hintRevealed={hintRevealed}
                    onRevealHint={() => setHintRevealed(true)}
                    onSkipQuestion={handleRoundEnd}
                    players={players}
                  />
                )}

                {gameStatus === 'round_result' && (
                  <RoundLeaderboard
                    theme={theme}
                    question={currentQuestion}
                    questionIndex={currentQuestionIndex}
                    totalQuestions={questions.length}
                    players={players}
                    onNextQuestion={handleNextQuestion}
                    isFinalQuestion={currentQuestionIndex + 1 >= questions.length}
                  />
                )}

                {gameStatus === 'podium' && (
                  <FinalPodium
                    theme={theme}
                    players={players}
                    questions={questions}
                    onRestartQuiz={handleRestartQuiz}
                    onBackToSettings={handleBackToSettings}
                  />
                )}
              </div>

              {/* Right Column: Student Smartphone View */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-sm bg-slate-900 rounded-[3rem] p-3 shadow-2xl border-4 border-slate-800">
                  {/* Smartphone Frame Header */}
                  <div className="w-32 h-4 bg-slate-800 rounded-full mx-auto mb-2 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-slate-950" />
                  </div>

                  <div className="bg-slate-50 rounded-[2.5rem] p-2 min-h-[600px] flex flex-col justify-between overflow-y-auto">
                    {gameStatus === 'settings' ? (
                      <div className="p-6 text-center space-y-4 my-auto">
                        <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xl mx-auto">
                          📱
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">
                          교사가 퀴즈를 설정하는 중입니다
                        </h4>
                        <p className="text-xs text-slate-500">
                          왼쪽 화면에서 "대기실 생성 & 퀴즈 시작" 버튼을 눌러 게임 룸을 열어주세요.
                        </p>
                      </div>
                    ) : gameStatus === 'lobby' ? (
                      <StudentJoin
                        theme={theme}
                        expectedPin={roomPin}
                        onJoin={handleStudentJoin}
                        onSwitchToHost={() => setViewMode('host')}
                        initialJoined={hasStudentJoined}
                        initialNickname={currentStudent?.nickname}
                        initialAvatar={currentStudent?.avatar}
                      />
                    ) : gameStatus === 'question_active' ? (
                      <StudentPlay
                        theme={theme}
                        player={currentStudent}
                        question={currentQuestion}
                        questionIndex={currentQuestionIndex}
                        totalQuestions={questions.length}
                        timeRemaining={timeRemaining}
                        totalTime={totalTime}
                        hintRevealed={hintRevealed}
                        onRevealHint={() => setHintRevealed(true)}
                        onSubmitAnswer={handleStudentSubmit}
                        hasSubmitted={currentStudent?.hasSubmittedCurrentQuestion || false}
                        isCorrect={currentStudent?.lastAnswerCorrect ?? null}
                        lastPointsEarned={currentStudent?.lastPointsEarned || 0}
                      />
                    ) : gameStatus === 'round_result' ? (
                      <div className="p-4 space-y-4 text-center my-auto">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                          라운드 결과
                        </span>
                        <h3 className="text-xl font-black text-slate-900">
                          정답: {currentQuestion.word}
                        </h3>
                        <p className="text-xs text-slate-600">
                          현재 내 순위: <strong>{currentStudent.currentRank}위</strong> (
                          {currentStudent.score.toLocaleString()}점)
                        </p>
                        <p className="text-[11px] text-slate-400">
                          선생님이 다음 문제로 이동할 때까지 잠시 대기하세요!
                        </p>
                      </div>
                    ) : (
                      <div className="p-6 text-center space-y-3 my-auto">
                        <span className="text-3xl">🏆</span>
                        <h4 className="font-black text-lg text-slate-900">퀴즈 완료!</h4>
                        <p className="text-xs font-bold text-indigo-600">
                          최종 결과: {currentStudent.currentRank}위 ({currentStudent.score.toLocaleString()}점)
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : viewMode === 'host' ? (
          /* HOST BIG SCREEN SINGLE VIEW */
          <div>
            {gameStatus === 'settings' && (
              <TeacherSettings
                theme={theme}
                setTheme={setTheme}
                questions={questions}
                setQuestions={setQuestions}
                roomSettings={roomSettings}
                setRoomSettings={setRoomSettings}
                onLaunchRoom={handleLaunchRoom}
              />
            )}

            {gameStatus === 'lobby' && (
              <HostLobby
                theme={theme}
                roomPin={roomPin}
                players={players}
                questions={questions}
                onStartGame={handleStartGame}
                onAddBotPlayer={handleAddBotPlayer}
                onBackToSettings={handleBackToSettings}
                onJoinAsStudentDemo={() => setViewMode('student')}
              />
            )}

            {gameStatus === 'question_active' && (
              <HostLiveGame
                theme={theme}
                question={currentQuestion}
                questionIndex={currentQuestionIndex}
                totalQuestions={questions.length}
                timeRemaining={timeRemaining}
                totalTime={totalTime}
                hintRevealed={hintRevealed}
                onRevealHint={() => setHintRevealed(true)}
                onSkipQuestion={handleRoundEnd}
                players={players}
              />
            )}

            {gameStatus === 'round_result' && (
              <RoundLeaderboard
                theme={theme}
                question={currentQuestion}
                questionIndex={currentQuestionIndex}
                totalQuestions={questions.length}
                players={players}
                onNextQuestion={handleNextQuestion}
                isFinalQuestion={currentQuestionIndex + 1 >= questions.length}
              />
            )}

            {gameStatus === 'podium' && (
              <FinalPodium
                theme={theme}
                players={players}
                questions={questions}
                onRestartQuiz={handleRestartQuiz}
                onBackToSettings={handleBackToSettings}
              />
            )}
          </div>
        ) : (
          /* STUDENT MOBILE PLAYER SINGLE VIEW */
          <div>
            {gameStatus === 'settings' || gameStatus === 'lobby' ? (
              <StudentJoin
                theme={theme}
                expectedPin={roomPin}
                onJoin={handleStudentJoin}
                onSwitchToHost={() => setViewMode('host')}
                initialJoined={hasStudentJoined}
                initialNickname={currentStudent?.nickname}
                initialAvatar={currentStudent?.avatar}
              />
            ) : gameStatus === 'question_active' ? (
              <StudentPlay
                theme={theme}
                player={currentStudent}
                question={currentQuestion}
                questionIndex={currentQuestionIndex}
                totalQuestions={questions.length}
                timeRemaining={timeRemaining}
                totalTime={totalTime}
                hintRevealed={hintRevealed}
                onRevealHint={() => setHintRevealed(true)}
                onSubmitAnswer={handleStudentSubmit}
                hasSubmitted={currentStudent?.hasSubmittedCurrentQuestion || false}
                isCorrect={currentStudent?.lastAnswerCorrect ?? null}
                lastPointsEarned={currentStudent?.lastPointsEarned || 0}
              />
            ) : gameStatus === 'round_result' ? (
              <RoundLeaderboard
                theme={theme}
                question={currentQuestion}
                questionIndex={currentQuestionIndex}
                totalQuestions={questions.length}
                players={players}
                onNextQuestion={handleNextQuestion}
                isFinalQuestion={currentQuestionIndex + 1 >= questions.length}
              />
            ) : (
              <FinalPodium
                theme={theme}
                players={players}
                questions={questions}
                onRestartQuiz={handleRestartQuiz}
                onBackToSettings={handleBackToSettings}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
