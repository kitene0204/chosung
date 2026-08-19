// Korean Hangul Unicode Table Constants
const HANGUL_START = 0xAC00;
const HANGUL_END = 0xD7A3;

export const CHOSUNG_LIST = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
];

export const JUNSEONG_LIST = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ',
  'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'
];

export const JONGSEONG_LIST = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ',
  'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
];

/**
 * Extracts Korean Initial Consonants (초성) from any string.
 * Non-Hangul characters (e.g., spaces, numbers, English letters) are preserved.
 */
export function extractChosung(text: string): string {
  if (!text) return '';
  let chosungResult = '';
  
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i);
    
    if (charCode >= HANGUL_START && charCode <= HANGUL_END) {
      const chosungIndex = Math.floor((charCode - HANGUL_START) / 588);
      chosungResult += CHOSUNG_LIST[chosungIndex] || text[i];
    } else {
      chosungResult += text[i];
    }
  }
  
  return chosungResult;
}

/**
 * Normalizes answer for lenient comparison:
 * Removes whitespaces, lowercases English, removes special punctuation.
 */
export function normalizeAnswer(input: string): string {
  if (!input) return '';
  return input
    .trim()
    .toLowerCase()
    .replace(/[\s\-_.,!?~]/g, '');
}

/**
 * Validates if the user's submitted answer matches the target word.
 */
export function isAnswerCorrect(submission: string, targetWord: string): boolean {
  const cleanSub = normalizeAnswer(submission);
  const cleanTarget = normalizeAnswer(targetWord);
  return cleanSub === cleanTarget;
}

/**
 * Calculates score based on remaining time and streak combo
 * Maximum base points = 1000, speed bonus up to +500, streak bonus +100/combo
 */
export function calculateSpeedScore(
  basePoints: number,
  timeRemainingSec: number,
  totalTimeSec: number,
  currentStreak: number
): { points: number; speedBonus: number; streakBonus: number } {
  const timeRatio = Math.max(0, Math.min(1, timeRemainingSec / (totalTimeSec || 1)));
  const speedBonus = Math.round(500 * timeRatio);
  const streakBonus = currentStreak > 0 ? Math.min(currentStreak * 150, 600) : 0;
  const points = basePoints + speedBonus + streakBonus;
  
  return {
    points,
    speedBonus,
    streakBonus,
  };
}

/**
 * Helper to generate random 6-digit room PIN
 */
export function generateRoomPin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Available fun student avatar list
 */
export const AVATAR_OPTIONS = [
  { emoji: '🦁', label: '용맹사자', bg: 'bg-amber-100 text-amber-600 border-amber-300' },
  { emoji: '🦊', label: '지혜여우', bg: 'bg-orange-100 text-orange-600 border-orange-300' },
  { emoji: '🐼', label: '푸바오판다', bg: 'bg-emerald-100 text-emerald-600 border-emerald-300' },
  { emoji: '🐰', label: '달려토끼', bg: 'bg-pink-100 text-pink-600 border-pink-300' },
  { emoji: '🐱', label: '냥이대장', bg: 'bg-purple-100 text-purple-600 border-purple-300' },
  { emoji: '🐶', label: '댕댕박사', bg: 'bg-blue-100 text-blue-600 border-blue-300' },
  { emoji: '🐯', label: '호돌이', bg: 'bg-amber-100 text-amber-700 border-amber-300' },
  { emoji: '🐻', label: '곰돌대장', bg: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
  { emoji: '🦉', label: '올빼미쌤', bg: 'bg-indigo-100 text-indigo-600 border-indigo-300' },
  { emoji: '🐬', label: '돌고래', bg: 'bg-cyan-100 text-cyan-600 border-cyan-300' },
  { emoji: '🚀', label: '로켓탐험', bg: 'bg-red-100 text-red-600 border-red-300' },
  { emoji: '⭐', label: '반짝스타', bg: 'bg-yellow-100 text-yellow-600 border-yellow-300' },
];

/**
 * Simulated Bot Classmates for vibrant instant classroom demonstration
 */
export const BOT_CLASSMATES = [
  { nickname: '김민준', avatar: '🦁', speed: 0.75, accuracy: 0.9 },
  { nickname: '이서연', avatar: '🦊', speed: 0.65, accuracy: 0.85 },
  { nickname: '박도윤', avatar: '🐼', speed: 0.85, accuracy: 0.95 },
  { nickname: '최하은', avatar: '🐰', speed: 0.7, accuracy: 0.8 },
  { nickname: '정유준', avatar: '🐱', speed: 0.55, accuracy: 0.75 },
  { nickname: '강지우', avatar: '🐶', speed: 0.8, accuracy: 0.9 },
  { nickname: '윤서아', avatar: '🐯', speed: 0.6, accuracy: 0.85 },
  { nickname: '장민서', avatar: '🦉', speed: 0.9, accuracy: 0.95 },
];
