import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { GenerateContentParameters, GenerateContentResponse } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

let primaryCooldownUntil = 0;

app.use(express.json({ limit: '2mb' }));

function getAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets (or in your local .env file).'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseGeminiError(error: unknown): { status: number; message: string } {
  if (error instanceof Error) {
    const customStatus = (error as Error & { statusCode?: number }).statusCode;
    if (customStatus) {
      return { status: customStatus, message: error.message };
    }
    const msg = error.message || 'An unexpected error occurred.';
    const lower = msg.toLowerCase();

    if (lower.includes('api_key_invalid') || lower.includes('api key not valid')) {
      return {
        status: 400,
        message: 'Your Gemini API key appears invalid. Please check your key in Settings > Secrets or your local .env file.',
      };
    }
    if (lower.includes('permission_denied') || msg.includes('403')) {
      return {
        status: 403,
        message: 'Permission denied by Gemini API. Please verify your API key in Settings > Secrets.',
      };
    }
    if (lower.includes('resource_exhausted') || msg.includes('429')) {
      return {
        status: 429,
        message: 'Rate limit reached on the Gemini API. Please wait a moment and try again.',
      };
    }
    if (lower.includes('unavailable') || lower.includes('high demand') || msg.includes('503')) {
      return {
        status: 503,
        message: 'The AI service is temporarily busy. Please click Try Again in a few seconds.',
      };
    }
    if (lower.includes('not_found') || msg.includes('404')) {
      return {
        status: 404,
        message: 'The requested Gemini model could not be found. Please check the server model configuration.',
      };
    }
    return { status: 500, message: msg };
  }
  return { status: 500, message: 'Failed to communicate with the Gemini API.' };
}

function isTransientAvailabilityError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const status = (err as Error & { status?: number; statusCode?: number }).status ??
    (err as Error & { statusCode?: number }).statusCode;
  if (status === 503 || status === 429 || status === 504 || status === 502) return true;
  const lower = err.message.toLowerCase();
  return (
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('timed out') ||
    lower.includes('timeout') ||
    lower.includes('503')
  );
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label = 'AI request'): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          const timeoutErr = new Error(`${label} timed out after ${Math.round(ms / 1000)}s`) as Error & {
            statusCode?: number;
          };
          timeoutErr.statusCode = 504;
          reject(timeoutErr);
        }, ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateWithFallback(
  ai: GoogleGenAI,
  params: Omit<GenerateContentParameters, 'model'>
): Promise<GenerateContentResponse> {
  const tryPrimary = Date.now() >= primaryCooldownUntil;

  if (tryPrimary) {
    try {
      return await withTimeout(
        ai.models.generateContent({
          ...params,
          model: PRIMARY_MODEL,
          config: {
            ...params.config,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
        8000,
        PRIMARY_MODEL
      );
    } catch (err) {
      if (!isTransientAvailabilityError(err)) {
        throw err;
      }
      primaryCooldownUntil = Date.now() + 120_000;
    }
  }

  return await withTimeout(
    ai.models.generateContent({
      ...params,
      model: FALLBACK_MODEL,
    }),
    20000,
    FALLBACK_MODEL
  );
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    model: Date.now() < primaryCooldownUntil ? FALLBACK_MODEL : PRIMARY_MODEL,
  });
});

// 1. Streaming AI Chat Assistant
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages, subject } = req.body as {
      messages?: Array<{ role: 'user' | 'model'; text: string }>;
      subject?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== 'user' || !lastMessage.text.trim()) {
      res.status(400).json({ error: 'The latest message must be non-empty user text.' });
      return;
    }

    const ai = getAIClient();
    const history = messages.slice(0, -1).map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const subjectNote = subject?.trim()
      ? `The student is currently studying "${subject.trim()}". Tailor examples to that subject when relevant.`
      : '';

    const systemInstruction = `You are a friendly, encouraging college tutor inside the AI Study Assistant app.
Explain concepts clearly in plain, beginner-friendly language.
Use short paragraphs, bullet points for steps or comparisons, and concrete everyday examples.
Avoid unnecessary jargon unless you define it immediately. ${subjectNote}`.trim();

    const startChatStream = async (model: string) => {
      const chat = ai.chats.create({
        model,
        history,
        config: {
          systemInstruction,
          ...(model === PRIMARY_MODEL ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      });
      const stream = await withTimeout(
        chat.sendMessageStream({ message: lastMessage.text.trim() }),
        8000,
        model
      );
      const iterator = stream[Symbol.asyncIterator]();
      const firstResult = await withTimeout(iterator.next(), 8000, model);
      return { iterator, firstResult };
    };

    let activeStream: {
      iterator: AsyncIterator<GenerateContentResponse>;
      firstResult: IteratorResult<GenerateContentResponse>;
    };

    const tryPrimary = Date.now() >= primaryCooldownUntil;
    if (tryPrimary) {
      try {
        activeStream = await startChatStream(PRIMARY_MODEL);
      } catch (err) {
        if (!isTransientAvailabilityError(err)) {
          throw err;
        }
        primaryCooldownUntil = Date.now() + 120_000;
        activeStream = await startChatStream(FALLBACK_MODEL);
      }
    } else {
      activeStream = await startChatStream(FALLBACK_MODEL);
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let current = activeStream.firstResult;
    while (!current.done) {
      const text = current.value?.text;
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
      current = await activeStream.iterator.next();
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    const parsed = parseGeminiError(err);
    if (!res.headersSent) {
      res.status(parsed.status).json({ error: parsed.message });
    } else {
      res.write(`data: ${JSON.stringify({ error: parsed.message })}\n\n`);
      res.end();
    }
  }
});

// 2. Simple-Language Topic Explainer
app.post('/api/explain', async (req: Request, res: Response) => {
  try {
    const { topic, level = 'beginner' } = req.body as {
      topic?: string;
      level?: 'beginner' | 'college' | 'exam';
    };

    if (!topic || !topic.trim()) {
      res.status(400).json({ error: 'Please enter a topic you would like explained.' });
      return;
    }

    const levelInstructions: Record<string, string> = {
      beginner: 'Explain as if to a complete beginner with zero prior background. Use everyday words and clear intuition.',
      college: 'Explain at an introductory undergraduate college level: clear intuitive framing plus accurate terminology defined simply.',
      exam: 'Explain concisely for fast exam revision: focus on core definitions, mechanisms, and what professors test most.',
    };

    const ai = getAIClient();
    const response = await generateWithFallback(ai, {
      contents: `Explain the topic: "${topic.trim()}".
${levelInstructions[level] || levelInstructions.beginner}`,
      config: {
        systemInstruction:
          'You are a patient college professor known for making complex subjects effortless to understand.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Clean topic title.' },
            oneSentenceSummary: {
              type: Type.STRING,
              description: 'A single clear sentence summarizing what this topic is.',
            },
            simpleExplanation: {
              type: Type.STRING,
              description: 'A clear, approachable multi-paragraph explanation in simple language.',
            },
            realWorldAnalogy: {
              type: Type.STRING,
              description: 'An intuitive everyday analogy that makes the concept click.',
            },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '4 to 6 essential bullet takeaways.',
            },
            commonMistakes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 to 4 common student misconceptions or exam pitfalls.',
            },
            quickRecap: {
              type: Type.STRING,
              description: 'A memorable 2-sentence final recap.',
            },
          },
          required: [
            'title',
            'oneSentenceSummary',
            'simpleExplanation',
            'realWorldAnalogy',
            'keyPoints',
            'commonMistakes',
            'quickRecap',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 3. Short & Detailed Study Notes Generator
app.post('/api/notes', async (req: Request, res: Response) => {
  try {
    const { topic, mode = 'short', material = '' } = req.body as {
      topic?: string;
      mode?: 'short' | 'detailed';
      material?: string;
    };

    if ((!topic || !topic.trim()) && (!material || !material.trim())) {
      res.status(400).json({ error: 'Please provide a topic or paste study material to generate notes.' });
      return;
    }

    const modeInstruction =
      mode === 'detailed'
        ? 'Generate comprehensive, well-structured detailed exam notes with 4 to 6 sections, 4 to 6 thorough points per section, clear definitions, and examples.'
        : 'Generate crisp, high-yield short revision notes with 3 to 4 concise sections, 3 to 4 punchy bullet points per section, and essential definitions.';

    const sourcePrompt = material.trim()
      ? `Topic focus: "${topic?.trim() || 'Provided Study Material'}"\n\nSource material:\n${material.trim()}`
      : `Topic: "${topic?.trim()}"`;

    const ai = getAIClient();
    const response = await generateWithFallback(ai, {
      contents: `${modeInstruction}\n\n${sourcePrompt}`,
      config: {
        systemInstruction:
          'You create organized, student-ready college study notes that are effortless to scan, revise, and copy.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Title of the study notes.' },
            overview: { type: Type.STRING, description: 'Short 2-3 sentence overview of the notes.' },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  points: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['heading', 'points'],
              },
            },
            keyTerms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING },
                },
                required: ['term', 'definition'],
              },
            },
            memoryTip: {
              type: Type.STRING,
              description: 'A practical study tip or mnemonic to remember the material.',
            },
          },
          required: ['title', 'overview', 'sections', 'keyTerms', 'memoryTip'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({ ...parsed, mode });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 4. Study Material Summarizer
app.post('/api/summarize', async (req: Request, res: Response) => {
  try {
    const { material, format = 'bullets' } = req.body as {
      material?: string;
      format?: 'bullets' | 'paragraph' | 'concepts';
    };

    if (!material || material.trim().length < 20) {
      res.status(400).json({ error: 'Please paste at least a short paragraph (20+ characters) of study material to summarize.' });
      return;
    }

    const formatGuide: Record<string, string> = {
      bullets: 'Write a clear, structured summary focused on crisp bulleted key takeaways.',
      paragraph: 'Write a cohesive, easy-to-read executive summary paragraph plus top takeaways.',
      concepts: 'Extract the core concepts, cause-and-effect relationships, and essential terms from the text.',
    };

    const originalWordCount = material.trim().split(/\s+/).filter(Boolean).length;

    const ai = getAIClient();
    const response = await generateWithFallback(ai, {
      contents: `Summarize the following study material accurately without inventing facts.\n${
        formatGuide[format] || formatGuide.bullets
      }\n\nStudy material:\n${material.trim()}`,
      config: {
        systemInstruction:
          'You are an academic summarizer helping college students condense textbook chapters, articles, and lecture transcripts.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Concise title describing the summarized material.' },
            summaryParagraph: {
              type: Type.STRING,
              description: 'Clear 1-2 paragraph summary in plain language.',
            },
            keyTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '5 to 7 distilled takeaway points.',
            },
            importantTerms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                },
                required: ['term', 'meaning'],
              },
            },
          },
          required: ['title', 'summaryParagraph', 'keyTakeaways', 'importantTerms'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const combinedText = `${parsed.summaryParagraph || ''} ${(parsed.keyTakeaways || []).join(' ')}`;
    const summaryWordCount = combinedText.trim().split(/\s+/).filter(Boolean).length;

    res.json({
      ...parsed,
      format,
      originalWordCount,
      summaryWordCount,
    });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 5. Multiple-Choice Practice Quiz Generator
app.post('/api/quiz', async (req: Request, res: Response) => {
  try {
    const { topic, material = '', count = 5, difficulty = 'medium' } = req.body as {
      topic?: string;
      material?: string;
      count?: number;
      difficulty?: 'easy' | 'medium' | 'hard';
    };

    if ((!topic || !topic.trim()) && (!material || !material.trim())) {
      res.status(400).json({ error: 'Please enter a topic or paste study notes to generate a quiz.' });
      return;
    }

    const safeCount = Math.min(10, Math.max(3, Number(count) || 5));

    const sourcePrompt = material.trim()
      ? `Topic: "${topic?.trim() || 'Study Material'}"\nBase questions strictly on this study material:\n${material.trim()}`
      : `Topic: "${topic?.trim()}"`;

    const ai = getAIClient();
    const response = await generateWithFallback(ai, {
      contents: `Generate exactly ${safeCount} multiple-choice quiz questions at "${difficulty}" college difficulty level.
Each question must have exactly 4 distinct answer options, 1 unambiguously correct answer (correctIndex 0-3), and a helpful explanation of why the correct answer is right.
${sourcePrompt}`,
      config: {
        systemInstruction:
          'You are an experienced college exam writer creating fair, educational multiple-choice questions with clear explanations.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quizTitle: { type: Type.STRING, description: 'Clear title for the quiz.' },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Exactly 4 answer choices.',
                  },
                  correctIndex: {
                    type: Type.INTEGER,
                    description: 'Zero-based index (0, 1, 2, or 3) of the correct option.',
                  },
                  explanation: {
                    type: Type.STRING,
                    description: 'Clear 1-2 sentence explanation for the correct answer.',
                  },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['quizTitle', 'questions'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      quizTitle?: string;
      questions?: Array<{
        question: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }>;
    };

    const sanitizedQuestions = (parsed.questions || []).map((q, idx) => ({
      id: idx + 1,
      question: q.question,
      options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
      correctIndex: Math.min(3, Math.max(0, Number(q.correctIndex) || 0)),
      explanation: q.explanation,
    }));

    res.json({
      quizTitle: parsed.quizTitle || `${topic?.trim() || 'Study'} Practice Quiz`,
      difficulty,
      questions: sanitizedQuestions,
    });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Study Assistant server running on http://localhost:${PORT}`);
  });
}

startServer();
