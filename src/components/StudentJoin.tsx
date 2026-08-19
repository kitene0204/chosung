import React, { useState, useEffect } from 'react';
import { AVATAR_OPTIONS, extractChosung } from '../utils/chosung';
import { QuizCustomTheme } from '../types';
import { THEME_CONFIGS } from '../data/presets';
import { DynamicTitleBanner } from './DynamicTitleBanner';
import { User, Sparkles, ArrowRight, Dice5, CheckCircle2, Clock, Gamepad2, RefreshCw } from 'lucide-react';

interface StudentJoinProps {
  theme: QuizCustomTheme;
  expectedPin: string;
  onJoin: (nickname: string, avatar: string) => void;
  onSwitchToHost: () => void;
  initialJoined?: boolean;
  initialNickname?: string;
  initialAvatar?: string;
}

export const StudentJoin: React.FC<StudentJoinProps> = ({
  theme,
  expectedPin,
  onJoin,
  onSwitchToHost,
  initialJoined = false,
  initialNickname = '',
  initialAvatar = '',
}) => {
  const [pinInput, setPinInput] = useState(expectedPin || '');
  const [nickname, setNickname] = useState(initialNickname || '');
  const [selectedAvatar, setSelectedAvatar] = useState(initialAvatar || AVATAR_OPTIONS[0].emoji);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isJoined, setIsJoined] = useState(initialJoined);

  // Mini warm-up game while waiting
  const warmUpWords = [
    { word: '바나나', chosung: 'ㅂㄴㄴ', hint: '노란색 달콤한 열대 과일' },
    { word: '대한민국', chosung: 'ㄷㅎㅁㄱ', hint: '우리가 살고 있는 자랑스러운 나라' },
    { word: '호랑이', chosung: 'ㅎㄹㅇ', hint: '용맹한 숲의 줄무늬 왕' },
    { word: '우주선', chosung: 'ㅇㅈㅅ', hint: '달과 별을 향해 날아가는 탈것' },
    { word: '인공지능', chosung: 'ㅇㄱㅈㄴ', hint: '컴퓨터가 스스로 학습하고 생각하는 기술' },
  ];
  const [warmUpIndex, setWarmUpIndex] = useState(0);
  const [warmUpInput, setWarmUpInput] = useState('');
  const [warmUpCorrect, setWarmUpCorrect] = useState(false);

  useEffect(() => {
    if (expectedPin && !pinInput) {
      setPinInput(expectedPin);
    }
  }, [expectedPin]);

  const currentWarmUp = warmUpWords[warmUpIndex % warmUpWords.length];

  const handleWarmUpCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (warmUpInput.trim() === currentWarmUp.word) {
      setWarmUpCorrect(true);
      setTimeout(() => {
        setWarmUpCorrect(false);
        setWarmUpInput('');
        setWarmUpIndex((prev) => prev + 1);
      }, 1200);
    }
  };

  const themeConfig = THEME_CONFIGS[theme.themeColorId] || THEME_CONFIGS.indigo;

  // Random fun nicknames generator
  const randomNicks = ['번개손', '지혜여우', '초성마스터', '퀴즈박사', '열공왕', '달려라', '정답사냥꾼', '초성천재'];
  const handleRandomize = () => {
    const rNick = randomNicks[Math.floor(Math.random() * randomNicks.length)];
    const rNum = Math.floor(10 + Math.random() * 90);
    setNickname(`${rNick}${rNum}`);
    const rAv = AVATAR_OPTIONS[Math.floor(Math.random() * AVATAR_OPTIONS.length)].emoji;
    setSelectedAvatar(rAv);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNick = nickname.trim();
    if (!cleanNick) {
      setErrorMsg('닉네임을 입력해주세요.');
      return;
    }

    const cleanInputPin = pinInput.replace(/\s+/g, '');
    const cleanExpectedPin = (expectedPin || '').replace(/\s+/g, '');

    // Allow join if PIN matches or expectedPin was empty
    if (cleanExpectedPin && cleanInputPin !== cleanExpectedPin) {
      setErrorMsg(`올바른 PIN 코드(${expectedPin})를 입력해주세요.`);
      return;
    }

    setErrorMsg(null);
    setIsJoined(true);
    onJoin(cleanNick, selectedAvatar);
  };

  // If already joined, show the Waiting Room view
  if (isJoined) {
    return (
      <div id="student-waiting-lobby-container" className="max-w-md mx-auto space-y-6 px-4 py-8 animate-fade-in">
        <DynamicTitleBanner theme={theme} compact={true} />

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6 text-center">
          {/* Avatar & Joined Status */}
          <div className="space-y-3">
            <div className="relative inline-block">
              <div className="w-20 h-20 rounded-3xl bg-indigo-50 border-2 border-indigo-200 flex items-center justify-center text-4xl shadow-md mx-auto">
                {selectedAvatar}
              </div>
              <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs shadow-xs">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold animate-pulse mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                대기실 입장 완료!
              </div>
              <h2 className="text-2xl font-black text-slate-900">{nickname}</h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                교사 대형 스크린에 내 캐릭터가 등록되었습니다.
              </p>
            </div>
          </div>

          {/* Waiting Announcement Card */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-2 text-left">
            <div className="flex items-center gap-2 text-indigo-800 font-bold text-xs">
              <Clock className="w-4 h-4 text-indigo-600 animate-spin" />
              <span>선생님이 퀴즈를 시작하기를 기다리는 중...</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              선생님이 <strong>[퀴즈 배틀 시작하기]</strong>를 누르면 이 화면에 자동으로 첫 번째 문제가 나타납니다.
            </p>
          </div>

          {/* Mini Chosung Warm-up Practice */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-left">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Gamepad2 className="w-3.5 h-3.5 text-indigo-600" />
                대기 중 손풀기 연습 퀴즈
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">
                자유롭게 연습해보세요
              </span>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 text-center space-y-1.5">
              <div className="font-mono text-2xl font-black text-indigo-600 tracking-widest">
                {currentWarmUp.chosung}
              </div>
              <p className="text-xs text-slate-500">힌트: {currentWarmUp.hint}</p>

              <form onSubmit={handleWarmUpCheck} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={warmUpInput}
                  onChange={(e) => setWarmUpInput(e.target.value)}
                  placeholder="단어 입력..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 text-center focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  확인
                </button>
              </form>

              {warmUpCorrect && (
                <p className="text-xs font-black text-emerald-600 animate-bounce">
                  🎉 정답입니다! 다음 연습 문제로 넘어갑니다.
                </p>
              )}
            </div>
          </div>

          {/* Change Avatar / Nickname Option */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setIsJoined(false)}
              className="text-slate-500 hover:text-indigo-600 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              닉네임/아바타 변경하기
            </button>

            <button
              type="button"
              onClick={onSwitchToHost}
              className="text-slate-400 hover:text-slate-700 font-medium cursor-pointer"
            >
              교사 화면 보기
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Initial Join Form View
  return (
    <div id="student-join-container" className="max-w-md mx-auto space-y-6 px-4 py-8 animate-fade-in">
      {/* Dynamic Title Preview Banner */}
      <DynamicTitleBanner theme={theme} compact={true} />

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6">
        <div className="text-center space-y-1">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-3xl mx-auto shadow-xs">
            {selectedAvatar}
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">
            초성 퀴즈 입장하기
          </h2>
          <p className="text-xs text-slate-500">
            {theme.title || '초성 팡팡 퀴즈 배틀'}
          </p>
        </div>

        <form onSubmit={handleJoinSubmit} className="space-y-4">
          {/* PIN Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              참여 코드 (PIN 6자리)
            </label>
            <input
              type="text"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="예: 123456"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-center font-mono font-black text-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 shadow-xs"
            />
          </div>

          {/* Nickname Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                내 닉네임 (이름)
              </label>
              <button
                type="button"
                onClick={handleRandomize}
                className="text-[11px] text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1 cursor-pointer"
              >
                <Dice5 className="w-3.5 h-3.5" />
                랜덤 추천
              </button>
            </div>
            <input
              type="text"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="예: 3반 홍길동, 퀴즈대장"
              maxLength={12}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 shadow-xs"
            />
          </div>

          {/* Avatar Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              캐릭터 아바타 선택
            </label>
            <div className="grid grid-cols-6 gap-2">
              {AVATAR_OPTIONS.map((av) => (
                <button
                  key={av.emoji}
                  type="button"
                  onClick={() => setSelectedAvatar(av.emoji)}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl transition-all cursor-pointer ${
                    selectedAvatar === av.emoji
                      ? 'bg-indigo-100 border-2 border-indigo-600 scale-110 shadow-xs'
                      : 'bg-slate-50 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {av.emoji}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-bold text-rose-600 text-center animate-shake">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transform active:scale-98 transition-all cursor-pointer"
          >
            <span>대기실 입장하기</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onSwitchToHost}
            className="text-xs text-slate-500 hover:text-slate-900 font-semibold cursor-pointer"
          >
            교사/호스트 화면으로 전환하기
          </button>
        </div>
      </div>
    </div>
  );
};
