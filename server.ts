import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Lazy initialization of Gemini API
let aiClient: GoogleGenAI | null = null;
function getGeminiAI(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Korean Chosung decomposer helper for server
const CHOSUNG_LIST = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"
];

function getChosung(text: string): string {
  let result = "";
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const chosungIndex = Math.floor((code - 0xac00) / 588);
      result += CHOSUNG_LIST[chosungIndex] || text[i];
    } else {
      result += text[i];
    }
  }
  return result;
}

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "Chosung PangPang API" });
});

// API: AI Keyword & Quiz Question Extraction
app.post("/api/ai/extract-quiz", async (req, res) => {
  try {
    const { topic, textContent, youtubeUrl, pdfBase64, targetCount = 10, difficulty = "normal", schoolGrade = "초등 3~6학년" } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback generator if API key is not configured yet
      return res.json({
        success: true,
        isFallback: true,
        title: topic ? `도전! ${topic} 초성 퀴즈` : "초성 팡팡 맞춤형 퀴즈",
        questions: generateFallbackQuestions(topic, targetCount),
      });
    }

    const ai = getGeminiAI();
    let promptContext = "";
    if (youtubeUrl) {
      promptContext += `\n[유튜브 영상 링크]: ${youtubeUrl}`;
    }
    if (topic) {
      promptContext += `\n[학습 주제/영상 제목]: ${topic}`;
    }
    if (textContent && !textContent.includes('(Gemini AI가 PDF 원본 문서를 직접 분석합니다)')) {
      promptContext += `\n[학습 자료/자막/내용]: ${textContent}`;
    }

    const prompt = `당신은 한국 교육 전문 교사이자 초성 퀴즈 제작 전문가입니다.
다음 첨부된 PDF 문서, 주제, 학습 자료 또는 유튜브 영상 정보를 분석하여 초등학생/중학생/학습자가 즐겁게 맞출 수 있는 핵심 명사/키워드 ${targetCount}개를 추출하고 초성 퀴즈 세트를 생성해주세요.

${promptContext}
난이도: ${difficulty} (쉬움/보통/어려움)
대상 연령: ${schoolGrade}

[요구사항]:
1. 유튜브 영상이나 교재/PDF의 핵심 내용 및 주요 키워드를 골고루 다루는 생동감 있고 멋진 퀴즈 제목 (예: "3학년 2반 사회 복습 퀴즈", "도전! 동물 & 자연 박사", "우주 탐험대 초성 팡팡")을 정해주세요.
2. 각 단어는 2~5글자의 명확하고 재미있는 한국어 단어여야 합니다.
3. 각 문제마다 학생의 이해를 돕는 직관적이고 친절한 힌트 문장(1~2문장)을 작성해주세요.
4. 각 문제에 어울리는 시각적 아이콘/이모지와 대표 카테고리를 작성해주세요.`;

    const contentsPayload: any[] = [];
    if (pdfBase64) {
      contentsPayload.push({
        inlineData: {
          mimeType: "application/pdf",
          data: pdfBase64,
        },
      });
    }
    contentsPayload.push(prompt);

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: contentsPayload,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedTitle: {
              type: Type.STRING,
              description: "퀴즈 맞춤형 타이틀",
            },
            suggestedSubtitle: {
              type: Type.STRING,
              description: "부제목 또는 학습 안내 문구",
            },
            themeColor: {
              type: Type.STRING,
              description: "indigo, coral, emerald, amber, purple, rose, ocean 중 추천 테마 1개",
            },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: {
                    type: Type.STRING,
                    description: "정답 단어 (예: 호랑이)",
                  },
                  hintText: {
                    type: Type.STRING,
                    description: "단어에 대한 설명 및 힌트 문장",
                  },
                  category: {
                    type: Type.STRING,
                    description: "카테고리 (예: 동물, 과학, 역사, 인물)",
                  },
                  emoji: {
                    type: Type.STRING,
                    description: "관련 이모지 1개 (예: 🐯)",
                  },
                  difficulty: {
                    type: Type.STRING,
                    description: "easy, normal, hard 중 하나",
                  },
                },
                required: ["word", "hintText", "category", "emoji"],
              },
            },
          },
          required: ["suggestedTitle", "items"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    const formattedQuestions = (parsed.items || []).map((item: any, idx: number) => ({
      id: `q_${Date.now()}_${idx}`,
      word: item.word.trim(),
      chosung: getChosung(item.word.trim()),
      hintType: "text",
      hintText: item.hintText,
      hintImageUrl: "",
      emoji: item.emoji || "💡",
      category: item.category || "일반",
      timeLimit: 20,
      points: 1000,
      difficulty: item.difficulty || "normal",
    }));

    return res.json({
      success: true,
      title: parsed.suggestedTitle || "초성 팡팡 맞춤 퀴즈",
      subtitle: parsed.suggestedSubtitle || "신나고 재미있는 초성 퀴즈 배틀!",
      themeColor: parsed.themeColor || "indigo",
      questions: formattedQuestions,
    });
  } catch (error: any) {
    console.error("AI Quiz generation error:", error);
    return res.json({
      success: true,
      isFallback: true,
      title: req.body.topic ? `${req.body.topic} 초성 퀴즈` : "초성 팡팡 퀴즈",
      questions: generateFallbackQuestions(req.body.topic, req.body.targetCount || 8),
    });
  }
});

// Helper for offline / fallback questions
function generateFallbackQuestions(topic = "", count = 8) {
  const sampleBank = [
    { word: "호랑이", hint: "우리나라를 대표하는 용맹한 줄무늬 동물입니다.", cat: "동물", emoji: "🐯" },
    { word: "세종대왕", hint: "백성을 사랑하는 마음으로 훈민정음을 창제하신 조선의 임금입니다.", cat: "역사", emoji: "👑" },
    { word: "광합성", hint: "식물이 햇빛과 이산화탄소를 이용해 양분을 만드는 작용입니다.", cat: "과학", emoji: "🌿" },
    { word: "태양계", hint: "태양을 중심으로 지구와 여러 행성이 공전하는 우주 공간입니다.", cat: "과학", emoji: "🪐" },
    { word: "무궁화", hint: "‘영원히 피고 또 피어 지지 않는다’는 뜻을 가진 대한민국의 국화입니다.", cat: "사회", emoji: "🌺" },
    { word: "거북선", hint: "이순신 장군이 임진왜란 때 만든 철갑선 모양의 전투선입니다.", cat: "역사", emoji: "🐢" },
    { word: "일석이조", hint: "돌 하나를 던져 새 두 마리를 잡는다는 뜻의 사자성어입니다.", cat: "사자성어", emoji: "🎯" },
    { word: "인공지능", hint: "인간의 지능과 학습 능력을 컴퓨터로 모방한 첨단 기술입니다.", cat: "IT/과학", emoji: "🤖" },
    { word: "북극곰", hint: "하얀 털을 가지고 얼음 위를 걸어 다니며 사냥하는 북극의 동물입니다.", cat: "동물", emoji: "🐻‍❄️" },
    { word: "한라산", hint: "제주도에 있는 우리나라에서 가장 높은 산입니다.", cat: "지리", emoji: "🏔️" },
    { word: "첨성대", hint: "신라 선덕여왕 때 별을 관측하기 위해 지은 천문대입니다.", cat: "역사", emoji: "🔭" },
    { word: "피타고라스", hint: "직각삼각형의 변의 길이에 관한 정리를 발견한 고대 그리스 수학자입니다.", cat: "수학", emoji: "📐" },
  ];

  return sampleBank.slice(0, Math.min(count, sampleBank.length)).map((item, idx) => ({
    id: `fb_${Date.now()}_${idx}`,
    word: item.word,
    chosung: getChosung(item.word),
    hintType: "text",
    hintText: item.hint,
    hintImageUrl: "",
    emoji: item.emoji,
    category: item.cat,
    timeLimit: 20,
    points: 1000,
    difficulty: "normal",
  }));
}

// Vite & Express Integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Chosung PangPang Server running on http://localhost:${PORT}`);
  });
}

startServer();
