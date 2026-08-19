import React, { useState } from 'react';
import { AVATAR_OPTIONS } from '../utils/chosung';
import { QuizCustomTheme } from '../types';
import { THEME_CONFIGS } from '../data/presets';
import { DynamicTitleBanner } from './DynamicTitleBanner';
import { User, Sparkles, ArrowRight, Dice5 } from 'lucide-react';

interface StudentJoinProps {
  theme: QuizCustomTheme;
  expectedPin: string;
  onJoin: (nickname: string, avatar: string) => void;
  onSwitchToHost: () => void;
}

export const StudentJoin: React.FC<StudentJoinProps> = ({
  theme,
  expectedPin,
  onJoin,
  onSwitchToHost,
}) => {
  const [pinInput, setPinInput] = useState(expectedPin || '');
  const [nickname, setNickname] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0].emoji);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const themeConfig = THEME_CONFIGS[theme.themeColorId] || THEME_CONFIGS.indigo;

  // Random fun nicknames generator
  const randomNicks = ['번개손', '지혜여우', '초성마스터', '퀴즈박사', '열공왕', '달려라', '정답사냥꾼'];
  const handleRandomize = () => {
    const rNick = randomNicks[Math.floor(Math.random() * randomNicks.length)];
    const rNum = Math.floor(10 + Math.random() * 90);
    setNickname(`${rNick}${rNum}`);
    const rAv = AVATAR_OPTIONS[Math.floor(Math.random() * AVATAR_OPTIONS.length)].emoji;
    setSelectedAvatar(rAv);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setErrorMsg('닉네임을 입력해주세요.');
      return;
    }
    if (pinInput.trim() !== expectedPin.trim()) {
      setErrorMsg(`올바른 PIN 코드(${expectedPin})를 입력해주세요.`);
      return;
    }

    onJoin(nickname.trim(), selectedAvatar);
  };

  return (
    <div id="student-join-container" className="max-w-md mx-auto space-y-6 px-4 py-8">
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
