import {
  Project,
  ProjectSnapshot,
  ProjectUpdateRecord,
  LunaInsight,
  AIParseResult,
  MilestoneComment,
  MilestoneFeedbackType,
} from '../types';
import { formatCurrency } from '../utils/formatters';
import {
  generateHeuristicNewProject,
  parseUpdateHeuristic,
} from '../utils/heuristics';

export async function parseNaturalLanguageUpdate(
  message: string,
  projects: Project[]
): Promise<AIParseResult> {
  try {
    const res = await fetch('/api/luna/parse-update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, projects }),
    });

    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    console.warn('API unavailable, using local heuristic parser');
    return parseUpdateHeuristic(message, projects);
  }
}

export async function generateProactiveInsights(
  projects: Project[]
): Promise<LunaInsight[]> {
  try {
    const res = await fetch('/api/luna/generate-insights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projects }),
    });

    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    console.warn('API unavailable, returning empty insights');
    return [];
  }
}

export const generatePortfolioInsights = generateProactiveInsights;

export async function askLunaQuery(
  query: string,
  projects: Project[],
  snapshots: ProjectSnapshot[],
  updates: ProjectUpdateRecord[]
): Promise<{ answer: string; referencedProjects?: string[] }> {
  try {
    const res = await fetch('/api/luna/ask-query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, projects, snapshots, updates }),
    });

    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    console.warn('API unavailable in askLunaQuery');
    const totalVal = projects.reduce((a, b) => a + (b.project_value || 0), 0);
    return {
      answer: `I analyzed your portfolio of ${projects.length} projects. You have ${formatCurrency(totalVal, '₹')} total value tracked across your initiatives.`,
    };
  }
}

export async function createProjectFromPrompt(
  prompt: string
): Promise<Partial<Project>> {
  try {
    const res = await fetch('/api/luna/create-project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });

    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    console.warn('API unavailable in createProjectFromPrompt');
    return generateHeuristicNewProject(prompt);
  }
}

const COMMENTS_STORAGE_PREFIX = 'luna_milestone_comments_v1_';

function readLocalComments(projectId: string): MilestoneComment[] {
  try {
    const raw = localStorage.getItem(`${COMMENTS_STORAGE_PREFIX}${projectId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalComments(projectId: string, comments: MilestoneComment[]): void {
  try {
    localStorage.setItem(`${COMMENTS_STORAGE_PREFIX}${projectId}`, JSON.stringify(comments));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function mergeMilestoneComments(
  ...lists: (MilestoneComment[] | undefined)[]
): MilestoneComment[] {
  const map = new Map<string, MilestoneComment>();
  lists.forEach((list) => {
    if (!list) return;
    list.forEach((c) => {
      if (c && c.id) map.set(c.id, c);
    });
  });
  return Array.from(map.values()).sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
}

export async function fetchMilestoneComments(projectId: string): Promise<MilestoneComment[]> {
  const local = readLocalComments(projectId);
  try {
    const res = await fetch(
      `/api/projects/${encodeURIComponent(projectId)}/milestone-comments`
    );
    if (!res.ok) return local;
    const data = await res.json();
    const serverComments: MilestoneComment[] = Array.isArray(data?.comments)
      ? data.comments
      : [];
    const merged = mergeMilestoneComments(local, serverComments);
    writeLocalComments(projectId, merged);
    return merged;
  } catch {
    return local;
  }
}

export async function createMilestoneComment(input: {
  projectId: string;
  milestoneId: string;
  authorName: string;
  authorRole?: 'client' | 'owner';
  feedbackType?: MilestoneFeedbackType;
  message: string;
}): Promise<MilestoneComment> {
  const authorName = input.authorName.trim().slice(0, 80);
  const message = input.message.trim().slice(0, 1500);
  const feedbackType: MilestoneFeedbackType = input.feedbackType || 'feedback';
  const authorRole = input.authorRole || 'client';

  const fallbackComment: MilestoneComment = {
    id: `mc-local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    project_id: input.projectId,
    milestone_id: input.milestoneId,
    author_name: authorName,
    author_role: authorRole,
    feedback_type: feedbackType,
    message,
    created_at: new Date().toISOString(),
  };

  try {
    const res = await fetch(
      `/api/projects/${encodeURIComponent(input.projectId)}/milestone-comments`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          milestone_id: input.milestoneId,
          author_name: authorName,
          author_role: authorRole,
          feedback_type: feedbackType,
          message,
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`Failed to save comment (${res.status})`);
    }

    const data = await res.json();
    const saved: MilestoneComment = data?.comment || fallbackComment;
    const merged = mergeMilestoneComments(readLocalComments(input.projectId), [saved]);
    writeLocalComments(input.projectId, merged);
    return saved;
  } catch (err) {
    console.warn('Persisting milestone comment locally (server unavailable):', err);
    const merged = mergeMilestoneComments(readLocalComments(input.projectId), [fallbackComment]);
    writeLocalComments(input.projectId, merged);
    return fallbackComment;
  }
}

export async function deleteMilestoneComment(
  projectId: string,
  commentId: string
): Promise<void> {
  const nextLocal = readLocalComments(projectId).filter((c) => c.id !== commentId);
  writeLocalComments(projectId, nextLocal);
  try {
    await fetch(
      `/api/projects/${encodeURIComponent(projectId)}/milestone-comments/${encodeURIComponent(commentId)}`,
      { method: 'DELETE' }
    );
  } catch {
    // Ignore offline errors; already removed from local cache
  }
}
