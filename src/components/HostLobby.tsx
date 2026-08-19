import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Player, QuizCustomTheme, QuizQuestion } from '../types';
import { THEME_CONFIGS } from '../data/presets';
import { DynamicTitleBanner } from './DynamicTitleBanner';
import {
  Users,
  Play,
  QrCode,
  Copy,
  Check,
  UserPlus,
  ArrowLeft,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { sounds } from '../utils/audio';

interface HostLobbyProps {
  theme: QuizCustomTheme;
  roomPin: string;
  players: Player[];
  questions: QuizQuestion[];
  onStartGame: () => void;
  onAddBotPlayer: () => void;
  onBackToSettings: () => void;
  onJoinAsStudentDemo: () => void;
}

export const HostLobby: React.FC<HostLobbyProps> = ({
  theme,
  roomPin,
  players,
  questions,
  onStartGame,
  onAddBotPlayer,
  onBackToSettings,
  onJoinAsStudentDemo,
}) => {
  const [copied, setCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [isMuted, setIsMuted] = useState(sounds.getMuted());
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const themeConfig = THEME_CONFIGS[theme.themeColorId] || THEME_CONFIGS.indigo;

  // Build the join URL containing PIN
  const joinUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?pin=${roomPin}`
    : `https://chosung-pangpang.app/?pin=${roomPin}`;

  useEffect(() => {
    QRCode.toDataURL(
      joinUrl,
      {
        width: 320,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'M',
      },
      (err, url) => {
        if (!err && url) {
          setQrDataUrl(url);
        }
      }
    );
  }, [joinUrl, roomPin]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(joinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleSound = () => {
    const next = !isMuted;
    sounds.setMuted(next);
    setIsMuted(next);
  };

  return (
    <div id="host-lobby-container" className="max-w-6xl mx-auto space-y-6 px-4 sm:px-6 pb-16">
      {/* 1. Custom Title Banner */}
      <DynamicTitleBanner
        theme={theme}
        extraBadge={
          <button
            type="button"
            onClick={toggleSound}
            className="px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{isMuted ? '음소거' : '사운드 ON'}</span>
          </button>
        }
      />

      {/* 2. Big Screen Classroom PIN & Join Instruction Card */}
      <div
        id="lobby-pin-card"
        className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-lg text-center space-y-6 relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToSettings}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            문제 설정으로 돌아가기
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            실시간 대기실 열림
          </span>
        </div>

        <div className="space-y-3">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-400">
            학생 스마트폰 또는 태블릿으로 참여하세요
          </p>

          {/* Huge PIN Code Display */}
          <div className="inline-flex flex-col sm:flex-row items-center justify-center gap-4 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white shadow-xl mx-auto">
            <div className="text-left px-2">
              <span className="block text-xs font-medium text-slate-400">입장 참여 코드 (PIN)</span>
              <span className="font-mono text-4xl sm:text-6xl font-black tracking-wider text-amber-400">
                {roomPin}
              </span>
            </div>

            <div className="flex sm:flex-col gap-2 border-t sm:border-t-0 sm:border-l border-slate-700 pt-3 sm:pt-0 sm:pl-4">
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? '복사됨!' : '초대 링크 복사'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <QrCode className="w-4 h-4 text-indigo-400" />
                <span>QR코드 띄우기</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Testing Demo Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={onAddBotPlayer}
            className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center gap-1.5 border border-indigo-200 transition-all shadow-2xs cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>AI 가상 학생 봇 추가 (+1명)</span>
          </button>

          <button
            type="button"
            onClick={onJoinAsStudentDemo}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 border border-slate-200 transition-all shadow-2xs cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>내 화면에서 학생으로 즉시 참가</span>
          </button>
        </div>
      </div>

      {/* 3. Connected Students Grid Section */}
      <div
        id="lobby-players-list"
        className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                참가한 학생 목록 ({players.length}명)
              </h3>
              <p className="text-xs text-slate-500">
                학생들이 입장하면 닉네임과 캐릭터가 실시간으로 나타납니다.
              </p>
            </div>
          </div>

          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-slate-900 text-white">
            총 {questions.length}문제 준비됨
          </span>
        </div>

        {/* Players Avatar Card Grid */}
        {players.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-2xl mx-auto animate-bounce">
              👥
            </div>
            <h4 className="font-bold text-slate-700 text-sm sm:text-base">
              아직 입장한 학생이 없습니다
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              상단의 PIN 코드({roomPin})를 칠판에 안내하거나, 'AI 가상 학생 봇 추가' 버튼을 눌러 테스트해보세요!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {players.map((player) => (
              <div
                key={player.id}
                className="p-3.5 rounded-2xl border border-slate-200/90 bg-slate-50 hover:bg-white hover:border-indigo-300 transition-all flex flex-col items-center text-center space-y-1.5 shadow-2xs transform hover:scale-105"
              >
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-2xl shadow-xs">
                  {player.avatar}
                </div>
                <span className="font-bold text-xs sm:text-sm text-slate-800 truncate w-full">
                  {player.nickname}
                </span>
                {player.isBot ? (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-indigo-100 text-indigo-700 font-semibold">
                    AI 급우
                  </span>
                ) : (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-emerald-100 text-emerald-800 font-semibold">
                    온라인
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Start Game Action */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-slate-500 font-medium">
            💡 준비가 완료되면 [퀴즈 배틀 시작하기] 버튼을 누르세요.
          </span>

          <button
            id="btn-start-game-host"
            type="button"
            onClick={onStartGame}
            disabled={players.length === 0}
            className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-green-600 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-40 text-white font-black text-lg flex items-center justify-center gap-2.5 shadow-xl shadow-emerald-500/20 transform hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
          >
            <Play className="w-6 h-6 fill-current" />
            <span>퀴즈 배틀 시작하기! ({players.length}명)</span>
          </button>
        </div>
      </div>

      {/* QR Code Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center space-y-5 shadow-2xl">
            <h3 className="font-extrabold text-lg text-slate-900">
              스마트폰 카메라로 스캔하세요
            </h3>

            {/* Real Scannable QR Code */}
            <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200 inline-block shadow-inner">
              {qrDataUrl ? (
                <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
                  <img
                    src={qrDataUrl}
                    alt={`실제 스캔 가능한 대기실 입장 QR 코드 (PIN: ${roomPin})`}
                    className="w-56 h-56 rounded-xl mx-auto block object-contain"
                  />
                </div>
              ) : (
                <div className="w-56 h-56 bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center space-y-2">
                  <QrCode className="w-12 h-12 text-slate-300 animate-pulse" />
                  <span className="text-xs text-slate-400 font-bold">QR 코드 생성 중...</span>
                </div>
              )}

              <div className="mt-3 py-2 px-4 rounded-xl bg-slate-900 text-white flex items-center justify-between shadow-xs">
                <span className="text-xs font-semibold text-slate-300">입장 PIN 코드</span>
                <span className="font-mono font-black text-amber-400 text-lg tracking-widest">
                  {roomPin}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              카메라 앱을 열어 QR 코드를 비추면 즉시 대기실로 이동합니다.
            </p>

            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
