import { createSeededRandom, cyrb53 } from "./utils";
import { GoogleGenAI, Type } from "@google/genai";
import { AISettings } from "./settings";

export interface Person {
  name: string;
  birthDate: string;
  birthTime: string;
  calendarType: "solar" | "lunar";
}

export interface ChartDataPoint {
  year: number;
  open: number;
  close: number;
  high: number;
  low: number;
  macd: number;
  vol: number;
  annotation?: string;
  isUp: boolean;
}

export interface RadarDataPoint {
  subject: string;
  A: number;
  fullMark: number;
}

export interface DestinyReport {
  stockCode: string;
  stockName: string;
  chartData: ChartDataPoint[];
  radarData: RadarDataPoint[];
  analysis: {
    bazi: string;
    compatibility: string;
    trend: string;
    summary: string;
  };
  shareText: string;
  isEasterEgg: boolean;
}

const STOCK_NAMES = ["天作之合", "欢喜冤家", "平淡如水", "相爱相杀", "灵魂伴侣", "细水长流"];

const ANNOTATIONS = [
  "感情升温",
  "小摩擦",
  "修成正果",
  "桃花劫",
  "平淡期",
  "互相扶持"
];

const VERDICTS = [
  "你们的缘分基础很不错，虽然偶尔会有一些小摩擦，但只要多沟通、多包容，这段关系会越来越稳固。建议在平淡期多制造一些小惊喜。",
  "典型的互补型伴侣，一个性格外放，一个内敛沉稳。你们在一起能够互相成就，未来的生活质量会稳步提升。",
  "你们的性格都比较强，容易在一些小事上产生分歧。建议在争吵时各退一步，偶尔的距离感反而能让感情保鲜。",
  "你们的契合度极高，属于灵魂伴侣类型。虽然偶尔会有情绪上的波动，但整体感情趋势是向上发展的，非常适合长久相伴。",
  "你们的感情属于细水长流型，没有太多轰轰烈烈，但胜在稳定踏实。这种平淡的幸福是最难得的，建议好好珍惜。"
];

const SHARE_TEXTS = [
  "我们的爱情K线图出炉啦，看来是支潜力股！",
  "原来我们是天作之合，这波稳了！",
  "AI说我们是欢喜冤家，准得可怕...",
  "这感情走势，简直比过山车还刺激！",
  "细水长流的爱情，准备长线持有啦~"
];

function getInitials(name: string) {
  if (!name) return "XX";
  return name.charAt(0).toUpperCase();
}

export async function generateReport(personA: Person, personB: Person, settings: AISettings): Promise<DestinyReport> {
  const combinedString = `${personA.name}-${personA.birthDate}-${personA.birthTime}-${personB.name}-${personB.birthDate}-${personB.birthTime}`;
  const seed = cyrb53(combinedString);
  const random = createSeededRandom(seed);

  // 1. Stock Code & Name
  const initialA = getInitials(personA.name);
  const initialB = getInitials(personB.name);
  const currentYear = new Date().getFullYear();
  const stockCode = `${initialA}${initialB}-${currentYear}.SH`;
  
  const stockNameIndex = Math.floor(random() * STOCK_NAMES.length);
  const stockName = STOCK_NAMES[stockNameIndex];

  // 2. Chart Data (from birth year to 100 years later)
  const chartData: ChartDataPoint[] = [];
  let currentScore = 30 + random() * 40; // Starting score 30-70
  let macdValue = 0;
  
  // Calculate the earliest birth year
  const birthYearA = parseInt(personA.birthDate.split('-')[0]) || currentYear;
  const birthYearB = parseInt(personB.birthDate.split('-')[0]) || currentYear;
  const startYear = Math.min(birthYearA, birthYearB);
  
  for (let i = 0; i < 100; i++) {
    const year = startYear + i;
    
    // Adjust volatility based on age (more volatile in 20s-30s)
    const age = year - startYear;
    let baseVolatility = 5 + random() * 15;
    if (age > 18 && age < 35) {
      baseVolatility += 10; // More drama in young adulthood
    } else if (age > 60) {
      baseVolatility *= 0.5; // Calmer in later years
    }
    
    // Trend tends to pull towards 50-80 range
    let pullToCenter = 0;
    if (currentScore > 85) pullToCenter = -2;
    if (currentScore < 40) pullToCenter = 2;
    
    const trend = (random() - 0.45) * 8 + pullToCenter; // Slightly less upward bias
    
    let open = currentScore;
    let close = open + trend + (random() - 0.5) * baseVolatility;
    let high = Math.max(open, close) + random() * (baseVolatility / 2);
    let low = Math.min(open, close) - random() * (baseVolatility / 2);
    
    // Clamp values between 0 and 100
    open = Math.max(10, Math.min(98, open));
    close = Math.max(10, Math.min(98, close));
    high = Math.max(10, Math.min(98, high));
    low = Math.max(10, Math.min(98, low));

    currentScore = close;
    
    macdValue = macdValue * 0.8 + (close - open) * 0.5;
    const vol = 500 + random() * 1500;
    
    const isUp = close >= open;

    let annotation: string | undefined = undefined;
    if (random() > 0.85) {
      annotation = ANNOTATIONS[Math.floor(random() * ANNOTATIONS.length)];
    }

    chartData.push({
      year,
      open: Number(open.toFixed(1)),
      close: Number(close.toFixed(1)),
      high: Number(high.toFixed(1)),
      low: Number(low.toFixed(1)),
      macd: Number(macdValue.toFixed(2)),
      vol: Number(vol.toFixed(0)),
      annotation,
      isUp
    });
  }

  // 3. Radar Data
  const radarData: RadarDataPoint[] = [
    { subject: '三观契合', A: Math.floor(60 + random() * 40), fullMark: 100 },
    { subject: '性格互补', A: Math.floor(60 + random() * 40), fullMark: 100 },
    { subject: '沟通顺畅', A: Math.floor(60 + random() * 40), fullMark: 100 },
    { subject: '生活习惯', A: Math.floor(60 + random() * 40), fullMark: 100 },
    { subject: '抗压能力', A: Math.floor(60 + random() * 40), fullMark: 100 },
    { subject: '浪漫指数', A: Math.floor(60 + random() * 40), fullMark: 100 },
  ];

  // 4. Fallback Verdict & Share Text
  let analysis = {
    bazi: "推算过程：根据输入的时间，甲方五行偏木，乙方五行偏水。水生木，五行相生，属于比较和谐的命理组合。八字中带有相合的元素，暗示两人有较深的缘分。",
    compatibility: VERDICTS[Math.floor(random() * VERDICTS.length)],
    trend: "未来几年感情整体呈现上升趋势，但在某些特定年份可能会遇到小幅震荡，建议在平淡期多制造一些小惊喜。",
    summary: "细水长流的爱情最难得，祝你们在未来的日子里互相扶持，共同成长。"
  };
  let shareText = SHARE_TEXTS[Math.floor(random() * SHARE_TEXTS.length)];

  // 5. AI Generation
  try {
    const prompt = `你是一个专业且温暖的命理情感分析师。请根据双方的出生时间，先推算他们的八字和五行，然后进行详细的合盘分析。
可以借用一点点K线图的概念（如：高点、低谷、震荡、上升趋势），但绝对不要使用太专业的炒股词汇（不要用套牢、做T、清仓、割肉等）。
甲方：${personA.name}，出生于${personA.birthDate} ${personA.birthTime} (${personA.calendarType})
乙方：${personB.name}，出生于${personB.birthDate} ${personB.birthTime} (${personB.calendarType})

请根据以上信息，生成一份详细的爱情走势分析报告。
要求必须返回一个严格的JSON对象（不要返回数组，不要包含多余的文字说明），包含以下字段：
- bazi: 命理推算过程（详细说明两人的八字排盘、五行属性、以及五行生克关系，展现推算的内部逻辑）
- compatibility: 缘分基础（性格与三观匹配度）
- trend: 感情走势（未来可能遇到的起伏与建议）
- summary: 最终寄语（温暖、正向的祝福或建议）
- shareText: 一句适合发朋友圈的短句（温馨或带点小幽默，纯文本）`;

    console.log("=== AI Prompt ===");
    console.log(prompt);

    let aiResultStr = "";

    if (settings.provider === 'custom') {
      const res = await fetch(`${settings.baseUrl.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: settings.model || 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
        })
      });
      if (!res.ok) throw new Error(`API Error: ${res.status}`);
      const data = await res.json();
      aiResultStr = data.choices[0].message.content;
    } else {
      const ai = new GoogleGenAI({ apiKey: settings.apiKey || process.env.GEMINI_API_KEY as string });
      const response = await ai.models.generateContent({
        model: settings.model || 'gemini-3.1-pro-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              bazi: { type: Type.STRING },
              compatibility: { type: Type.STRING },
              trend: { type: Type.STRING },
              summary: { type: Type.STRING },
              shareText: { type: Type.STRING }
            },
            required: ["bazi", "compatibility", "trend", "summary", "shareText"]
          }
        }
      });
      aiResultStr = response.text || "";
    }

    console.log("=== AI Response ===");
    console.log(aiResultStr);

    // Parse JSON
    const match = aiResultStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    let jsonStr = match ? match[1] : aiResultStr;
    
    // Attempt to clean up common JSON issues
    jsonStr = jsonStr.trim();
    if (jsonStr.startsWith('[')) {
      // If it's an array, try to get the first element or wrap it
      const arr = JSON.parse(jsonStr);
      if (Array.isArray(arr) && arr.length > 0) {
        jsonStr = JSON.stringify(arr[0]);
      }
    }

    const parsed = JSON.parse(jsonStr);
    
    // Helper to stringify object if AI returns nested objects instead of strings
    const ensureString = (val: any, depth = 0): string => {
      if (typeof val === 'string') return val;
      if (Array.isArray(val)) {
        return val.map(v => ensureString(v, depth)).join('\n');
      }
      if (typeof val === 'object' && val !== null) {
        return Object.entries(val).map(([k, v]) => {
          const vStr = ensureString(v, depth + 1);
          if (typeof v === 'object' && v !== null) {
            return `${k}:\n${vStr}`;
          }
          return `${k}: ${vStr}`;
        }).join('\n\n');
      }
      return String(val);
    };

    if (parsed.bazi) analysis.bazi = ensureString(parsed.bazi);
    if (parsed.compatibility) analysis.compatibility = ensureString(parsed.compatibility);
    if (parsed.trend) analysis.trend = ensureString(parsed.trend);
    if (parsed.summary) analysis.summary = ensureString(parsed.summary);
    if (parsed.shareText) shareText = ensureString(parsed.shareText);
    
  } catch (e) {
    console.error("AI Generation failed, using fallback:", e);
  }

  // 6. Easter Egg Check
  const isEasterEgg = random() > 0.9 || personA.name === '测试' || personB.name === '测试';

  return {
    stockCode,
    stockName,
    chartData,
    radarData,
    analysis,
    shareText,
    isEasterEgg
  };
}
