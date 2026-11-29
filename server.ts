import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import {
  generateHeuristicInsights,
  generateHeuristicNewProject,
  parseUpdateHeuristic,
} from './src/utils/heuristics';

dotenv.config();

const COMMENTS_DATA_DIR = path.resolve(process.cwd(), '.data');
const COMMENTS_STORE_PATH = path.resolve(COMMENTS_DATA_DIR, 'milestone-comments.json');
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,120}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ALLOWED_FEEDBACK_TYPES = new Set(['feedback', 'approved', 'question']);
const ALLOWED_AUTHOR_ROLES = new Set(['client', 'owner']);
const MAX_PROJECTS_CONTEXT = 200;

interface StoredMilestoneComment {
  id: string;
  project_id: string;
  milestone_id: string;
  author_name: string;
  author_role: 'client' | 'owner';
  feedback_type: 'feedback' | 'approved' | 'question';
  message: string;
  created_at: string;
}

interface SanitizedProjectSummary {
  id: string;
  name: string;
  category: string;
  status: 'active' | 'completed' | 'on_hold' | 'archived';
  stage: string;
  progress_percentage: number;
  project_value: number;
  cost_to_date: number;
  currency: string;
  health_score: number;
}

let commentsWriteQueue: Promise<void> = Promise.resolve();

function isSafeId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    SAFE_ID_REGEX.test(value) &&
    !FORBIDDEN_KEYS.has(value)
  );
}

function sanitizeProjectsInput(input: unknown): SanitizedProjectSummary[] {
  if (!Array.isArray(input)) return [];
  const validStatuses = new Set(['active', 'completed', 'on_hold', 'archived']);
  return input.slice(0, MAX_PROJECTS_CONTEXT).map((p: any) => ({
    id: isSafeId(p?.id) ? p.id : '',
    name: typeof p?.name === 'string' ? p.name.slice(0, 160) : 'Untitled Project',
    category: typeof p?.category === 'string' ? p.category.slice(0, 60) : 'SaaS',
    status: validStatuses.has(p?.status) ? p.status : 'active',
    stage: typeof p?.stage === 'string' ? p.stage.slice(0, 60) : 'Development',
    progress_percentage: Math.min(100, Math.max(0, Number(p?.progress_percentage) || 0)),
    project_value: Math.max(0, Number(p?.project_value) || 0),
    cost_to_date: Math.max(0, Number(p?.cost_to_date) || 0),
    currency: typeof p?.currency === 'string' ? p.currency.slice(0, 8) : '$',
    health_score: Math.min(100, Math.max(0, Number(p?.health_score) || 0)),
  }));
}

function getAllowedAppOrigin(): string | null {
  const raw = process.env.APP_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

async function readAllMilestoneComments(): Promise<Record<string, StoredMilestoneComment[]>> {
  try {
    const raw = await fs.promises.readFile(COMMENTS_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const safeStore: Record<string, StoredMilestoneComment[]> = Object.create(null);
      for (const [key, value] of Object.entries(parsed)) {
        if (isSafeId(key) && Array.isArray(value)) {
          safeStore[key] = value as StoredMilestoneComment[];
        }
      }
      return safeStore;
    }
    return Object.create(null);
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && (err as { code?: string }).code === 'ENOENT') {
      return Object.create(null);
    }
    console.error(
      'Error reading milestone comments store:',
      err instanceof Error ? err.message : 'Read error'
    );
    return Object.create(null);
  }
}

async function writeAllMilestoneComments(
  store: Record<string, StoredMilestoneComment[]>
): Promise<void> {
  await fs.promises.mkdir(COMMENTS_DATA_DIR, { recursive: true });
  await fs.promises.writeFile(COMMENTS_STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!aiClient && apiKey) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'luna-portfolio',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProduction = process.env.NODE_ENV === 'production';
  const allowedOrigin = getAllowedAppOrigin();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers via Helmet (preserve iframe compatibility for previews)
  app.use(
    helmet({
      contentSecurityPolicy: isProduction
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'", "'unsafe-inline'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
              imgSrc: ["'self'", 'data:', 'blob:'],
              connectSrc: ["'self'"],
            },
          }
        : false,
      crossOriginEmbedderPolicy: false,
      frameguard: false,
    })
  );

  // Restrict CORS on /api/* to APP_URL when configured (no wildcard on API routes)
  app.use(
    '/api',
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigin && origin === allowedOrigin) {
          return callback(null, true);
        }
        if (
          !isProduction &&
          !allowedOrigin &&
          /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
        ) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
    })
  );

  // Strict JSON payload size limit
  app.use(express.json({ limit: '100kb' }));

  // Rate limiting across all /api/* routes
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
  });
  app.use('/api', apiLimiter);

  // API Routes
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
      timestamp: new Date().toISOString(),
    });
  });

  // 1. Natural Language Project Update Parser
  app.post('/api/luna/parse-update', async (req, res) => {
    const rawMessage = req.body?.message;
    const message = typeof rawMessage === 'string' ? rawMessage.trim().slice(0, 4000) : '';
    if (!message) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const projectSummaries = sanitizeProjectsInput(req.body?.projects);

    try {
      const ai = getAiClient();
      if (!ai) {
        res.json(parseUpdateHeuristic(message, projectSummaries));
        return;
      }

      const systemPrompt = `You are Luna 0.1, an intelligent project portfolio operating system.
Your mission is to interpret natural-language updates from founders, developers, and project managers.
Analyze the user's message against the current portfolio list.

Identify:
1. Target project (match strictly or fuzzy-match to project name or alias).
2. Confidence score (0.0 to 1.0). If confidence >= 0.75, it will auto-apply. If < 0.75, it requires confirmation.
3. Extracted field changes (progress_percentage, project_value, cost_to_date, status, stage, health_score).
4. Completed milestones or newly declared milestones.
5. Business signals.
6. Performance trend calculation impact ('improving', 'stable', 'declining', 'stagnant').
7. Concise executive summary.
8. Clarification question if confidence is below 0.75.

Available project stages: 'Idea', 'Design & Spec', 'MVP', 'Development', 'Beta Testing', 'Launch', 'Scaling', 'Delivered', 'Production', 'Completed'
Available project statuses: 'active', 'completed', 'on_hold', 'archived'

Current portfolio context:
${JSON.stringify(projectSummaries, null, 2)}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `User message: "${message}"`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              target_project_id: {
                type: Type.STRING,
                description: 'The matching project ID from the portfolio list, or empty if unknown/new.',
              },
              target_project_name: {
                type: Type.STRING,
                description: 'The identified project name.',
              },
              confidence_score: {
                type: Type.NUMBER,
                description: 'Confidence between 0.0 and 1.0 in this match and interpretation.',
              },
              requires_confirmation: {
                type: Type.BOOLEAN,
                description: 'True if confidence is low (< 0.75) or information is ambiguous.',
              },
              clarification_question: {
                type: Type.STRING,
                description: 'Question to ask if confirmation or more info is needed.',
              },
              ai_summary: {
                type: Type.STRING,
                description: 'High-level 1-2 sentence overview of the updates identified.',
              },
              changes: {
                type: Type.ARRAY,
                description: 'List of specific field updates.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    field_name: { type: Type.STRING },
                    label: { type: Type.STRING },
                    old_value: { type: Type.STRING },
                    new_value: { type: Type.STRING },
                  },
                  required: ['field_name', 'label', 'new_value'],
                },
              },
              updated_fields: {
                type: Type.OBJECT,
                description: 'Key-value map of numerical or typed fields to update directly.',
                properties: {
                  progress_percentage: { type: Type.NUMBER },
                  project_value: { type: Type.NUMBER },
                  cost_to_date: { type: Type.NUMBER },
                  status: { type: Type.STRING },
                  stage: { type: Type.STRING },
                  health_score: { type: Type.NUMBER },
                },
              },
              new_milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    completed: { type: Type.BOOLEAN },
                  },
                  required: ['title', 'completed'],
                },
              },
              completed_milestone_titles: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              business_signals: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              performance_impact: {
                type: Type.STRING,
                description: 'improving, stable, declining, or stagnant',
              },
            },
            required: [
              'target_project_name',
              'confidence_score',
              'requires_confirmation',
              'ai_summary',
              'changes',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (err: unknown) {
      console.error(
        'Error in /api/luna/parse-update:',
        err instanceof Error ? err.message : 'Parser failure'
      );
      res.json(parseUpdateHeuristic(message, projectSummaries));
    }
  });

  // 2. Proactive Insights Generator
  app.post('/api/luna/generate-insights', async (req, res) => {
    const projectSummaries = sanitizeProjectsInput(req.body?.projects);

    try {
      const ai = getAiClient();
      if (!ai) {
        res.json(generateHeuristicInsights(projectSummaries));
        return;
      }

      const prompt = `Analyze this portfolio of projects and generate 3 to 5 high-impact, proactive insights.
Focus on:
1. Velocity leaders & momentum spikes
2. Stagnation risks (projects with no recent updates or slowing progress)
3. Value-to-progress divergence
4. Milestone bottlenecks or risk mitigation recommendations.

Current projects:
${JSON.stringify(projectSummaries, null, 2)}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          systemInstruction:
            'You are Luna 0.1 Portfolio Intelligence Engine. Generate sharp, concise executive insights with clear impact tags.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: {
                  type: Type.STRING,
                  description: 'growth | risk | milestone | discrepancy | recommendation',
                },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                project_id: { type: Type.STRING },
                project_name: { type: Type.STRING },
                impact: { type: Type.STRING, description: 'high | medium | info' },
                action_prompt: {
                  type: Type.STRING,
                  description: 'Suggested natural language action the user can send to Luna',
                },
              },
              required: ['id', 'type', 'title', 'description', 'impact'],
            },
          },
        },
      });

      const parsed = JSON.parse(response.text || '[]');
      res.json(parsed);
    } catch (err: unknown) {
      console.error(
        'Error in /api/luna/generate-insights:',
        err instanceof Error ? err.message : 'Insights failure'
      );
      res.json(generateHeuristicInsights(projectSummaries));
    }
  });

  // 3. Conversational Portfolio Query Q&A
  app.post('/api/luna/ask-query', async (req, res) => {
    const rawQuery = req.body?.query;
    const query = typeof rawQuery === 'string' ? rawQuery.trim().slice(0, 2000) : '';
    if (!query) {
      res.status(400).json({ error: 'Query is required' });
      return;
    }

    const projectSummaries = sanitizeProjectsInput(req.body?.projects);
    const updates = Array.isArray(req.body?.updates) ? req.body.updates.slice(0, 10) : [];

    try {
      const ai = getAiClient();
      if (!ai) {
        const avgHealth = (
          projectSummaries.reduce((acc, p) => acc + p.health_score, 0) /
          (projectSummaries.length || 1)
        ).toFixed(0);
        res.json({
          answer: `Here is a summary based on your ${projectSummaries.length} tracked projects. Average health score is ${avgHealth}/100.`,
          referencedProjects: projectSummaries.slice(0, 3).map((p) => p.name),
        });
        return;
      }

      const context = {
        portfolio_summary: {
          total_projects: projectSummaries.length,
          active_projects: projectSummaries.filter((p) => p.status === 'active').length,
          total_value: projectSummaries.reduce((sum, p) => sum + p.project_value, 0),
        },
        projects: projectSummaries,
        recent_updates: updates,
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `User Query: "${query}"\n\nPortfolio Context:\n${JSON.stringify(context, null, 2)}`,
        config: {
          systemInstruction:
            'You are Luna 0.1, a portfolio manager assistant. Answer directly using exact figures, percentages, and project names from the provided context.',
        },
      });

      res.json({
        answer: response.text,
      });
    } catch (err: unknown) {
      console.error(
        'Error in /api/luna/ask-query:',
        err instanceof Error ? err.message : 'Query failure'
      );
      res.json({
        answer: `I reviewed your portfolio of ${projectSummaries.length} tracked projects. Ask a specific question or send a natural-language update anytime.`,
      });
    }
  });

  // 4. Natural Language New Project Creator
  app.post('/api/luna/create-project', async (req, res) => {
    const rawPrompt = req.body?.prompt;
    const prompt = typeof rawPrompt === 'string' ? rawPrompt.trim().slice(0, 2000) : '';
    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required' });
      return;
    }

    try {
      const ai = getAiClient();
      if (!ai) {
        res.json(generateHeuristicNewProject(prompt));
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `Create a new project from this prompt: "${prompt}"`,
        config: {
          systemInstruction:
            'You are Luna 0.1. Extract structured project details from user input. Default currency to $ unless specified otherwise.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              category: {
                type: Type.STRING,
                description:
                  'SaaS | Agency / Client | AI & ML | Fintech | Mobile App | Developer Tools | E-commerce | Infrastructure | Internal Tool',
              },
              status: {
                type: Type.STRING,
                description: 'active | completed | on_hold | archived',
              },
              stage: {
                type: Type.STRING,
                description: 'Idea | Design & Spec | MVP | Development | Beta Testing | Launch | Scaling',
              },
              progress_percentage: { type: Type.NUMBER },
              project_value: { type: Type.NUMBER },
              currency: { type: Type.STRING },
              health_score: { type: Type.NUMBER },
              owner: { type: Type.STRING },
              initial_milestones: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['name', 'category', 'stage', 'progress_percentage', 'project_value'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (err: unknown) {
      console.error(
        'Error in /api/luna/create-project:',
        err instanceof Error ? err.message : 'Project creation failure'
      );
      res.json(generateHeuristicNewProject(prompt));
    }
  });

  // 5. Client & Team Milestone Comments Persistence
  app.get('/api/projects/:projectId/milestone-comments', async (req, res) => {
    try {
      const { projectId } = req.params;
      if (!isSafeId(projectId)) {
        res.status(400).json({ error: 'Invalid project identifier' });
        return;
      }

      const store = await readAllMilestoneComments();
      const comments = Array.isArray(store[projectId]) ? store[projectId] : [];
      res.json({ comments });
    } catch (err: unknown) {
      console.error(
        'Error loading milestone comments:',
        err instanceof Error ? err.message : 'Load error'
      );
      res.status(500).json({ error: 'Failed to load milestone comments' });
    }
  });

  app.post('/api/projects/:projectId/milestone-comments', async (req, res) => {
    try {
      const { projectId } = req.params;
      if (!isSafeId(projectId)) {
        res.status(400).json({ error: 'Invalid project identifier' });
        return;
      }

      const { milestone_id, author_name, message, feedback_type, author_role } = req.body || {};

      if (!isSafeId(milestone_id)) {
        res.status(400).json({ error: 'Valid milestone_id is required' });
        return;
      }

      const cleanAuthor = typeof author_name === 'string' ? author_name.trim().slice(0, 80) : '';
      if (!cleanAuthor) {
        res.status(400).json({ error: 'Author name is required' });
        return;
      }

      const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 1500) : '';
      if (!cleanMessage) {
        res.status(400).json({ error: 'Comment message is required' });
        return;
      }

      const safeFeedbackType: 'feedback' | 'approved' | 'question' =
        typeof feedback_type === 'string' && ALLOWED_FEEDBACK_TYPES.has(feedback_type)
          ? (feedback_type as 'feedback' | 'approved' | 'question')
          : 'feedback';

      const safeAuthorRole: 'client' | 'owner' =
        typeof author_role === 'string' && ALLOWED_AUTHOR_ROLES.has(author_role)
          ? (author_role as 'client' | 'owner')
          : 'client';

      const newComment: StoredMilestoneComment = {
        id: `mc-${randomUUID()}`,
        project_id: projectId,
        milestone_id,
        author_name: cleanAuthor,
        author_role: safeAuthorRole,
        feedback_type: safeFeedbackType,
        message: cleanMessage,
        created_at: new Date().toISOString(),
      };

      const writeOp = commentsWriteQueue.then(async () => {
        const store = await readAllMilestoneComments();
        const existing = Array.isArray(store[projectId]) ? store[projectId] : [];
        const updated = [...existing, newComment].slice(-500);
        store[projectId] = updated;
        await writeAllMilestoneComments(store);
      });
      commentsWriteQueue = writeOp.catch(() => {});
      await writeOp;

      res.status(201).json({ comment: newComment });
    } catch (err: unknown) {
      console.error(
        'Error saving milestone comment:',
        err instanceof Error ? err.message : 'Save error'
      );
      res.status(500).json({ error: 'Failed to save milestone comment' });
    }
  });

  app.delete('/api/projects/:projectId/milestone-comments/:commentId', async (req, res) => {
    try {
      const { projectId, commentId } = req.params;
      if (!isSafeId(projectId) || !isSafeId(commentId)) {
        res.status(400).json({ error: 'Invalid identifier' });
        return;
      }

      const writeOp = commentsWriteQueue.then(async () => {
        const store = await readAllMilestoneComments();
        const existing = Array.isArray(store[projectId]) ? store[projectId] : [];
        store[projectId] = existing.filter((c) => c.id !== commentId);
        await writeAllMilestoneComments(store);
      });
      commentsWriteQueue = writeOp.catch(() => {});
      await writeOp;

      res.json({ deleted: true });
    } catch (err: unknown) {
      console.error(
        'Error deleting milestone comment:',
        err instanceof Error ? err.message : 'Delete error'
      );
      res.status(500).json({ error: 'Failed to delete milestone comment' });
    }
  });

  // Unknown API route handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Vite Middleware (dynamically imported in dev so production dist/server.cjs avoids loading vite)
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Safe error handler (prevents stack trace / path leakage)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({ error: 'Invalid JSON payload' });
      return;
    }
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload exceeds 100kb limit' });
      return;
    }
    console.error(
      'Unhandled server error:',
      err instanceof Error ? err.message : 'Unexpected server error'
    );
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Luna 0.1 server listening on port ${PORT}`);
  });
}

startServer();
