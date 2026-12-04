import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// AI Student Study & Habit Coach endpoint
app.post('/api/coach/analyze', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(400).json({
        error: 'GEMINI_API_KEY is not configured on the server. Please ensure an API key is attached.',
      });
    }

    const { habits, reflections, missedDaysInfo, studentGoal } = req.body;

    const systemInstruction = `You are an elite, empathetic Academic & Habit Recovery Coach specializing in student learning psychology, deliberate practice, and cognitive pacing.
Your goal is to inspect a student's real routine data over the past 2-4 weeks, diagnose specific friction patterns (e.g. why they skip math revision on Tuesdays or drop off reading on Thursday evenings), and craft an intelligent, realistic recovery schedule with micro-habits.
Avoid overwhelming the student with huge to-do lists. Focus on micro-habits (tiny 5-15 minute threshold actions), scheduling friction reduction, and behavioral momentum.
Return strictly valid JSON conforming to the requested schema.`;

    const prompt = `Here is the student's study and habit data:
Habits and completion logs:
${JSON.stringify(habits || [], null, 2)}

Daily reflection notes and focus/energy scores:
${JSON.stringify(reflections || [], null, 2)}

Additional Missed Days Breakdown:
${JSON.stringify(missedDaysInfo || {}, null, 2)}

Student Goal / Focus Area:
${studentGoal || 'Improve daily study consistency and eliminate mid-week drop-offs'}

Analyze the data for:
1. Specific day-of-week and time-block friction patterns (e.g., missed math on Tuesdays, drop in deep work on Thursdays).
2. A day-by-day 7-day realistic recovery schedule to regain study momentum.
3. 2 to 3 high-yield micro-habits (e.g., 10-minute threshold actions) that can be slotted into Morning, Deep Work, or Evening blocks.
4. An actionable motivational insight grounded in cognitive science.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diagnosticSummary: {
              type: Type.STRING,
              description: 'Executive diagnostic summary of the student study and habit patterns.',
            },
            patternsIdentified: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  habitTitle: { type: Type.STRING },
                  dayOfWeekPattern: { type: Type.STRING, description: 'e.g. Tuesdays & Thursdays' },
                  insight: { type: Type.STRING, description: 'Why this habit dropped off' },
                  severity: { type: Type.STRING, description: 'high, medium, or low' },
                },
                required: ['habitTitle', 'dayOfWeekPattern', 'insight', 'severity'],
              },
            },
            recoverySchedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING, description: 'e.g. Day 1 (Monday) or day name' },
                  habitTitle: { type: Type.STRING },
                  timeBlock: { type: Type.STRING, description: 'morning, deep_work, or evening' },
                  action: { type: Type.STRING, description: 'Specific micro action for this day' },
                  durationMinutes: { type: Type.NUMBER },
                  rationale: { type: Type.STRING },
                },
                required: ['day', 'habitTitle', 'timeBlock', 'action', 'durationMinutes', 'rationale'],
              },
            },
            microHabits: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Actionable micro-habit title under 80 chars' },
                  block: { type: Type.STRING, description: 'morning, deep_work, or evening' },
                  frequency: { type: Type.STRING, description: 'daily, weekdays, or weekends' },
                  description: { type: Type.STRING, description: 'How to execute without friction' },
                  rationale: { type: Type.STRING },
                },
                required: ['title', 'block', 'frequency', 'description', 'rationale'],
              },
            },
            motivationalTip: {
              type: Type.STRING,
              description: 'A punchy, science-backed student motivation insight.',
            },
          },
          required: [
            'diagnosticSummary',
            'patternsIdentified',
            'recoverySchedule',
            'microHabits',
            'motivationalTip',
          ],
        },
      },
    });

    const text = response.text || '{}';
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/coach/analyze:', error);
    res.status(500).json({
      error: error?.message || 'Failed to generate study coach analysis',
    });
  }
});

// Dev vs Production static/Vite mounting
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true, port: 3000, host: '0.0.0.0' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Habit workspace server running on port ${port}`);
  });
}

startServer();
