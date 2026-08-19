import React, { useState } from 'react';
import {
  QuizCustomTheme,
  QuizQuestion,
  RoomSettings,
  ThemeColorId,
  TitleFontSize,
} from '../types';
import { THEME_CONFIGS, PRESET_QUIZZES } from '../data/presets';
import { extractChosung } from '../utils/chosung';
import { extractTextFromFile } from '../utils/fileParser';
import { DynamicTitleBanner } from './DynamicTitleBanner';
import {
  Sparkles,
  Plus,
  Trash2,
  Image as ImageIcon,
  Type,
  FileText,
  Upload,
  Play,
  Wand2,
  Layers,
  Clock,
  Palette,
  CheckCircle2,
  BookOpen,
  Bot,
  AlertCircle,
  HelpCircle,
  Video,
  Link2,
  ExternalLink,
} from 'lucide-react';

interface TeacherSettingsProps {
  theme: QuizCustomTheme;
  setTheme: React.Dispatch<React.SetStateAction<QuizCustomTheme>>;
  questions: QuizQuestion[];
  setQuestions: React.Dispatch<React.SetStateAction<QuizQuestion[]>>;
  roomSettings: RoomSettings;
  setRoomSettings: React.Dispatch<React.SetStateAction<RoomSettings>>;
  onLaunchRoom: () => void;
}

export const TeacherSettings: React.FC<TeacherSettingsProps> = ({
  theme,
  setTheme,
  questions,
  setQuestions,
  roomSettings,
  setRoomSettings,
  onLaunchRoom,
}) => {
  // AI extraction inputs
  const [aiTopic, setAiTopic] = useState('');
  const [aiTextContent, setAiTextContent] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [youtubeMeta, setYoutubeMeta] = useState<{ title: string; author_name?: string; thumbnail_url?: string } | null>(null);
  const [isLoadingYoutube, setIsLoadingYoutube] = useState(false);
  const [aiQuestionCount, setAiQuestionCount] = useState(8);
  const [aiDifficulty, setAiDifficulty] = useState<'easy' | 'normal' | 'hard'>('normal');
  const [isExtracting, setIsExtracting] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [uploadedPdfBase64, setUploadedPdfBase64] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'custom' | 'ai' | 'presets'>('custom');

  // Handle YouTube URL input and auto-fetch metadata
  const handleYoutubeUrlChange = async (url: string) => {
    setYoutubeUrl(url);
    const trimmed = url.trim();

    if (
      trimmed.includes('youtube.com/watch') ||
      trimmed.includes('youtu.be/') ||
      trimmed.includes('youtube.com/shorts/')
    ) {
      setIsLoadingYoutube(true);
      try {
        const oembedUrl = `https://noembed.com/embed?url=${encodeURIComponent(trimmed)}`;
        const res = await fetch(oembedUrl);
        const data = await res.json();

        if (data && data.title) {
          setYoutubeMeta({
            title: data.title,
            author_name: data.author_name,
            thumbnail_url: data.thumbnail_url,
          });
          if (!aiTopic.trim()) {
            setAiTopic(data.title);
          }
          setAiMessage(`🎬 유튜브 영상 "${data.title}" 정보를 성공적으로 가져왔습니다.`);
        }
      } catch (err) {
        console.error('YouTube oembed fetch error:', err);
      } finally {
        setIsLoadingYoutube(false);
      }
    } else if (!trimmed) {
      setYoutubeMeta(null);
    }
  };

  // Quick subject suggestions
  const quickTopics = [
    { label: '🏛️ 초등 3~4학년 사회/역사', topic: '초등학교 사회 3학년 우리 고장과 역사 위인' },
    { label: '🌿 초등 5~6학년 과학 생태계', topic: '초등학교 과학 생태계와 광합성, 지구와 달' },
    { label: '🦁 신기한 동물 & 곤충 박사', topic: '전세계 신기한 야생 동물과 해양 생물' },
    { label: '🎯 필수 교과 사자성어', topic: '초등 및 중등 필수 교과서 사자성어' },
    { label: '🪐 우주 탐험과 행성', topic: '태양계 행성과 우주 과학 용어' },
    { label: '🇰🇷 한국사 주요 인물과 유물', topic: '조선시대 세종대왕, 이순신, 독립운동가' },
  ];

  // AI Quiz Generation Handler
  const handleExtractWithAI = async () => {
    if (!aiTopic.trim() && !aiTextContent.trim() && !youtubeUrl.trim() && !uploadedPdfBase64) {
      setAiMessage('주제, 학습 자료 내용, PDF 파일 또는 유튜브 링크를 입력해주세요.');
      return;
    }

    setIsExtracting(true);
    setAiMessage(null);

    try {
      const res = await fetch('/api/ai/extract-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic || youtubeMeta?.title || '',
          textContent: aiTextContent,
          youtubeUrl: youtubeUrl.trim(),
          pdfBase64: uploadedPdfBase64 || undefined,
          targetCount: aiQuestionCount,
          difficulty: aiDifficulty,
          schoolGrade: theme.schoolGrade || '초등학교 3~6학년',
        }),
      });

      const data = await res.json();

      if (data && data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
        if (data.title) {
          setTheme((prev) => ({
            ...prev,
            title: data.title,
            subtitle: data.subtitle || prev.subtitle,
            themeColorId: (data.themeColor as ThemeColorId) || prev.themeColorId,
          }));
        }
        setAiMessage(`🎉 AI가 ${data.questions.length}개의 맞춤 문제를 성공적으로 생성했습니다!`);
        setActiveTab('custom');
      } else {
        setAiMessage('문제 생성에 실패했습니다. 다시 시도해주세요.');
      }
    } catch (err: any) {
      console.error('AI extraction error:', err);
      setAiMessage('AI 서버 응답 오류가 발생했습니다. 기본 프리셋을 이용할 수 있습니다.');
    } finally {
      setIsExtracting(false);
    }
  };

  // Add a blank question
  const handleAddQuestion = () => {
    const newQ: QuizQuestion = {
      id: `q_${Date.now()}`,
      word: '새단어',
      chosung: extractChosung('새단어'),
      hintType: 'text',
      hintText: '단어에 대한 설명을 입력하세요.',
      category: '일반',
      timeLimit: roomSettings.timePerQuestion,
      points: 1000,
      difficulty: 'normal',
      emoji: '💡',
    };
    setQuestions([...questions, newQ]);
  };

  // Update question
  const handleUpdateQuestion = (index: number, field: keyof QuizQuestion, value: any) => {
    const updated = [...questions];
    const current = { ...updated[index], [field]: value };

    // Auto-update chosung if word changes
    if (field === 'word') {
      current.chosung = extractChosung(value as string);
    }

    updated[index] = current;
    setQuestions(updated);
  };

  // Delete question
  const handleDeleteQuestion = (index: number) => {
    if (questions.length <= 1) {
      alert('최소 1개 이상의 문제가 필요합니다.');
      return;
    }
    const updated = questions.filter((_, idx) => idx !== index);
    setQuestions(updated);
  };

  // Load preset quiz
  const handleLoadPreset = (presetId: string) => {
    const preset = PRESET_QUIZZES.find((p) => p.id === presetId);
    if (!preset) return;

    setTheme((prev) => ({
      ...prev,
      title: preset.title,
      subtitle: preset.subtitle,
      themeColorId: preset.themeColor,
    }));
    setQuestions(preset.questions);
    setActiveTab('custom');
  };

  // Handle file text extraction (PDF, txt, markdown, json, csv)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingFile(true);
    setAiMessage(`📄 "${file.name}" 파일을 분석하는 중입니다...`);

    try {
      const result = await extractTextFromFile(file);
      if (result.base64) {
        setUploadedPdfBase64(result.base64);
      } else {
        setUploadedPdfBase64(null);
      }

      if (result.text && result.text.trim()) {
        const sliced = result.text.slice(0, 12000);
        setAiTextContent(sliced);
        setAiMessage(`✅ "${file.name}" 파일을 성공적으로 불러왔습니다! (${result.isPdf ? 'PDF 분석 완료' : '텍스트 추출'})`);
      } else {
        setAiMessage(`⚠️ "${file.name}" 파일 내용이 비어있습니다.`);
      }
    } catch (err: any) {
      console.error('File parsing error:', err);
      setAiMessage(`❌ 파일 읽기 실패: ${err.message || '텍스트를 추출하지 못했습니다.'}`);
    } finally {
      setIsParsingFile(false);
      e.target.value = '';
    }
  };

  // Handle image hint upload
  const handleImageHintUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      handleUpdateQuestion(index, 'hintImageUrl', base64);
      handleUpdateQuestion(index, 'hintType', 'image');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div id="teacher-settings-container" className="max-w-6xl mx-auto space-y-8 pb-16 px-4 sm:px-6">
      {/* 1. Dynamic Title Preview Card */}
      <section id="section-title-preview" className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-indigo-500" />
            실시간 타이틀 및 브랜딩 미리보기
          </span>
          <span className="text-xs text-slate-500">
            학생 화면, 대기실, 시상대에 동일하게 적용됩니다
          </span>
        </div>
        <DynamicTitleBanner theme={theme} />
      </section>

      {/* 2. Main Title Customization Section */}
      <section
        id="section-main-title-custom"
        className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-6"
      >
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              1. 메인 퀴즈 제목 & 테마 커스텀
            </h2>
            <p className="text-xs text-slate-500">
              수업 주제, 학급명에 맞게 제목과 색상 테마를 자유롭게 설정하세요.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Title Input */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              퀴즈 제목 (필수) <span className="text-rose-500">*</span>
            </label>
            <input
              id="input-quiz-title"
              type="text"
              value={theme.title}
              onChange={(e) => setTheme({ ...theme, title: e.target.value })}
              placeholder='예: "3학년 2반 사회 복습 퀴즈", "도전! 동물 & 자연 박사"'
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 text-base font-semibold shadow-xs"
            />
          </div>

          {/* Subtitle Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              부제목 / 안내 문구 (선택)
            </label>
            <input
              id="input-quiz-subtitle"
              type="text"
              value={theme.subtitle}
              onChange={(e) => setTheme({ ...theme, subtitle: e.target.value })}
              placeholder="예: 2단원 우리 고장의 자랑거리 총정리 팡팡!"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-800 text-sm shadow-xs"
            />
          </div>

          {/* Teacher Name & Grade */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                교사 / 진행자 이름
              </label>
              <input
                id="input-teacher-name"
                type="text"
                value={theme.teacherName}
                onChange={(e) => setTheme({ ...theme, teacherName: e.target.value })}
                placeholder="예: 김선생님"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-800 text-sm shadow-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                학급 / 학년
              </label>
              <input
                id="input-school-grade"
                type="text"
                value={theme.schoolGrade}
                onChange={(e) => setTheme({ ...theme, schoolGrade: e.target.value })}
                placeholder="예: 3학년 2반"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-800 text-sm shadow-xs"
              />
            </div>
          </div>

          {/* Theme Color Selector */}
          <div className="space-y-2 md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              테마 색상 팔레트 선택
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
              {(Object.keys(THEME_CONFIGS) as ThemeColorId[]).map((cId) => {
                const conf = THEME_CONFIGS[cId];
                const isSelected = theme.themeColorId === cId;
                return (
                  <button
                    key={cId}
                    type="button"
                    onClick={() => setTheme({ ...theme, themeColorId: cId })}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 ring-2 ring-indigo-500/30 bg-slate-50 text-slate-900 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-gradient-to-tr ${conf.gradient} shadow-xs flex-shrink-0`}
                    />
                    <span className="truncate">{conf.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size Selector */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              타이틀 폰트 강조 크기
            </label>
            <div className="flex items-center gap-3">
              {(['normal', 'large', 'huge'] as TitleFontSize[]).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setTheme({ ...theme, titleFontSize: size })}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    theme.titleFontSize === size
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {size === 'normal' ? '보통 (24px)' : size === 'large' ? '크게 (32px)' : '아주 크게 (42px)'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Navigation Tabs: Question Management & AI Extractor */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('custom')}
          className={`pb-3 px-4 font-bold text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'custom'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          직접 편집 및 문제 목록 ({questions.length}문제)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ai')}
          className={`pb-3 px-4 font-bold text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'ai'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          AI 맞춤 단어 추출 (교안/주제 자동생성)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('presets')}
          className={`pb-3 px-4 font-bold text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'presets'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4 text-emerald-500" />
          인기 교과 프리셋 ({PRESET_QUIZZES.length}종)
        </button>
      </div>

      {/* TAB 1: AI Extractor */}
      {activeTab === 'ai' && (
        <section
          id="section-ai-extractor"
          className="bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/50 rounded-2xl p-6 sm:p-7 border border-indigo-100 shadow-xs space-y-6"
        >
          <div className="flex items-center justify-between pb-4 border-b border-indigo-100/60">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-xs">
                <Wand2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  AI 기반 핵심 단어 & 초성 힌트 자동 추출
                </h3>
                <p className="text-xs text-slate-600">
                  교과서 단원, NotebookLM 요약글, 또는 수업 키워드를 입력하면 Gemini AI가 초성과 힌트를 자동 완성합니다.
                </p>
              </div>
            </div>
          </div>

          {/* Quick topic suggestions */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              💡 추천 학습 주제 빠른 선택
            </label>
            <div className="flex flex-wrap gap-2">
              {quickTopics.map((qt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAiTopic(qt.topic)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-700 font-medium transition-all shadow-2xs cursor-pointer"
                >
                  {qt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* YouTube Link Input */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-rose-500" />
                  유튜브(YouTube) 영상 링크 분석 (선택 사항)
                </span>
                <span className="text-[11px] text-slate-400 font-normal">
                  수업 영상, 교육 클립, 다큐멘터리 링크 지원
                </span>
              </label>
              <div className="relative">
                <input
                  id="input-youtube-url"
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => handleYoutubeUrlChange(e.target.value)}
                  placeholder="예: https://www.youtube.com/watch?v=... 또는 https://youtu.be/..."
                  className="w-full px-3.5 py-2.5 pl-9 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-rose-400 text-sm shadow-xs"
                />
                <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                {isLoadingYoutube && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-rose-500 animate-pulse">
                    영상 분석 중...
                  </span>
                )}
              </div>

              {/* YouTube Video Preview Card */}
              {youtubeMeta && (
                <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-200 flex items-center gap-3 animate-fade-in">
                  {youtubeMeta.thumbnail_url && (
                    <img
                      src={youtubeMeta.thumbnail_url}
                      alt="유튜브 썸네일"
                      className="w-20 h-14 object-cover rounded-lg border border-rose-200 shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider block">
                      🎬 연결된 유튜브 영상
                    </span>
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {youtubeMeta.title}
                    </p>
                    {youtubeMeta.author_name && (
                      <p className="text-[11px] text-slate-500">
                        채널: {youtubeMeta.author_name}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setYoutubeUrl('');
                      setYoutubeMeta(null);
                    }}
                    className="text-xs font-bold text-slate-400 hover:text-rose-600 px-2 py-1"
                  >
                    삭제
                  </button>
                </div>
              )}
            </div>

            {/* Topic Input */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                수업 주제 또는 교과 단원명
              </label>
              <input
                id="input-ai-topic"
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="예: 초등 4학년 1학기 지층과 화석, 임진왜란과 이순신 장군"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 text-sm shadow-xs"
              />
            </div>

            {/* Document Content Paste / Upload */}
            <div className="space-y-1.5 md:col-span-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-indigo-500" />
                  교안/자료 텍스트 붙여넣기 또는 파일 업로드 (NotebookLM, PPT 등)
                </label>
                <label className={`text-xs font-semibold flex items-center gap-1 transition-colors ${
                  isParsingFile
                    ? 'text-amber-600 animate-pulse cursor-wait'
                    : 'text-indigo-600 hover:text-indigo-700 cursor-pointer'
                }`}>
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isParsingFile ? 'PDF 분석 중...' : '파일 불러오기 (PDF, TXT, MD)'}</span>
                  <input
                    type="file"
                    accept=".pdf,.txt,.md,.json,.csv,application/pdf"
                    onChange={handleFileUpload}
                    disabled={isParsingFile}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                id="textarea-ai-content"
                rows={4}
                value={aiTextContent}
                onChange={(e) => setAiTextContent(e.target.value)}
                placeholder="수업 요약 노트, PDF/PPT 내용 또는 핵심 텍스트를 이곳에 붙여넣으세요..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm text-slate-800 shadow-xs"
              />
            </div>

            {/* Question Count & Difficulty */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                추출할 문제 수
              </label>
              <select
                value={aiQuestionCount}
                onChange={(e) => setAiQuestionCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm shadow-xs"
              >
                <option value={5}>5문제 (간단 퀴즈)</option>
                <option value={8}>8문제 (표준)</option>
                <option value={10}>10문제 (정규 수업)</option>
                <option value={15}>15문제 (총정리 배틀)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                난이도 설정
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['easy', 'normal', 'hard'] as const).map((dif) => (
                  <button
                    key={dif}
                    type="button"
                    onClick={() => setAiDifficulty(dif)}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      aiDifficulty === dif
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {dif === 'easy' ? '쉬움 😊' : dif === 'normal' ? '보통 🧐' : '어려움 🔥'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {aiMessage && (
            <div className="p-3 rounded-xl bg-indigo-100/70 text-indigo-950 text-xs sm:text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-indigo-600 flex-shrink-0" />
              <span>{aiMessage}</span>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              id="btn-generate-ai-quiz"
              type="button"
              disabled={isExtracting}
              onClick={handleExtractWithAI}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              {isExtracting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Gemini AI가 초성 퀴즈를 생성하고 있습니다...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>AI 초성 퀴즈 세트 생성하기</span>
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {/* TAB 2: Presets Library */}
      {activeTab === 'presets' && (
        <section
          id="section-presets"
          className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                추천 교과 및 인기 초성 퀴즈 프리셋
              </h3>
              <p className="text-xs text-slate-500">
                준비된 고품질 초성 퀴즈 세트를 바로 불러와 즉시 수업을 시작할 수 있습니다.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PRESET_QUIZZES.map((preset) => (
              <div
                key={preset.id}
                className="p-4 rounded-xl border border-slate-200 hover:border-indigo-300 bg-slate-50/50 hover:bg-white transition-all space-y-3 shadow-2xs"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{preset.emoji}</span>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{preset.title}</h4>
                      <p className="text-xs text-slate-500">{preset.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-semibold">
                    {preset.questions.length}문제
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {preset.questions.slice(0, 4).map((q, qIdx) => (
                    <span
                      key={qIdx}
                      className="text-xs px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-medium"
                    >
                      {q.word} ({q.chosung})
                    </span>
                  ))}
                  {preset.questions.length > 4 && (
                    <span className="text-xs px-1.5 py-0.5 text-slate-500 font-medium">
                      +{preset.questions.length - 4}개 더
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleLoadPreset(preset.id)}
                  className="w-full py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  이 프리셋 불러오기
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: Question Editor (Always visible or main tab) */}
      <section
        id="section-question-editor"
        className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                2. 문제 및 힌트 세부 편집 ({questions.length}문제)
              </h2>
              <p className="text-xs text-slate-500">
                단어를 입력하면 초성이 자동 생성됩니다. 텍스트 또는 이미지 힌트를 자유롭게 등록하세요.
              </p>
            </div>
          </div>

          <button
            id="btn-add-question"
            type="button"
            onClick={handleAddQuestion}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs transition-all cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>새 문제 추가</span>
          </button>
        </div>

        {/* Question Cards List */}
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <div
              key={q.id || idx}
              className="p-4 sm:p-5 rounded-xl border border-slate-200/90 bg-slate-50/40 hover:bg-white hover:border-indigo-200 transition-all space-y-4 shadow-2xs"
            >
              {/* Question Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-black">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-bold text-slate-600">
                    Q{idx + 1}번 문제
                  </span>
                  {q.difficulty && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        q.difficulty === 'easy'
                          ? 'bg-emerald-100 text-emerald-800'
                          : q.difficulty === 'normal'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {q.difficulty === 'easy' ? '쉬움' : q.difficulty === 'normal' ? '보통' : '어려움'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    <select
                      value={q.timeLimit}
                      onChange={(e) => handleUpdateQuestion(idx, 'timeLimit', Number(e.target.value))}
                      className="bg-white border border-slate-200 rounded-md px-2 py-0.5 text-xs text-slate-700"
                    >
                      <option value={10}>10초</option>
                      <option value={15}>15초</option>
                      <option value={20}>20초</option>
                      <option value={30}>30초</option>
                      <option value={45}>45초</option>
                      <option value={60}>60초</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(idx)}
                    title="문제 삭제"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Word & Chosung Auto Input */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-5 space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    정답 단어 (한글) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={q.word}
                    onChange={(e) => handleUpdateQuestion(idx, 'word', e.target.value)}
                    placeholder="예: 호랑이, 세종대왕"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold text-slate-900 text-sm focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="sm:col-span-4 space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    자동 분리된 초성
                  </label>
                  <div className="w-full px-3 py-2 rounded-lg bg-indigo-50/80 border border-indigo-200 text-indigo-900 font-mono font-black text-sm flex items-center justify-between">
                    <span>{q.chosung || '—'}</span>
                    <span className="text-xs text-indigo-500 font-sans font-normal">
                      {q.word.length}글자
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-3 space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    카테고리
                  </label>
                  <input
                    type="text"
                    value={q.category}
                    onChange={(e) => handleUpdateQuestion(idx, 'category', e.target.value)}
                    placeholder="예: 역사, 동물, 과학"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Hint Editor: Text vs Image Mode */}
              <div className="space-y-2 pt-2 border-t border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                    힌트 설정
                  </span>

                  <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                    <button
                      type="button"
                      onClick={() => handleUpdateQuestion(idx, 'hintType', 'text')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                        q.hintType === 'text'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Type className="w-3 h-3" />
                      텍스트 힌트
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateQuestion(idx, 'hintType', 'image')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                        q.hintType === 'image'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <ImageIcon className="w-3 h-3" />
                      이미지 힌트
                    </button>
                  </div>
                </div>

                {q.hintType === 'text' ? (
                  <textarea
                    rows={2}
                    value={q.hintText}
                    onChange={(e) => handleUpdateQuestion(idx, 'hintText', e.target.value)}
                    placeholder="학생들이 이해하기 쉬운 직관적인 힌트 문장을 작성해주세요..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 shadow-2xs"
                  />
                ) : (
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row items-center gap-2">
                      <input
                        type="text"
                        value={q.hintImageUrl || ''}
                        onChange={(e) => handleUpdateQuestion(idx, 'hintImageUrl', e.target.value)}
                        placeholder="이미지 웹 주소(URL) 입력 또는 오른쪽 파일 첨부"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                      />
                      <label className="flex-shrink-0 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer flex items-center gap-1 shadow-2xs">
                        <Upload className="w-3.5 h-3.5" />
                        사진 업로드
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageHintUpload(idx, e)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {q.hintImageUrl && (
                      <div className="relative inline-block border border-slate-200 rounded-lg overflow-hidden max-h-32">
                        <img
                          src={q.hintImageUrl}
                          alt="힌트 이미지 미리보기"
                          className="h-24 w-auto object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Room Settings & Bot Options */}
      <section
        id="section-room-settings"
        className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              3. 게임 룸 & 실시간 배틀 옵션
            </h3>
            <p className="text-xs text-slate-500">
              수업 환경에 맞추어 힌트 공개 타이밍과 가상 급우(AI 봇) 참가 여부를 설정합니다.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              기본 문제당 제한 시간
            </label>
            <select
              value={roomSettings.timePerQuestion}
              onChange={(e) =>
                setRoomSettings({ ...roomSettings, timePerQuestion: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
            >
              <option value={15}>15초 (스피드 배틀)</option>
              <option value={20}>20초 (표준 추천)</option>
              <option value={30}>30초 (여유로운 풀이)</option>
              <option value={45}>45초 (심화 학습)</option>
            </select>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              AI 급우(시뮬레이션 봇) 참가
            </label>
            <select
              value={roomSettings.botClassmatesCount}
              onChange={(e) =>
                setRoomSettings({ ...roomSettings, botClassmatesCount: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
            >
              <option value={0}>없음 (실제 학생만 참가)</option>
              <option value={4}>4명 (민준, 서연, 도윤, 하은)</option>
              <option value={6}>6명 (풍성한 교실 배틀 모드)</option>
              <option value={8}>8명 (전원 풀 배틀)</option>
            </select>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              연속 정답 콤보 보너스
            </label>
            <button
              type="button"
              onClick={() =>
                setRoomSettings({
                  ...roomSettings,
                  streakBonusEnabled: !roomSettings.streakBonusEnabled,
                })
              }
              className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                roomSettings.streakBonusEnabled
                  ? 'bg-amber-500 text-slate-950 shadow-2xs'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {roomSettings.streakBonusEnabled ? '🔥 콤보 점수 적용 ON (+150점)' : '콤보 점수 OFF'}
            </button>
          </div>
        </div>
      </section>

      {/* 5. Launch Room Action Bar */}
      <div className="sticky bottom-4 z-20 bg-slate-900/90 backdrop-blur-md text-white p-4 sm:p-5 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-700">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-600 text-white font-black text-lg shadow-xs">
            팡!
          </span>
          <div>
            <h4 className="font-extrabold text-sm sm:text-base text-white">
              "{theme.title || '초성 퀴즈'}" 세팅 완료!
            </h4>
            <p className="text-xs text-slate-300">
              총 {questions.length}문제 • {theme.teacherName || '선생님'} 맞춤 퀴즈
            </p>
          </div>
        </div>

        <button
          id="btn-launch-quiz-room"
          type="button"
          onClick={onLaunchRoom}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transform hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>대기실 생성 & 퀴즈 시작</span>
        </button>
      </div>
    </div>
  );
};
